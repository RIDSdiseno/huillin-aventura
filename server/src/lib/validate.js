// Validación con zod (lista blanca: los campos no definidos se descartan).
import { z } from 'zod';
import { httpError } from './util.js';

const name = z.string().trim().min(2, { error: 'Ingresa tu nombre' }).max(80);
const email = z.string().trim().toLowerCase().max(120).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { error: 'Correo no válido' });
const phone = z.string().trim().regex(/^\+?[0-9 ()-]{8,18}$/, { error: 'Teléfono no válido' });
const consent = z.literal(true, { error: 'Debes aceptar la política de privacidad' });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Fecha no válida' });
const optText = (max) => z.string().trim().max(max).optional().default('');
const count = (max) => z.coerce.number().int().min(0).max(max);
const honeypot = z.string().max(200).optional().default('');

export const reservationSchema = z.object({
  date: isoDate,
  adults: z.coerce.number().int().min(1, { error: 'La reserva necesita al menos un adulto' }).max(40),
  kids: count(40).default(0),
  babies: count(20).default(0),
  extras: z
    .object({ kayak: count(10).default(0), sup: count(10).default(0), tinaja: count(1).default(0) })
    .default({ kayak: 0, sup: 0, tinaja: 0 }),
  name,
  email,
  phone,
  notes: optText(500),
  giftcode: optText(20),
  consent,
  marketing: z.boolean().optional().default(false),
  website: honeypot
});

export const giftcardSchema = z.object({
  pack: z.string().max(40),
  amount: z.coerce.number().int().optional(),
  design: z.enum(['rio', 'bosque', 'huillin']).default('rio'),
  to: z.string().trim().min(1, { error: 'Completa para quién y de quién es la giftcard' }).max(60),
  from: z.string().trim().min(1, { error: 'Completa para quién y de quién es la giftcard' }).max(60),
  message: optText(240),
  sendDate: z.union([isoDate, z.literal('')]).optional().default(''),
  recipientEmail: z.union([email, z.literal('')]).optional().default(''),
  buyerName: name,
  buyerEmail: email,
  buyerPhone: phone,
  consent,
  marketing: z.boolean().optional().default(false),
  website: honeypot
});

export const LEAD_KINDS = ['bienestar', 'teambuilding', 'evento', 'regalos', 'colegio', 'campamento', 'otro'];
export const leadSchema = z.object({
  kind: z.enum(LEAD_KINDS).default('otro'),
  company: optText(120),
  name,
  role: optText(80),
  email,
  phone,
  people: z.coerce.number().int().min(1).max(5000).optional(),
  date: z.union([isoDate, z.literal('')]).optional().default(''),
  message: optText(1500),
  consent,
  marketing: z.boolean().optional().default(false),
  website: honeypot
});

export const rightsSchema = z.object({
  right: z.enum(['acceso', 'rectificacion', 'supresion', 'oposicion', 'portabilidad', 'bloqueo']),
  name,
  email,
  detail: optText(2000),
  website: honeypot
});

export const statusSchema = (values) => z.object({ status: z.enum(values) });
export const redeemSchema = z.object({ amount: z.coerce.number().int().min(1) });
export const passwordSchema = z.object({ current: z.string().min(1).max(200), next: z.string().min(10, { error: 'La nueva clave debe tener al menos 10 caracteres' }).max(200) });

/** Valida y devuelve el objeto limpio, o lanza 400 con el primer mensaje y su campo. */
export function parse(schema, body) {
  const r = schema.safeParse(body ?? {});
  if (r.success) return r.data;
  const issue = r.error.issues[0];
  throw httpError(400, issue.message && !issue.message.startsWith('Invalid') ? issue.message : 'Datos no válidos', issue.path?.[0]);
}
