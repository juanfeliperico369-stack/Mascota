// Escultura: piezas sólidas, el cuerpo de la mascota (campo de distancias hecho malla), su copa y sus accesorios. Puro: no toca WebGL.
class Molde {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.m = null; }
  /** Todo lo que se agregue dentro de f queda movido por la matriz m. */
  en(m, f) { const v = this.m; this.m = v ? M.por(v, m) : m; f(this); this.m = v; return this; }
  mete(p, n, c, idx) {
    const b = this.p.length / 3, m = this.m;
    for (let k = 0; k < p.length; k += 3) {
      let a = [p[k], p[k + 1], p[k + 2]], d = [n[k], n[k + 1], n[k + 2]];
      if (m) { a = [0, 1, 2].map((r) => m[r] * a[0] + m[4 + r] * a[1] + m[8 + r] * a[2] + m[12 + r]); const e = [0, 1, 2].map((q) => m[q * 4] ** 2 + m[q * 4 + 1] ** 2 + m[q * 4 + 2] ** 2); d = V.uni([0, 1, 2].map((r) => m[r] * d[0] / e[0] + m[4 + r] * d[1] / e[1] + m[8 + r] * d[2] / e[2])); }
      this.p.push(...a); this.n.push(...d); this.c.push(c[0], c[1], c[2], c[3] ?? 1);
    }
    for (const x of idx) this.i.push(b + x); return this;
  }
  /** Superelipsoide: e=1 bola, e pequeño caja redondeada. Con e1 pequeño y e2=1, un cilindro. */
  sup(x, y, z, rx, ry, rz, col, e1 = 1, e2 = e1, u = 14, v = 9) {
    const c = typeof col === 'string' ? hex3(col) : col, P = [], N = [], I = [], po = (w, e) => Math.sign(w) * Math.pow(Math.abs(w), e);
    for (let j = 0; j <= v; j++) for (let i = 0; i <= u; i++) {
      const f = -Math.PI / 2 + Math.PI * j / v, t = TAU * i / u, cf = Math.cos(f), sf = Math.sin(f), ct = Math.cos(t), st = Math.sin(t);
      P.push(x + rx * po(cf, e1) * po(ct, e2), y + ry * po(sf, e1), z + rz * po(cf, e1) * po(st, e2));
      N.push(...V.uni([po(cf, 2 - e1) * po(ct, 2 - e2) / rx, po(sf, 2 - e1) / ry, po(cf, 2 - e1) * po(st, 2 - e2) / rz]));
      if (i < u && j < v) { const a = j * (u + 1) + i, b = a + u + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    return this.mete(P, N, P.length ? Array(4).fill(0) && c : c, I);
  }
  bola(x, y, z, r, col, ry = r, rz = r, u = 12, v = 8) { return this.sup(x, y, z, r, ry, rz, col, 1, 1, u, v); }
  caja(x, y, z, a, b, c, col, e = .28) { return this.sup(x, y, z, a / 2, b / 2, c / 2, col, e, e, 16, 8); }
  /** Torno: perfil de [radio, alto] de abajo hacia arriba. */
  torno(x, y, z, perf, col, u = 16) {
    const c = typeof col === 'string' ? hex3(col) : col, P = [], N = [], I = [], n = perf.length;
    for (let j = 0; j < n; j++) { const a = perf[Math.max(0, j - 1)], b = perf[Math.min(n - 1, j + 1)], d = V.uni([b[1] - a[1], -(b[0] - a[0]), 0]); for (let i = 0; i <= u; i++) { const t = TAU * i / u, s = Math.sin(t), k = Math.cos(t); P.push(x + perf[j][0] * k, y + perf[j][1], z + perf[j][0] * s); N.push(d[0] * k, d[1], d[0] * s); if (i < u && j < n - 1) { const q = j * (u + 1) + i, w = q + u + 1; I.push(q, w, q + 1, w, w + 1, q + 1); } } }
    return this.mete(P, N, c, I);
  }
  cil(x, y, z, r0, r1, h, col, u = 14) { const b = Math.min(.04, h / 4, r0 / 2 + .001); return this.torno(x, y, z, [[0, 0], [r0 - b, 0], [r0, b], [r1, h - b], [Math.max(0, r1 - b), h], [0, h]], col, u); }
  /** Tubo por una lista de puntos; r puede ser número o función de 0 a 1. */
  tubo(pts, r, col, u = 8) {
    const c = typeof col === 'string' ? hex3(col) : col, P = [], N = [], I = [], n = pts.length, R = typeof r === 'function' ? r : () => r; let up = [0, 0, 1];
    for (let j = 0; j < n; j++) { const d = V.uni(V.res(pts[Math.min(n - 1, j + 1)], pts[Math.max(0, j - 1)])); if (Math.abs(V.pun(d, up)) > .95) up = [1, 0, 0]; const a = V.uni(V.cruz(up, d)), b = V.cruz(d, a); up = b; const q = R(j / (n - 1)); for (let i = 0; i <= u; i++) { const t = TAU * i / u, w = V.sum(V.esc(a, Math.cos(t)), V.esc(b, Math.sin(t))); P.push(...V.sum(pts[j], V.esc(w, q))); N.push(...w); if (i < u && j < n - 1) { const e = j * (u + 1) + i, f = e + u + 1; I.push(e, e + 1, f, f, e + 1, f + 1); } } }
    this.mete(P, N, c, I); const p0 = pts[0], p1 = pts[n - 1]; this.bola(...p0, R(0), c, R(0), R(0), u, 5); return this.bola(...p1, R(1), c, R(1), R(1), u, 5);
  }
  aro(x, y, z, R, r, col, u = 20, eje = 'y', arco = TAU) { const l = []; for (let i = 0; i <= u; i++) { const t = arco * i / u, a = Math.cos(t) * R, b = Math.sin(t) * R; l.push(eje === 'y' ? [x + a, y, z + b] : eje === 'z' ? [x + a, y + b, z] : [x, y + a, z + b]); } return this.tubo(l, r, col, 7); }
  /** Hoja: una lente aplastada con punta. Forma 0 óvalo, 1 palmeada, 2 aguja, 3 estrella. */
  hoja(p, d, lado, tam, col, forma = 0) {
    const c = [...col, .15], a = V.uni(d), b = V.uni(V.cruz(a, lado)), q = V.cruz(b, a);
    const una = (ang, L, W) => { const e = V.sum(V.esc(a, Math.cos(ang)), V.esc(b, Math.sin(ang))), f = V.cruz(q, e), P = [], N = [], I = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]; const at = (x, y, z) => V.sum(p, V.sum(V.esc(e, x), V.sum(V.esc(f, y), V.esc(q, z)))); for (const v of [at(0, 0, 0), at(L * .45, W, 0), at(L * .5, 0, W * .35), at(L * .45, -W, 0), at(L * .5, 0, -W * .3), at(L, 0, 0)]) P.push(...v); const n = [V.esc(a, -1), f, q, V.esc(f, -1), V.esc(q, -1), a]; for (const v of n) N.push(...V.uni(V.sum(v, V.esc(q, .25)))); this.mete(P, N, c, [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 1, 4, 5, 1, 2, 5, 2, 3, 5, 3, 4, 5, 4, 1]); };
    if (forma === 1) for (const g of [-1.5, -.75, 0, .75, 1.5]) una(g, tam * (1 - Math.abs(g) * .18), tam * .2);
    else if (forma === 2) for (const g of [-.5, 0, .5]) una(g, tam * 1.15, tam * .09); else if (forma === 3) for (let k = 0; k < 5; k++) una(k * TAU / 5, tam * .62, tam * .24); else una(0, tam, tam * .36); return this;
  }
}
// ---- El cuerpo -----------------------------------------------------------
// Se llaman cientos de miles de veces al abrir: sin listas nuevas y con raíz directa.
const elip = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], u = x / r[0], v = y / r[1], w = z / r[2], k0 = Math.sqrt(x * x + y * y + z * z), k1 = Math.sqrt(u * u + v * v + w * w); return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; };
const caps = (p, a, b, r) => { const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], u = b[0] - a[0], v = b[1] - a[1], w = b[2] - a[2], h = lim((x * u + y * v + z * w) / (u * u + v * v + w * w)), i = x - u * h, j = y - v * h, k = z - w * h; return Math.sqrt(i * i + j * j + k * k) - r; };
const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
/** Medidas de la mascota: g va de semilla (0) a árbol (1); ancho y alto los escoge la persona. */
function medidas(g, ancho = .5, alto = .5) {
  const w = mez(.88, 1.13, ancho), h = mez(.9, 1.12, alto), cab = mez(1.06, .93, g);
  return { w, h, g, cu: [0, .6 * h, 0], cuR: [.53 * w * mez(.92, 1.04, g), .5 * h, .47 * w], ca: [0, 1.22 * h, .02], caR: [.65 * w * cab, .55 * cab, .56 * cab], pi: .27 * w, br: .47 * w, tope: 1.22 * h + .55 * cab };
}
/** Distancia a cada hueso: 0 cuerpo, 1 cabeza, 2-3 brazos, 4-5 piernas, 6 cola. */
function partes(p, m) {
  const x = Math.abs(p[0]), i = p[0] < 0 ? 0 : 1, q = [x, p[1], p[2]], h = m.h;
  const ca = une(une(elip(p, m.ca, m.caR), V.lar(V.res(q, [.45 * m.w, 1.06 * h, .24])) - .17, .16), caps(p, [0, m.tope - .1, 0], [.02, m.tope + .03, -.01], .11), .16);
  const br = une(caps(q, [m.br, .8 * h, .06], [m.br + .2, .5 * h, .16], .105), V.lar(V.res(q, [m.br + .22, .46 * h, .19])) - .135, .06);
  const pi = une(caps(q, [m.pi, .34, 0], [m.pi + .02, .12, .03], .16), elip(q, [m.pi + .02, .1, .1], [.175, .115, .235]), .08);
  let co = caps(p, [0, .34, -.38], [.02, .28, -.66], .1); co = une(co, caps(p, [.02, .28, -.66], [.1, .47, -.83], .075), .07); co = une(co, caps(p, [.1, .47, -.83], [.16, .6, -.68], .055), .05);
  return [elip(p, m.cu, m.cuR), ca, i ? 9 : br, i ? br : 9, i ? 9 : pi, i ? pi : 9, co];
}
const campo = (p, m) => { const d = partes(p, m); let r = une(d[0], d[1], .3); r = une(r, Math.min(d[2], d[3]), .1); r = une(r, Math.min(d[4], d[5]), .14); return une(r, d[6], .12); };
/** Redes de superficie: del campo a una malla lisa, con el peso de cada hueso. */
function esculpe(m, paso = .058) {
  const o = [-1.02, -.06, -1.02], n = [Math.ceil(2.04 / paso) + 1, Math.ceil((m.tope + .3) / paso) + 1, Math.ceil(1.78 / paso) + 1], S = new Float32Array(n[0] * n[1] * n[2]), id = (x, y, z) => x + n[0] * (y + n[1] * z);
  // Por bloques de 4: si el centro está lejos de la piel, todo el bloque queda de un solo lado y no se calcula punto por punto.
  const F = 4, lejos = F * paso * 1.1, en = (x, y, z) => campo([o[0] + x * paso, o[1] + y * paso, o[2] + z * paso], m);
  for (let z = 0; z < n[2]; z += F) for (let y = 0; y < n[1]; y += F) for (let x = 0; x < n[0]; x += F) {
    const c = en(x + 1.5, y + 1.5, z + 1.5), ya = Math.abs(c) > lejos;
    for (let k = z; k < Math.min(z + F, n[2]); k++) for (let j = y; j < Math.min(y + F, n[1]); j++) for (let i = x; i < Math.min(x + F, n[0]); i++) S[id(i, j, k)] = ya ? c : en(i, j, k);
  }
  const P = [], N = [], C = [], B = [], I = [], cel = new Int32Array(S.length).fill(-1);
  for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
    let neg = 0, k = 0, a = [0, 0, 0]; const v = []; for (let e = 0; e < 8; e++) { v[e] = S[id(x + (e & 1), y + (e >> 1 & 1), z + (e >> 2))]; if (v[e] < 0) neg++; } if (!neg || neg === 8) continue;
    for (let e = 0; e < 8; e++) for (let d = 0; d < 3; d++) if (!(e >> d & 1)) { const f = e | 1 << d; if (v[e] < 0 !== v[f] < 0) { const t = v[e] / (v[e] - v[f]); for (let q = 0; q < 3; q++) a[q] += (e >> q & 1) + (q === d ? t : 0); k++; } }
    const p = [0, 1, 2].map((q) => o[q] + ([x, y, z][q] + a[q] / k) * paso), h = .012, nn = V.uni([0, 1, 2].map((q) => { const s = p.slice(), r = p.slice(); s[q] += h; r[q] -= h; return campo(s, m) - campo(r, m); }));
    const d = partes(p, m), w = d.map((q) => Math.exp(-Math.max(q, 0) * 14)), or = [0, 1, 2, 3, 4, 5, 6].sort((i, j) => w[j] - w[i]); let w0 = w[or[0]] / (w[or[0]] + w[or[1]]);
    cel[id(x, y, z)] = P.length / 3; P.push(...p); N.push(...nn); B.push(or[0], or[1], w0); const punta = (d[2] < .02 || d[3] < .02) && p[1] < .56 * m.h || (d[4] < .02 || d[5] < .02) && p[1] < .17 || d[6] < .02 && p[2] < -.7; C.push(1, 1, 1, punta ? 0 : 1);
  }
  const cara = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; inv ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); };
  for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) { const s = S[id(x, y, z)] < 0; const g = (dx, dy, dz) => cel[id(x - dx, y - dy, z - dz)];
    if (s !== S[id(x + 1, y, z)] < 0) cara(g(0, 1, 1), g(0, 0, 1), g(0, 1, 0), g(0, 0, 0), !s);
    if (s !== S[id(x, y + 1, z)] < 0) cara(g(1, 0, 1), g(1, 0, 0), g(0, 0, 1), g(0, 0, 0), !s);
    if (s !== S[id(x, y, z + 1)] < 0) cara(g(1, 1, 0), g(0, 1, 0), g(1, 0, 0), g(0, 0, 0), !s); }
  return { p: P, n: N, c: C, b: B, i: I };
}
// ---- La copa: cada rama se abre en dos, y cada una en dos otra vez --------
const COPAS = {
  ocobo: { h: ['#F0569A', '#FF8FBF', '#D93A80'], f: 3, r: '#6B4A3A' }, guayacan: { h: ['#FFC21A', '#FFD95A', '#F2A100'], f: 3, r: '#5A4632' }, yarumo: { h: ['#B9CDBE', '#DDE8DC', '#8FB59B'], f: 1, r: '#8A8F88' },
  arce: { h: ['#E2502F', '#F58A2C', '#B8321F'], f: 1, r: '#5B3B30' }, jacaranda: { h: ['#8E6BE0', '#B79BF2', '#6B47C4'], f: 0, r: '#4D4048' }, cerezo: { h: ['#FFD3E0', '#FFF0F4', '#FFB1CB'], f: 3, r: '#4A2F35' },
  araucaria: { h: ['#1F6B52', '#2F8F68', '#164D40'], f: 2, r: '#6A4B3C' }, sauce: { h: ['#9CC54B', '#C3DE72', '#7DA935'], f: 2, r: '#6E5B3C', cae: 1 }, baobab: { h: ['#4E9A4A', '#79BD5B', '#357A3C'], f: 0, r: '#A9836A', g: 1.7 },
  infinita: { h: ['#F0569A', '#FFC21A', '#2FA876', '#4C86F0', '#8E6BE0', '#F58A2C'], f: 0, r: '#3A3350' }
};
/** nivel 0-100: nace con una hoja y termina con la copa llena. Base en el origen. */
function copa(tipo, nivel, animo = 1) {
  const t = COPAS[tipo] || COPAS.ocobo, b = new Molde(), r = azarDe(77 + tipo.length * 13), H = t.h.map(hex3), R = hex3(t.r), prof = 1 + Math.min(4, Math.floor(nivel / 18)), lar = mez(.17, .25, lim(nivel / 60)), gor = (t.g || 1) * mez(.045, .085, lim(nivel / 100)), seca = 1 - animo;
  const pinta = () => mezC(elige(H, r), [.62, .5, .3], seca * .65);
  const hojea = (p, d, k) => { if (prof < 2) { for (const s of [-1, 1]) b.hoja(p, V.uni([s, .75 - seca * 1.3, .1]), [0, 1, .3], .33, pinta(), t.f === 3 ? 0 : t.f); return; } for (let i = 0; i < k; i++) { const e = V.uni([d[0] + (r() - .5) * 2, d[1] + (r() - .35) * 1.5 - seca * 1.6 - (t.cae ? 1.2 : 0), d[2] + (r() - .5) * 2]); b.hoja(p, e, V.uni([r() - .5, 1, r() - .5]), mez(.17, .25, r()) * (prof < 2 ? 1.5 : 1), pinta(), t.f); } };
  const rama = (p, d, l, g, n) => { const m = V.sum(p, V.esc(d, l * .5)), q = V.sum(V.sum(p, V.esc(d, l)), [0, .02 * n, 0]); b.tubo([p, V.sum(m, [(r() - .5) * .04, .01, (r() - .5) * .04]), q], (u) => g * (1 - u * .35), [...R, mez(1, .5, 1 - n / prof)], 6); if (n <= 1) { hojea(q, d, prof < 2 ? 2 : nivel > 60 ? 6 : 5); return; } if (n <= 2) hojea(m, d, 1);
    const ang = mez(.45, .75, r()), eje = V.uni(V.cruz(d, [Math.cos(n * 2.4), .1, Math.sin(n * 2.4)])); for (const s of [-1, 1]) { const e = V.uni(V.sum(V.esc(d, Math.cos(ang)), V.esc(eje, Math.sin(ang) * s))); rama(q, V.uni(V.sum(e, [0, .18, 0])), l * mez(.72, .9, r()), g * .66, n - 1); } };
  rama([0, -.03, 0], V.uni([.12, 1, 0]), lar, gor, prof); return b;
}
// ---- Accesorios: cada uno nace en el origen de su ancla ------------------
const TI = '#1D1A2B', RO = '#E5484D', AM = '#FFC21A', AZ = '#2F6FDE', VE = '#2FA876', RS = '#F0569A', MO = '#7B57D6', CR = '#F6EBD2', MA = '#8A5A3A', GR = '#8C93A5', NA = '#F2802B', CE = '#7CC8F0';
const PLUMA = (b, x, y, z, c) => b.hoja([x, y, z], [.2, 1, -.3], [1, 0, 0], .4, hex3(c), 0);
/** Cabeza: origen en la coronilla, radio de la cabeza ≈ .62 (x) × .55 (z). */
const ACCES = {
  cabeza: {
    dormir: (b) => b.torno(0, -.2, 0, [[.6, 0], [.62, .06], [.5, .22], [.3, .42], [.1, .62], [.02, .7]], MO).aro(0, -.18, 0, .58, .07, CR).bola(0, .54, 0, .1, CR),
    cascaron: (b) => { b.torno(0, -.24, 0, [[.6, .02], [.62, .12], [.55, .3], [.36, .45], [0, .52]], '#A9744A'); for (let i = 0; i < 9; i++) b.sup(Math.cos(i * TAU / 9) * .57, -.24, Math.sin(i * TAU / 9) * .55, .1, .1 + i % 3 * .03, .06, '#C08A58', .8); b.tubo([[0, .25, 0], [.05, .4, 0], [.14, .48, 0]], .04, MA); },
    audifonos: (b) => b.aro(0, -.42, 0, .68, .05, TI, 16, 'z', Math.PI).sup(-.68, -.44, .02, .1, .19, .17, RS, .6).sup(.68, -.44, .02, .1, .19, .17, RS, .6).bola(-.76, -.44, .02, .07, AM).bola(.76, -.44, .02, .07, AM),
    embudo: (b) => b.torno(0, -.2, 0, [[.62, 0], [.6, .05], [.16, .45], [.1, .8], [.07, .8]], GR).aro(0, -.18, 0, .6, .045, '#C9CFDB'),
    casco: (b) => { b.torno(0, -.34, 0, [[.68, 0], [.7, .12], [.62, .32], [.4, .48], [0, .55]], AZ); for (const x of [-.24, 0, .24]) b.tubo([[x, -.1 - x * x, .55], [x, .18 - x * x, .2], [x, .18 - x * x, -.2], [x, -.1 - x * x, -.55]], .045, CR); b.sup(0, -.3, .6, .4, .035, .2, TI, .5, .9); },
    helice: (b) => b.torno(0, -.22, 0, [[.6, 0], [.6, .1], [.42, .3], [0, .4]], AM).sup(0, -.2, .55, .36, .03, .22, RO, .5, .9).cil(0, .15, 0, .03, .03, .2, TI).sup(0, .36, 0, .42, .025, .08, RO, .6),
    copete: (b) => b.torno(0, -.12, 0, [[0, 0], [.7, 0], [.7, .05], [.4, .07], [.38, .4], [.44, .74], [.4, .77], [0, .76]], TI).aro(0, 0, 0, .41, .06, RO),
    torcida: (b) => b.en(M.trs(.12, -.06, 0, 0, 0, -.28), (q) => { q.torno(0, 0, 0, [[.44, 0], [.46, .02], [.48, .2], [.44, .2], [.43, .02]], AM); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; q.sup(Math.cos(a) * .47, .28, Math.sin(a) * .47, .08, .16, .04, AM, 1.3); q.bola(Math.cos(a) * .48, .43, Math.sin(a) * .48, .05, i % 2 ? RO : CE); } }),
    boina: (b) => b.en(M.trs(.1, -.04, 0, 0, 0, -.2), (q) => q.sup(0, .03, 0, .68, .16, .62, '#B0303A', .9).aro(0, -.07, 0, .5, .05, '#7E1F2B').tubo([[0, .16, 0], [.02, .28, 0]], .035, '#7E1F2B')),
    lana: (b) => { b.torno(0, -.28, 0, [[.64, 0], [.66, .16], [.56, .38], [.34, .54], [0, .6]], VE); for (let i = 0; i < 14; i++) b.bola(Math.cos(i * TAU / 14) * .63, -.22, Math.sin(i * TAU / 14) * .6, .1, i % 2 ? CR : RO); b.bola(0, .38, 0, .16, CR); },
    flor: (b) => b.en(M.trs(-.5, -.22, .3, .5, -.6, .3), (q) => { for (let i = 0; i < 6; i++) q.sup(Math.cos(i * TAU / 6) * .15, Math.sin(i * TAU / 6) * .15, 0, .12, .12, .05, RS); q.bola(0, 0, .04, .1, AM); }),
    hongo: (b) => { b.torno(0, -.16, 0, [[.2, -.02], [.74, 0], [.78, .08], [.62, .34], [.32, .5], [0, .54]], RO); for (const [x, y, z] of [[.3, .24, .4], [-.35, .2, .4], [0, .36, .22], [.5, .1, .3], [-.1, .1, .66]]) b.sup(x, y, z, .1, .07, .1, CR); },
    farol: (b) => b.tubo([[0, -.02, 0], [0, .25, -.1], [.1, .5, .1], [.12, .45, .45]], .025, TI).torno(.12, .12, .45, [[.03, 0], [.13, .03], [.17, .15], [.1, .28], [.03, .32]], '#FFE07A').aro(.12, .14, .45, .14, .02, TI).aro(.12, .4, .45, .1, .02, TI),
    anillos: (b) => { for (let i = 0; i < 4; i++) b.aro(0, .02 + i * .11, 0, .5 - i * .1, .045, [AM, '#E9A23B', '#C97B3A', RS][i], 24); for (let i = 0; i < 5; i++) b.hoja([Math.cos(i * TAU / 5) * .5, .04, Math.sin(i * TAU / 5) * .5], [Math.cos(i * TAU / 5), 1.4, Math.sin(i * TAU / 5)], [0, 1, .1], .3, hex3(VE), 0); }
  },
  /** Cara: origen entre los ojos, sobre la piel, mirando a +z. */
  cara: {
    redondas: (b) => b.aro(-.25, 0, .03, .2, .028, TI, 18, 'z').aro(.25, 0, .03, .2, .028, TI, 18, 'z').tubo([[-.06, .03, .04], [0, .07, .05], [.06, .03, .04]], .025, TI),
    quimica: (b) => b.sup(-.25, 0, .02, .24, .035, .03, VE, .4).aro(-.25, 0, .04, .22, .05, VE, 16, 'z').aro(.25, 0, .04, .22, .05, VE, 16, 'z').sup(0, .02, .05, .08, .04, .03, TI),
    visor: (b) => b.tubo([[-.58, .02, -.22], [-.4, .02, 0], [0, .02, .1], [.4, .02, 0], [.58, .02, -.22]], .05, NA).tubo([[-.55, .15, -.22], [-.38, .15, -.02], [0, .16, .07], [.38, .15, -.02], [.55, .15, -.22]], .035, TI),
    antifaz: (b) => { for (const s of [-1, 1]) b.aro(s * .25, 0, .015, .22, .06, MO, 16, 'z').hoja([s * .42, .12, 0], [s, .7, -.1], [0, 0, 1], .28, hex3(MO), 0); b.sup(0, 0, .03, .08, .07, .03, MO); },
    bigote: (b) => { for (const s of [-1, 1]) b.tubo([[0, -.22, .08], [s * .14, -.25, .08], [s * .27, -.2, .04], [s * .34, -.1, .02]], (u) => .055 * (1 - u * .75), TI); },
    nariz: (b) => b.bola(0, -.12, .08, .11, RO),
    corteza: (b) => { for (const s of [-1, 1]) b.aro(s * .25, 0, .02, .21, .05, MA, 9, 'z').tubo([[s * .1, .2, .03], [s * .25, .36, -.03], [s * .3, .5, -.12]], (u) => .045 * (1 - u * .6), MA); b.tubo([[0, .22, .06], [0, -.08, .1]], .045, MA); },
    pecas: (b) => { for (const s of [-1, 1]) for (const [x, y] of [[.42, -.18], [.5, -.1], [.36, -.26], [.52, -.24]]) b.bola(s * x, y, -.05 - (x - .36) * .7, .03, '#FFE98A'); }
  },
  /** Cuello: origen en la unión de cabeza y cuerpo; radio ≈ .5. */
  cuello: {
    panuelo: (b) => b.aro(0, 0, 0, .5, .07, RO).en(M.trs(0, -.13, .5, .25), (q) => q.sup(0, 0, 0, .24, .16, .035, RO, 1.3)).bola(-.03, 0, .56, .06, CR),
    cascabel: (b) => b.aro(0, 0, 0, .51, .05, AZ).bola(0, -.1, .55, .11, AM).sup(0, -.13, .65, .06, .018, .02, TI),
    atomo: (b) => { b.aro(0, 0, 0, .5, .025, GR).en(M.trs(0, -.16, .55), (q) => { q.bola(0, 0, 0, .055, RO); for (const a of [0, 1.05, 2.1]) q.en(M.trs(0, 0, 0, 0, 0, a), (w) => w.sup(0, 0, 0, .001, .001, .001, RO).en(M.trs(0, 0, 0, 0, 0, 0, 1, .4, 1), (e) => e.aro(0, 0, 0, .15, .016, AZ, 16, 'z'))); }); },
    silbato: (b) => b.aro(0, 0, 0, .5, .022, TI).sup(.02, -.14, .54, .09, .08, .06, NA, .8).caja(-.08, -.1, .54, .14, .06, .07, NA),
    corbatin: (b) => b.aro(0, 0, 0, .5, .04, CR).sup(-.13, -.03, .54, .13, .1, .05, MO, 1.2).sup(.13, -.03, .54, .13, .1, .05, MO, 1.2).bola(0, -.03, .58, .05, AM),
    bufanda: (b) => { b.aro(0, .02, 0, .5, .1, NA).caja(.2, -.24, .52, .17, .42, .08, NA); for (const y of [-.12, -.22, -.32]) b.caja(.2, y, .54, .18, .04, .08, CR); },
    ruana: (b) => { b.torno(0, -.42, 0, [[.86, 0], [.86, .04], [.6, .3], [.48, .44]], '#B5452F'); b.torno(0, -.4, 0, [[.875, .02], [.8, .12]], AM).torno(0, -.4, 0, [[.76, .15], [.7, .23]], CR); },
    medallon: (b) => b.aro(0, 0, 0, .5, .028, AM).sup(0, -.17, .54, .14, .14, .03, AM, .5, .9).sup(0, -.17, .57, .08, .08, .02, RS),
    espiral: (b) => { const l = []; for (let i = 0; i <= 26; i++) l.push([Math.cos(i * .55) * .006 * i, -.17 + Math.sin(i * .55) * .006 * i, .56]); b.aro(0, 0, 0, .5, .025, MA).tubo(l, .02, CE); },
    guirnalda: (b) => { for (let i = 0; i < 16; i++) { const a = i * TAU / 16; b.bola(Math.cos(a) * .53, Math.sin(a * 3) * .03, Math.sin(a) * .52, .085, [RS, AM, CR, VE][i % 4]); } }
  },
  /** Espalda: origen en la espalda, hacia -z. */
  espalda: {
    morral: (b) => b.sup(0, -.05, -.2, .3, .3, .17, MA, .5).sup(0, -.13, -.36, .18, .13, .07, '#A8744E', .5).sup(0, .13, -.24, .31, .1, .18, '#6E4329', .6).bola(0, .06, -.4, .04, AM),
    alas: (b) => { for (const s of [-1, 1]) { b.en(M.trs(s * .42, .22, -.18, 0, s * .5, s * -.6), (q) => q.sup(0, 0, 0, .42, .19, .03, '#BFE9FF')); b.en(M.trs(s * .34, -.1, -.16, 0, s * .5, s * .35), (q) => q.sup(0, 0, 0, .28, .13, .03, '#E8FFB0')); } },
    tanque: (b) => { for (const s of [-1, 1]) b.sup(s * .17, 0, -.2, .15, .32, .15, s < 0 ? RO : AZ, .7, 1).torno(s * .17, -.45, -.2, [[.13, 0], [.06, .14]], GR); b.caja(0, .08, -.2, .34, .08, .12, TI); },
    capa: (b) => { const P = []; b.en(M.trs(0, .22, -.08, -.22), (q) => { for (let i = -3; i <= 3; i++) q.sup(i * .13, -.42, -.05 - Math.cos(i * .5) * .1, .1, .46, .05, i % 2 ? RO : '#C2333A', .6); }); },
    pinceles: (b) => { b.en(M.trs(0, 0, -.2, 0, 0, .4), (q) => { q.cil(0, -.32, 0, .13, .16, .5, MA); for (const [x, z, c] of [[-.06, 0, RO], [.06, .04, AZ], [0, -.06, AM]]) q.cil(x, .1, z, .02, .02, .36, CR).sup(x, .52, z, .05, .1, .05, c); }); },
    cobija: (b) => { b.sup(0, .12, -.18, .5, .13, .13, AZ, .8); for (const x of [-.3, -.1, .1, .3]) b.sup(x, .12, -.18, .035, .14, .14, CR, .8); },
    samara: (b) => { for (const s of [-1, 1]) b.en(M.trs(s * .14, .1, -.12, .1, s * .35, s * .5), (q) => { q.hoja([0, 0, 0], [s, .25, 0], [0, 0, 1], 1.05, hex3('#D9A35B'), 0); q.bola(0, 0, 0, .12, MA); }); },
    caracol: (b) => { const l = []; for (let i = 0; i <= 34; i++) { const a = i * .36, r = .32 * (1 - i / 38); l.push([-.03 + i * .001, Math.cos(a) * r, -.24 + Math.sin(a) * r * .75]); } b.tubo(l, (u) => mez(.18, .06, u), '#E0A070'); },
    mapa: (b) => b.en(M.trs(0, .02, -.2, 0, 0, .7), (q) => q.cil(0, -.42, 0, .1, .1, .84, CR).cil(0, -.12, 0, .115, .115, .1, RO).cil(0, .12, 0, .115, .115, .1, RO))
  }
};
