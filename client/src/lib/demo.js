// DEMO SIN SERVIDOR (solo se carga con VITE_DEMO=1, p. ej. en Netlify).
// Imita la API de Express guardando todo en el navegador (localStorage): nada llega al parque.
// Es la misma lógica que tenía el sitio publicado en Netlify el 5-12-2026.
import { SEASONS, EXTRAS, GIFT_PACKS, GIFT_DESIGNS, GIFT_MIN, GIFT_MAX, GIFT_VALID_MONTHS, DAILY_CAPACITY, TINAJAS_PER_DAY, MAX_PEOPLE_PER_BOOKING, isOpenDay, quote } from '@shared/catalog.js';

const KEY = 'huillin-demo-db';
// Clave del panel /admin SOLO de la demo. Queda visible en el código publicado: no usar para nada real.
const DEMO_ADMIN_PASSWORD = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'huillin-demo-2026';

let db = null;
let adminOn = false;

function load() {
  if (db) return db;
  try {
    db = JSON.parse(localStorage.getItem(KEY));
  } catch {
    db = null;
  }
  db = db || { reservations: [], giftcards: [], leads: [], rights: [] };
  return db;
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* sin espacio o modo privado */
  }
}

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const code = (prefix, n) => prefix + '-' + Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
const fail = (status, message, field) => {
  const e = new Error(message);
  e.status = status;
  e.field = field;
  throw e;
};
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
const isPhone = (s) => /^\+?[0-9 ()-]{8,18}$/.test((s || '').trim());

function checkContact(b, name = 'name', email = 'email', phone = 'phone', needConsent = true) {
  if (!b[name] || b[name].trim().length < 2) fail(400, 'Ingresa tu nombre', name);
  if (!isEmail(b[email])) fail(400, 'Correo no válido', email);
  if (phone && !isPhone(b[phone])) fail(400, 'Teléfono no válido', phone);
  if (needConsent && b.consent !== true) fail(400, 'Debes aceptar la política de privacidad', 'consent');
}

function usage(date) {
  let people = 0;
  let tinajas = 0;
  for (const r of load().reservations) {
    if (r.date === date && ['pendiente', 'confirmada'].includes(r.status)) {
      people += r.adults + r.kids + r.babies;
      tinajas += r.extras?.tinaja || 0;
    }
  }
  return { people, tinajas };
}

