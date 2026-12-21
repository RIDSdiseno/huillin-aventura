import crypto from 'node:crypto';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O/1/I para que se lean bien

/** Código aleatorio seguro, p. ej. code('GC', 10) → "GC-7KQ2MW9PXA" */
export function code(prefix, length) {
  const bytes = crypto.randomBytes(length);
  return prefix + '-' + Array.from(bytes, (b) => ALPHABET[b % 32]).join('');
}

/** Fecha de hoy en Chile (AAAA-MM-DD). */
export function today(tz = process.env.TZ_PARQUE || 'America/Santiago') {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

/** Hash de IP con sal (para el registro de consentimiento sin guardar la IP en claro). */
export function ipHash(ip, salt) {
  return crypto.createHash('sha256').update(String(salt) + '|' + String(ip)).digest('hex').slice(0, 24);
}

/** Error con status HTTP y campo opcional, que el manejador de errores devuelve como JSON. */
export function httpError(status, message, field) {
  const e = new Error(message);
  e.status = status;
  if (field) e.field = field;
  return e;
}

export const clp = (n) => '$' + Number(n || 0).toLocaleString('es-CL');
