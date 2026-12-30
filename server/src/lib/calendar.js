// Google Calendar: crea y actualiza eventos de reservas.
// Requiere en Railway: GOOGLE_CALENDAR_ID y GOOGLE_SERVICE_ACCOUNT (JSON completo de la cuenta de servicio).
import { google } from 'googleapis';

const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID;
const SA_RAW = process.env.GOOGLE_SERVICE_ACCOUNT;

// colores de Google Calendar: 5=banana (pendiente), 2=sage (confirmada/asistio), 11=tomato (cancelada)
const COLOR = { pendiente: '5', confirmada: '2', asistio: '2', cancelada: '11' };

function getClient() {
  if (!CALENDAR_ID || !SA_RAW) return null;
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(SA_RAW),
      scopes: ['https://www.googleapis.com/auth/calendar']
    });
    return google.calendar({ version: 'v3', auth });
  } catch (e) {
    console.error('[calendar] credenciales inválidas:', e.message);
    return null;
  }
}

function buildEvent(rec) {
  const extras = [];
  if (rec.extras?.kayak > 0) extras.push(`Kayak ×${rec.extras.kayak}`);
  if (rec.extras?.sup > 0) extras.push(`SUP ×${rec.extras.sup}`);
  if (rec.extras?.tinaja > 0) extras.push('Tinaja');

  const personas =
    `${rec.adults} adulto${rec.adults !== 1 ? 's' : ''}` +
    (rec.kids > 0 ? `, ${rec.kids} niño${rec.kids !== 1 ? 's' : ''}` : '') +
    (rec.babies > 0 ? `, ${rec.babies} bebé${rec.babies !== 1 ? 's' : ''}` : '');

  const label = { pendiente: '⏳', confirmada: '✅', asistio: '✅', cancelada: '❌' }[rec.status] || '';

  const lines = [
    `Código: ${rec.code}`,
    `Estado: ${rec.status}`,
    `Personas: ${personas}`,
    extras.length ? `Extras: ${extras.join(', ')}` : '',
    `Total: $${(rec.total ?? 0).toLocaleString('es-CL')}`,
    rec.toPay > 0 ? `Por pagar: $${rec.toPay.toLocaleString('es-CL')}` : 'Pagado con giftcard',
    '',
    `Nombre: ${rec.name}`,
    `Email: ${rec.email}`,
    `Teléfono: ${rec.phone}`,
    rec.notes ? `Notas: ${rec.notes}` : ''
  ].filter(Boolean).join('\n');

  return {
    summary: `${label} Reserva #${rec.code} — ${rec.name}`,
    location: 'Parque Huillín Aventura, Río Maullín, Región de Los Lagos, Chile',
    description: lines,
    start: { date: rec.date },
    end: { date: rec.date },
    colorId: COLOR[rec.status] ?? '5'
  };
}

export async function calendarCreate(rec) {
  const cal = getClient();
  if (!cal) return null;
  try {
    const res = await cal.events.insert({ calendarId: CALENDAR_ID, requestBody: buildEvent(rec) });
    return res.data.id ?? null;
  } catch (e) {
    console.error('[calendar] error al crear evento:', e.message);
    return null;
  }
}

export async function calendarUpdate(rec) {
  const cal = getClient();
  if (!cal || !rec.calEventId) return;
  try {
    await cal.events.update({ calendarId: CALENDAR_ID, eventId: rec.calEventId, requestBody: buildEvent(rec) });
  } catch (e) {
    console.error('[calendar] error al actualizar evento:', e.message);
  }
}

export async function calendarDelete(rec) {
  const cal = getClient();
  if (!cal || !rec.calEventId) return;
  const eventId = rec.calEventId;
  rec.calEventId = null; // limpiar siempre, aunque el delete falle
  try {
    await cal.events.delete({ calendarId: CALENDAR_ID, eventId });
  } catch (e) {
    if (e?.status !== 404 && e?.code !== 404) {
      console.error('[calendar] error al eliminar evento:', e.message);
    }
  }
}
