// Aplicación Express: seguridad, API y sitio React compilado.
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from './lib/store.js';
import { createAuth } from './lib/auth.js';
import { createInstagram } from './lib/instagram.js';
import { purge } from './lib/purge.js';
import { httpError } from './lib/util.js';
import { publicRoutes } from './routes/public.js';
import { adminRoutes } from './routes/admin.js';
import { asistenteRoutes } from './routes/asistente.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ dataDir = path.join(here, '..', 'data'), clientDist = path.join(here, '..', '..', 'client', 'dist') } = {}) {
  const store = createStore(dataDir);
  if (!store.db.meta.ipSalt) {
    store.db.meta.ipSalt = crypto.randomBytes(16).toString('hex');
    store.save();
  }
  const auth = createAuth(store);
  const instagram = createInstagram(store);
  purge(store);
  const purgeTimer = setInterval(() => purge(store), 24 * 60 * 60 * 1000);
  purgeTimer.unref();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'sha256-" + jsonLdHash(clientDist) + "'"],
          styleSrc: ["'self'", "'unsafe-inline'"], // estilos en línea de React (style={...})
          imgSrc: ["'self'", 'data:', 'https://*.cdninstagram.com', 'https://*.fbcdn.net'],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          frameSrc: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: process.env.HTTPS === '1' ? [] : null
        }
      },
      hsts: process.env.HTTPS === '1',
      crossOriginEmbedderPolicy: false
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  // Solo IPs privadas cuando LAN=1 (probar desde el celular en la misma red).
  if (process.env.LAN === '1') {
    app.use((req, res, next) => {
      const ip = (req.socket.remoteAddress || '').replace('::ffff:', '');
      const priv = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fe80:|fc|fd)/.test(ip);
      return priv ? next() : res.status(403).end();
    });
  }

  const limiter = (windowMin, max) => rateLimit({ windowMs: windowMin * 60 * 1000, limit: max, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Demasiadas solicitudes. Intenta en unos minutos.' } });
  const formLimiter = limiter(15, Number(process.env.RATE_FORM || 20));
  const loginLimiter = limiter(15, 20);
  const chatLimiter = limiter(10, 40);

  // Restricción de origen: si ALLOWED_ORIGINS está configurado, solo se aceptan esos dominios.
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (allowedOrigins.length) {
    app.use('/api', (req, res, next) => {
      const origin = req.get('Origin');
      if (origin && !allowedOrigins.includes(origin)) return res.status(403).json({ error: 'Origen no permitido' });
      next();
    });
  }

  // Anti-CSRF: todo lo que no sea GET debe traer X-Requested-With: fetch (los formularios de otros sitios no pueden ponerlo).
  app.use('/api', (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') return next();
    if (req.get('x-requested-with') !== 'fetch') return next(httpError(403, 'Solicitud no permitida'));
    next();
  });
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api', publicRoutes({ store, instagram, formLimiter }));
  app.use('/api/admin', adminRoutes({ store, auth, instagram, loginLimiter }));
  app.use('/api/asistente', asistenteRoutes({ chatLimiter }));
  app.use('/api', (req, res, next) => next(httpError(404, 'No encontrado')));

  // Sitio React compilado (npm run build). Archivos con hash: caché larga; el resto: SPA.
  if (fs.existsSync(clientDist)) {
    app.use('/assets', express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use(express.static(clientDist, { maxAge: '30d', index: false }));
    app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html'), { headers: { 'Cache-Control': 'no-cache' } }));
  }

  // Errores: JSON con mensaje en español; los 500 no muestran detalles internos.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON no válido' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Solicitud demasiado grande' });
    const status = err.status && err.status < 500 ? err.status : 500;
    if (status === 500) console.error('[error]', err);
    res.status(status).json({ error: status === 500 ? 'Error interno. Intenta de nuevo.' : err.message, ...(err.field ? { field: err.field } : {}) });
  });

  return { app, store };
}

/** Hash del JSON-LD de index.html para permitirlo en la CSP sin 'unsafe-inline'. */
function jsonLdHash(clientDist) {
  const file = fs.existsSync(path.join(clientDist, 'index.html')) ? path.join(clientDist, 'index.html') : path.join(clientDist, '..', 'index.html');
  try {
    const html = fs.readFileSync(file, 'utf8');
    const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
    return m ? crypto.createHash('sha256').update(m[1]).digest('base64') : '';
  } catch {
    return '';
  }
}
