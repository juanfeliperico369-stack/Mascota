// Palabras de tinta: doce signos de un solo trazo que la mascota aprende. Leer el trazo es puro: puntos entran, signo sale.
const arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const quiebra = (l) => l.slice(1).flatMap((b, i) => arco(12, (t) => [mez(l[i][0], b[0], t), mez(l[i][1], b[1], t)]).slice(i ? 1 : 0));
/** Cada signo con sus maneras de dibujarse; y crece hacia abajo, como en la pantalla. El nombre va por orden en @palabras. */
const SIGNOS = {
  bola: { c: '#E5484D', cerrado: 1, m: [arco(40, (t) => [Math.cos(t * TAU), Math.sin(t * TAU)])] },
  agua: { c: '#38A3E0', m: [arco(40, (t) => [t * 4, Math.sin(t * TAU * 2) * .5]), arco(40, (t) => [t * 4, -Math.sin(t * TAU * 2) * .5]), arco(40, (t) => [t * 4, Math.sin(t * TAU * 3) * .45]), arco(40, (t) => [t * 4, -Math.sin(t * TAU * 1.5) * .5])] },
  luna: { c: '#E8C95A', m: [arco(40, (t) => [Math.cos(.9 + t * 4.5), Math.sin(.9 + t * 4.5)]), arco(40, (t) => [Math.cos(1.35 + t * 3.6), Math.sin(1.35 + t * 3.6)])] },
  estrella: { c: '#FFC21A', cerrado: 1, m: [quiebra(Array.from({ length: 6 }, (_, i) => [Math.sin(i * TAU * .4), -Math.cos(i * TAU * .4)]))] },
  corazon: { c: '#F0569A', cerrado: 1, m: [arco(48, (t) => { const a = t * TAU; return [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; })] },
  viento: { c: '#6FC7B5', m: [1, -1].flatMap((s) => [2, 2.6].flatMap((v) => [0, 2, 4].map((g) => arco(56, (t) => { const a = g + s * t * TAU * v, r = .08 + t * .92; return [Math.cos(a) * r, Math.sin(a) * r]; })))) },
  rayo: { c: '#8E6BE0', m: [quiebra([[0, 0], [1, 0], [0, 1.3], [1, 1.3]]), quiebra([[.7, 0], [0, .8], [.8, .8], [.1, 1.7]]), quiebra([[.5, 0], [0, .7], [.8, .9], [.2, 1.7]])] },
  salta: { c: '#F2802B', m: [quiebra([[0, 1], [.6, 0], [1.2, 1]]), quiebra([[0, 1.3], [.5, 0], [1, 1.3]])] },
  baila: { c: '#B2306E', cerrado: 1, m: [arco(48, (t) => { const a = t * TAU, d = 1 + Math.sin(a) ** 2; return [Math.cos(a) / d, Math.sin(a) * Math.cos(a) / d * 1.25]; }), arco(48, (t) => { const a = t * TAU, d = 1 + Math.sin(a) ** 2; return [Math.sin(a) * Math.cos(a) / d * 1.25, Math.cos(a) / d]; })] },
  risa: { c: '#2FA876', m: [arco(30, (t) => [-Math.cos(t * Math.PI), Math.sin(t * Math.PI) * .75]), arco(30, (t) => [-Math.cos(t * Math.PI), Math.sin(t * Math.PI) * 1.15])] },
  casa: { c: '#B98355', cerrado: 1, m: [quiebra([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]), quiebra([[0, 0], [1.35, 0], [1.35, 1], [0, 1], [0, 0]])] },
  bocado: { c: '#8FD14F', cerrado: 1, m: [quiebra([[.6, 0], [1.2, 1], [0, 1], [.6, 0]])] }
};
const VOCES = Object.keys(SIGNOS), SABE = 3, NT = 40;
/** Dos palabras aprendidas, una tras otra. El orden no importa. El nombre va por orden en @combos. */
const COMBOS = { burbujas: ['bola', 'agua'], cometa: ['bola', 'viento'], vuelo: ['salta', 'viento'], cielo: ['estrella', 'luna'], picnic: ['bocado', 'corazon'], fiesta: ['baila', 'estrella'], arcoiris: ['rayo', 'risa'], nana: ['corazon', 'luna'] };
const comboDe = (a, b) => Object.keys(COMBOS).find((k) => COMBOS[k].includes(a) && COMBOS[k].includes(b) && a !== b) || '';
const largo = (l) => l.reduce((s, p, i) => i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0);
/** Reparte n puntos a la misma distancia a lo largo del trazo. */
function reparte(l, n = NT) { const paso = largo(l) / (n - 1), r = [l[0].slice()]; let falta = paso, a = l[0]; for (let i = 1; i < l.length; i++) { let b = l[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d >= falta && d > 0 && r.length < n) { a = [mez(a[0], b[0], falta / d), mez(a[1], b[1], falta / d)]; r.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); falta = paso; } falta -= d; a = b; } while (r.length < n) r.push(l[l.length - 1].slice()); return r; }
/** Al centro y al mismo tamaño, sin perder la proporción. */
function normal(l) { const p = reparte(l), x = p.map((q) => q[0]), y = p.map((q) => q[1]), an = Math.max(...x) - Math.min(...x), al = Math.max(...y) - Math.min(...y), k = 1 / Math.max(an, al, 1e-6), cx = (Math.max(...x) + Math.min(...x)) / 2, cy = (Math.max(...y) + Math.min(...y)) / 2; return p.map((q) => [(q[0] - cx) * k, (q[1] - cy) * k]); }
const gira2 = (l, a) => l.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
const lejania = (a, b, d, s, tope) => { let t = 0; for (let i = 0; i < NT; i++) { const q = b[((s + d * i) % NT + NT) % NT]; t += Math.hypot(a[i][0] - q[0], a[i][1] - q[1]); if (t > tope) return Infinity; } return t; };
let MOLDES;
/** Qué signo es. Devuelve {k, d}: d es la distancia media; por encima de .15 no se adivina. */
function leeTrazo(l) {
  if (l.length < 6) return { k: '', d: 1 }; { const x = l.map((q) => q[0]), y = l.map((q) => q[1]), an = Math.max(...x) - Math.min(...x), al = Math.max(...y) - Math.min(...y); if (Math.min(an, al) < Math.max(an, al) * .12) return { k: '', d: 1 }; } MOLDES = MOLDES || VOCES.flatMap((k) => SIGNOS[k].m.map((m) => ({ k, p: normal(m) }))); let mejor = { k: '', d: 1 };
  const abierto = Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]) / Math.max(1e-6, largo(l));
  for (const g of [0, -.16, .16, -.3, .3]) { const p = normal(g ? gira2(l, g) : l); for (const m of MOLDES) { const ce = SIGNOS[m.k].cerrado; if (ce && abierto > .2) continue; const pena = Math.abs(g) * .05; for (const d of [1, -1]) for (let s = 0; s < (ce ? NT : 1); s++) { const t = lejania(p, m.p, d, ce ? s : d > 0 ? 0 : NT - 1, mejor.d * NT) / NT + pena; if (t < mejor.d) mejor = { k: m.k, d: t }; } } }
  return mejor.d > .15 ? { k: '', d: mejor.d } : mejor;
}
/** La letra de cada quien: veinticuatro puntos en números de 0 a 99, para el cuaderno. */
const guardaLetra = (l) => { const p = reparte(l, 24), x = p.map((q) => q[0]), y = p.map((q) => q[1]), a = Math.min(...x), b = Math.min(...y), t = Math.max(Math.max(...x) - a, Math.max(...y) - b, 1e-6); return p.flatMap((q) => [Math.round((q[0] - a) / t * 99), Math.round((q[1] - b) / t * 99)]); };
const puntosDe = (S, k) => { const l = S.letra[k]; return l ? Array.from({ length: 24 }, (_, i) => [l[i * 2] / 99, l[i * 2 + 1] / 99]) : SIGNOS[k].m[0]; };
/** El signo como línea de SVG, con la letra de la persona si ya lo escribió. */
function trazoSvg(S, k) { const p = normal(puntosDe(S, k)); return `<svg viewBox="-13 -13 26 26" aria-hidden="true" class="signo" style="--s:${SIGNOS[k].c}"><path d="M${p.map((q) => q.map((v) => (v * 20).toFixed(1)).join(' ')).join('L')}"/></svg>`; }
const conoce = (S, k) => S.voc[k] || 0;
/** Anota un intento. Devuelve true si con este ya la aprendió. */
function aprende(S, k) { const a = conoce(S, k); if (a >= SABE) return false; S.voc[k] = a + 1; return a + 1 === SABE; }
const RINCONES = ['cabeza', 'panza', 'pies'], rinconDe = (S) => RINCONES[S.sem % 3];
/** Lo de este archivo y de los casos en una partida que llega de fuera. */
function limpiaTinta(s, o) {
  s.voc = {}; s.letra = {}; for (const k of VOCES) { const n = Math.floor(num(o.voc?.[k], 0, SABE, 0)); if (n) s.voc[k] = n; const l = o.letra?.[k]; if (Array.isArray(l) && l.length === 48 && l.every((v) => Number.isInteger(v) && v >= 0 && v <= 99)) s.letra[k] = l.slice(); }
  s.frases = [...new Set((Array.isArray(o.frases) ? o.frases : []).filter((k) => typeof k === 'string' && Object.hasOwn(COMBOS, k)))]; s.peloteo = Math.floor(num(o.peloteo, 0, 1e5, 0)); s.rincon = o.rincon ? 1 : 0; s.casos = Math.floor(num(o.casos, 0, 1e6, 0)); s.tend = (Array.isArray(o.tend) ? o.tend : []).filter((x) => typeof x === 'string' && /^[mvlgr][01]$/.test(x)).slice(-8);
}
