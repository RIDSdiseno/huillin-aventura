// Huillín animado. mode="rio": cruza la pantalla nadando. mode="orbita": da vueltas alrededor del globo de invitación.
import { useEffect, useRef } from 'react';
import { otterGeometry, OTTER_FUR, OTTER_LINE, OTTER_BELLY } from '../lib/otterShape.js';

export default function OtterSwim({ mode = 'rio', scale = 1 }) {
  const svgRef = useRef(null);
  const groupRef = useRef(null);
  const parts = useRef({});

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    const start = performance.now();
    let prev = null;
    let last = start;
    let angle = Math.PI * 0.75;
    let phaseAcc = 0;
    let heading = 0;
    let looking = false;
    const el = parts.current;

    const draw = (phase, x, y, rot, amp) => {
      const g = otterGeometry(phase, 190, amp);
      el.body.setAttribute('d', g.outline);
      el.belly.setAttribute('d', g.belly);
      el.l1.setAttribute('d', g.legs[0]);
      el.l2.setAttribute('d', g.legs[1]);
      el.eye.setAttribute('cx', g.eye[0]);
      el.eye.setAttribute('cy', g.eye[1]);
      el.eyeL.setAttribute('cx', g.eye[0] + 0.8);
      el.eyeL.setAttribute('cy', g.eye[1] - 0.8);
      el.ear.setAttribute('cx', g.ear[0]);
      el.ear.setAttribute('cy', g.ear[1]);
      el.nose.setAttribute('cx', g.nose[0] + 1);
      el.nose.setAttribute('cy', g.nose[1] + 0.5);
      el.big.setAttribute('d', g.whiskers);
      groupRef.current.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale})`);
      if (el.face) el.face.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(scale * 1.35).toFixed(2)})`);
    };

    const tick = (now) => {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      const w = svg.clientWidth;
      const h = svg.clientHeight;
      last = now;
      let x;
      let y;
      let phase = t * 5.2;
      if (mode === 'rio') {
        const k = (t % 26) / 26;
        x = scale * -260 + k * (w + scale * 520);
        const jump = Math.max(0, Math.sin(((k - 0.42) / 0.16) * Math.PI)) * (k > 0.42 && k < 0.58 ? 1 : 0);
        y = h * 0.56 + Math.sin(t * 1.3) * 4 + jump * 46;
      } else {
        // Órbita: nada 6,2 s, se detiene y mira (clase "mira") y vuelve a nadar.
        const c = t % 8.6;
        const swim = c < 6.2 ? Math.min(1, c / 0.6, (6.2 - c) / 0.6) : 0;
        angle += dt * 0.6 * swim;
        phaseAcc += dt * 6 * Math.max(swim, 0.25);
        x = w / 2 + Math.cos(angle) * (w / 2 - 6);
        y = h / 2 + Math.sin(angle) * (h / 2 - 6);
        phase = phaseAcc;
        const look = c > 6.45 && c < 8.25;
        if (look !== looking) {
          looking = look;
          svg.classList.toggle('mira', look);
        }
        const rot = prev && Math.hypot(x - prev[0], y - prev[1]) > 0.05 ? (Math.atan2(y - prev[1], x - prev[0]) * 180) / Math.PI : heading;
        heading = rot;
        prev = [x, y];
        draw(phase, x, y, rot, 0.35 + swim * 0.65);
        if (!reduced) raf = requestAnimationFrame(tick);
        return;
      }
      const rot = prev ? (Math.atan2(y - prev[1], x - prev[0]) * 180) / Math.PI : 0;
      draw(phase, x, y, prev && Math.hypot(x - prev[0], y - prev[1]) > 0.01 ? rot : 0, 1);
      prev = [x, y];
      if (!reduced) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, scale]);

  const ref = (name) => (node) => {
    parts.current[name] = node;
  };

  return (
    <svg ref={svgRef} className={`ondula ondula-${mode}`} aria-hidden="true" width="100%" height="100%">
      <g ref={groupRef}>
        <path ref={ref('l1')} fill="#8a5631" stroke={OTTER_LINE} strokeWidth="1.6" strokeLinejoin="round" />
        <path ref={ref('l2')} fill="#8a5631" stroke={OTTER_LINE} strokeWidth="1.6" strokeLinejoin="round" />
        <path ref={ref('body')} fill={OTTER_FUR} stroke={OTTER_LINE} strokeWidth="2.2" strokeLinejoin="round" />
        <path ref={ref('belly')} fill={OTTER_BELLY} opacity=".95" />
        <circle ref={ref('ear')} r="4" fill="#8a5631" stroke={OTTER_LINE} strokeWidth="1.4" />
        <circle ref={ref('eye')} r="2.6" fill="#1a1210" />
        <circle ref={ref('eyeL')} r=".9" fill="#fff" />
        <ellipse ref={ref('nose')} rx="2.8" ry="2.2" fill="#241c1a" />
        <path ref={ref('big')} stroke="#f7f1e8" strokeWidth=".8" strokeLinecap="round" fill="none" />
      </g>
      {mode === 'orbita' && (
        <g ref={ref('face')} className="ondula-cara">
          <g stroke={OTTER_LINE} strokeWidth="2.2" strokeLinejoin="round">
            <ellipse cx="-25" cy="-20" rx="8" ry="8.5" fill="#8a5631" />
            <ellipse cx="25" cy="-20" rx="8" ry="8.5" fill="#8a5631" />
            <ellipse cx="0" cy="0" rx="33" ry="29" fill={OTTER_FUR} />
          </g>
          <ellipse cx="0" cy="-17" rx="17" ry="6" fill="#c4925f" opacity=".5" />
          <ellipse cx="-8" cy="13" rx="12" ry="9.5" fill={OTTER_BELLY} />
          <ellipse cx="8" cy="13" rx="12" ry="9.5" fill={OTTER_BELLY} />
          <path d="M-7 5 C -6 0 6 0 7 5 C 7.5 9 3.5 11 0 11 C -3.5 11 -7.5 9 -7 5 Z" fill="#241c1a" />
          <path d="M-9 15 Q 0 26 9 15 Q 0 19 -9 15 Z" fill="#7a2f2a" stroke={OTTER_LINE} strokeWidth="1.4" strokeLinejoin="round" />
          <ellipse cx="-21" cy="9" rx="5" ry="3" fill="#e88b7c" opacity=".55" />
          <ellipse cx="21" cy="9" rx="5" ry="3" fill="#e88b7c" opacity=".55" />
          <g className="ondula-ojos">
            <circle cx="-12" cy="-5" r="4.6" fill="#2a2420" />
            <circle cx="-10.6" cy="-6.6" r="1.5" fill="#fff" />
            <circle cx="12" cy="-5" r="4.6" fill="#2a2420" />
            <circle cx="13.4" cy="-6.6" r="1.5" fill="#fff" />
          </g>
          <g stroke="#f7f1e8" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".9">
            <path d="M-12 13 Q -26 10 -40 11" />
            <path d="M-12 16 Q -26 18 -38 22" />
            <path d="M12 13 Q 26 10 40 11" />
            <path d="M12 16 Q 26 18 38 22" />
          </g>
        </g>
      )}
    </svg>
  );
}
