// Acceso al panel /admin: clave con scrypt, sesión en cookie HttpOnly, expiración por inactividad y bloqueo por intentos.
import crypto from 'node:crypto';
import { httpError } from './util.js';

const COOKIE = 'hsid';
const IDLE_MS = 30 * 60 * 1000; // 30 min sin actividad
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

export function hashPassword(plain) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(plain, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(plain, stored) {
  const [, saltHex, hashHex] = String(stored).split('$');
  if (!saltHex || !hashHex) return false;
  const hash = crypto.scryptSync(plain, Buffer.from(saltHex, 'hex'), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(hashHex, 'hex'));
}

export function createAuth(store) {
  const sessions = new Map(); // token → { last }
  const fails = new Map(); // ip → { n, until }

  // Clave inicial: ADMIN_PASSWORD del .env, o una generada que se muestra UNA vez en la consola.
  if (!store.db.meta.adminHash) {
    const initial = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
    store.db.meta.adminHash = hashPassword(initial);
    store.save();
    if (!process.env.ADMIN_PASSWORD) console.log(`\n[admin] Clave inicial del panel /admin: ${initial}\n        Cámbiala en Ajustes. No se volverá a mostrar.\n`);
  }

  const cookieOpts = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.HTTPS === '1', path: '/', maxAge: IDLE_MS });

  return {
    login(req, res, password) {
      const ip = req.ip;
      const f = fails.get(ip);
      if (f && f.until > Date.now()) throw httpError(429, 'Demasiados intentos. Espera 15 minutos.');
      if (typeof password !== 'string' || !verifyPassword(password, store.db.meta.adminHash)) {
        const n = (f?.n || 0) + 1;
        fails.set(ip, { n, until: n >= MAX_FAILS ? Date.now() + LOCK_MS : 0 });
        store.audit('login_fallido');
        throw httpError(401, 'Clave incorrecta');
      }
      fails.delete(ip);
      const token = crypto.randomBytes(32).toString('hex');
      sessions.set(token, { last: Date.now() });
      res.cookie(COOKIE, token, cookieOpts());
      store.audit('login');
    },
    logout(req, res) {
      sessions.delete(req.cookies?.[COOKIE]);
      res.clearCookie(COOKIE, { path: '/' });
    },
    /** Middleware: exige sesión válida y renueva la inactividad. */
    require(req, res, next) {
      const token = req.cookies?.[COOKIE];
      const s = token && sessions.get(token);
      if (!s || Date.now() - s.last > IDLE_MS) {
        if (token) sessions.delete(token);
        return next(httpError(401, 'Sesión no válida o expirada'));
      }
      s.last = Date.now();
      res.cookie(COOKIE, token, cookieOpts());
      next();
    },
    changePassword(current, next) {
      if (!verifyPassword(current, store.db.meta.adminHash)) throw httpError(400, 'La clave actual no es correcta');
      store.db.meta.adminHash = hashPassword(next);
      store.save();
      sessions.clear(); // cierra todas las sesiones
      store.audit('cambio_clave');
    }
  };
}
