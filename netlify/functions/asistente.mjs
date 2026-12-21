// Función de Netlify para el asistente "Huillín" (versión estática/demo publicada en Netlify).
// Se activa al definir ANTHROPIC_API_KEY en Netlify → Project configuration → Environment variables.
// Usa el mismo código compartido que el servidor Express (/shared/asistente-ia.js).
import { limpiarMensajes, preguntarClaude } from '../../shared/asistente-ia.js';

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  const key = process.env.ANTHROPIC_API_KEY;
  const url = new URL(req.url);
  if (req.method === 'GET' && url.pathname.endsWith('/estado')) return json(200, { ia: Boolean(key) });
  if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
  if (req.headers.get('x-requested-with') !== 'fetch') return json(403, { error: 'Solicitud no permitida' });
  if (!key) return json(503, { error: 'ia_off' });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: 'JSON no válido' }); }
  const messages = limpiarMensajes(body?.messages);
  if (!messages) return json(400, { error: 'Mensaje no válido' });
  try {
    return json(200, await preguntarClaude(messages, { apiKey: key, model: process.env.ANTHROPIC_MODEL, baseUrl: process.env.ANTHROPIC_BASE_URL }));
  } catch (e) {
    console.error('[asistente]', e.message);
    return json(502, { error: 'El huillín no pudo responder ahora. Escríbenos por WhatsApp al +56 9 9077 2835.' });
  }
};
