// Lo que se mueve alrededor de la mascota: bichos de píxel, quien visita, los signos de tinta, la pelota, el tiempo que pide el pincel y las prendas del Claro.
const ALAS = [['..A.....A..', '.AAA.k.AAA.', 'AABAAkAABAA', 'AAAAAkAAAAA', '.AAAAkAAAA.', '..ABAkABA..', '.AAAAkAAAA.', '.AAA.k.AAA.', '..A.....A..'], ['.....k.....', '....AkA....', '...AAkAA...', '...ABkBA...', '....AkA....', '....AkA....', '...AAkAA...', '....AkA....', '...........']];
const COCUYO = [['..ww...ww..', '.wwww.wwww.', '..www.www..', '....kkk....', '...YYYYY...', '..YYyyyYY..', '..YYyyyYY..', '...YYYYY...', '....YYY....'], ['...........', '...w...w...', '..www.www..', '....kkk....', '....oOo....', '....oOo....', '....oOo....', '.....o.....', '...........']];
/** Un dibujo de cuadritos con borde de tinta, para que se lea sobre cualquier fondo. */
function cuadritos(l, pal) { const c = document.createElement('canvas'); c.width = 13; c.height = 11; const q = c.getContext('2d'), si = (x, y) => l[y]?.[x] && l[y][x] !== '.'; for (let y = -1; y < 10; y++) for (let x = -1; x < 12; x++) { q.fillStyle = si(x, y) ? pal[l[y][x]] : si(x - 1, y) || si(x + 1, y) || si(x, y - 1) || si(x, y + 1) ? '#17152a' : 'transparent'; q.fillRect(x + 1, y + 1, 1, 1); } return c; }
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const PASO12 = (t) => Math.floor(t * 12) / 12;
const Vivos = {
  cl: { noche: 0, lluvia: 0, viento: 0, arco: 0, burbujas: 0, cometa: 0, fiesta: 0 }, t: 0, susto: [0, 0, 0], quieta: 0, signo: null, pelota: null, prendas: [],
  arma() {
    this.mar = ['#F0569A', '#FFC21A', '#6FC7F0'].map((c, i) => ALAS.map((l) => GL.lamina(cuadritos(l, { A: c, B: ['#FFE3F0', '#E5484D', '#FFFDF4'][i], k: '#17152a' }), true))); this.coc = COCUYO.map((l) => GL.lamina(cuadritos(l, { k: '#4a3226', o: '#8E5A2A', O: '#D99A3A', w: '#CFEFF5', Y: '#FFE07A', y: '#FFFDF4' }), true)); this.malla();
  },
  /** Las mallas se rehacen también cuando el teléfono pierde el contexto de dibujo. */
  malla() {
    const p = new Molde(); p.torno(0, 0, 0, [[.34, 0], [.38, .04], [.36, .09], [0, .1]], '#B98355', 20); this.peana = GL.malla(p); const b = new Molde(); b.bola(0, 0, 0, .27, '#E5484D', .27, .27, 20, 14).aro(0, 0, 0, .265, .028, '#FFFDF4', 28).aro(0, 0, 0, .265, .028, '#FFC21A', 28, 'z'); this.bola = GL.malla(b);
    const a = new Molde(); ['#E5484D', '#F2802B', '#FFC21A', '#2FA876', '#2F6FDE'].forEach((c, i) => a.aro(0, 0, 0, 4 - i * .24, .13, c, 40, 'z', Math.PI)); this.arco = GL.malla(a); const k = new Molde(); k.tubo([[0, .55, 0], [0, -.6, 0]], .025, '#8F5E3C').tubo([[-.42, .1, 0], [.42, .1, 0]], .025, '#8F5E3C').sup(0, .02, .02, .36, .5, .03, '#F0569A', .35, 1, 12, 6); for (let i = 0; i < 5; i++) k.hoja([Math.sin(i) * .08, -.7 - i * .2, 0], [i % 2 ? .7 : -.7, .3, 0], [0, 0, 1], .2, hex3(i % 2 ? '#FFC21A' : '#2F6FDE'), 0); this.kite = GL.malla(k);
    const c = new Molde(); c.tubo(arco(12, (t) => [mez(-2.1, 2.1, t), 2.78 - Math.sin(t * Math.PI) * .12, 0]), .02, '#6E4A35', 6); this.cuerda = GL.malla(c); this.visK = ''; this.prK = ''; if (this.signo) this.signo = null;
  },
  pide(k, seg) { this.cl[k] = Math.max(this.cl[k], seg); },
  // ---- Signos ----
  /** El trazo se vuelve una pieza de madera pintada: se arma una sola vez y después solo se mueve. */
  escribe(k, pts, en) { const S = App.S, p = normal(pts || puntosDe(S, k)).map(([x, y], i) => [x * 1.25, -y * 1.25, Math.sin(i * .5) * .02]), b = new Molde(); b.tubo(SIGNOS[k].cerrado ? [...p, p[0]] : p, .07, SIGNOS[k].c, 8); this.borra(); this.signo = { k, t: 0, en: en || [Bicho.x + .2, 2.7, 1], m: GL.malla(b), r: GL.lamina(lienzo(512, 128, (c) => Pin.txt(c, L('palabras', VOCES.indexOf(k))[0], 256, 66, 74, '#FFFDF4', 'center', '#17152a'))) }; },
  borra() { const s = this.signo; if (s) { GL.suelta(s.m); GL.quita(s.r); this.signo = null; } },
  // ---- Pelota ----
  saca() { this.pelota = { x: Bicho.x + (Math.random() < .5 ? -.7 : .7), y: 2.6, z: 1, vx: 0, vy: 1.5, n: 0, de: '', t: 0, g: 0, esp: 0, base: Bicho.meta0 }; },
  patea(vx, vy) { const p = this.pelota; if (!p) return this.saca(); p.vx = lim(vx, -7, 7); p.vy = lim(vy, -3, 8.5); p.t = 0; p.de = 'yo'; p.ag = false; Son.suena('salta'); Son.vibra(8); },
  cierraPeloteo() { const p = this.pelota, S = App.S; if (!p?.n) return; const n = p.n; p.n = 0; if (n > S.peloteo) { S.peloteo = n; if (n >= 3) Ui.letrero(T('peloteo', { x: n }), 'animo'); } if (n >= 3) { S.hojas += Math.min(12, n); S.animo = Math.min(100, S.animo + 8); S.hechos.pelota = (S.hechos.pelota || 0) + 1; App.hizo('jugar'); } },
  /** La mascota corre a la pelota y la devuelve. Mientras entre dos no caiga, se cuenta. */
  mueve(dt, base, medio) {
    const p = this.pelota; if (!p) return 0; if (p.base !== base) { p.x += base - p.base; p.base = base; } p.t += dt; p.esp -= dt; if (p.ag) { p.g += dt; return lim(p.x - base, -.9, .9) * .5; }
    p.vy -= 9.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g -= p.vx * dt * 3; const R = .27; if (p.y < R) { p.y = R; if (Math.abs(p.vy) > .6) Son.suena('cae'); p.vy = Math.abs(p.vy) > .6 ? -p.vy * .62 : 0; p.vx *= .8; if (p.n) this.cierraPeloteo(); } if (Math.abs(p.x - base) > medio) { p.x = base + Math.sign(p.x - base) * medio; p.vx *= -.75; }
    if (p.t > 40) { App.chispa('hoja', p.x, p.y, 1); this.cierraPeloteo(); this.pelota = null; return 0; }
    if (!App.S.duerme && p.esp < 0 && Math.abs(p.x - Bicho.x) < .62 && p.y < 2 + Bicho.y && p.y > (p.vy === 0 ? 0 : .5) && (p.vy <= 0 || p.y < 1)) { p.esp = .55; p.vy = 5.6 + Math.random() * 1.2; p.vx = lim((base - p.x) * .5 + (Math.random() - .5) * 2, -1.8, 1.8); Bicho.salto(.45); Bicho.pon('feliz', 'brazos', .7); Son.suena('salta'); if (p.de === 'yo') { p.n++; App.fx.push({ k: 'txt', t: String(p.n), p: [p.x, 2.2, 1], v: 0, d: .8, a: 0, s: 1 }); if (p.n % 5 === 0) Son.suena('tarea'); } p.de = 'ella'; }
    return lim(p.x - base, -medio + .5, medio - .5);
  },
  // ---- Todo junto ----
  paso(dt) {
    this.t += dt; const c = this.cl; for (const k in c) c[k] = Math.max(0, c[k] - dt); GL.brisa = hacia(GL.brisa, c.viento || c.cometa ? 4.5 : 1, 2, dt); const q = Bicho.anda || Bicho.y > .05 || Bicho.hasta || App.mano || Bicho.cargada || Ui.pila.length; this.quieta = q ? 0 : this.quieta + dt; this.susto = this.susto.map((s) => Math.max(0, s - dt * .5));
    if (c.fiesta && Math.random() < dt * 5) App.chispa(['nota', 'cor', 'hoja'][Math.random() * 3 | 0], Bicho.x + (Math.random() - .5) * 3, 1 + Math.random() * 2); if (c.viento && Math.random() < dt * 9) App.chispa('hoja', Bicho.x + (Math.random() - .5) * 4, 1 + Math.random() * 2);
    const s = this.signo; if (s) { s.t += dt; if (s.t > (App.S.set.quieto ? .5 : 1.15)) { const k = s.k; this.borra(); App.efecto(k); } }
  },
  /** Dónde está cada bicho: da vueltas y pasa por delante y por detrás. Si hay calma, uno se posa en el brote. */
  sitio(i) { const t = App.S.set.quieto ? i * 9 : this.t, a = t * (.42 + i * .07) + i * 2.1, h = this.susto[i], X = Bicho.meta0 || 0, w = [X + Math.cos(a) * (1.15 + i * .12), 1.35 + i * .38 + Math.sin(t * 1.3 + i * 2) * .3 + h * 2, .5 + Math.sin(a) * 1.25]; if (i) return w; const p = suave(9, 11.5, this.quieta); if (!p) return w; const b = M.punto(Bicho.cabM, [.05, Bicho.med.tope + .3, .28]); return [0, 1, 2].map((j) => mez(w[j], b[j], p)); },
  asusta(x, y) { if (App.lejos) return false; for (let i = 0; i < 3; i++) { const [a, b] = App.pantalla(this.sitio(i)); if (Math.hypot(a - x, b - y) < 26 && this.susto[i] < .1) { this.susto[i] = 1; this.quieta = 0; Son.suena('hoja'); App.S.animo = Math.min(100, App.S.animo + 1); App.chispa('cor', this.sitio(i)[0], this.sitio(i)[1]); return true; } } return false; },
  pinta(noche, quieto) {
    const t = quieto ? 0 : PASO12(this.t), S = App.S, X = Bicho.meta0 || 0, mu = noche > .01 ? mezC([1, 1, 1], [.66, .7, .95], noche) : [1, 1, 1];
    if (!App.lejos) for (let i = 0; i < 3; i++) { const p = this.sitio(i), de = noche > .5, posada = !i && this.quieta > 11.5, f = Math.floor(this.t * (posada ? 1.4 : 7) + i) % 2; GL.pon(de ? this.coc[Math.floor(this.t * 1.2 + i * .7) % 2] : this.mar[i][quieto ? 0 : f], M.trs(p[0], p[1], p[2], 0, 0, quieto || posada ? 0 : Math.sin(t * 2 + i) * .3, .34, .29, 1), { brillo: de ? 1 : 0 }); }
    const s = this.signo; if (s) { const u = quieto ? 0 : suave(.55, 1.15, s.t), n = quieto ? 1 : Math.min(1, s.t * 6) * (1 + Math.sin(Math.min(1, s.t * 4) * Math.PI) * .2) * (1 - u * .85), d = [Bicho.x, Bicho.med.tope + .1, .8], p = [0, 1, 2].map((i) => mez(s.en[i], d[i], u)); GL.pon(s.m, M.trs(...p, 0, quieto ? 0 : Math.sin(s.t * 5) * .35 + u * 5, 0, Math.max(.05, n)), { ink: .03, viento: 0 }); if (u < .3) GL.pon(s.r, M.trs(p[0], p[1] - 1.05, p[2] + .1, 0, 0, 0, 1.5, .375, 1), { brillo: noche }); }
    const v = S.visita, x7 = 7 * PASO - (innerWidth < innerHeight ? 1.12 : 1.9); if (this.visK !== (v?.k || '')) { this.visK = v?.k || ''; GL.quita(this.vis); this.vis = v ? GL.lamina(lienzo(420, 420, (c) => dibujaPJ(c, v.k, 10, 10, 400))) : null; } if (this.vis && Math.abs(x7 - App.cx) < App.ancho) { GL.pon(this.peana, M.trs(x7, 0, .5), { mult: mu, ink: .016, sombra: true, viento: 0 }); GL.pon(this.vis, M.trs(x7, .09, .5, 0, 0, Math.sin(t * 1.8) * .03, 1.38, 1.38 * (1 + Math.sin(t * 3.1) * .015), 1), { mult: mu }); }
    const pk = S.tend.join(); if (this.prK !== pk) { this.prK = pk; this.prendas.forEach((l) => GL.quita(l)); this.prendas = S.tend.map((q) => GL.lamina(lienzo(200, 260, (c) => { Pin.caja(c, 12, 26, 176, 222, 18, q[1] === '1' ? '#FFD9E8' : '#CFE8F7', 8); Pin.caja(c, 82, 6, 36, 46, 8, q[1] === '1' ? '#F0569A' : '#2F6FDE', 7); dibujaPJ(c, q[0], 26, 66, 148); }))); }
    if (this.prendas.length && Math.abs(6 * PASO - App.cx) < App.ancho) { GL.pon(this.cuerda, M.trs(6 * PASO, 0, -1.15), { mult: mu, ink: .01, viento: 0 }); this.prendas.forEach((l, i) => { const x = (i - (this.prendas.length - 1) / 2) * .46, y = 2.78 - Math.sin((x + 2.1) / 4.2 * Math.PI) * .12; GL.pon(l, M.por(M.trs(6 * PASO + x, y, -1.12, 0, 0, Math.sin(t * 1.6 + i) * .05 * Math.min(3, GL.brisa)), M.trs(0, -.53, 0, 0, 0, 0, .42, .55, 1)), { mult: mu }); }); }
    const p = this.pelota; if (p) GL.pon(this.bola, M.trs(p.x, p.y, p.z, 0, 0, p.g), { mult: mu, ink: .02, sombra: true, viento: 0 });
    if (this.cl.arco) GL.pon(this.arco, M.trs(X, -.3, -4.5, 0, 0, 0, suave(0, 2, this.cl.arco)), { ink: 0, brillo: .8, viento: 0 }); if (this.cl.cometa) GL.pon(this.kite, M.trs(X + .8 + Math.sin(this.t * .9) * .5, 3.05 + Math.sin(this.t * 1.7) * .25, -.6, 0, .3, -.4 + Math.sin(this.t * 2.2) * .2, .9), { ink: .016, mult: mu, viento: 0 });
    if (this.cl.burbujas) for (let i = 0; i < 9; i++) { const u = (this.t * .16 + i / 9) % 1, r = .09 + (i % 3) * .05; GL.pon(Mundo.espuma, M.trs(X + Math.sin(i * 2.4 + this.t * .6) * 1.4, .3 + u * 3.4, .4 + Math.cos(i * 1.9) * .8, 0, 0, 0, r * lim(this.cl.burbujas) * lim(u * 8)), { ink: .012, brillo: .5, mult: [[1, .85, .95], [.8, .95, 1], [1, 1, .85]][i % 3] }); }
  }
};
/** Riega de una vez todo lo sembrado. */
function riega(S) { for (const p of S.huerta) if (p && !p.r) { p.t = Date.now() - crecido(p, Date.now()) * CULTIVOS[p.k].m * 30000; p.r = 1; } }
const sube = (S, k, n) => { S[k] = lim(S[k] + n, 0, 100); };
/** Qué pasa en el mundo con cada palabra. */
const EFECTO = {
  bola: () => Vivos.saca(), agua: (S) => { riega(S); sube(S, 'limpio', 8); for (let i = 0; i < 12; i++) App.chispa('gota', Bicho.x + (Math.random() - .5) * 2, 2 + Math.random()); Son.suena('agua'); Bicho.pon('risa', 'tiembla', 1.4); },
  luna: (S) => { Vivos.pide('noche', 25); sube(S, 'energia', 8); Bicho.pon('bosteza', 'estira', 1.8); }, estrella: () => { for (let i = 0; i < 14; i++) App.fx.push({ k: 'est', p: [Bicho.x - 2 + Math.random() * 3, 3.6 + Math.random(), .5], v: -i * .09, d: 1.1, a: 0, s: .7 + Math.random() * .6, w: 1 }); Bicho.pon('feliz', 'brazos', 1.8); Son.suena('hoja'); },
  corazon: (S) => { sube(S, 'animo', 10); for (let i = 0; i < 7; i++) App.chispa('cor', Bicho.x, 1.6 + Math.random()); Bicho.pon('amor', 'saluda', 2); Son.suena('mimo'); }, viento: () => { Vivos.pide('viento', 14); Bicho.pon('susto', 'equilibrio', 2.2); Son.ruido(1.4, 700, .25, .6); },
  rayo: (S) => { Vivos.pide('lluvia', 30); riega(S); Bicho.pon('susto', 'tiembla', 1.4); Son.ruido(.7, 120, .7, .8); }, salta: () => { Bicho.salto(2.1); Bicho.pon('feliz', 'brazos', 1.2); App.grito(0); Son.suena('salta'); },
  baila: (S) => { sube(S, 'animo', 6); Bicho.pon('canta', 'baila', 3.6); for (let i = 0; i < 6; i++) { Juego.eco.son && setTimeout(() => Juego.eco.son([0, 2, 4, 3, 1, 0][i], .18), i * 260); setTimeout(() => App.chispa('nota', Bicho.x, 1.9), i * 300); } }, risa: (S) => { sube(S, 'animo', 8); Bicho.pon('risa', 'baila', 1.8); App.grito(3); Son.suena('bien'); },
  casa: () => { App.ve(0); Bicho.pon('amor', 'sienta', 2.6); }, bocado: () => App.come('manzana')
};
const EFECTO2 = {
  burbujas: (S) => { Vivos.pide('burbujas', 26); sube(S, 'limpio', 20); }, cometa: () => { Vivos.pide('cometa', 26); Bicho.pon('feliz', 'saluda', 3); }, vuelo: () => { Bicho.salto(2.4); Bicho.planea = 6; Vivos.pide('viento', 6); Bicho.pon('feliz', 'brazos', 4); }, cielo: () => { Vivos.pide('noche', 70); for (let j = 0; j < 4; j++) setTimeout(() => EFECTO.estrella(), j * 1500); },
  picnic: (S) => { sube(S, 'hambre', 24); sube(S, 'animo', 14); Bicho.pon('amor', 'come', 2.6); App.grito(1); }, fiesta: () => { Vivos.pide('fiesta', 12); Vivos.pide('noche', 14); Bicho.pon('canta', 'baila', 11); }, arcoiris: (S) => { Vivos.cl.lluvia = 0; Vivos.pide('arco', 30); sube(S, 'animo', 12); Bicho.pon('feliz', 'brazos', 2); }, nana: (S) => { Vivos.pide('noche', 25); sube(S, 'energia', 26); Bicho.pon('sueno', 'sienta', 4); Son.suena('cierra'); }
};
