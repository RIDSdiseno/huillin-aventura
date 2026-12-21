// Catálogo único de precios y reglas — lo usan cliente y servidor.
// El servidor SIEMPRE recalcula el total con este archivo (el cliente solo muestra).
// Tarifas verificadas en huillinaventura.cl (nov-2026). Lo marcado "PROPUESTA" es editable.

export const SEASONS = {
  alta: {
    label: 'Temporada alta',
    months: [11, 12, 1, 2], // noviembre a febrero
    price: 8000,
    hours: '11:00 a 19:00 hrs.',
    days: [4, 5, 6, 0], // jueves a domingo (0 = domingo)
    daysLabel: 'Jueves a domingo'
  },
  baja: {
    label: 'Temporada baja',
    months: [3, 4, 5, 6, 7, 8, 9, 10], // marzo a octubre
    price: 7000,
    hours: '10:00 a 18:00 hrs.',
    days: [0, 1, 2, 3, 4, 5, 6],
    daysLabel: 'Todos los días, en base a reserva'
  }
};

export const EXTRAS = [
  { id: 'kayak', name: 'Kayak doble', unit: 'por kayak', price: 5000, max: 10, desc: 'Laguna Los Arrayanes, con chaleco salvavidas.' },
  { id: 'sup', name: 'Stand up paddle', unit: 'por tabla', price: 4000, max: 10, desc: 'Tablas para todos los niveles, en aguas tranquilas.' },
  { id: 'tinaja', name: 'Tinaja caliente', unit: 'full day · hasta 6 personas', price: 60000, max: 1, desc: 'Agua caliente a leña frente al bosque nativo.' }
];

// PROPUESTA: cupos y stock diarios (el sitio actual dice "cupos diarios limitados" sin cifra).
export const DAILY_CAPACITY = 150;
export const TINAJAS_PER_DAY = 1;
export const MAX_PEOPLE_PER_BOOKING = 40; // grupos más grandes → formulario empresas/colegios

// Giftcards informadas por el parque (dic 2026). Los packs Wellness tienen precio por persona y son para 4 personas.
export const GIFT_PACKS = [
  { id: 'duo', name: 'Dúo Naturaleza', includes: ['Entradas para 2 personas', 'Kayak o stand up paddle', 'Pizza artesanal y bebestible'], amount: 35000 },
  { id: 'familia', name: 'Pack Familiar', includes: ['Entradas para 4 personas', 'Kayak o stand up paddle', 'Pizza artesanal y bebestible'], amount: 60000 },
  { id: 'campamento', name: 'Experiencia campamento de verano', includes: ['Campamento de verano en el parque'], amount: 180000 },
  { id: 'wellness', name: 'Wellness para 4 personas', includes: ['Desayuno', 'Sendero', 'Almuerzo', 'Kayak o stand up paddle', 'Once sureña', 'Tinaja caliente'], perPerson: 70000, people: 4, amount: 280000 },
  { id: 'wellness-noches', name: 'Wellness + 2 noches en Saltos del Maullín', includes: ['Desayuno', 'Sendero', 'Almuerzo', 'Kayak o stand up paddle', 'Once sureña', 'Tinaja caliente', '2 noches en Saltos del Maullín'], perPerson: 250000, people: 4, amount: 1000000 }
];
export const GIFT_MIN = 10000;
export const GIFT_MAX = 500000;
export const GIFT_VALID_MONTHS = 12;
export const GIFT_DESIGNS = [
  { id: 'rio', name: 'Río Maullín' },
  { id: 'bosque', name: 'Bosque nativo' },
  { id: 'huillin', name: 'El huillín' }
];

export function seasonFor(dateStr) {
  const m = Number(String(dateStr || '').slice(5, 7)) || new Date().getMonth() + 1;   // sin fecha: temporada de hoy
  return SEASONS.alta.months.includes(m) ? 'alta' : 'baja';
}

export function isOpenDay(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  if (Number.isNaN(d.getTime())) return false;
  return SEASONS[seasonFor(dateStr)].days.includes(d.getDay());
}

/** Calcula el total de una reserva. extras = { kayak: n, sup: n, tinaja: n } */
export function quote({ date, adults = 0, kids = 0, babies = 0, extras = {} }) {
  const season = SEASONS[seasonFor(date)];
  const paying = Number(adults) + Number(kids);
  const lines = [];
  if (paying > 0) lines.push({ label: `Entrada general × ${paying}`, amount: paying * season.price });
  if (babies > 0) lines.push({ label: `Menores de 3 años × ${babies}`, amount: 0 });
  for (const ex of EXTRAS) {
    const n = Number(extras[ex.id] || 0);
    if (n > 0) lines.push({ label: `${ex.name} × ${n}`, amount: n * ex.price });
  }
  const total = lines.reduce((s, l) => s + l.amount, 0);
  return { season: seasonFor(date), unitPrice: season.price, lines, total };
}
