// Galería: carrusel automático (5,2 s, pausa al pasar el mouse), miniaturas, grilla completa
// y vista ampliada. Los videos solo se descargan al abrirlos.
import { useEffect, useState } from 'react';
import { GALERIA } from '../data/content.js';

const mini = (f) => f.src.replace('/galeria/', '/galeria/mini/');
const tipo = (f) => (f.video ? 'video' : 'foto');
const VIDEOS = GALERIA.filter((f) => f.video).length;
const RESUMEN = `${GALERIA.length - VIDEOS} fotos y ${VIDEOS} videos`;

function Play() {
  return (
    <span className="gal-play" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="45%" height="45%" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
    </span>
  );
}

export default function Gallery() {
  const [zoom, setZoom] = useState(-1);
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [todas, setTodas] = useState(false);
  const n = GALERIA.length;
  const abierta = zoom >= 0 ? GALERIA[zoom] : null;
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
      if (e.target instanceof HTMLVideoElement) return; // las flechas adelantan el video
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
      <div className="gal-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carrusel" aria-label="Fotos y videos del parque">
        <div className="gal-track" style={{ transform: `translateX(-${cur * 100}%)` }}>
          {GALERIA.map((f, i) => {
            const near = Math.abs(i - cur) <= 1 ? 'eager' : 'lazy';
            return (
              <button
                type="button"
                className={`gal-slide ${i === cur ? 'on' : ''}`}
                onClick={() => setZoom(i)}
                tabIndex={i === cur ? 0 : -1}
                aria-label={`${f.video ? 'Reproducir video' : 'Ampliar foto'} ${i + 1} de ${n}: ${f.alt}`}
                aria-hidden={i !== cur}
                key={f.src}
              >
                <img className="gal-bg" src={mini(f)} alt="" aria-hidden="true" loading={near} decoding="async" />
                <img className="gal-fg" src={f.src} alt={f.alt} loading={near} decoding="async" />
                {f.video && <Play />}
              </button>
            );
          })}
        </div>
        <button type="button" className="lb-btn gal-prev" onClick={() => go(cur - 1)} aria-label="Anterior">‹</button>
        <button type="button" className="lb-btn gal-next" onClick={() => go(cur + 1)} aria-label="Siguiente">›</button>
        <div className="gal-bar" aria-hidden="true">
          <i className={paused ? 'paused' : ''} key={cur + (paused ? 'p' : '')} />
        </div>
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
              aria-label={`Ver ${tipo(f)} ${(i % n) + 1}`}
              key={i}
            >
              <img src={mini(f)} alt="" loading="lazy" decoding="async" />
              {f.video && <Play />}
            </button>
          ))}
        </div>
      </div>
      <div className="gal-more">
        <button type="button" className="btn btn-ghost" aria-expanded={todas} aria-controls="gal-grid" onClick={() => setTodas((t) => !t)}>
          {todas ? 'Ocultar galería completa' : `Ver galería completa (${RESUMEN})`}
        </button>
      </div>
      {todas && (
        <div className="gal-grid" id="gal-grid">
          {GALERIA.map((f, i) => (
            <button type="button" className="gal-cell" onClick={() => setZoom(i)} aria-label={`${f.video ? 'Reproducir' : 'Ampliar'}: ${f.alt}`} key={f.src}>
              <img src={mini(f)} alt="" loading="lazy" decoding="async" />
              {f.video && <Play />}
            </button>
          ))}
        </div>
      )}
      {abierta && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={abierta.video ? 'Video' : 'Foto ampliada'} onClick={() => setZoom(-1)}>
          {abierta.video ? (
            <video key={abierta.video} src={abierta.video} poster={abierta.src} aria-label={abierta.alt} controls autoPlay playsInline onClick={(e) => e.stopPropagation()} />
          ) : (
            <img src={abierta.src} alt={abierta.alt} onClick={(e) => e.stopPropagation()} />
          )}
          <button type="button" className="lb-btn lb-close" aria-label="Cerrar" onClick={() => setZoom(-1)}>×</button>
          <button type="button" className="lb-btn lb-prev" aria-label="Anterior" onClick={(e) => { e.stopPropagation(); setZoom((zoom - 1 + n) % n); }}>‹</button>
          <button type="button" className="lb-btn lb-next" aria-label="Siguiente" onClick={(e) => { e.stopPropagation(); setZoom((zoom + 1) % n); }}>›</button>
        </div>
      )}
    </>
  );
}