export async function demoApi(path, { method = 'GET', body } = {}) {
  await new Promise((r) => setTimeout(r, 150));
  const d = load();
  const [p, qs] = path.split('?');
  const q = new URLSearchParams(qs || '');
  let m;

  if (p === '/catalog') {
    return { SEASONS, EXTRAS, GIFT_PACKS, GIFT_DESIGNS, GIFT_MIN, GIFT_MAX, GIFT_VALID_MONTHS, DAILY_CAPACITY, MAX_PEOPLE_PER_BOOKING };
  }
  if (p === '/instagram') return { connected: false, posts: [] };

  if (p === '/availability') {
    const month = q.get('month');
    const [y, mo] = month.split('-').map(Number);
    const days = {};
    const t = today();
    for (let i = 1; i <= new Date(y, mo, 0).getDate(); i++) {
      const iso = `${month}-${String(i).padStart(2, '0')}`;
      const u = usage(iso);
      days[iso] = { open: iso >= t && isOpenDay(iso), left: Math.max(0, DAILY_CAPACITY - u.people), tinaja: u.tinajas < TINAJAS_PER_DAY };
    }
    return { month, days };
  }

  if (p === '/reservations' && method === 'POST') {
    const b = body;
    checkContact(b);
    if (b.adults < 1) fail(400, 'La reserva necesita al menos un adulto');
    const people = b.adults + b.kids + b.babies;
    if (people > MAX_PEOPLE_PER_BOOKING) fail(400, 'Para grupos grandes usa el formulario de grupos');
    if (b.date < today() || !isOpenDay(b.date)) fail(400, 'El parque no abre ese día');
    const u = usage(b.date);
    if (u.people + people > DAILY_CAPACITY) fail(409, 'No quedan cupos suficientes para esa fecha');
    if ((b.extras?.tinaja || 0) + u.tinajas > TINAJAS_PER_DAY) fail(409, 'La tinaja ya está reservada ese día');
    const qt = quote(b);
    let applied = 0;
    let gc = null;
    if (b.giftcode) {
      gc = d.giftcards.find((g) => g.code === b.giftcode.trim().toUpperCase());
      if (!gc || gc.status !== 'activa' || gc.balance <= 0) fail(400, 'La giftcard no es válida, no está activa o no tiene saldo', 'giftcode');
      applied = Math.min(gc.balance, qt.total);
      gc.balance -= applied;
    }
    const r = {
      code: code('HA', 6), createdAt: new Date().toISOString(), status: 'pendiente', date: b.date,
      adults: b.adults, kids: b.kids, babies: b.babies, extras: b.extras, lines: qt.lines, total: qt.total,
      giftcode: gc?.code || '', giftApplied: applied, toPay: qt.total - applied,
      name: b.name, email: b.email, phone: b.phone, notes: b.notes || ''
    };
    d.reservations.push(r);
    save();
    return { code: r.code, date: r.date, lines: r.lines, total: r.total, giftApplied: applied, toPay: r.toPay, status: r.status };
  }

  if (p === '/giftcards' && method === 'POST') {
    const b = body;
    checkContact(b, 'buyerName', 'buyerEmail', 'buyerPhone');
    if (!b.to || !b.from) fail(400, 'Completa para quién y de quién es la giftcard');
    const pack = GIFT_PACKS.find((x) => x.id === b.pack);
    const amount = pack ? pack.amount : Number(b.amount);
    if (!pack && !(amount >= GIFT_MIN && amount <= GIFT_MAX)) fail(400, `Indica un monto entre $${GIFT_MIN.toLocaleString('es-CL')} y $${GIFT_MAX.toLocaleString('es-CL')}`, 'amount');
    const exp = new Date();
    exp.setMonth(exp.getMonth() + GIFT_VALID_MONTHS);
    const g = {
      code: code('GC', 10), createdAt: new Date().toISOString(), status: 'pendiente_pago',
      pack: pack?.id || 'libre', packName: pack?.name || 'Monto libre', includes: pack?.includes || [],
      amount, balance: amount, expires: exp.toISOString().slice(0, 10), design: b.design, to: b.to, from: b.from,
      message: b.message || '', buyerName: b.buyerName, buyerEmail: b.buyerEmail, buyerPhone: b.buyerPhone
    };
    d.giftcards.push(g);
    save();
    return { code: g.code, amount, expires: g.expires, status: g.status };
  }

  if ((m = p.match(/^\/giftcards\/([^/]+)$/)) && method === 'GET') {
    const g = d.giftcards.find((x) => x.code === decodeURIComponent(m[1]).toUpperCase());
    if (!g) fail(404, 'No encontramos esa giftcard');
    const { buyerName, buyerEmail, buyerPhone, ...pub } = g;
    return pub;
  }

  if (p === '/leads' && method === 'POST') {
    if (body.website) return { ok: true };
    checkContact(body);
    const l = { id: code('EMP', 6), createdAt: new Date().toISOString(), status: 'nuevo', ...body };
    d.leads.push(l);
    save();
    return { ok: true, id: l.id };
  }

  if (p === '/rights' && method === 'POST') {
    // Corrección: en el sitio publicado esto exigía consentimiento y el formulario no lo tiene (siempre fallaba).
    checkContact(body, 'name', 'email', null, false);
    const ticket = code('DER', 6);
    d.rights.push({ ticket, createdAt: new Date().toISOString(), status: 'recibida', ...body });
    save();
    return { ok: true, ticket };
  }

  if (p === '/admin/login') {
    if (body?.password !== DEMO_ADMIN_PASSWORD) fail(401, 'Clave incorrecta');
    adminOn = true;
    return { ok: true };
  }
  if (p === '/admin/logout') {
    adminOn = false;
    return { ok: true };
  }
  if (p.startsWith('/admin')) {
    if (!adminOn) fail(401, 'Sesión no válida o expirada');
    if (p === '/admin/me') return { ok: true, instagram: false };
    if (p === '/admin/summary') {
      return { reservations: [...d.reservations].reverse(), giftcards: [...d.giftcards].reverse(), leads: [...d.leads].reverse(), rights: [...d.rights].reverse() };
    }
    if ((m = p.match(/^\/admin\/reservations\/(.+)$/))) {
      const r = d.reservations.find((x) => x.code === m[1]);
      if (body.status === 'cancelada' && r.status !== 'cancelada' && r.giftApplied) {
        const g = d.giftcards.find((x) => x.code === r.giftcode);
        if (g) g.balance += r.giftApplied;
      }
      r.status = body.status;
      save();
      return r;
    }
    if ((m = p.match(/^\/admin\/giftcards\/([^/]+)\/redeem$/))) {
      const g = d.giftcards.find((x) => x.code === m[1]);
      if (body.amount > g.balance) fail(400, 'Saldo insuficiente');
      g.balance -= body.amount;
      save();
      return g;
    }
    if ((m = p.match(/^\/admin\/giftcards\/(.+)$/))) {
      const g = d.giftcards.find((x) => x.code === m[1]);
      g.status = body.status;
      save();
      return g;
    }
    if ((m = p.match(/^\/admin\/leads\/(.+)$/))) {
      const l = d.leads.find((x) => x.id === m[1]);
      l.status = body.status;
      save();
      return l;
    }
    if ((m = p.match(/^\/admin\/rights\/(.+)$/))) {
      const r = d.rights.find((x) => x.ticket === m[1]);
      r.status = body.status;
      save();
      return r;
    }
    if (p === '/admin/password' || p === '/admin/instagram-token') fail(400, 'No disponible en la demostración');
  }
  fail(404, 'No encontrado');
}
