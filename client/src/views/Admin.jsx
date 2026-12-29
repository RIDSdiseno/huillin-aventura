// Panel del parque (/admin): reservas, giftcards (con canje), solicitudes de empresas, derechos y ajustes.
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { clp, fechaLarga, hoyISO } from '../lib/format.js';

const TABS = [
  ['reservations', 'Reservas'],
  ['giftcards', 'Giftcards'],
  ['leads', 'Empresas y grupos'],
  ['rights', 'Derechos'],
  ['config', 'Ajustes']
];
const RES_STATUS = ['pendiente', 'confirmada', 'asistio', 'cancelada'];
const GIFT_STATUS = ['pendiente_pago', 'activa', 'anulada'];
const LEAD_STATUS = ['nuevo', 'contactado', 'propuesta', 'ganado', 'perdido'];
const RIGHT_STATUS = ['recibida', 'en_proceso', 'respondida'];

export default function Admin() {
  const { notify } = useApp();
  const [auth, setAuth] = useState(null); // null = cargando
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState('reservations');
  const [data, setData] = useState({ reservations: [], giftcards: [], leads: [], rights: [] });
  const [meta, setMeta] = useState({});

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await api('/admin/summary'));
      setMeta(await api('/admin/me'));
      setAuth(true);
    } catch (e) {
      if (e.status === 401) setAuth(false);
      else setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function login(e) {
    e.preventDefault();
    setError('');
    try {
      await api('/admin/login', { method: 'POST', body: { password } });
      setPassword('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function update(path, body, okMsg) {
    try {
      await api(path, { method: path.endsWith('/redeem') || path.includes('/password') || path.includes('instagram') ? 'POST' : 'PATCH', body });
      notify(okMsg);
      load();
    } catch (err) {
      if (err.status === 401) setAuth(false);
      notify(err.message);
    }
  }

  if (auth === null) {
    return (
      <section className="wrap section">
        {error ? (
          <>
            <p className="error" role="alert">
              No pudimos conectar con el servidor. {error}
            </p>
            <button type="button" className="btn btn-dark" onClick={load}>
              Reintentar
            </button>
          </>
        ) : (
          <p>Cargando…</p>
        )}
      </section>
    );
  }

  if (!auth) {
    return (
      <section className="wrap section" style={{ maxWidth: 460 }}>
        <img src="/img/logo-claro.png" alt="Parque Huillín Aventura" style={{ height: 48, marginBottom: 24 }} />
        <h1 className="h2" style={{ fontSize: 36 }}>
          Panel del parque
        </h1>
        <form onSubmit={login} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
          <label className="field">
            Clave
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-dark btn-lg">Entrar</button>
          <Link to="/">← Volver al sitio</Link>
        </form>
      </section>
    );
  }

  const today = hoyISO();
  const upcoming = data.reservations.filter((r) => r.date >= today && r.status !== 'cancelada');
  const giftToCollect = data.giftcards.filter((g) => g.status === 'pendiente_pago');
  const newLeads = data.leads.filter((l) => l.status === 'nuevo');

  const StatusSelect = ({ id, value, options, path, msg }) => (
    <select aria-label={`Estado de ${id}`} value={value} onChange={(e) => update(path, { status: e.target.value }, msg)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );

  return (
    <section className="wrap" style={{ padding: '32px 24px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
        <img src="/img/logo-claro.png" alt="Parque Huillín Aventura" style={{ height: 44 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn btn-ghost" to="/">
            Ver sitio
          </Link>
          <button
            className="btn btn-dark"
            onClick={async () => {
              await api('/admin/logout', { method: 'POST' });
              setAuth(false);
            }}
          >
            Salir
          </button>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi">
          <span className="muted">Próximas reservas</span>
          <strong>{upcoming.length}</strong>
        </div>
        <div className="kpi">
          <span className="muted">Personas próximas</span>
          <strong>{upcoming.reduce((s, r) => s + r.adults + r.kids + r.babies, 0)}</strong>
        </div>
        <div className="kpi">
          <span className="muted">Giftcards por cobrar</span>
          <strong>{giftToCollect.length}</strong>
        </div>
        <div className="kpi">
          <span className="muted">Solicitudes nuevas</span>
          <strong>{newLeads.length}</strong>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        {TABS.map(([k, label]) => (
          <button role="tab" aria-pressed={tab === k} aria-selected={tab === k} onClick={() => setTab(k)} key={k}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'reservations' && (
        <div className="table-wrap">
          <table className="cards">
            <thead>
              <tr>
                <th>Código</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Personas</th>
                <th>Extras</th>
                <th>A pagar</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {data.reservations.length === 0 && (
                <tr>
                  <td colSpan="7">Aún no hay reservas.</td>
                </tr>
              )}
              {data.reservations.map((r) => (
                <tr key={r.code}>
                  <td data-label="Código">
                    <strong>{r.code}</strong>
                  </td>
                  <td data-label="Fecha">{fechaLarga(r.date)}</td>
                  <td data-label="Cliente">
                    {r.name}
                    <br />
                    <a href={`tel:${r.phone}`}>{r.phone}</a>
                    <br />
                    <a href={`mailto:${r.email}`}>{r.email}</a>
                    {r.notes && (
                      <>
                        <br />
                        <em className="muted">{r.notes}</em>
                      </>
                    )}
                  </td>
                  <td data-label="Personas">
                    {r.adults}A · {r.kids}N · {r.babies}B
                  </td>
                  <td data-label="Extras">
                    {Object.entries(r.extras || {})
                      .filter(([, n]) => n)
                      .map(([k, n]) => `${k} ×${n}`)
                      .join(', ') || '—'}
                  </td>
                  <td data-label="A pagar">
                    {clp(r.toPay)}
                    {r.giftApplied ? (
                      <>
                        <br />
                        <small className="muted">giftcard −{clp(r.giftApplied)}</small>
                      </>
                    ) : null}
                  </td>
                  <td data-label="Estado">
                    <StatusSelect id={r.code} value={r.status} options={RES_STATUS} path={`/admin/reservations/${r.code}`} msg="Reserva actualizada" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'giftcards' && (
        <div className="table-wrap">
          <table className="cards">
            <thead>
              <tr>
                <th>Código</th>
                <th>Experiencia</th>
                <th>Para / De</th>
                <th>Comprador</th>
                <th>Saldo</th>
                <th>Vence</th>
                <th>Estado</th>
                <th>Canje</th>
              </tr>
            </thead>
            <tbody>
              {data.giftcards.length === 0 && (
                <tr>
                  <td colSpan="8">Aún no hay giftcards.</td>
                </tr>
              )}
              {data.giftcards.map((g) => (
                <tr key={g.code}>
                  <td data-label="Código">
                    <Link to={`/giftcard/${g.code}`}>
                      <strong>{g.code}</strong>
                    </Link>
                  </td>
                  <td data-label="Experiencia">{g.packName}</td>
                  <td data-label="Para / De">
                    {g.to} / {g.from}
                  </td>
                  <td data-label="Comprador">
                    {g.buyerName}
                    <br />
                    <a href={`tel:${g.buyerPhone}`}>{g.buyerPhone}</a>
                  </td>
                  <td data-label="Saldo">
                    {clp(g.balance)} / {clp(g.amount)}
                  </td>
                  <td data-label="Vence">{g.expires}</td>
                  <td data-label="Estado">
                    <StatusSelect id={g.code} value={g.status} options={GIFT_STATUS} path={`/admin/giftcards/${g.code}`} msg="Giftcard actualizada" />
                  </td>
                  <td data-label="Canje">
                    {g.status === 'activa' && g.balance > 0 ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const amount = Number(new FormData(e.currentTarget).get('amount'));
                          if (amount) update(`/admin/giftcards/${g.code}/redeem`, { amount }, 'Canje registrado');
                        }}
                        style={{ display: 'flex', gap: 6 }}
                      >
                        <input
                          name="amount"
                          type="number"
                          min="1"
                          max={g.balance}
                          aria-label="Monto a canjear"
                          style={{ width: 100, minHeight: 40, borderRadius: 10, border: '1px solid var(--line)', padding: '0 8px' }}
                        />
                        <button className="btn btn-dark" style={{ minHeight: 40, padding: '0 12px' }}>
                          Canjear
                        </button>
                      </form>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'leads' && (
        <div className="table-wrap">
          <table className="cards">
            <thead>
              <tr>
                <th>Folio</th>
                <th>Tipo</th>
                <th>Empresa</th>
                <th>Contacto</th>
                <th>Personas / fecha</th>
                <th>Mensaje</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {data.leads.length === 0 && (
                <tr>
                  <td colSpan="7">Aún no hay solicitudes.</td>
                </tr>
              )}
              {data.leads.map((l) => (
                <tr key={l.id}>
                  <td data-label="Folio">
                    <strong>{l.id}</strong>
                    <br />
                    <small className="muted">{l.createdAt.slice(0, 10)}</small>
                  </td>
                  <td data-label="Tipo">{l.kind}</td>
                  <td data-label="Empresa">{l.company || '—'}</td>
                  <td data-label="Contacto">
                    {l.name}
                    {l.role ? ` (${l.role})` : ''}
                    <br />
                    <a href={`tel:${l.phone}`}>{l.phone}</a>
                    <br />
                    <a href={`mailto:${l.email}`}>{l.email}</a>
                  </td>
                  <td data-label="Personas / fecha">
                    {l.people || '—'} · {l.date || '—'}
                  </td>
                  <td data-label="Mensaje" style={{ maxWidth: 320 }}>
                    {l.message || '—'}
                  </td>
                  <td data-label="Estado">
                    <StatusSelect id={l.id} value={l.status} options={LEAD_STATUS} path={`/admin/leads/${l.id}`} msg="Solicitud actualizada" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'rights' && (
        <div className="table-wrap">
          <table className="cards">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Derecho</th>
                <th>Titular</th>
                <th>Detalle</th>
                <th>Recibida</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {data.rights.length === 0 && (
                <tr>
                  <td colSpan="6">Sin solicitudes.</td>
                </tr>
              )}
              {data.rights.map((r) => (
                <tr key={r.ticket}>
                  <td data-label="Ticket">
                    <strong>{r.ticket}</strong>
                  </td>
                  <td data-label="Derecho">{r.right}</td>
                  <td data-label="Titular">
                    {r.name}
                    <br />
                    {r.email}
                  </td>
                  <td data-label="Detalle">{r.detail || '—'}</td>
                  <td data-label="Recibida">{r.createdAt.slice(0, 10)}</td>
                  <td data-label="Estado">
                    <StatusSelect id={r.ticket} value={r.status} options={RIGHT_STATUS} path={`/admin/rights/${r.ticket}`} msg="Solicitud actualizada" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'config' && <AdminConfig meta={meta} update={update} />}
    </section>
  );
}

function AdminConfig({ meta, update }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [token, setToken] = useState('');
  return (
    <div className="split" style={{ alignItems: 'flex-start', gap: 20 }}>
      <form
        className="box"
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          update('/admin/password', { current, next }, 'Clave cambiada: vuelve a entrar');
        }}
      >
        <h2 className="h3">Cambiar clave</h2>
        <label className="field">
          Clave actual
          <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </label>
        <label className="field">
          Nueva clave (mín. 10)
          <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        </label>
        <button className="btn btn-dark">Guardar</button>
      </form>
      <form
        className="box"
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          update('/admin/instagram-token', { token }, 'Token de Instagram guardado');
          setToken('');
        }}
      >
        <h2 className="h3">Instagram @huillinaventura</h2>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          Estado: <strong>{meta.instagram ? 'conectado' : 'sin conectar'}</strong>. Pega el token de larga duración de la app de Meta (Instagram API con inicio de sesión de Instagram). Se renueva solo cada 50 días.
        </p>
        <label className="field">
          Token
          <input value={token} onChange={(e) => setToken(e.target.value)} />
        </label>
        <button className="btn btn-dark">Guardar token</button>
      </form>
    </div>
  );
}
