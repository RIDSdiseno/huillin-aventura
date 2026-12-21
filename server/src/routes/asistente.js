// Asistente "Huillín" con IA (Claude). Mismo código que la función de Netlify. Se activa con ANTHROPIC_API_KEY.
import { Router } from 'express';
import { limpiarMensajes, preguntarClaude } from '../../../shared/asistente-ia.js';

export function asistenteRoutes({ chatLimiter }) {
  const r = Router();
  r.get('/estado', (req, res) => res.json({ ia: Boolean(process.env.ANTHROPIC_API_KEY) }));
  r.post('/', chatLimiter, async (req, res) => {
    if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'ia_off' });
    const messages = limpiarMensajes(req.body?.messages);
    if (!messages) return res.status(400).json({ error: 'Mensaje no válido' });
    try {
      res.json(await preguntarClaude(messages, { apiKey: process.env.ANTHROPIC_API_KEY, model: process.env.ANTHROPIC_MODEL, baseUrl: process.env.ANTHROPIC_BASE_URL }));
    } catch (e) {
      console.error('[asistente]', e.message);
      res.status(502).json({ error: 'El huillín no pudo responder ahora. Escríbenos por WhatsApp al +56 9 9077 2835.' });
    }
  });
  return r;
}
