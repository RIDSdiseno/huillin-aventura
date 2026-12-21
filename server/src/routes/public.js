// API pública: catálogo, disponibilidad, reservas, giftcards, solicitudes de empresas y derechos.
// El servidor SIEMPRE recalcula precios y cupos con /shared/catalog.js (el cliente solo muestra).
import { Router } from 'express';
import {
  SEASONS, EXTRAS, GIFT_PACKS, GIFT_DESIGNS, GIFT_MIN, GIFT_MAX, GIFT_VALID_MONTHS, DAILY_CAPACITY, TINAJAS_PER_DAY, MAX_PEOPLE_PER_BOOKING, isOpenDay, quote
} from '../../../shared/catalog.js';
import { parse, reservationSchema, giftcardSchema, leadSchema, rightsSchema } from '../lib/validate.js';
import { code, today, ipHash, httpError } from '../lib/util.js';
import { mail } from '../lib/mail.js';

export const PRIVACY_VERSION = '2026-11';

export function publicRoutes({ store, instagram, formLimiter }) {
  const r = Router();
  const db = () => store.db;
  const consentRecord = (req, marketing) => ({
    at: new Date().toISOString(),
    version: PRIVACY_VERSION,
    marketing: !!marketing,
    ip: ipHash(req.ip, db().meta.ipSalt)
  });

  function usage(date) {
    let people = 0;
    let tinajas = 0;
    for (const x of db().reservations) {
      if (x.date === date && ['pendiente', 'confirmada'].includes(x.status)) {
        people += x.adults + x.kids + x.babies;
        tinajas += x.extras?.tinaja || 0;
      }
    }
    return { people, tinajas };
  }

  /** Marca como vencidas las giftcards cuya fecha pasó. */
  function refreshGift(g) {
    if (g && g.status === 'activa' && g.expires < today()) {
      g.status = 'vencida';
      store.save();
    }
    return g;
  }

  r.get('/catalog', (req, res) => {
    res.json({ SEASONS, EXTRAS, GIFT_PACKS, GIFT_DESIGNS, GIFT_MIN, GIFT_MAX, GIFT_VALID_MONTHS, DAILY_CAPACITY, MAX_PEOPLE_PER_BOOKING });
  });

  r.get('/instagram', async (req, res) => {
    res.json(await instagram.posts());
  });

  r.get('/availability', (req, res) => {
    const month = String(req.query.month || '');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw httpError(400, 'Mes no válido');
    const [y, m] = month.split('-').map(Number);
    const t = today();
    const days = {};
    for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
      const iso = `${month}-${String(d).padStart(2, '0')}`;
      const u = usage(iso);
      days[iso] = { open: iso >= t && isOpenDay(iso), left: Math.max(0, DAILY_CAPACITY - u.people), tinaja: u.tinajas < TINAJAS_PER_DAY };
    }
    res.json({ month, days });
  });

  r.post('/reservations', formLimiter, (req, res) => {
    const b = parse(reservationSchema, req.body);
    if (b.website) return res.status(201).json({ ok: true }); // trampa anti-spam
    const people = b.adults + b.kids + b.babies;
    if (people > MAX_PEOPLE_PER_BOOKING) throw httpError(400, 'Para grupos grandes usa el formulario de grupos');
    if (b.date < today() || !isOpenDay(b.date)) throw httpError(400, 'El parque no abre ese día', 'date');
    const u = usage(b.date);
    if (u.people + people > DAILY_CAPACITY) throw httpError(409, 'No quedan cupos suficientes para esa fecha');
    if (b.extras.tinaja + u.tinajas > TINAJAS_PER_DAY) throw httpError(409, 'La tinaja ya está reservada ese día');

    const q = quote(b);
    let applied = 0;
    let gc = null;
    if (b.giftcode) {
      gc = refreshGift(db().giftcards.find((g) => g.code === b.giftcode.trim().toUpperCase()));
      if (!gc || gc.status !== 'activa' || gc.balance <= 0) throw httpError(400, 'La giftcard no es válida, no está activa o no tiene saldo', 'giftcode');
      applied = Math.min(gc.balance, q.total);
      gc.balance -= applied;
    }
    const rec = {
      code: code('HA', 6),
      createdAt: new Date().toISOString(),
      status: 'pendiente',
      date: b.date,
      adults: b.adults,
      kids: b.kids,
      babies: b.babies,
      extras: b.extras,
      lines: q.lines,
      total: q.total,
      giftcode: gc?.code || '',
      giftApplied: applied,
      toPay: q.total - applied,
      name: b.name,
      email: b.email,
      phone: b.phone,
      notes: b.notes,
      consent: consentRecord(req, b.marketing)
    };
    db().reservations.push(rec);
    store.save();
    mail.reservation(rec);
    res.status(201).json({ code: rec.code, date: rec.date, lines: rec.lines, total: rec.total, giftApplied: applied, toPay: rec.toPay, status: rec.status });
  });

  r.post('/giftcards', formLimiter, (req, res) => {
    const b = parse(giftcardSchema, req.body);
    if (b.website) return res.status(201).json({ ok: true });
    const pack = GIFT_PACKS.find((p) => p.id === b.pack);
    const amount = pack ? pack.amount : Number(b.amount);
    if (!pack && !(amount >= GIFT_MIN && amount <= GIFT_MAX)) {
      throw httpError(400, `Indica un monto entre $${GIFT_MIN.toLocaleString('es-CL')} y $${GIFT_MAX.toLocaleString('es-CL')}`, 'amount');
    }
    const exp = new Date();
    exp.setMonth(exp.getMonth() + GIFT_VALID_MONTHS);
    const g = {
      code: code('GC', 10),
      createdAt: new Date().toISOString(),
      status: 'pendiente_pago',
      pack: pack?.id || 'libre',
      packName: pack?.name || 'Monto libre',
      includes: pack?.includes || [],
      amount,
      balance: amount,
      expires: exp.toISOString().slice(0, 10),
      design: b.design,
      to: b.to,
      from: b.from,
      message: b.message,
      sendDate: b.sendDate,
      recipientEmail: b.recipientEmail,
      buyerName: b.buyerName,
      buyerEmail: b.buyerEmail,
      buyerPhone: b.buyerPhone,
      consent: consentRecord(req, b.marketing)
    };
    db().giftcards.push(g);
    store.save();
    mail.giftcard(g);
    res.status(201).json({ code: g.code, amount, expires: g.expires, status: g.status });
  });

  // Consulta pública por código: nunca devuelve los datos de quien compró.
  r.get('/giftcards/:code', (req, res) => {
    const c = String(req.params.code).toUpperCase().slice(0, 20);
    const g = refreshGift(db().giftcards.find((x) => x.code === c));
    if (!g) throw httpError(404, 'No encontramos esa giftcard');
    const { code: cc, status, packName, includes, amount, balance, expires, design, to, from, message } = g;
    res.json({ code: cc, status, packName, includes, amount, balance, expires, design, to, from, message });
  });

  r.post('/leads', formLimiter, (req, res) => {
    const b = parse(leadSchema, req.body);
    if (b.website) return res.status(201).json({ ok: true });
    const { website, consent, marketing, ...data } = b;
    const l = { id: code('EMP', 6), createdAt: new Date().toISOString(), status: 'nuevo', ...data, consent: consentRecord(req, marketing) };
    db().leads.push(l);
    store.save();
    mail.lead(l);
    res.status(201).json({ ok: true, id: l.id });
  });

  r.post('/rights', formLimiter, (req, res) => {
    const b = parse(rightsSchema, req.body);
    if (b.website) return res.status(201).json({ ok: true });
    const { website, ...data } = b;
    const ticket = code('DER', 6);
    const rec = { ticket, createdAt: new Date().toISOString(), status: 'recibida', ...data };
    db().rights.push(rec);
    store.save();
    mail.rights(rec);
    res.status(201).json({ ok: true, ticket });
  });

  return r;
}
