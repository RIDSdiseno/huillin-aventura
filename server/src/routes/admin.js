// API del panel /admin (requiere sesión).
import { Router } from 'express';
import { parse, statusSchema, redeemSchema, passwordSchema } from '../lib/validate.js';
import { httpError } from '../lib/util.js';
import { calendarCreate, calendarUpdate, calendarDelete } from '../lib/calendar.js';

const RES_STATUS = ['pendiente', 'confirmada', 'asistio', 'cancelada'];
const GIFT_STATUS = ['pendiente_pago', 'activa', 'anulada'];
const LEAD_STATUS = ['nuevo', 'contactado', 'propuesta', 'ganado', 'perdido'];
const RIGHT_STATUS = ['recibida', 'en_proceso', 'respondida'];

export function adminRoutes({ store, auth, instagram, loginLimiter }) {
  const r = Router();
  const db = () => store.db;
  const find = (list, key, value) => {
    const x = db()[list].find((i) => i[key] === value);
    if (!x) throw httpError(404, 'No encontrado');
    return x;
  };

  r.post('/login', loginLimiter, (req, res) => {
    auth.login(req, res, req.body?.password);
    res.json({ ok: true });
  });

  r.post('/logout', (req, res) => {
    auth.logout(req, res);
    res.json({ ok: true });
  });

  r.use(auth.require);

  r.get('/me', (req, res) => res.json({ ok: true, instagram: instagram.connected() }));

  r.get('/summary', (req, res) => {
    store.audit('ver_resumen');
    const rev = (a) => [...a].reverse();
    res.json({ reservations: rev(db().reservations), giftcards: rev(db().giftcards), leads: rev(db().leads), rights: rev(db().rights) });
  });

  r.patch('/reservations/:code', (req, res) => {
    const { status } = parse(statusSchema(RES_STATUS), req.body);
    const x = find('reservations', 'code', req.params.code);
    // Al cancelar, se devuelve a la giftcard el saldo que se había usado.
    if (status === 'cancelada' && x.status !== 'cancelada' && x.giftApplied) {
      const g = db().giftcards.find((i) => i.code === x.giftcode);
      if (g) g.balance += x.giftApplied;
    }
    const prevStatus = x.status;
    x.status = status;
    store.save();
    store.audit('reserva_estado', `${x.code} → ${status}`);
    // Crear evento en Google Calendar al confirmar; actualizar si ya existe
    if (status === 'cancelada') {
      calendarDelete(x).then(() => store.save());
    } else if (status === 'confirmada' && prevStatus !== 'confirmada' && !x.calEventId) {
      calendarCreate(x).then((id) => { if (id) { x.calEventId = id; store.save(); } });
    } else if (x.calEventId) {
      calendarUpdate(x);
    }
    res.json(x);
  });

  r.post('/giftcards/:code/redeem', (req, res) => {
    const { amount } = parse(redeemSchema, req.body);
    const g = find('giftcards', 'code', req.params.code);
    if (g.status !== 'activa') throw httpError(400, 'La giftcard no está activa');
    if (amount > g.balance) throw httpError(400, 'Saldo insuficiente');
    g.balance -= amount;
    store.save();
    store.audit('giftcard_canje', `${g.code} −${amount}`);
    res.json(g);
  });

  r.patch('/giftcards/:code', (req, res) => {
    const { status } = parse(statusSchema(GIFT_STATUS), req.body);
    const g = find('giftcards', 'code', req.params.code);
    g.status = status;
    store.save();
    store.audit('giftcard_estado', `${g.code} → ${status}`);
    res.json(g);
  });

  r.patch('/leads/:id', (req, res) => {
    const { status } = parse(statusSchema(LEAD_STATUS), req.body);
    const l = find('leads', 'id', req.params.id);
    l.status = status;
    store.save();
    store.audit('solicitud_estado', `${l.id} → ${status}`);
    res.json(l);
  });

  r.patch('/rights/:ticket', (req, res) => {
    const { status } = parse(statusSchema(RIGHT_STATUS), req.body);
    const x = find('rights', 'ticket', req.params.ticket);
    x.status = status;
    store.save();
    store.audit('derecho_estado', `${x.ticket} → ${status}`);
    res.json(x);
  });

  r.post('/password', (req, res) => {
    const { current, next } = parse(passwordSchema, req.body);
    auth.changePassword(current, next);
    auth.logout(req, res);
    res.json({ ok: true });
  });

  r.post('/instagram-token', async (req, res) => {
    const token = String(req.body?.token || '').trim();
    if (token.length < 20 || token.length > 600) throw httpError(400, 'Token no válido');
    await instagram.setToken(token);
    store.audit('instagram_token');
    res.json({ ok: true });
  });

  return r;
}
