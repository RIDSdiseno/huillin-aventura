// Política de privacidad (borrador para revisión legal), derechos Ley 21.719 y página 404.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE, PRIVACY_VERSION } from '../config/site.js';
import { RIGHTS } from '../data/content.js';
import { api } from '../lib/api.js';
import { Honeypot } from '../components/ui.jsx';

export function Privacidad() {
  return (
    <section className="wrap section prose">
      <p className="eyebrow">Borrador para revisión legal</p>
      <h1 className="h2">Política de privacidad</h1>
      <p className="notice">Este texto es un borrador preparado para la Ley 19.628 modificada por la Ley 21.719. Debe revisarlo un abogado antes de publicarse. Versión {PRIVACY_VERSION}.</p>
      <h2>Responsable</h2>
      <p>
        Huillín Aventura, {SITE.address}. Contacto: <a href={`mailto:${SITE.email}`}>{SITE.email}</a> · {SITE.phone}.
      </p>
      <h2>Qué datos tratamos y para qué</h2>
      <ul>
        <li>
          <strong>Reservas:</strong> nombre, correo, teléfono, fecha, número de personas y comentarios. Finalidad: gestionar y confirmar tu visita. Base: ejecución de la reserva que solicitas.
        </li>
        <li>
          <strong>Giftcards:</strong> datos de quien compra y, si los indicas, nombre y correo de quien recibe. Finalidad: emitir, enviar y canjear la giftcard.
        </li>
        <li>
          <strong>Solicitudes de empresas y grupos:</strong> datos de contacto y detalle de la solicitud. Finalidad: preparar una propuesta. Base: tu consentimiento.
        </li>
        <li>
          <strong>Novedades:</strong> solo si marcas la casilla opcional. Puedes retirarlo cuando quieras.
        </li>
      </ul>
      <h2>Conservación</h2>
      <p>Las solicitudes se eliminan a los 12 meses. Los datos personales de reservas se anonimizan 12 meses después de la fecha de visita. Las giftcards se conservan mientras estén vigentes y por el plazo legal aplicable.</p>
      <h2>Seguridad</h2>
      <p>Los datos se guardan cifrados (AES-256), el acceso al panel requiere clave y queda registrado. No vendemos tus datos. Los compartimos solo con proveedores necesarios (correo, pagos) bajo obligación de confidencialidad.</p>
      <h2>Cookies</h2>
      <p>Usamos solo almacenamiento esencial para recordar tu elección de cookies. Google Maps e Instagram se cargan únicamente si los aceptas.</p>
      <h2>Tus derechos</h2>
      <p>
        Puedes solicitar acceso, rectificación, supresión, oposición, portabilidad y bloqueo de tus datos en <Link to="/derechos">este formulario</Link>. Respondemos dentro de los plazos legales.
      </p>
    </section>
  );
}

export function Derechos() {
  const [form, setForm] = useState({ right: 'acceso', name: '', email: '', detail: '', website: '' });
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState('');
  const bind = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      // Ejercer derechos es una obligación legal: no se exige casilla de consentimiento.
      const r = await api('/rights', { method: 'POST', body: form });
      setTicket(r.ticket);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="wrap section prose">
      <p className="eyebrow">Ley 21.719</p>
      <h1 className="h2">Ejercer mis derechos</h1>
      <p className="muted">Usa este formulario para pedir acceso, corrección o eliminación de tus datos personales. Te daremos un número de seguimiento.</p>
      {ticket ? (
        <div className="ok-box" role="status">
          <h2 style={{ marginTop: 0 }}>Solicitud recibida</h2>
          <p style={{ margin: 0 }}>
            Tu número de seguimiento es <strong>{ticket}</strong>. Te responderemos al correo indicado.
          </p>
        </div>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <label className="field">
            Derecho
            <select value={form.right} onChange={bind('right')}>
              {RIGHTS.map(([k, label]) => (
                <option value={k} key={k}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Nombre
            <input required value={form.name} onChange={bind('name')} />
          </label>
          <label className="field full">
            Correo
            <input type="email" required value={form.email} onChange={bind('email')} />
          </label>
          <label className="field full">
            Detalle
            <textarea rows="4" value={form.detail} onChange={bind('detail')} />
          </label>
          <Honeypot value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
          {error && (
            <p className="error full" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-dark btn-lg full">Enviar solicitud</button>
        </form>
      )}
    </section>
  );
}

export function NotFound() {
  return (
    <section className="wrap section" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <img src="/img/huillin.webp" alt="" width="220" />
      <h1 className="h2">Este sendero no existe</h1>
      <p className="muted">El huillín se escondió. Volvamos al inicio.</p>
      <Link className="btn btn-dark btn-lg" to="/">
        Ir al inicio
      </Link>
    </section>
  );
}
