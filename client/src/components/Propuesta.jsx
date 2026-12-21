// Botón discreto "Propuesta" que abre la presentación de venta de RiDs a pantalla completa.
import { useEffect, useState } from 'react';
import { PROPUESTA } from '../data/content.js';

export default function Propuesta() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowRight') setI((n) => Math.min(PROPUESTA.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) {
    return (
      <button className="propuesta-btn" onClick={() => { setI(0); setOpen(true); }}>
        Propuesta
      </button>
    );
  }
  const s = PROPUESTA[i];
  return (
    <div className="deck on-dark" role="dialog" aria-modal="true" aria-label="Presentación de la propuesta">
      <div className="slide">
        <p className="eyebrow">{s.eyebrow}</p>
        <h2 className="h1" style={{ fontSize: 'clamp(36px, 5.4vw, 72px)', maxWidth: 1000 }}>
          {s.title}
        </h2>
        <ul>
          {s.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      </div>
      <nav>
        <button className="btn btn-ghost" onClick={() => setOpen(false)}>
          Cerrar
        </button>
        <span>
          {i + 1} / {PROPUESTA.length}
        </span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
            Anterior
          </button>
          <button className="btn btn-accent" disabled={i === PROPUESTA.length - 1} onClick={() => setI(i + 1)}>
            Siguiente
          </button>
        </div>
      </nav>
    </div>
  );
}
