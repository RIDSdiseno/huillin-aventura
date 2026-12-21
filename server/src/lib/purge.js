// Retención de datos (Ley 21.719): solicitudes y derechos respondidos se eliminan a los 12 meses;
// las reservas se anonimizan 12 meses después de la fecha de visita.
const MONTHS = () => Number(process.env.RETENCION_MESES || 12);

function cutoffISO() {
  const d = new Date();
  d.setMonth(d.getMonth() - MONTHS());
  return d.toISOString().slice(0, 10);
}

export function purge(store) {
  const db = store.db;
  const cut = cutoffISO();
  let changed = 0;

  const leadsBefore = db.leads.length;
  db.leads = db.leads.filter((l) => l.createdAt.slice(0, 10) >= cut);
  changed += leadsBefore - db.leads.length;

  const rightsBefore = db.rights.length;
  db.rights = db.rights.filter((x) => x.status !== 'respondida' || x.createdAt.slice(0, 10) >= cut);
  changed += rightsBefore - db.rights.length;

  for (const r of db.reservations) {
    if (r.date < cut && r.name !== '(anonimizado)') {
      r.name = '(anonimizado)';
      r.email = '';
      r.phone = '';
      r.notes = '';
      if (r.consent) r.consent.ip = '';
      changed++;
    }
  }
  if (changed) {
    store.save();
    store.audit('purga_retencion', `${changed} registros`);
  }
  return changed;
}
