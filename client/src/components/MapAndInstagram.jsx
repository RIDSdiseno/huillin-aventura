// Mapa (placeholder con enlace) y grilla de Instagram (fotos reales si hay token; si no, fotos del parque).
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { SITE } from '../config/site.js';
import { IG_FALLBACK } from '../data/content.js';

/**
 * Igual que el sitio publicado: muestra una foto con el enlace a Google Maps y NO incrusta el mapa,
 * aunque se haya aceptado la cookie de mapas. Para incrustarlo con consentimiento, usar SITE.mapsEmbed
 * cuando consent.maps sea true (y agregar google.com a frame-src en la CSP del servidor).
 */
export function MapBox() {
  return (
    <div className="map">
      <div className="ph">
        <img src="/img/kayak-aereo.webp" alt="" />
        <a className="btn btn-dark" href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
          Ver en Google Maps
        </a>
        <span className="chip" style={{ background: 'rgba(251,248,240,.94)', color: '#1d2118', maxWidth: 340 }}>
          Al cargarlo, Google puede usar cookies.{' '}
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
            Abrir en Google Maps
          </a>
        </span>
      </div>
    </div>
  );
}

export function InstagramGrid() {
  const { consent } = useApp();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    if (!consent?.social) return;
    let alive = true;
    api('/instagram')
      .then((d) => {
        if (alive && d.posts?.length) setPosts(d.posts.slice(0, 6));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [consent?.social]);

  const items = posts.length
    ? posts.map((p) => ({ key: p.id, href: p.url, src: p.image, alt: p.caption || 'Publicación de Instagram' }))
    : IG_FALLBACK.slice(0, 6).map((f) => ({ key: f.src, href: SITE.social.instagram, src: f.src, alt: f.alt }));

  return (
    <div className="ig-grid">
      {items.map((it) => (
        <a href={it.href} target="_blank" rel="noopener noreferrer" aria-label={`Ver en Instagram: ${it.alt}`} key={it.key}>
          <img src={it.src} alt="" loading="lazy" referrerPolicy="no-referrer" />
        </a>
      ))}
    </div>
  );
}
