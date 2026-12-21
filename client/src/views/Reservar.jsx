// Reserva online: calendario con cupos, personas, extras y datos. El total se recalcula en el servidor.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SEASONS, EXTRAS, MAX_PEOPLE_PER_BOOKING, seasonFor, quote } from '@shared/catalog.js';
import { api } from '../lib/api.js';
import { clp, fechaLarga, hoyISO, mesISO, capitalizar } from '../lib/format.js';
import { Stepper, Honeypot } from '../components/ui.jsx';
import { ArrowLeft, ArrowRight } from '../components/Icons.jsx';

const DOW = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const EXTRA_IMG = { kayak: '/img/kayak-aereo.webp', sup: '/img/sup.webp', tinaja: '/img/tinaja.webp' };
const FEW_LEFT = 30;

/** "kayak:2,sup:1" → { kayak: 2, sup: 1, tinaja: 0 } */
function parseExtras(str) {
  const out = { kayak: 0, sup: 0, tinaja: 0 };
  (str || '').split(',').forEach((pair) => {
    const [k, v] = pair.split(':');
    if (k in out) out[k] = Math.max(0, Math.min(k === 'tinaja' ? 1 : 10, parseInt(v, 10) || 0));
  });
  return out;
}

export default function Reservar() {
  const [params] = useSearchParams();
  const initialDate = params.get('date') || '';
  const [month, setMonth] = useState(() => {
    const d = initialDate ? new Date(initialDate + 'T12:00:00') : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [days, setDays] = useState({});
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(initialDate);
  const [adults, setAdults] = useState(Math.max(1, Number(params.get('adults')) || 2));
  const [kids, setKids] = useState(Number(params.get('kids')) || 0);
  const [babies, setBabies] = useState(Math.max(0, Number(params.get('babies')) || 0));
  const [extras, setExtras] = useState(() => parseExtras(params.get('extras')));
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '', giftcode: '', consent: false, marketing: false, website: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);

  // Si cambian los parámetros (p. ej. desde el asistente), actualizar el formulario.
  useEffect(() => {
    if (params.get('adults')) setAdults(Math.max(1, Number(params.get('adults')) || 1));
    if (params.has('kids')) setKids(Math.max(0, Number(params.get('kids')) || 0));
    if (params.has('babies')) setBabies(Math.max(0, Number(params.get('babies')) || 0));
    if (params.has('extras')) setExtras(parseExtras(params.get('extras')));
    if (params.get('date')) setDate(params.get('date'));
  }, [params]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api(`/availability?month=${mesISO(month)}`)
      .then((d) => alive && setDays(d.days))
      .catch(() => alive && setDays({}))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [month]);

  // Si la fecha elegida resulta cerrada, se limpia.
  useEffect(() => {
    if (date && days[date] && !days[date].open) setDate('');
  }, [days, date]);

  const people = adults + kids + babies;
  const cells = useMemo(() => {
    const offset = (month.getDay() + 6) % 7; // semana parte el lunes
    const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const list = Array.from({ length: offset }, (_, i) => ({ empty: true, key: 'e' + i }));
    for (let d = 1; d <= total; d++) {
      const iso = `${mesISO(month)}-${String(d).padStart(2, '0')}`;
      const info = days[iso];
      list.push({
        key: iso,
        d,
        iso,
        open: !!info?.open && info.left >= people,
        few: info?.open && info.left < FEW_LEFT,
        full: info?.open && info.left < people
      });
    }
    return list;
  }, [month, days, people]);

  const q = date ? quote({ date, adults, kids, babies, extras }) : null;
  const firstOfThisMonth = new Date();
  firstOfThisMonth.setDate(1);
  const canGoBack = month > new Date(firstOfThisMonth.getFullYear(), firstOfThisMonth.getMonth(), 1);
  const bind = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!date) return setError('Elige una fecha en el calendario.');
    if (!form.consent) return setError('Debes aceptar la política de privacidad.');
    setSending(true);
    try {
      const r = await api('/reservations', { method: 'POST', body: { date, adults, kids, babies, extras, ...form } });
      setDone(r);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <section className="wrap section" style={{ maxWidth: 760, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'var(--olive)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#10150a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>
        <h1 className="h2">¡Te esperamos!</h1>
        <p className="lead">
          Reserva <strong style={{ color: 'var(--ink)' }}>{done.code}</strong> para el {fechaLarga(done.date).toLowerCase()}. Quedó <strong>pendiente de confirmación</strong>: te enviamos el detalle y los datos de pago a tu correo.
        </p>
        <div className="ok-box" style={{ width: '100%', textAlign: 'left' }}>
          <div className="lines" style={{ borderTop: 0, paddingTop: 0 }}>
            {done.lines.map((l) => (
              <div key={l.label}>
                <span className="muted">{l.label}</span>
                <strong>{clp(l.amount)}</strong>
              </div>
            ))}
            {done.giftApplied > 0 && (
              <div>
                <span className="muted">Giftcard</span>
                <strong>−{clp(done.giftApplied)}</strong>
              </div>
            )}
            <div>
              <span>Total a pagar</span>
              <strong>{clp(done.toPay)}</strong>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          <Link className="btn btn-dark btn-lg" to="/">
            Volver al inicio
          </Link>
          <Link className="btn btn-ghost btn-lg" to="/giftcard">
            Regalar una giftcard
          </Link>
        </div>
      </section>
    );
  }

  const season = SEASONS[seasonFor(`${mesISO(month)}-01`)];
  return (
    <section className="wrap" style={{ padding: '56px 24px 96px' }}>
      <form className="booking" onSubmit={submit} noValidate>
        <div className="main">
          <div>
            <p className="eyebrow">Reserva online</p>
            <h1 className="h2">¿Cuándo vienes al parque?</h1>
          </div>
          <div className="box" aria-busy={loading}>
            <div className="cal-head">
              <button type="button" className="round" aria-label="Mes anterior" disabled={!canGoBack} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                <ArrowLeft />
              </button>
              <div>
                <p className="m">{capitalizar(month.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }))}</p>
                <p className="muted" style={{ fontSize: 13 }}>
                  {`${season.label} · ${season.daysLabel.toLowerCase()} · ${season.hours}`}
                </p>
              </div>
              <button type="button" className="round" aria-label="Mes siguiente" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                <ArrowRight />
              </button>
            </div>
            <div className="cal" role="group" aria-label="Días del mes">
              {DOW.map((d) => (
                <span className="dow" key={d}>
                  {d}
                </span>
              ))}
              {cells.map((c) =>
                c.empty ? (
                  <span key={c.key} />
                ) : (
                  <button
                    type="button"
                    className={`day ${c.few ? 'few' : ''}`}
                    disabled={!c.open}
                    aria-pressed={date === c.iso}
                    aria-label={`${fechaLarga(c.iso)}${c.open ? '' : ', no disponible'}`}
                    onClick={() => setDate(c.iso)}
                    key={c.key}
                  >
                    <b>{c.d}</b>
                    <small>{c.full ? 'completo' : c.few ? 'pocos cupos' : ''}</small>
                  </button>
                )
              )}
            </div>
            <div className="legend">
              <span>
                <i style={{ background: 'rgba(238,241,228,.15)' }} />
                Disponible
              </span>
              <span>
                <i style={{ background: 'var(--accent)' }} />
                Seleccionado
              </span>
              <span>
                <i style={{ border: '1px dashed #b9b39c' }} />
                Cerrado o completo
              </span>
            </div>
          </div>

          <div className="box" style={{ padding: '6px 26px' }}>
            <div className="stepper-row">
              <div>
                <p style={{ fontWeight: 800 }}>Adultos</p>
                <p className="muted" style={{ fontSize: 14 }}>
                  Entrada general
                </p>
              </div>
              <Stepper label="adultos" value={adults} onChange={setAdults} min={1} max={MAX_PEOPLE_PER_BOOKING} />
            </div>
            <div className="stepper-row">
              <div>
                <p style={{ fontWeight: 800 }}>Niños desde 3 años</p>
                <p className="muted" style={{ fontSize: 14 }}>
                  Entrada general
                </p>
              </div>
              <Stepper label="niños" value={kids} onChange={setKids} max={MAX_PEOPLE_PER_BOOKING} />
            </div>
            <div className="stepper-row">
              <div>
                <p style={{ fontWeight: 800 }}>Menores de 3 años</p>
                <p className="muted" style={{ fontSize: 14 }}>
                  Gratis
                </p>
              </div>
              <Stepper label="menores de 3 años" value={babies} onChange={setBabies} max={20} />
            </div>
          </div>
          {people > MAX_PEOPLE_PER_BOOKING && (
            <p className="error">
              Para más de {MAX_PEOPLE_PER_BOOKING} personas, <Link to="/empresas#cotizar">pide una cotización de grupo</Link>.
            </p>
          )}

          <div>
            <h2 className="h3" style={{ fontSize: 28, fontWeight: 400, marginBottom: 14 }}>
              Suma una experiencia
            </h2>
            <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              {EXTRAS.map((x) => {
                const tinajaTaken = x.id === 'tinaja' && date && days[date] && !days[date].tinaja;
                return (
                  <div className={`extra ${extras[x.id] ? 'on' : ''}`} key={x.id}>
                    <img src={EXTRA_IMG[x.id]} alt="" loading="lazy" />
                    <div className="in">
                      <div>
                        <p style={{ margin: 0, fontWeight: 800 }}>{x.name}</p>
                        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                          {clp(x.price)} · {x.unit}
                        </p>
                      </div>
                      {tinajaTaken ? (
                        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                          Ya reservada ese día
                        </p>
                      ) : (
                        <Stepper label={x.name} value={extras[x.id]} max={x.max} onChange={(v) => setExtras({ ...extras, [x.id]: v })} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside>
          <div className="summary on-dark">
            <p className="eyebrow" style={{ margin: 0 }}>
              Tu visita
            </p>
            <p className="date">{date ? fechaLarga(date) : 'Elige una fecha'}</p>
            {q && (
              <div className="lines">
                {q.lines.map((l) => (
                  <div key={l.label}>
                    <span>{l.label}</span>
                    <strong>{clp(l.amount)}</strong>
                  </div>
                ))}
              </div>
            )}
            <div className="total">
              <span style={{ fontWeight: 800 }}>Total</span>
              <strong>{clp(q?.total || 0)}</strong>
            </div>
            <label className="field">
              Nombre y apellido
              <input required autoComplete="name" value={form.name} onChange={bind('name')} />
            </label>
            <label className="field">
              Correo
              <input type="email" required autoComplete="email" value={form.email} onChange={bind('email')} />
            </label>
            <label className="field">
              Teléfono
              <input type="tel" required autoComplete="tel" placeholder="+56 9 ..." value={form.phone} onChange={bind('phone')} />
            </label>
            <label className="field">
              Código de giftcard (opcional)
              <input value={form.giftcode} onChange={bind('giftcode')} placeholder="GC-..." />
            </label>
            <label className="field">
              Comentarios (opcional)
              <textarea rows="2" value={form.notes} onChange={bind('notes')} />
            </label>
            <Honeypot value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
            <label className="check">
              <input type="checkbox" checked={form.consent} onChange={bind('consent')} />{' '}
              <span>
                Acepto la{' '}
                <Link to="/privacidad" style={{ color: 'var(--sand)' }}>
                  política de privacidad
                </Link>{' '}
                y el uso de mis datos para gestionar esta reserva.
              </span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.marketing} onChange={bind('marketing')} /> <span>Quiero recibir novedades y promociones (opcional).</span>
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn-accent btn-lg btn-block" disabled={sending || !date || people > MAX_PEOPLE_PER_BOOKING}>
              {sending ? 'Enviando…' : `Reservar · ${clp(q?.total || 0)}`}
            </button>
            <p className="muted" style={{ margin: 0, fontSize: 12 }}>
              La reserva queda pendiente hasta confirmar el pago (transferencia; Webpay/Flow listo para integrar). Hoy es {fechaLarga(hoyISO()).toLowerCase()}.
            </p>
          </div>
        </aside>
      </form>
    </section>
  );
}
