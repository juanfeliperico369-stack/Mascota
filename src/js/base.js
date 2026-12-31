// Matemáticas, azar con semilla y utilidades. No toca la pantalla.
const TAU = Math.PI * 2;
const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mez = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Acercamiento que da lo mismo a 30 que a 120 cuadros por segundo. */
const hacia = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const azarDe = (s) => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const elige = (l, r = Math.random) => l[Math.floor(r() * l.length)];
const revuelve = (l, r = Math.random) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hex3 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const a3hex = (c) => '#' + c.map((v) => Math.round(lim(v) * 255).toString(16).padStart(2, '0')).join('');
const mezC = (a, b, t) => [mez(a[0], b[0], t), mez(a[1], b[1], t), mez(a[2], b[2], t)];
/** Tono (0-360), saturación y luz a color de tres números. */
const hsl = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
// Matrices de 4×4 por columnas, como las pide WebGL
const M = {
  uno: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  por(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  /** Mover, girar (Y, X, Z) y escalar, en ese orden de lectura. */
  trs(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([(c * e + d * b * f) * sx, a * f * sx, (-d * e + c * b * f) * sx, 0, (-c * f + d * b * e) * sy, a * e * sy, (d * f + c * b * e) * sy, 0, d * a * sz, -b * sz, c * a * sz, 0, x, y, z, 1]);
  },
  mira(e, t) { let z = V.uni(V.res(e, t)), x = V.uni(V.cruz([0, 1, 0], z)), y = V.cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.pun(x, e), -V.pun(y, e), -V.pun(z, e), 1]); },
  persp(fov, asp, n, f) { const k = 1 / Math.tan(fov / 2); return new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); },
  punto: (m, p) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [0, 1, 2].map((r) => (m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]) / (w || 1)); }
};
const V = {
  sum: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], res: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], esc: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  pun: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  lar: (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), uni: (a) => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
/** El nombre lo escribe la persona y luego se pinta en la página: sin signos que HTML entienda. */
const apodo = (t) => String(t || '').replace(/[<>&"'`|{}]/g, '').trim().slice(0, 16);
