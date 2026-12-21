// Botón flotante "Sonido del bosque". Intenta sonar al entrar; si el navegador lo bloquea, parte con el primer toque.
import { useEffect, useRef, useState } from 'react';
import { startForest } from '../lib/forestSound.js';

const EVENTS = ['pointerdown', 'keydown', 'touchstart', 'click'];

export default function SoundToggle() {
  const [on, setOn] = useState(false);
  const [scene, setScene] = useState('');
  const player = useRef(null);

  useEffect(() => {
    let off = false;
    try {
      off = sessionStorage.getItem('sonido-off') === '1';
    } catch {
      /* sin sessionStorage */
    }
    if (off || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => player.current?.stop();
    }
    const unbind = () => EVENTS.forEach((e) => window.removeEventListener(e, resume, true));
    function resume() {
      const ctx = player.current?.ctx;
      if (!ctx) return;
      ctx.resume?.().then(() => {
        if (ctx.state === 'running') unbind();
      }).catch(() => {});
    }
    try {
      player.current = startForest(setScene);
      setOn(true);
      const ctx = player.current.ctx;
      ctx.resume?.().catch(() => {});
      if (ctx.state !== 'running') EVENTS.forEach((e) => window.addEventListener(e, resume, { capture: true, passive: true }));
    } catch {
      /* navegador sin Web Audio */
    }
    return () => {
      unbind();
      player.current?.stop();
    };
  }, []);

  const toggle = () => {
    if (on) {
      player.current?.stop();
      player.current = null;
      setOn(false);
      try {
        sessionStorage.setItem('sonido-off', '1');
      } catch {
        /* */
      }
    } else {
      try {
        sessionStorage.removeItem('sonido-off');
      } catch {
        /* */
      }
      try {
        player.current = startForest(setScene);
        setOn(true);
      } catch {
        /* */
      }
    }
  };

  const label = on ? 'Apagar sonido del bosque' : 'Escuchar sonido del bosque';
  return (
    <button type="button" className={`fc fc-sound ${on ? 'on' : ''}`} onClick={toggle} aria-pressed={on} aria-label={label} title={on ? 'Apagar sonido del bosque' : 'Escuchar el bosque'}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9h3l4-3.5v13L7 15H4z" fill="currentColor" stroke="none" />
        {on ? (
          <>
            <path d="M15 9.2a4 4 0 0 1 0 5.6" />
            <path d="M17.8 6.6a7.6 7.6 0 0 1 0 10.8" />
          </>
        ) : (
          <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
        )}
      </svg>
      <span className="fc-sound-label">{on ? scene || 'Bosque' : 'Sonido'}</span>
      {on && (
        <i className="fc-sound-bars" aria-hidden="true">
          <b />
          <b />
          <b />
        </i>
      )}
    </button>
  );
}
