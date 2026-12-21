// Detalles animados: río con el huillín nadando, el huillín que se asoma, bandada y mariposas.
import { useEffect, useRef } from 'react';
import OtterSwim from './OtterSwim.jsx';
import OtterFace from './OtterFace.jsx';

export function River() {
  return (
    <div className="rio" aria-hidden="true">
      <svg className="rio-wave back" viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path d="M0 30 Q 75 10 150 30 T 300 30 T 450 30 T 600 30 T 750 30 T 900 30 T 1050 30 T 1200 30 V 60 H 0 Z" />
      </svg>
      <div className="otter-swim2">
        <OtterSwim mode="rio" scale={0.95} />
      </div>
      <svg className="rio-wave front" viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path d="M0 34 Q 100 18 200 34 T 400 34 T 600 34 T 800 34 T 1000 34 T 1200 34 V 60 H 0 Z" />
      </svg>
      <span className="bubble b1" />
      <span className="bubble b2" />
      <span className="bubble b3" />
    </div>
  );
}

/** El huillín se asoma por un borde de la pantalla al azar cada algunos segundos. */
export function OtterPeek() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rand = (a, b) => a + Math.random() * (b - a);
    let timer;
    let lastSide = '';
    const show = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = el.offsetWidth || 120;
      const h = el.offsetHeight || 114;
      const sides = ['bottom', 'left', 'right'].filter((s) => s !== lastSide || Math.random() < 0.3);
      const side = sides[Math.floor(Math.random() * sides.length)];
      lastSide = side;
      const bar = document.querySelector('.mobile-bar');
      const barH = bar && getComputedStyle(bar).display !== 'none' ? bar.offsetHeight : 0;
      let x;
      let y;
      let rot;
      if (side === 'bottom') {
        x = rand(w, Math.max(w + 10, vw - 300));
        y = vh - barH;
        rot = 0;
      } else if (side === 'left') {
        x = 0;
        y = rand(140, Math.max(150, vh - 140 - barH));
        rot = 90;
      } else {
        x = vw;
        y = rand(140, Math.max(150, vh - 260 - barH));
        rot = -90;
      }
      el.style.left = `${x - w / 2}px`;
      el.style.top = `${y - h}px`;
      el.style.transform = `rotate(${rot}deg)`;
      el.classList.remove('tilt-l', 'tilt-r');
      el.classList.add(Math.random() < 0.5 ? 'tilt-l' : 'tilt-r');
      void el.offsetWidth; // reinicia la transición
      el.classList.add('on');
      timer = setTimeout(hide, rand(2200, 3800));
    };
    const hide = () => {
      el.classList.remove('on');
      timer = setTimeout(show, rand(2500, 7000));
    };
    timer = setTimeout(show, 2500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div ref={ref} className="otter-pop" aria-hidden="true">
      <div className="otter-pop-face">
        <OtterFace />
      </div>
    </div>
  );
}

export function Birds() {
  return (
    <div className="bandada" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg className={`bird bird-${i}`} viewBox="0 0 40 20" width="34" height="17" key={i}>
          <path d="M2 12 Q 10 2 20 11 Q 30 2 38 12" fill="none" stroke="#efe6d2" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}

export function Butterflies({ count = 3 }) {
  const colors = [
    ['#e0344f', '#6b3fa0'],
    ['#f2c230', '#e08a1e'],
    ['#e0344f', '#f2c230']
  ];
  return (
    <div className="mariposas" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const [a, b] = colors[i % colors.length];
        return (
          <svg className={`butterfly bf-${i}`} viewBox="0 0 40 32" width="42" height="34" key={i}>
            <g className="wing wl">
              <ellipse cx="13" cy="11" rx="11" ry="9" fill={a} />
              <ellipse cx="14" cy="23" rx="7" ry="6" fill={b} />
            </g>
            <g className="wing wr">
              <ellipse cx="27" cy="11" rx="11" ry="9" fill={a} />
              <ellipse cx="26" cy="23" rx="7" ry="6" fill={b} />
            </g>
            <rect x="19" y="6" width="2.4" height="22" rx="1.2" fill="#2a1a12" />
          </svg>
        );
      })}
    </div>
  );
}
