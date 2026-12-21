// Formatos en español de Chile.
export const clp = (n) => '$' + Number(n || 0).toLocaleString('es-CL');

/** "2026-12-24" → "Jueves, 24 de diciembre" */
export function fechaLarga(iso) {
  if (!iso) return '';
  const t = new Date(iso + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Hoy en hora local, formato AAAA-MM-DD */
export function hoyISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Date → "AAAA-MM" */
export const mesISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const capitalizar = (t) => t.charAt(0).toUpperCase() + t.slice(1);
