// Piezas pequeñas reutilizables.
import { useEffect, useId, useRef, useState } from 'react';

/** Aparece con animación suave al entrar en pantalla. */
export function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'in' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Botones − / + con número. */
export function Stepper({ value, onChange, min = 0, max = 99, label }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Quitar ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <output aria-live="polite" aria-label={label}>
        {value}
      </output>
      <button type="button" className="plus" aria-label={`Agregar ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  );
}

/** Campo trampa anti-spam (invisible para personas). */
export function Honeypot({ value, onChange }) {
  return (
    <label className="trap" aria-hidden="true">
      No completar
      <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** Bloque de "Nosotros" con "Leer más". */
export function ReadMore({ t, sub, lead, more }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <article className={`nos-item ${open ? 'open' : ''}`}>
      <h3 className="h3">{t}</h3>
      {sub && <p className="nos-sub">{sub}</p>}
      <p>{lead}</p>
      {more.length > 0 && (
        <>
          <div id={id} className="nos-more" hidden={!open}>
            {more.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <button type="button" className="nos-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
            <span className="nos-plus" aria-hidden="true">
              +
            </span>
            {open ? 'Ver menos' : 'Leer más'}
          </button>
        </>
      )}
    </article>
  );
}
