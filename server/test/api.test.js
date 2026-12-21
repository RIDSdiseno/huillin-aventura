// Pruebas de la API (node --test). Usan una base temporal: no tocan server/data.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.ADMIN_PASSWORD = 'clave-de-prueba-123';
process.env.RATE_FORM = '1000';
delete process.env.ANTHROPIC_API_KEY;
delete process.env.SMTP_HOST;

const { createApp } = await import('../src/app.js');
const { isOpenDay } = await import('../../shared/catalog.js');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'huillin-'));
let server;
let base;
let cookie = '';

before(async () => {
  const { app } = createApp({ dataDir: dir, clientDist: path.join(dir, 'no-dist') });
  await new Promise((r) => (server = app.listen(0, '127.0.0.1', r)));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => {
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

const req = async (p, { method = 'GET', body, csrf = true, raw } = {}) => {
  const headers = { 'content-type': 'application/json' };
  if (csrf && method !== 'GET') headers['x-requested-with'] = 'fetch';
  if (cookie) headers.cookie = cookie;
  const res = await fetch(base + p, { method, headers, body: raw ?? (body ? JSON.stringify(body) : undefined) });
  const set = res.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* */
  }
  return { status: res.status, data };
};

/** Próximo día abierto (desde mañana). */
function nextOpenDay() {
  const d = new Date();
  for (let i = 1; i < 30; i++) {
    d.setDate(d.getDate() + 1);
    const iso = d.toISOString().slice(0, 10);
    if (isOpenDay(iso)) return iso;
  }
}
const contact = { name: 'Ana Pérez', email: 'ana@example.com', phone: '+56 9 1234 5678', consent: true };

test('health y catálogo', async () => {
  assert.equal((await req('/health')).status, 200);
  const c = await req('/catalog');
  assert.equal(c.status, 200);
  assert.equal(c.data.GIFT_PACKS.length, 5);
});

test('disponibilidad del mes', async () => {
  const month = nextOpenDay().slice(0, 7);
  const r = await req(`/availability?month=${month}`);
  assert.equal(r.status, 200);
  assert.ok(Object.keys(r.data.days).length >= 28);
  assert.equal((await req('/availability?month=xx')).status, 400);
});

test('CSRF: POST sin X-Requested-With → 403', async () => {
  const r = await req('/leads', { method: 'POST', body: { ...contact, kind: 'otro' }, csrf: false });
  assert.equal(r.status, 403);
});

test('JSON inválido → 400', async () => {
  const r = await req('/leads', { method: 'POST', raw: '{malo' });
  assert.equal(r.status, 400);
});

test('sin consentimiento → 400', async () => {
  const r = await req('/leads', { method: 'POST', body: { ...contact, consent: false, kind: 'otro' } });
  assert.equal(r.status, 400);
  assert.equal(r.data.field, 'consent');
});

test('reserva válida: el servidor calcula el total', async () => {
  const date = nextOpenDay();
  const r = await req('/reservations', { method: 'POST', body: { date, adults: 2, kids: 1, babies: 1, extras: { kayak: 1, sup: 0, tinaja: 0 }, ...contact, total: 1 } });
  assert.equal(r.status, 201);
  assert.match(r.data.code, /^HA-[A-Z2-9]{6}$/);
  assert.ok(r.data.total > 1000, 'ignora el total enviado por el cliente');
  assert.equal(r.data.toPay, r.data.total);
});

test('reserva: día cerrado o pasado → 400', async () => {
  const r = await req('/reservations', { method: 'POST', body: { date: '2020-01-02', adults: 1, ...contact } });
  assert.equal(r.status, 400);
});

test('tinaja: una por día → 409 la segunda', async () => {
  const date = nextOpenDay();
  const a = await req('/reservations', { method: 'POST', body: { date, adults: 2, extras: { tinaja: 1 }, ...contact } });
  assert.equal(a.status, 201);
  const b = await req('/reservations', { method: 'POST', body: { date, adults: 2, extras: { tinaja: 1 }, ...contact } });
  assert.equal(b.status, 409);
});

test('giftcard: crear, consultar sin datos del comprador', async () => {
  const g = await req('/giftcards', { method: 'POST', body: { pack: 'duo', design: 'rio', to: 'Sofía', from: 'Camila', buyerName: 'Camila Soto', buyerEmail: 'c@example.com', buyerPhone: '+56 9 8765 4321', consent: true } });
  assert.equal(g.status, 201);
  assert.equal(g.data.amount, 35000);
  const q = await req(`/giftcards/${g.data.code}`);
  assert.equal(q.status, 200);
  assert.equal(q.data.buyerEmail, undefined);
  assert.equal(q.data.status, 'pendiente_pago');
  assert.equal((await req('/giftcards/GC-NOEXISTE')).status, 404);
});

test('giftcard monto libre fuera de rango → 400', async () => {
  const g = await req('/giftcards', { method: 'POST', body: { pack: 'libre', amount: 500, to: 'A', from: 'B', buyerName: 'Camila Soto', buyerEmail: 'c@example.com', buyerPhone: '+56 9 8765 4321', consent: true } });
  assert.equal(g.status, 400);
  assert.equal(g.data.field, 'amount');
});

test('solicitud de empresa y derechos (sin casilla de consentimiento)', async () => {
  const l = await req('/leads', { method: 'POST', body: { ...contact, kind: 'teambuilding', company: 'ACME', people: 30 } });
  assert.equal(l.status, 201);
  assert.match(l.data.id, /^EMP-/);
  const d = await req('/rights', { method: 'POST', body: { right: 'acceso', name: 'Ana Pérez', email: 'ana@example.com', detail: 'Quiero mis datos' } });
  assert.equal(d.status, 201);
  assert.match(d.data.ticket, /^DER-/);
});

test('trampa anti-spam: responde OK pero no guarda', async () => {
  const r = await req('/leads', { method: 'POST', body: { ...contact, kind: 'otro', website: 'http://spam' } });
  assert.equal(r.status, 201);
  assert.equal(r.data.id, undefined);
});

test('admin: 401 sin sesión, login, resumen, canje y logout', async () => {
  assert.equal((await req('/admin/summary')).status, 401);
  assert.equal((await req('/admin/login', { method: 'POST', body: { password: 'mala' } })).status, 401);
  assert.equal((await req('/admin/login', { method: 'POST', body: { password: 'clave-de-prueba-123' } })).status, 200);
  assert.ok(cookie.startsWith('hsid='));
  const s = await req('/admin/summary');
  assert.equal(s.status, 200);
  assert.ok(s.data.reservations.length >= 2);
  const g = s.data.giftcards[0];
  assert.equal((await req(`/admin/giftcards/${g.code}`, { method: 'PATCH', body: { status: 'activa' } })).status, 200);
  assert.equal((await req(`/admin/giftcards/${g.code}/redeem`, { method: 'POST', body: { amount: 999999999 } })).status, 400);
  const red = await req(`/admin/giftcards/${g.code}/redeem`, { method: 'POST', body: { amount: 5000 } });
  assert.equal(red.status, 200);
  assert.equal(red.data.balance, g.amount - 5000);
  assert.equal((await req(`/admin/leads/X`, { method: 'PATCH', body: { status: 'inventado' } })).status, 400);
  await req('/admin/logout', { method: 'POST' });
  assert.equal((await req('/admin/summary')).status, 401);
});

test('reserva con giftcard activa descuenta saldo', async () => {
  cookie = '';
  await req('/admin/login', { method: 'POST', body: { password: 'clave-de-prueba-123' } });
  const s = await req('/admin/summary');
  const g = s.data.giftcards.find((x) => x.status === 'activa');
  const r = await req('/reservations', { method: 'POST', body: { date: nextOpenDay(), adults: 1, giftcode: g.code, ...contact } });
  assert.equal(r.status, 201);
  assert.ok(r.data.giftApplied > 0);
  assert.equal(r.data.toPay, r.data.total - r.data.giftApplied);
});

test('asistente: estado sin IA y 503 al preguntar', async () => {
  const e = await req('/asistente/estado');
  assert.equal(e.data.ia, false);
  const p = await req('/asistente', { method: 'POST', body: { messages: [{ role: 'user', content: 'hola' }] } });
  assert.equal(p.status, 503);
});

test('la base queda cifrada en disco', () => {
  const raw = fs.readFileSync(path.join(dir, 'db.enc'));
  assert.ok(!raw.toString('utf8').includes('ana@example.com'));
});
