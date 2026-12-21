// Aviso de cookies: Rechazar / Configurar / Aceptar (rechazar es igual de fácil que aceptar).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function CookieBanner() {
  const { consent, setConsent, cookieOpen, setCookieOpen } = useApp();
  const [config, setConfig] = useState(false);
  const [maps, setMaps] = useState(consent?.maps ?? false);
  const [social, setSocial] = useState(consent?.social ?? false);

  if (consent && !cookieOpen) return null;
  return (
    <div className="cookie" role="dialog" aria-modal="false" aria-labelledby="cookie-t">
      <p id="cookie-t">
        <strong>Tu privacidad.</strong> Usamos solo lo esencial para que el sitio funcione. Con tu permiso cargamos el mapa de Google y las fotos de Instagram.{' '}
        <Link to="/privacidad">Más información</Link>.
      </p>
      {config && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label className="check">
            <input type="checkbox" checked disabled /> Esenciales (siempre activas)
          </label>
          <label className="check">
            <input type="checkbox" checked={maps} onChange={(e) => setMaps(e.target.checked)} /> Mapa de Google Maps
          </label>
          <label className="check">
            <input type="checkbox" checked={social} onChange={(e) => setSocial(e.target.checked)} /> Contenido de Instagram
          </label>
        </div>
      )}
      <div className="row">
        <button className="btn btn-ghost" onClick={() => setConsent({ maps: false, social: false })}>
          Rechazar
        </button>
        {config ? (
          <button className="btn btn-ghost" onClick={() => setConsent({ maps, social })}>
            Guardar selección
          </button>
        ) : (
          <button className="btn btn-ghost" onClick={() => setConfig(true)}>
            Configurar
          </button>
        )}
        <button className="btn btn-dark" onClick={() => setConsent({ maps: true, social: true })}>
          Aceptar
        </button>
      </div>
      {consent && (
        <button className="btn" style={{ alignSelf: 'flex-start', minHeight: 36, padding: 0 }} onClick={() => setCookieOpen(false)}>
          Cerrar
        </button>
      )}
    </div>
  );
}
