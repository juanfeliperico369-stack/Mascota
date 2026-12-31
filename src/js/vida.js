// La vida alrededor: la olla, las visitas, las amistades y los sellos. Puro, salvo el dibujo de los platos.
/** Recetas: i ingredientes, s sacia, q ánimo, c color, f forma (0 vaso, 1 tazón, 2 plato, 3 frasco). El nombre va por orden en @platos. */
const RECETAS = {
  jugo: { i: ['mora', 'mora'], s: 24, q: 12, c: '#6B2A6E', f: 0 }, arepa: { i: ['maiz', 'maiz'], s: 38, q: 8, c: '#F6D27A', f: 2 }, lulada: { i: ['lulo', 'lulo'], s: 24, q: 16, c: '#B7C94A', f: 0 }, hogao: { i: ['aji', 'tomate'], s: 28, q: 12, c: '#D9432E', f: 1 },
  picante: { i: ['aji', 'mango'], s: 26, q: 18, c: '#FFB02E', f: 2 }, crema: { i: ['calabaza', 'papa'], s: 52, q: 10, c: '#F2902B', f: 1 }, doradas: { i: ['papa', 'papa'], s: 46, q: 10, c: '#E0B24C', f: 2 }, frijolada: { i: ['frijol', 'maiz', 'tomate'], s: 64, q: 14, c: '#7A2F3A', f: 1 },
  rubies: { i: ['granada', 'mango', 'uchuva'], s: 50, q: 30, c: '#C2224B', f: 2 }, mermelada: { i: ['uchuva', 'uchuva'], s: 26, q: 24, c: '#FF9E1F', f: 3 }, sancocho: { i: ['calabaza', 'maiz', 'papa'], s: 74, q: 16, c: '#D9B04A', f: 1 }, postre: { i: ['granada', 'mora', 'uchuva'], s: 44, q: 36, c: '#E37AA8', f: 0 }
};
const PLATOS = [...Object.keys(RECETAS), 'sopa'], platoDe = (k) => RECETAS[k] || { i: [], s: 30, q: 4, c: '#A8B35A', f: 1 };
const AMIGOS = ['m', 'v', 'l', 'g', 'r'], HECHOS = ['mimar', 'comer', 'banar', 'dormir', 'jugar', 'sembrar', 'cosechar', 'vestir', 'pasear', 'cantar', 'foto', 'decorar', 'cocinar', 'visita', 'palabra', 'caso', 'pelota'], ESPERA = 7 * 60000;
/** Qué sale de la olla con esos ingredientes, sin importar el orden. */
const mezcla = (l) => { const k = [...l].sort().join(); return Object.keys(RECETAS).find((r) => RECETAS[r].i.join() === k) || 'sopa'; };
/** Cocina: gasta lo de la huerta y deja un plato. Devuelve null si falta algo. */
function cocina(S, l) {
  if (l.length < 2 || l.length > 3) return null; const u = {}; for (const k of l) u[k] = (u[k] || 0) + 1; for (const k in u) if (!Object.hasOwn(CULTIVOS, k) || k === 'manzana' || (S.comida[k] || 0) < u[k]) return null;
  for (const k in u) S.comida[k] -= u[k]; const p = mezcla(l), nueva = p !== 'sopa' && !S.recetas.includes(p); S.platos[p] = (S.platos[p] || 0) + 1; if (nueva) S.recetas.push(p); return { p, nueva };
}
/** Cada quien visita después de haber salido en el cuento. */
const conocidos = (S) => AMIGOS.filter((k) => S.nivel > HABLA.indexOf(k) + 1);
/** Si ya es hora, llega alguien y pide algo que sí se puede conseguir. */
function llega(S, ahora, r = Math.random) {
  if (S.visita || ahora < S.prox) return false; const l = conocidos(S); if (!l.length) return false;
  const c = Object.keys(CULTIVOS).filter((k) => k !== 'manzana' && tiene(S, 'comida:' + k)), p = Object.keys(RECETAS).filter((k) => RECETAS[k].i.every((x) => c.includes(x))), plato = p.length && r() < .6;
  S.visita = { k: elige(l, r), p: plato ? 'plato:' + elige(p, r) : 'comida:' + elige(c.length ? c : ['mora'], r) }; return true;
}
const cuantoPide = (v) => v.p.startsWith('comida') ? 2 : 1;
const despensa = (S, id) => { const [s, k] = id.split(':'); return (s === 'plato' ? S.platos : S.comida)[k] || 0; };
/** Entrega lo pedido. Cada tres favores, un recuerdo. */
function atiende(S, ahora) {
  const v = S.visita, n = v && cuantoPide(v); if (!v || despensa(S, v.p) < n) return null; const [s, k] = v.p.split(':'); (s === 'plato' ? S.platos : S.comida)[k] -= n;
  const h = s === 'plato' ? 24 + RECETAS[k].i.length * 8 : 20, a = S.amigos[v.k] = S.amigos[v.k] + 1; S.hojas += h; S.animo = Math.min(100, S.animo + 14); S.rasgos.t++; S.visita = null; S.prox = ahora + ESPERA; return { k: v.k, h, recuerdo: a % 3 === 0 && a <= 9 ? AMIGOS.indexOf(v.k) * 3 + a / 3 - 1 : -1 };
}
const despide = (S, ahora) => { S.visita = null; S.prox = ahora + ESPERA / 2; };
/** Cada sello: cuánto va y cuánto pide. Mismo orden que @sellos. */
const he = (k, n) => (S) => [S.hechos[k] || 0, n];
const SELLOS = [he('mimar', 1), he('mimar', 300), he('comer', 50), he('banar', 15), he('dormir', 15), he('cosechar', 40), (S) => [S.paseos, 10], (S) => [S.paseos, 50], he('cantar', 20), he('foto', 10), he('vestir', 40), (S) => [Math.min(8, TODOS.filter((j) => S.records[j]).length), 8], (S) => [S.recetas.length, 1], (S) => [S.recetas.length, 12], he('visita', 10), (S) => [AMIGOS.filter((k) => S.amigos[k] >= 3).length, 5],
  (S) => [S.nivel - 1, 10], (S) => [S.nivel, 50], (S) => [S.nivel - 1, 100], (S) => [S.records.estrellas || 0, 8], (S) => [S.records.parejas || 0, 15], (S) => [S.tengo.length - BASE.length, 60], (S, h) => [h < 4 ? 1 : 0, 1], (S, h) => [h === 5 || h === 6 ? 1 : 0, 1],
  (S) => [VOCES.filter((k) => S.voc[k] >= SABE).length, 1], (S) => [VOCES.filter((k) => S.voc[k] >= SABE).length, 12], (S) => [S.frases.length, 8], (S) => [S.casos, 10], (S) => [S.peloteo, 10], (S) => [S.records.trazo || 0, 100]];
