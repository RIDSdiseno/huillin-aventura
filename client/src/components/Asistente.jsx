// Asistente "Huillín": modo guiado (sin costo, en el navegador) + IA con Claude si el servidor tiene ANTHROPIC_API_KEY.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OtterFace from './OtterFace.jsx';
import { recomendar, responderFAQ } from '@shared/asistente.js';
import { clp, hoyISO } from '../lib/format.js';

const ENDPOINT = '/api/asistente';
const GUSTOS = [
  { id: 'kayak', label: 'Remar en kayak' },
  { id: 'sup', label: 'Stand up paddle' },
  { id: 'tinaja', label: 'Tinaja caliente' },
  { id: 'caminar', label: 'Sendero y picnic' }
];
const PLAN_INICIAL = { adults: 2, kids: 0, babies: 0, gustos: [], date: '' };
const NO_SE = 'Esa no la sé con seguridad. Escríbenos por WhatsApp al +56 9 9077 2835 y te responden altiro. ¿Te ayudo a armar tu visita?';

/** Abre el asistente desde cualquier parte del sitio. */
export function abrirAsistente() {
  window.dispatchEvent(new Event('abrir-asistente'));
}

export default function Asistente() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [ia, setIa] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [step, setStep] = useState('inicio');
  const [plan, setPlan] = useState(PLAN_INICIAL);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const history = useRef([]); // conversación para la IA

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('abrir-asistente', onOpen);
    // ¿El servidor tiene IA activa? (en Netlify responde la función; en la demo sin función queda en modo guiado)
    fetch(`${ENDPOINT}/estado`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setIa(d != null && !!d.ia))
      .catch(() => setIa(false));
    return () => window.removeEventListener('abrir-asistente', onOpen);
  }, []);

  useEffect(() => {
    if (open && msgs.length === 0) bot('¡Hola! Soy el huillín del parque. Te ayudo a armar tu día perfecto. ¿Con quién vienes?', 'inicio');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, step, typing]);

  function bot(text, next, extra = {}) {
    setMsgs((m) => [...m, { from: 'bot', text, ...extra }]);
    if (next) setStep(next);
  }
  function user(text) {
    setMsgs((m) => [...m, { from: 'user', text }]);
  }

  function elegirGrupo(kind, label) {
    user(label);
    if (kind === 'grupo') {
      bot('¡Qué entretenido! Para colegios, empresas y grupos de más de 30 personas armamos un programa a medida (con opción SENCE para empresas).', 'grupo');
      return;
    }
    if (kind === 'pregunta') {
      bot('Claro, escríbeme tu pregunta aquí abajo.', 'libre');
      return;
    }
    const base = kind === 'familia' ? { adults: 2, kids: 2, babies: 0 } : kind === 'pareja' ? { adults: 2, kids: 0, babies: 0 } : { adults: 4, kids: 0, babies: 0 };
    setPlan((p) => ({ ...p, ...base }));
    bot('¿Cuántos vienen? Ajusta los números y toca "Listo".', 'personas');
  }

  function listoPersonas() {
    user(
      `${plan.adults} adulto${plan.adults > 1 ? 's' : ''}` +
        (plan.kids ? `, ${plan.kids} niño${plan.kids > 1 ? 's' : ''}` : '') +
        (plan.babies ? `, ${plan.babies} menor${plan.babies > 1 ? 'es' : ''} de 3` : '')
    );
    if (plan.adults + plan.kids > 30) {
      bot('Para grupos de más de 30 personas te conviene una cotización especial con descuento.', 'grupo');
      return;
    }
    bot('¿Qué les gustaría hacer? Puedes elegir varias.', 'gustos');
  }

  function listoGustos() {
    user(plan.gustos.length ? plan.gustos.map((g) => GUSTOS.find((x) => x.id === g).label).join(', ') : 'Lo que me recomiendes');
    bot('¿Ya tienen fecha? Si no, no importa.', 'fecha');
  }

  function elegirFecha(date) {
    const p = { ...plan, date };
    setPlan(p);
    user(date ? new Date(date + 'T12:00:00').toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Aún no tenemos fecha');
    bot('¡Listo! Esto es lo que te recomiendo:', 'fin', { card: { ...recomendar(p), plan: p } });
  }

  function irAReservar(a) {
    const q = new URLSearchParams();
    if (a.date) q.set('date', a.date);
    q.set('adults', a.adults);
    q.set('kids', a.kids || 0);
    q.set('babies', a.babies || 0);
    const extras = ['kayak', 'sup', 'tinaja']
      .filter((k) => (a.extras ? a.extras[k] : a[k]) > 0)
      .map((k) => `${k}:${a.extras ? a.extras[k] : a[k]}`)
      .join(',');
    if (extras) q.set('extras', extras);
    setOpen(false);
    navigate(`/reservar?${q}`);
  }

  async function enviar(e) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || typing) return;
    setInput('');
    user(text);
    if (!ia) return responderLocal(text);
    history.current.push({ role: 'user', content: text });
    setTyping(true);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
        body: JSON.stringify({ messages: history.current })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'error');
      history.current.push({ role: 'assistant', content: data.reply });
      bot(data.reply, step === 'inicio' ? 'libre' : step, data.action ? { action: data.action, quote: data.quote } : {});
    } catch {
      responderLocal(text);
    } finally {
      setTyping(false);
    }
  }

  function responderLocal(text) {
    const r = responderFAQ(text);
    bot(r || NO_SE, r ? step : 'inicio');
  }

  const contador = (key, label, min = 0) => (
    <div className="as-step">
      <span>{label}</span>
      <div>
        <button type="button" onClick={() => setPlan((p) => ({ ...p, [key]: Math.max(min, p[key] - 1) }))} aria-label={`Menos ${label}`}>
          −
        </button>
        <b>{plan[key]}</b>
        <button type="button" onClick={() => setPlan((p) => ({ ...p, [key]: Math.min(40, p[key] + 1) }))} aria-label={`Más ${label}`}>
          +
        </button>
      </div>
    </div>
  );

  const Lineas = ({ lines, total }) => (
    <>
      <div className="as-lines">
        {lines.map((l) => (
          <div key={l.label}>
            <span>{l.label}</span>
            <span>{clp(l.amount)}</span>
          </div>
        ))}
      </div>
      <div className="as-total">
        <span>Total estimado</span>
        <strong>{clp(total)}</strong>
      </div>
    </>
  );

  return (
    <>
      <button type="button" className={`fc fc-asist ${open ? 'hide' : ''}`} onClick={() => setOpen(true)} aria-label="Abrir asistente: el huillín te ayuda a elegir y reservar">
        <span className="fc-asist-face">
          <OtterFace />
        </span>
        <span className="fc-asist-label">¿Te ayudo?</span>
      </button>
      {open && (
        <div className="asist" role="dialog" aria-label="Asistente del parque: el huillín">
          <header className="asist-top">
            <span className="asist-av">
              <OtterFace />
            </span>
            <div>
              <strong>Huillín</strong>
              <small>{ia ? 'Asistente con IA · responde al tiro' : 'Asistente del parque'}</small>
            </div>
            <button type="button" className="asist-x" onClick={() => setOpen(false)} aria-label="Cerrar asistente">
              ×
            </button>
          </header>
          <div className="asist-list" ref={listRef} aria-live="polite">
            {msgs.map((m, i) => (
              <div className={`as-msg ${m.from}`} key={i}>
                {m.from === 'bot' && (
                  <span className="as-av">
                    <OtterFace />
                  </span>
                )}
                <div className="as-bub">
                  <p>{m.text}</p>
                  {m.card && (
                    <div className="as-card">
                      <ul>
                        {m.card.notas.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                      <Lineas lines={m.card.lines} total={m.card.total} />
                      {!m.card.plan.date && <small>Calculado con la tarifa de hoy; cambia según la temporada de tu fecha.</small>}
                      <button type="button" className="btn btn-accent" onClick={() => irAReservar({ ...m.card.plan, extras: m.card.extras })}>
                        Reservar con esto →
                      </button>
                    </div>
                  )}
                  {m.action && m.quote && (
                    <div className="as-card">
                      <Lineas lines={m.quote.lines} total={m.quote.total} />
                      <small>{m.action.date ? `Temporada ${m.quote.season} según tu fecha.` : 'Calculado con la tarifa de hoy; cambia según la temporada de tu fecha.'}</small>
                      <button type="button" className="btn btn-accent" onClick={() => irAReservar(m.action)}>
                        Reservar con esto →
                      </button>
                    </div>
                  )}
                  {m.action && !m.quote && (
                    <button type="button" className="btn btn-accent as-act" onClick={() => irAReservar(m.action)}>
                      Reservar con esto →
                    </button>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="as-msg bot">
                <span className="as-av">
                  <OtterFace />
                </span>
                <div className="as-bub as-typing">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}
            {step === 'inicio' && (
              <div className="as-chips">
                <button type="button" onClick={() => elegirGrupo('familia', 'En familia con niños')}>En familia con niños</button>
                <button type="button" onClick={() => elegirGrupo('pareja', 'En pareja')}>En pareja</button>
                <button type="button" onClick={() => elegirGrupo('amigos', 'Con amigos')}>Con amigos</button>
                <button type="button" onClick={() => elegirGrupo('grupo', 'Colegio, empresa o grupo grande')}>Colegio, empresa o grupo grande</button>
                <button type="button" onClick={() => elegirGrupo('pregunta', 'Tengo una pregunta')}>Tengo una pregunta</button>
              </div>
            )}
            {step === 'personas' && (
              <div className="as-form">
                {contador('adults', 'Adultos', 1)}
                {contador('kids', 'Niños desde 3 años')}
                {contador('babies', 'Menores de 3 (gratis)')}
                <button type="button" className="btn btn-accent" onClick={listoPersonas}>
                  Listo
                </button>
              </div>
            )}
            {step === 'gustos' && (
              <div className="as-form">
                <div className="as-chips">
                  {GUSTOS.map((g) => (
                    <button
                      type="button"
                      aria-pressed={plan.gustos.includes(g.id)}
                      onClick={() => setPlan((p) => ({ ...p, gustos: p.gustos.includes(g.id) ? p.gustos.filter((x) => x !== g.id) : [...p.gustos, g.id] }))}
                      key={g.id}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn-accent" onClick={listoGustos}>
                  Listo
                </button>
              </div>
            )}
            {step === 'fecha' && (
              <div className="as-form">
                <input type="date" min={hoyISO()} value={plan.date} onChange={(e) => setPlan((p) => ({ ...p, date: e.target.value }))} aria-label="Fecha de la visita" />
                <div className="as-chips">
                  <button type="button" disabled={!plan.date} onClick={() => elegirFecha(plan.date)}>Usar esta fecha</button>
                  <button type="button" onClick={() => elegirFecha('')}>Aún no tenemos fecha</button>
                </div>
              </div>
            )}
            {step === 'grupo' && (
              <div className="as-chips">
                <button type="button" onClick={() => { setOpen(false); navigate('/empresas#cotizar'); }}>Cotizar para mi grupo →</button>
                <button type="button" onClick={() => { setMsgs([]); setStep('inicio'); }}>Volver a empezar</button>
              </div>
            )}
            {step === 'fin' && (
              <div className="as-chips">
                <button type="button" onClick={() => { setMsgs([]); setPlan(PLAN_INICIAL); setStep('inicio'); }}>Cambiar algo</button>
              </div>
            )}
          </div>
          <form className="asist-in" onSubmit={enviar}>
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={400} placeholder={ia ? 'Pregúntale lo que quieras al huillín…' : 'Escribe tu pregunta (precios, horarios, niños…)'} aria-label="Escribe tu mensaje" />
            <button type="submit" className="btn btn-accent" disabled={typing || !input.trim()} aria-label="Enviar">
              →
            </button>
          </form>
          <p className="asist-legal">
            No compartas datos personales en el chat. {ia ? 'Las respuestas las genera una IA y pueden tener errores.' : ''}
          </p>
        </div>
      )}
    </>
  );
}
