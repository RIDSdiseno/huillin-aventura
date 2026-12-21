// Conocimiento del asistente "Huillín" + reglas de recomendación.
// Se usa en el navegador (modo guiado, sin costo) y en el servidor (IA con Claude).
import { SEASONS, EXTRAS, GIFT_PACKS, MAX_PEOPLE_PER_BOOKING, quote } from './catalog.js';

export const PARQUE = {
  nombre: 'Parque Huillín Aventura',
  ubicacion: 'Reserva Saltos del Maullín, Las Quemas, El Tepual, Región de Los Lagos. A 5 minutos del aeropuerto El Tepual, 24 km de Puerto Montt y 21 km de Puerto Varas.',
  horario: 'Temporada alta (noviembre a febrero): jueves a domingo de 11:00 a 19:00. Temporada baja (marzo a octubre): 10:00 a 18:00, en base a reserva.',
  incluye: 'La entrada incluye el sendero del Huillín (1,8 km junto al río, con miradores y puente colgante), zona de juegos (tirolesa, muro de boulder, slackline), zona de baño en el río, picnic con mesones bajo los árboles (sin fuego) y acceso a la cafetería. Paseo a caballo guiado para niñas y niños.',
  ninos: 'Menores de 3 años entran gratis. Desde los 3 años pagan entrada general.',
  grupos: 'Grupos de más de 30 personas, colegios, scouts y empresas cotizan aparte (página Empresas): programas de bienestar con franquicia SENCE vía OTEC, salidas pedagógicas y campamentos.',
  contacto: 'WhatsApp +56 9 9077 2835 · reserva@huillinaventura.cl',
  quienes: 'Parque Huillín Aventura: naturaleza que inspira, aventura que transforma. Turismo rural sustentable, deporte, educación ambiental y bienestar en el Santuario de la Naturaleza Río Maullín, Región de Los Lagos (Puerto Varas, Chile). Nació en 2018 como Maullín Kids (fondo Capital Abeja de Sercotec), abrió al público en 2020 y hoy apunta al turismo de naturaleza y programas wellness.',
  experiencias: 'Experiencias Wellness: eventos corporativos y team building (bienestar laboral, salud mental, conexión con la naturaleza, jornadas fuera de oficina). Incluye uso exclusivo de instalaciones, alimentación y coffee break, actividades con guías y monitores, dinámicas de team building, senderismo, kayak y stand up paddle, fogón y espacios de encuentro; media jornada o jornada completa. Se cotiza por WhatsApp +56 9 9077 2835.'
};

const clp = (n) => '$' + Number(n).toLocaleString('es-CL');

/** Texto de contexto con datos reales para la IA (y para respuestas del modo guiado). */
export function contexto() {
  const MES = { alta: 'noviembre a febrero', baja: 'marzo a octubre' };
  const temporadas = Object.entries(SEASONS).map(([k, s]) => `- ${s.label} (${MES[k] || ''}, ${s.daysLabel}, ${s.hours}): entrada ${clp(s.price)} por persona`).join('\n');
  const extras = EXTRAS.map((e) => `- ${e.name}: ${clp(e.price)} ${e.unit}. ${e.desc}`).join('\n');
  const gifts = GIFT_PACKS.map((g) => `- ${g.name}: ${g.perPerson ? `${clp(g.perPerson)} por persona, para ${g.people} personas (total ${clp(g.amount)})` : clp(g.amount)} (${g.includes.join(', ')})`).join('\n');
  return [
    `${PARQUE.nombre}. ${PARQUE.ubicacion}`,
    `Quiénes somos: ${PARQUE.quienes}`,
    `${PARQUE.experiencias}`,
    `Horario: ${PARQUE.horario}`,
    `Qué incluye la entrada: ${PARQUE.incluye}`,
    `Tarifas de entrada:\n${temporadas}`,
    `Niños: ${PARQUE.ninos}`,
    `Extras que se agregan a la reserva:\n${extras}\nLa tinaja es una sola por día (reservar con anticipación).`,
    `Giftcards:\n${gifts}\nTambién monto libre desde $10.000. Válidas 12 meses.`,
    `Reservas online de hasta ${MAX_PEOPLE_PER_BOOKING} personas. ${PARQUE.grupos}`,
    `Contacto: ${PARQUE.contacto}`
  ].join('\n\n');
}