/** El primer sello que se cumplió y no se tenía, o -1. Trae sus hojas. */
function sella(S, hora) { const i = SELLOS.findIndex((f, k) => { if (S.sellos.includes(k)) return false; const [a, n] = f(S, hora); return a >= n; }); if (i >= 0) { S.sellos.push(i); S.hojas += 30; } return i; }
/** Lo de este archivo en una partida que llega de fuera. */
function limpiaVida(s, o, ahora) {
  const cu = (x, l, m) => { const r = {}; for (const k of l) if (x && Object.hasOwn(x, k)) { const n = Math.floor(num(x[k], 0, m, 0)); if (n) r[k] = n; } return r; }, li = (x) => Array.isArray(x) ? x : [];
  s.platos = cu(o.platos, PLATOS, 999); s.recetas = [...new Set(li(o.recetas).filter((k) => typeof k === 'string' && Object.hasOwn(RECETAS, k)))]; s.hechos = cu(o.hechos, HECHOS, 1e7); s.amigos = { m: 0, v: 0, l: 0, g: 0, r: 0, ...cu(o.amigos, AMIGOS, 1e6) }; s.sellos = [...new Set(li(o.sellos).filter((i) => Number.isInteger(i) && i >= 0 && i < SELLOS.length))]; s.prox = num(o.prox, 0, ahora + ESPERA, 0);
  const v = o.visita, [a, b] = typeof v?.p === 'string' ? v.p.split(':') : []; s.visita = v && AMIGOS.includes(v.k) && (a === 'plato' && Object.hasOwn(RECETAS, b) || a === 'comida' && Object.hasOwn(CULTIVOS, b)) ? { k: v.k, p: a + ':' + b } : null;
}
/** La pieza en 3D de un plato servido. */
function sirve(b, k) {
  const u = platoDe(k), r = azarDe(k.length * 31 + k.charCodeAt(0));
  if (u.f === 0) { b.torno(0, -.6, 0, [[.3, 0], [.34, .05], [.46, 1.1], [.5, 1.12], [.44, 1.08], [0, 1.06]], u.c, 22).aro(0, .5, 0, .47, .035, CR, 22); if (k === 'postre') { for (const [x, y, z, t] of [[0, .72, 0, .3], [-.2, .62, .12, .2], [.22, .62, .1, .2]]) b.bola(x, y, z, t, CR); b.bola(0, 1.05, 0, .1, RO); } else { b.tubo([[.12, .3, 0], [.32, 1.05, 0]], .045, RS).hoja([-.18, .55, .1], [-.6, 1, .2], [0, .2, 1], .4, hex3(VE), 0); } }
  else if (u.f === 1) { b.torno(0, -.5, 0, [[.28, 0], [.34, .07], [.72, .45], [.8, .72], [.74, .74], [.68, .62]], { sopa: AZ, hogao: CR, crema: '#5DBB63', frijolada: '#C97B3A', sancocho: '#E8556A' }[k], 24).torno(0, .14, 0, [[.7, 0], [.62, .13], [.36, .25], [0, .29]], u.c, 24); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = .12 + i * .065; b.sup(Math.cos(a) * d, .44 - d * d * .55, Math.sin(a) * d, .1, .07, .1, i % 3 ? mezclaC(u.c, i % 2 ? '#FFFFFF' : '#5DBB63') : hex3(CR)); } b.hoja([0, .42, .05], [.3, 1, .3], [1, 0, 0], .34, hex3(VE), 0); }
  else if (u.f === 2) { b.torno(0, -.3, 0, [[.4, 0], [.78, .08], [.98, .2], [.96, .24], [.7, .13], [0, .12]], CR, 28).aro(0, -.07, 0, .97, .03, AZ, 28); if (k === 'arepa') b.sup(0, .02, 0, .62, .17, .62, u.c, .7, 1, 22, 9).sup(.1, .2, .1, .16, .05, .14, '#FFF3C0', .5); else for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .1 + i * .055, c = k === 'rubies' ? [u.c, '#FFB52E', '#FFC95C'][i % 3] : k === 'picante' && i % 3 === 0 ? RO : u.c; b.sup(Math.cos(a) * d, .02 + (9 - i) * .03, Math.sin(a) * d, .17, .12, .13 + r() * .05, c, k === 'rubies' ? 1 : .7); } }
  else b.torno(0, -.6, 0, [[.4, 0], [.52, .08], [.54, .8], [.4, .95], [.38, 1]], u.c, 22).cil(0, .4, 0, .44, .44, .2, RO, 22).caja(0, -.18, .5, .6, .42, .1, CR, .3).bola(0, -.18, .57, .11, u.c, .11, .04);
  return b;
}
const mezclaC = (a, b) => mezC(hex3(a), hex3(b), .35);
