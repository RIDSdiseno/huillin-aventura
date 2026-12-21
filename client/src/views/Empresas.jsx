// Empresas y grupos: programas (bienestar SENCE, team building, eventos, regalos) y formulario de propuesta.
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SITE } from '../config/site.js';
import { EMPRESAS_PROGRAMAS, EMPRESAS_DATOS, LEAD_KINDS } from '../data/content.js';
import { api } from '../lib/api.js';
import { Reveal, Honeypot } from '../components/ui.jsx';

const photo = { width: '100%', objectFit: 'cover', borderRadius: 22 };

export default function Empresas() {
  const [params] = useSearchParams();
  const initialKind = LEAD_KINDS.some(([k]) => k === params.get('tipo')) ? params.get('tipo') : 'bienestar';
  const [form, setForm] = useState({
    kind: initialKind, company: '', name: '', role: '', email: '', phone: '', people: '', date: '', message: '', consent: false, marketing: false, website: ''
  });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const bind = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const goForm = (kind) => (e) => {
    e.preventDefault();
    if (kind) setForm((f) => ({ ...f, kind }));
    document.getElementById('cotizar')?.scrollIntoView({ behavior: 'smooth' });
  };

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.consent) return setError('Debes aceptar la política de privacidad.');
    setSending(true);
    try {
      setDone(await api('/leads', { method: 'POST', body: { ...form, people: form.people ? Number(form.people) : undefined } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section className="night on-dark">
        <div className="wrap split" style={{ padding: '72px 24px 110px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <p className="eyebrow" style={{ margin: 0 }}>
              Empresas y grupos
            </p>
            <h1 className="h1" style={{ fontSize: 'clamp(40px, 5.6vw, 76px)' }}>
              Tu equipo merece un día lejos de la oficina.
            </h1>
            <p className="lead">Jornadas de bienestar, team building, eventos y regalos corporativos en 70 hectáreas de bosque nativo a orillas del río Maullín, a 5 minutos del aeropuerto El Tepual.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a className="btn btn-accent btn-lg" href="#cotizar" onClick={goForm()}>
                Solicitar propuesta
              </a>
              <a className="btn btn-ghost btn-lg" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                Hablar por WhatsApp
              </a>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            <img src="/img/grupo.webp" alt="Grupo numeroso en el prado del parque" style={{ ...photo, gridColumn: 'span 2', height: 260 }} />
            <img src="/img/kayak-grupo.webp" alt="Equipo con remos y chalecos" style={{ ...photo, height: 180 }} />
            <img src="/img/tinaja.webp" alt="Tinaja caliente junto al río" style={{ ...photo, height: 180 }} />
          </div>
        </div>
      </section>

      <section className="wrap" style={{ marginTop: -52, position: 'relative' }}>
        <div className="box" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24, boxShadow: 'var(--shadow)', padding: 30 }}>
          {EMPRESAS_DATOS.map((d) => (
            <div key={d.k}>
              <p style={{ margin: 0, fontFamily: 'var(--display)', fontSize: 40, color: 'var(--olive)' }}>{d.k}</p>
              <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                {d.v}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <p className="eyebrow">Programas</p>
        <h2 className="h2" style={{ marginBottom: 40 }}>
          Elige el formato para tu equipo
        </h2>
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          {EMPRESAS_PROGRAMAS.map((p) => (
            <Reveal as="article" className="card" key={p.id}>
              <img src={p.img} alt="" loading="lazy" />
              <div className="card-body" style={{ paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <span className={`pill ${p.id === 'bienestar' ? '' : 'soft'}`}>{p.tag}</span>
                <h3 className="h3" style={{ fontSize: 26 }}>
                  {p.title}
                </h3>
                <ul className="muted" style={{ margin: 0, paddingLeft: 18, fontSize: 15 }}>
                  {p.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                <p className="muted" style={{ fontSize: 14 }}>
                  {p.note}
                </p>
                <a href="#cotizar" onClick={goForm(p.id)} style={{ fontWeight: 800 }}>
                  Cotizar este programa →
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 40 }}>
        <div className="split" style={{ gap: 20, alignItems: 'stretch' }}>
          <div style={{ background: 'var(--sand-bg)', borderRadius: 26, padding: 34, position: 'relative', overflow: 'hidden' }}>
            <h3 className="h3" style={{ fontSize: 26 }}>
              Colegios y scouts
            </h3>
            <p className="muted" style={{ margin: 0 }}>
              Salidas pedagógicas por el sendero del Huillín y campamentos de invierno y verano. Descuentos para grupos sobre 30 personas.
            </p>
          </div>
          <div style={{ background: 'var(--sand-bg)', borderRadius: 26, padding: 34 }}>
            <h3 className="h3" style={{ fontSize: 26 }}>
              Cómo trabajamos
            </h3>
            <ol className="muted" style={{ margin: 0, paddingLeft: 20 }}>
              <li>Nos cuentas tu idea</li>
              <li>Te enviamos una propuesta con fecha y valores</li>
              <li>Coordinamos actividades, comida y alojamiento</li>
              <li>Tu equipo solo llega a disfrutar</li>
            </ol>
          </div>
        </div>
      </section>

      <section id="cotizar" className="wrap" style={{ padding: '40px 24px 110px' }}>
        <div className="box split" style={{ borderRadius: 32, padding: 44, alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 className="h2" style={{ fontSize: 44 }}>
              Pide tu propuesta
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              Te respondemos con una propuesta a medida. También puedes escribir a <a href={`mailto:${SITE.email}`}>{SITE.email}</a> o al <a href={SITE.phoneHref}>{SITE.phone}</a>.
            </p>
            <img src="/img/ilus/arbol-arrayan.webp" alt="" style={{ width: 200, borderRadius: 20, marginTop: 10 }} loading="lazy" />
          </div>
          {done ? (
            <div className="ok-box" style={{ flex: '2 1 520px' }} role="status">
              <h3 className="h3">¡Gracias, {form.name.split(' ')[0]}!</h3>
              <p className="muted" style={{ margin: 0 }}>
                Recibimos tu solicitud (folio <strong>{done.id}</strong>). Te contactaremos a la brevedad.
              </p>
              <Link className="btn btn-dark" style={{ marginTop: 16 }} to="/">
                Volver al inicio
              </Link>
            </div>
          ) : (
            <form className="form" style={{ flex: '2 1 520px' }} onSubmit={submit} noValidate>
              <label className="field">
                Tipo de actividad
                <select value={form.kind} onChange={bind('kind')}>
                  {LEAD_KINDS.map(([k, label]) => (
                    <option value={k} key={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Empresa o institución
                <input value={form.company} onChange={bind('company')} autoComplete="organization" />
              </label>
              <label className="field">
                Nombre
                <input required value={form.name} onChange={bind('name')} autoComplete="name" />
              </label>
              <label className="field">
                Cargo (opcional)
                <input value={form.role} onChange={bind('role')} autoComplete="organization-title" />
              </label>
              <label className="field">
                Correo
                <input type="email" required value={form.email} onChange={bind('email')} autoComplete="email" />
              </label>
              <label className="field">
                Teléfono
                <input type="tel" required value={form.phone} onChange={bind('phone')} autoComplete="tel" placeholder="+56 9 ..." />
              </label>
              <label className="field">
                N° de personas
                <input type="number" min="1" inputMode="numeric" value={form.people} onChange={bind('people')} />
              </label>
              <label className="field">
                Fecha tentativa
                <input type="date" value={form.date} onChange={bind('date')} />
              </label>
              <label className="field full">
                Cuéntanos qué buscan
                <textarea rows="4" maxLength={1500} value={form.message} onChange={bind('message')} />
              </label>
              <Honeypot value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
              <label className="check full">
                <input type="checkbox" checked={form.consent} onChange={bind('consent')} />
                <span>
                  Acepto la <Link to="/privacidad">política de privacidad</Link> y que me contacten por esta solicitud.
                </span>
              </label>
              <label className="check full">
                <input type="checkbox" checked={form.marketing} onChange={bind('marketing')} />
                <span>Quiero recibir novedades para empresas (opcional).</span>
              </label>
              {error && (
                <p className="error full" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-dark btn-lg full" disabled={sending}>
                {sending ? 'Enviando…' : 'Enviar solicitud'}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
