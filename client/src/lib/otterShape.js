// Geometría del huillín (nutria) dibujado en SVG que nada ondulando.
export const OTTER_FUR = '#b57a45';
export const OTTER_LINE = '#3b2414';
export const OTTER_BELLY = '#e6cba6';
const SEGMENTS = 28;

/** Grosor del cuerpo según la posición t (0 = nariz, 1 = punta de la cola). */
function thickness(t) {
  if (t < 0.1) return Math.sqrt(t / 0.1) * 10.5 + 0.5;
  if (t < 0.17) return 11 - (t - 0.1) * 18;
  if (t < 0.3) return 9.7 + (t - 0.17) * 32;
  if (t < 0.6) return 13.8;
  if (t < 0.68) return 13.8 - (t - 0.6) * 40;
  return Math.max(1.2, (1 - (t - 0.68) / 0.32) * 10.6);
}

/** Curva suave (Catmull-Rom → Bézier) que pasa por los puntos. */
function smoothPath(pts, closed = true) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (closed ? ' Z' : '');
}

/** Calcula las piezas del huillín para una fase de la ondulación. */
export function otterGeometry(phase, length = 190, amplitude = 1) {
  const spine = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const amp = (2 + Math.pow(t, 1.5) * 13) * amplitude;
    spine.push([-t * length, amp * Math.sin(Math.PI * 2 * (t * 1.15) - phase)]);
  }
  const normals = spine.map((_, i) => {
    const a = spine[Math.min(SEGMENTS, i + 1)];
    const b = spine[Math.max(0, i - 1)];
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    const len = Math.hypot(dx, dy) || 1;
    return [dy / len, -dx / len];
  });
  const top = [];
  const bottom = [];
  const belly = [];
  spine.forEach((p, i) => {
    const w = thickness(i / SEGMENTS);
    const nrm = normals[i];
    top.push([p[0] - nrm[0] * w, p[1] - nrm[1] * w]);
    bottom.push([p[0] + nrm[0] * w, p[1] + nrm[1] * w]);
  });
  const bellyEnd = Math.round(SEGMENTS * 0.62);
  for (let i = 1; i <= bellyEnd; i++) {
    const p = spine[i];
    const nrm = normals[i];
    const w = thickness(i / SEGMENTS);
    belly.push([p[0] + nrm[0] * w * 0.15, p[1] + nrm[1] * w * 0.15]);
  }
  for (let i = bellyEnd; i >= 1; i--) {
    const p = spine[i];
    const nrm = normals[i];
    const w = thickness(i / SEGMENTS);
    belly.push([p[0] + nrm[0] * w * 0.97, p[1] + nrm[1] * w * 0.97]);
  }
  const outline = smoothPath([...top, ...bottom.reverse()]);
  const at = (t, k) => {
    const i = Math.round(t * SEGMENTS);
    const p = spine[i];
    const nrm = normals[i];
    const w = thickness(t);
    return [p[0] - nrm[0] * w * k, p[1] - nrm[1] * w * k];
  };
  const leg = (t, offset) => {
    const p = at(t, -0.9);
    const swing = Math.sin(phase * 2 + offset) * 6;
    return `M${p[0] - 5} ${p[1] - 2} q ${swing * 0.4} 9 ${4 + swing} 11 l 8 0 q -3 -6 -2 -11 Z`;
  };
  const nose = spine[0];
  const whiskers = [-4, 1, 6].map((dy) => `M${nose[0] - 3} ${nose[1] + 3} l 16 ${dy}`).join(' ');
  return {
    outline,
    belly: smoothPath(belly),
    eye: at(0.045, 0.45),
    ear: at(0.1, 0.95),
    nose,
    legs: [leg(0.2, 0), leg(0.55, Math.PI)],
    whiskers
  };
}
