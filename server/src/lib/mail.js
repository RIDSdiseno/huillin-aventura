// Correos con nodemailer. Sin SMTP configurado, no envía nada y solo avisa en consola (sin datos personales).
import nodemailer from 'nodemailer';
import { clp } from './util.js';

let transport = null;
if (process.env.SMTP_HOST) {
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === '1',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });
}

const FROM = () => process.env.MAIL_FROM || 'Parque Huillín Aventura <reserva@huillinaventura.cl>';
const PARK = () => process.env.MAIL_PARQUE || 'reserva@huillinaventura.cl';
const PAYMENT = () => process.env.DATOS_PAGO || 'Te enviaremos los datos de transferencia en un próximo correo.';

async function send(to, subject, text) {
  if (!transport) {
    console.log(`[correo no enviado: falta SMTP] ${subject}`);
    return;
  }
  try {
    await transport.sendMail({ from: FROM(), to, subject, text });
  } catch (e) {
    console.error('[correo] error al enviar:', e.message);
  }
}

const lines = (ls) => ls.map((l) => `  ${l.label}: ${clp(l.amount)}`).join('\n');

export const mail = {
  reservation(r) {
    send(
      r.email,
      `Reserva ${r.code} recibida · Parque Huillín Aventura`,
      `Hola ${r.name.split(' ')[0]}:\n\nRecibimos tu reserva ${r.code} para el ${r.date}. Queda pendiente hasta confirmar el pago.\n\n${lines(r.lines)}\n${r.giftApplied ? `  Giftcard: -${clp(r.giftApplied)}\n` : ''}  Total a pagar: ${clp(r.toPay)}\n\n${PAYMENT()}\n\n¡Te esperamos!\nParque Huillín Aventura`
    );
    send(PARK(), `Nueva reserva ${r.code} · ${r.date}`, `Reserva ${r.code} para el ${r.date}: ${r.adults} adultos, ${r.kids} niños, ${r.babies} menores de 3. Total a pagar ${clp(r.toPay)}. Ver en /admin.`);
  },
  giftcard(g) {
    send(
      g.buyerEmail,
      `Giftcard ${g.code} · Parque Huillín Aventura`,
      `Hola ${g.buyerName.split(' ')[0]}:\n\nCreaste la giftcard ${g.code} (${g.packName}) por ${clp(g.amount)} para ${g.to}. Queda pendiente de pago; al confirmarse la activamos${g.recipientEmail ? ` y la enviamos a ${g.recipientEmail}` : ''}.\n\n${PAYMENT()}\n\nParque Huillín Aventura`
    );
    send(PARK(), `Nueva giftcard ${g.code}`, `Giftcard ${g.code} (${g.packName}) por ${clp(g.amount)}, pendiente de pago. Ver en /admin.`);
  },
  lead(l) {
    send(PARK(), `Solicitud de empresa ${l.id} · ${l.kind}`, `Nueva solicitud ${l.id} (${l.kind}) de ${l.company || 'sin empresa'}. Ver en /admin.`);
  },
  rights(r) {
    send(r.email, `Solicitud ${r.ticket} recibida · Parque Huillín Aventura`, `Recibimos tu solicitud de ${r.right} con el número ${r.ticket}. Te responderemos dentro de los plazos legales.\n\nParque Huillín Aventura`);
    send(PARK(), `Solicitud de derechos ${r.ticket}`, `Nueva solicitud de derechos (${r.right}) ${r.ticket}. Ver en /admin.`);
  }
};