/**
 * Recomienda un plan según quién viene y qué le gusta.
 * gustos: subconjunto de ['kayak','sup','tinaja','caminar']
 */
export function recomendar({ adults = 2, kids = 0, babies = 0, gustos = [], date = '' }) {
  const personas = adults + kids;                    // los bebés no reman
  const extras = { kayak: 0, sup: 0, tinaja: 0 };
  const notas = [];
  if (gustos.includes('kayak')) { extras.kayak = Math.max(1, Math.min(10, Math.ceil(personas / 2))); notas.push(`${extras.kayak} kayak doble${extras.kayak > 1 ? 's' : ''} para que remen todos en la laguna.`); }
  if (gustos.includes('sup')) { extras.sup = Math.max(1, Math.min(10, gustos.includes('kayak') ? Math.ceil(personas / 3) : Math.min(personas, 4))); notas.push(`${extras.sup} tabla${extras.sup > 1 ? 's' : ''} de stand up paddle (aguas tranquilas, para todos los niveles).`); }
  if (gustos.includes('tinaja')) {
    extras.tinaja = 1;
    notas.push(personas + babies > 6 ? 'La tinaja es para hasta 6 personas: pueden turnarse. Hay una sola por día, conviene reservar pronto.' : 'Tinaja caliente full day frente al bosque: hay una sola por día, conviene reservar pronto.');
  }
  if (gustos.includes('caminar') || notas.length === 0) notas.push('Recorran el sendero del Huillín (1,8 km) con el puente colgante y hagan picnic junto al río: viene incluido en la entrada.');
  if (kids > 0) notas.push('Las niñas y niños tienen zona de juegos, tirolesa y paseo a caballo guiado incluidos.');
  if (babies > 0) notas.push('Menores de 3 años no pagan.');
  const q = quote({ date: date || null, adults, kids, babies, extras });
  const grupo = personas > 30;
  return { extras, notas, total: q.total, lines: q.lines, grupo };
}

/** Respuesta rápida por palabras clave (cuando no hay IA). Devuelve null si no sabe. */
export function responderFAQ(texto) {
  const t = texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const has = (...w) => w.some((x) => t.includes(x));
  const alta = SEASONS.alta?.price ?? Object.values(SEASONS)[0].price;
  const baja = SEASONS.baja?.price ?? Object.values(SEASONS)[1]?.price;
  if (has('giftcard', 'regalo', 'regalar', 'gift')) return `Giftcards: ${GIFT_PACKS.map((g) => `${g.name} ${g.perPerson ? `${clp(g.perPerson)} p/p (${g.people} personas)` : clp(g.amount)}`).join(' · ')}. También monto libre desde $10.000. Duran 12 meses.`;
  if (has('precio', 'cuesta', 'valor', 'tarifa', 'cuanto sale', 'cobran', 'entrada')) return `La entrada cuesta ${clp(alta)} por persona en temporada alta (nov–feb) y ${clp(baja)} en temporada baja. Menores de 3 años gratis. Extras: kayak doble ${clp(5000)}, stand up paddle ${clp(4000)} y tinaja caliente ${clp(60000)} (hasta 6 personas).`;
  if (has('horario', 'hora', 'abren', 'abierto', 'cierran', 'dias')) return PARQUE.horario;
  if (has('llegar', 'direccion', 'ubicacion', 'donde', 'aeropuerto', 'puerto montt', 'puerto varas', 'mapa')) return PARQUE.ubicacion + ' En la sección "Cómo llegar" tienes el mapa.';
  if (has('nino', 'guagua', 'bebe', 'hijo', 'hija', 'menor')) return PARQUE.ninos + ' Hay zona de juegos, tirolesa y paseo a caballo guiado para ellos.';
  if (has('tinaja', 'hot tub', 'agua caliente')) return `La tinaja caliente cuesta ${clp(60000)} el día completo, para hasta 6 personas, frente al bosque. Hay una sola por día: conviene reservarla con anticipación.`;
  if (has('kayak', 'remar', 'paddle', 'sup', 'tabla')) return `Kayak doble ${clp(5000)} por kayak y stand up paddle ${clp(4000)} por tabla, en la laguna, con chaleco salvavidas. Se agregan al reservar.`;
  if (has('asado', 'parrilla', 'fuego', 'comida', 'picnic', 'comer', 'cafeteria')) return 'Pueden traer su picnic: hay mesones bajo los árboles, pero no se permite hacer fuego ni asados. También hay cafetería con productos locales.';
  if (has('team building', 'corporativ', 'wellness', 'bienestar laboral', 'jornada')) return PARQUE.experiencias;
  if (has('empresa', 'colegio', 'scout', 'grupo', 'sence', 'curso')) return PARQUE.grupos;
  if (has('mascota', 'perro', 'gato')) return 'Para consultas sobre mascotas, escríbenos por WhatsApp al +56 9 9077 2835 y te confirmamos.';
  if (has('lluvia', 'llueve', 'clima')) return 'El parque funciona con lluvia suave; si el clima es muy malo, escríbenos por WhatsApp para reagendar.';
  if (has('pagar', 'pago', 'tarjeta', 'transferencia')) return 'Al reservar te enviamos los datos de pago por correo y confirmamos tu reserva cuando se acredita.';
  if (has('contacto', 'whatsapp', 'telefono', 'correo', 'email')) return PARQUE.contacto;
  return null;
}

