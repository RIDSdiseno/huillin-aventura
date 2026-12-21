// Llamada a Claude (Anthropic) para el asistente "Huillín". La usan el servidor Express
// y la función de Netlify. Solo corre si existe ANTHROPIC_API_KEY. No guarda conversaciones.
import { SYSTEM_PROMPT, contexto } from './asistente.js';
import { quote } from './catalog.js';

const MAX_TURNS = 12;
const MAX_CHARS = 600;

export function limpiarMensajes(raw) {
  if (!Array.isArray(raw)) return null;
  const msgs = raw.slice(-MAX_TURNS)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();   // la API exige partir con el usuario
  return msgs.length ? msgs : null;
}

const limpiarFormato = (t) => (t || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/gm, '').trim();

export function parseAccion(texto) {
  const m = /\[\[RESERVA([^\]]*)\]\]/.exec(texto || '');
  if (!m) return { reply: limpiarFormato(texto), action: null };
  const a = {};
  for (const kv of m[1].trim().split(/\s+/)) {
    const [k, v = ''] = kv.split('=');
    if (['adults', 'kids', 'babies', 'kayak', 'sup', 'tinaja'].includes(k)) a[k] = Math.max(0, Math.min(40, parseInt(v, 10) || 0));
    if (k === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v)) a.date = v;
  }
  a.adults = Math.max(1, a.adults || 1);
  a.tinaja = Math.min(1, a.tinaja || 0);                         // una tinaja por día
  // total exacto calculado por el sistema (no por la IA)
  const q = quote({ date: a.date || null, adults: a.adults, kids: a.kids || 0, babies: a.babies || 0, extras: { kayak: a.kayak || 0, sup: a.sup || 0, tinaja: a.tinaja } });
  return { reply: limpiarFormato(texto.replace(m[0], '')), action: a, quote: { lines: q.lines, total: q.total, season: q.season } };
}

export async function preguntarClaude(messages, { apiKey, model, baseUrl } = {}) {
  const base = (baseUrl || 'https://api.anthropic.com').replace(/\/$/, '');
  const res = await fetch(`${base}/v1/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: model || 'claude-haiku-5-5', max_tokens: 700, thinking: { type: 'disabled' }, system: SYSTEM_PROMPT + contexto(), messages }),
    signal: AbortSignal.timeout(25000)
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
  return parseAccion(text);
}
