// Galería: carrusel automático (5,2 s, pausa al pasar el mouse), miniaturas y foto ampliada.
import { useEffect, useState } from 'react';
import { GALERIA } from '../data/content.js';

export default function Gallery() {
  const [zoom, setZoom] = useState(-1);
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = GALERIA.length;
  const go = (i) => setCur((i + n) % n);

  useEffect(() => {
    if (paused || zoom >= 0) return;
    const t = setTimeout(() => go(cur + 1), 5200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, paused, zoom]);

  useEffect(() => {
    if (zoom < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setZoom(-1);
      if (e.key === 'ArrowRight') setZoom((z) => (z + 1) % n);
      if (e.key === 'ArrowLeft') setZoom((z) => (z - 1 + n) % n);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoom, n]);

  return (
    <>
      <div className="gal-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carrusel" aria-label="Fotos del parque">
        <div className="gal-track" style={{ transform: `translateX(-${cur * 100}%)` }}>
          {GALERIA.map((f, i) => {
            const near = Math.abs(i - cur) <= 1 ? 'eager' : 'lazy';
            return (
              <button
                type="button"
                className={`gal-slide ${i === cur ? 'on' : ''}`}
                onClick={() => setZoom(i)}
                tabIndex={i === cur ? 0 : -1}
                aria-label={`Ampliar foto ${i + 1} de ${n}: ${f.alt}`}
                aria-hidden={i !== cur}
                key={f.src}
              >
                <img className="gal-bg" src={f.src} alt="" aria-hidden="true" loading={near} decoding="async" />
                <img className="gal-fg" src={f.src} alt={f.alt} loading={near} decoding="async" />
              </button>
            );
          })}
        </div>
        <button type="button" className="lb-btn gal-prev" onClick={() => go(cur - 1)} aria-label="Foto anterior">‹</button>
        <button type="button" className="lb-btn gal-next" onClick={() => go(cur + 1)} aria-label="Foto siguiente">›</button>
        <div className="gal-bar" aria-hidden="true">
          <i className={paused ? 'paused' : ''} key={cur + (paused ? 'p' : '')} />
        </div>
        <span className="gal-count">
          {cur + 1} / {n}
        </span>
      </div>
      <div className="gal-strip" aria-label="Miniaturas">
        <div className="gal-strip-track">
          {[...GALERIA, ...GALERIA].map((f, i) => (
            <button
              type="button"
              className={`gal-thumb ${i % n === cur ? 'on' : ''}`}
              onClick={() => go(i % n)}
              tabIndex={i < n ? 0 : -1}
              aria-hidden={i >= n}
              aria-label={`Ver foto ${(i % n) + 1}`}
              key={i}
            >
              <img src={f.src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>
      {zoom >= 0 && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={() => setZoom(-1)}>
          <img src={GALERIA[zoom].src} alt={GALERIA[zoom].alt} onClick={(e) => e.stopPropagation()} />
          <p className="lb-cap">
            {zoom + 1} / {n}
          </p>
          <button type="button" className="lb-btn lb-close" aria-label="Cerrar" onClick={() => setZoom(-1)}>×</button>
          <button type="button" className="lb-btn lb-prev" aria-label="Foto anterior" onClick={(e) => { e.stopPropagation(); setZoom((zoom - 1 + n) % n); }}>‹</button>
          <button type="button" className="lb-btn lb-next" aria-label="Foto siguiente" onClick={(e) => { e.stopPropagation(); setZoom((zoom + 1) % n); }}>›</button>
        </div>
      )}
    </>
  );
}