export const SYSTEM_PROMPT = `Eres "el Huillín", el asistente virtual del ${PARQUE.nombre} en Chile. Hablas en español de Chile, cálido, breve y concreto (máximo 4 oraciones), con algo de cariño por la naturaleza.
Tu objetivo: ayudar a la persona a elegir la mejor experiencia y a reservar.
Reglas:
- Usa SOLO los datos de abajo. Si no sabes algo, dilo y sugiere escribir por WhatsApp al +56 9 9077 2835. Nunca inventes precios, horarios ni servicios.
- Pregunta lo necesario (con quién viene, cuántos adultos y niños, qué les gusta, fecha) antes de recomendar.
- Cuando tengas suficiente información para una reserva, agrega AL FINAL una línea exacta con este formato (sin explicarla):
[[RESERVA adults=2 kids=1 babies=0 kayak=1 sup=0 tinaja=0 date=AAAA-MM-DD]]
  (date puede ir vacío: date=). Grupos de más de 30 personas, colegios o empresas: deriva a la página Empresas en vez de la línea de reserva.
- Cantidades (obligatorio, revisa antes de responder):
  * Kayak doble = 2 personas por kayak. Kayaks = personas que reman dividido en 2, redondeando hacia arriba (2 personas = 1 kayak, 3 = 2, 4 = 2, 5 = 3, 6 = 3). Si no dicen cuántos reman, asume que reman todos los adultos y niños (no los menores de 3 años).
  * Stand up paddle = 1 persona por tabla.
  * Menores de 3 años: no pagan entrada y no reman.
  * Tinaja: máximo 1 por día, para hasta 6 personas.
  * Si dicen "niños" sin edades, asume que tienen 3 años o más y aclara en una frase que los menores de 3 no pagan.
- NO calcules ni escribas el total ni sumas: menciona cantidades y precios unitarios. El sitio muestra automáticamente, junto a tu respuesta, el detalle y el total exacto calculados por el sistema (por eso siempre incluye la línea RESERVA cuando ya sabes cuántos vienen).
- Si la persona cambia algo (más gente, otra fecha, otro extra), vuelve a enviar la línea RESERVA actualizada.
- Escribe texto plano, sin markdown ni asteriscos.
- No pidas datos personales (nombre, correo, teléfono): esos se ingresan en el formulario de reserva.

Datos del parque:
`;
