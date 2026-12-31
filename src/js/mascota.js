// La mascota viva: esqueleto, gestos, cara dibujada a tinta y ropa.
const GESTOS = { // parp ojos abiertos, ceja (+ brava, - triste), boca curva, abre
  calma: { parp: 1, ceja: 0, boca: .55, abre: 0 }, feliz: { parp: 1.05, ceja: -.1, boca: 1, abre: .55 }, risa: { parp: 0, ceja: -.15, boca: 1, abre: .8, arco: 1 }, triste: { parp: .8, ceja: -.8, boca: -.8, abre: 0, lag: 1 }, sueno: { parp: .38, ceja: -.25, boca: .1, abre: 0 },
  duerme: { parp: 0, ceja: -.1, boca: .3, abre: .12 }, susto: { parp: 1.25, ceja: -.5, boca: -.2, abre: .6 }, bravo: { parp: .75, ceja: .9, boca: -.35, abre: 0 }, come: { parp: .9, ceja: 0, boca: .4, abre: .5, mast: 1 }, duda: { parp: .9, ceja: .3, boca: -.1, abre: 0, lado: 1 }, amor: { parp: .3, ceja: -.3, boca: 1, abre: .2, rubor: 1 }, bosteza: { parp: 0, ceja: -.4, boca: .1, abre: .8 }, canta: { parp: .2, ceja: -.3, boca: .3, abre: .7 }
};
const IRIS = { nuez: ['#3B2A3F', '#7A4B3A'], estrella: ['#1D2A5A', '#FFD23A'], sonador: ['#3A2A6A', '#9C7BF0'], espiral: ['#0F5C5C', '#39C6A8'], dispares: ['#1F5FBF', '#F2802B'], boton: ['#2A2A33', '#2A2A33'], luna: ['#26304F', '#E8E3C0'], hondo: ['#0B0B12', '#0B0B12'], ambar: ['#8A4B12', '#FFB52E'], infinito: ['#7A1E5A', '#F0569A'] };
const PIELES = { lisa: 0, musgo: 1, ondas: 2, cristal: 3, rayas: 4, rombos: 5, retazos: 6, escarcha: 7, oro: 8, micelio: 9, galaxia: 10, lunares: 11 };
const HUE = 512, HUA = 600;
const Bicho = {
  t: 0, x: 0, z: .55, yaw: 0, meta: 0, ges: { ...GESTOS.calma }, gesto: 'calma', pose: 'quieta', tp: 0, sq: 0, sqv: 0, mirar: [0, 0], ojo: [0, 0], parpT: 2, parpK: 1, brillo: 0, espuma: [], ladeo: 0, tira: 0, planea: 0, cargada: false,
  arma() { this.lienzo = document.createElement('canvas'); this.lienzo.width = HUE; this.lienzo.height = HUA; this.cx = this.lienzo.getContext('2d'); this.ropa = {}; this.k = ''; this.ck = ''; this.cuerpo = this.cop = null; this.caraK = ''; },
  viste(S) {
    const a = S.yo, g = lim(S.nivel / 70), k = [Math.round(g * 12), a.ancho, a.alto].join(); if (k !== this.k || !this.cuerpo) { this.k = k; this.med = medidas(Math.round(g * 12) / 12, a.ancho, a.alto); this.cuerpo = GL.malla(esculpe(this.med), this.cuerpo); }
    const ani = Math.round(lim((S.animo - 10) / 50) * 4) / 4, c = [a.copa, Math.min(100, S.nivel), ani].join(); if (c !== this.ck || !this.cop) { this.ck = c; this.cop = GL.malla(copa(a.copa, Math.min(100, S.nivel), ani), this.cop); this.oreja = [-1, 1].map((s, i) => { const o = new Molde(); o.hoja([-.05 * s, 0, 0], [s, .42, 0], [0, 0, 1], .56, hex3('#4DAF5C'), 0).hoja([-.02 * s, .015, .035], [s, .42, 0], [0, 0, 1], .36, hex3(COPAS[a.copa].h[0]), 0); return GL.malla(o, this.oreja?.[i]); }); }
    for (const s in ACCES) { const q = a[s] || ''; if (this.ropa[s]?.k === q) continue; if (this.ropa[s]?.m) GL.suelta(this.ropa[s].m); let m = null; if (q && ACCES[s][q]) { const b = new Molde(); ACCES[s][q](b); m = GL.malla(b); } this.ropa[s] = { k: q, m }; }
    const t = a.tono; this.piel = { a: hsl(t, a.sat, a.luz), b: hsl(t + 28, Math.min(1, a.sat * 1.05), a.luz * .74), c: hsl(t + 45, Math.min(1, a.sat + .1), Math.min(.9, a.luz * 1.35)), p: PIELES[a.piel] || 0, tope: this.med.tope };
    if (a.piel === 'oro') this.piel.b = hex3('#FFC93A'); if (a.piel === 'escarcha') this.piel.b = [.93, .97, 1]; if (a.piel === 'galaxia') Object.assign(this.piel, { a: [.09, .07, .24], b: [.55, .2, .62], c: [.12, .45, .72] }); if (a.piel === 'micelio') this.piel.b = [.95, .9, .78];
  },
  pon(g, p, seg = 0) { if (g) this.gesto = g; if (p) { this.pose = p; this.tp = 0; } this.hasta = seg ? this.t + seg : 0; },
  salto(f = 1) { this.sqv -= 5 * f; this.vy = 3.2 * f; }, y: 0, vy: 0,
  paso(dt, base) {
    this.t += dt; this.tp += dt; if (this.hasta && this.t > this.hasta) { this.hasta = 0; this.gesto = base.gesto; this.pose = base.pose; } else if (!this.hasta) { this.gesto = base.gesto; if (this.pose !== base.pose) { this.pose = base.pose; this.tp = 0; } }
    const o = GESTOS[this.gesto] || GESTOS.calma; for (const k of ['parp', 'ceja', 'boca', 'abre', 'lag', 'rubor', 'arco', 'mast', 'lado']) this.ges[k] = hacia(this.ges[k] || 0, o[k] || 0, 11, dt);
    this.parpT -= dt; if (this.parpT < 0) this.parpT = 2 + Math.random() * 3.5; this.parpK = this.parpT < .13 ? Math.abs(this.parpT - .065) / .065 : 1;
    for (const i of [0, 1]) this.ojo[i] = hacia(this.ojo[i], this.mirar[i], 8, dt);
    // Rebote de resorte: igual a cualquier velocidad de pantalla
    for (let r = dt; r > 0; r -= .008) { const h = Math.min(r, .008); this.sqv += (-170 * this.sq - 11 * this.sqv) * h; this.sq += this.sqv * h; } this.sq = lim(this.sq, -.35, .35); if (this.tira) { this.sq = -this.tira; this.sqv = 0; }
    this.planea = Math.max(0, this.planea - dt); if (this.cargada) this.vy = 0; else if (this.vy || this.y > 0) { this.y += this.vy * dt; this.vy -= (this.planea && this.vy < 0 ? 1.1 : 13) * dt; if (this.y <= 0) { this.y = 0; this.sqv += Math.min(4, -this.vy * .9); this.vy = 0; } }
    const d = this.meta - this.x; this.anda = Math.abs(d) > .04; if (this.anda) { const v = Math.min(Math.abs(d) * 3.2, 9 + Math.max(0, Math.abs(d) - PASO) * 4); this.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); this.yaw = hacia(this.yaw, Math.sign(d) * 1.25, 9, dt); this.ritmo = lim(v / 4, .5, 1.6); } else { this.x = this.meta; this.yaw = hacia(this.yaw, this.pose === 'gira' ? this.yaw + 3 : this.giro || 0, 6, dt); }
  },
  huesos() {
    const m = this.med, t = this.doce ? Math.floor(this.t * 12) / 12 : this.t, B = []; let resp = Math.sin(t * 2.1) * .014, br = [.12 + Math.sin(t * 2.1) * .05, .12 + Math.sin(t * 2.1 + .4) * .05], ba = [0, 0], pi = [0, 0], ca = [0, 0, Math.sin(t * .9) * .03], cu = [0, 0, 0], col = Math.sin(t * 3) * .25, y = 0, acu = 0;
    ca[1] = this.ojo[0] * .35; ca[0] = -this.ojo[1] * .22; const p = this.anda ? 'anda' : this.pose;
    if (p === 'anda') { const w = t * 11; pi = [Math.sin(w) * .8, -Math.sin(w) * .8]; ba = [-Math.sin(w) * .7, Math.sin(w) * .7]; y = Math.abs(Math.sin(w)) * .09; cu[2] = Math.sin(w) * .06; cu[0] = .1; }
    else if (p === 'baila') { const w = t * 7.5; cu[2] = Math.sin(w) * .17; ca[2] = -Math.sin(w) * .2; br = [1.4 + Math.sin(w) * .9, 1.4 - Math.sin(w) * .9]; y = Math.abs(Math.sin(w)) * .13; pi = [Math.max(0, Math.sin(w)) * -.5, Math.max(0, -Math.sin(w)) * -.5]; col = Math.sin(w * 2) * .7; }
    else if (p === 'saluda') { br[1] = 2.3 + Math.sin(t * 11) * .35; ca[2] = .13; } else if (p === 'brazos') { br = [2.5 + Math.sin(t * 9) * .15, 2.5 - Math.sin(t * 9) * .15]; y = Math.abs(Math.sin(t * 6)) * .1; }
    else if (p === 'duerme') { cu[2] = 1.32; acu = 1; resp = Math.sin(t * 1.3) * .03; br = [.3, .5]; ba = [-.7, -.6]; ca = [.15, 0, -.12]; pi = [-.5, -.3]; col = .4; } else if (p === 'come') { ba = [-1.5, -1.5]; br = [-.25, -.25]; ca[0] = Math.sin(t * 13) * .05; }
    else if (p === 'tiembla') { cu[2] = Math.sin(t * 42) * .02; br = [-.3, -.3]; ba = [-.9, -.9]; ca[0] = .12; } else if (p === 'llora') { ca[0] = .28; br = [.05, .05]; ba = [-1.1, -1.1]; resp = Math.sin(t * 5) * .03; } else if (p === 'piensa') { ba[1] = -1.9; br[1] = -.55; ca[2] = .16; ca[0] = -.1; }
    else if (p === 'estira') { const e = Math.sin(lim(this.tp / 1.8) * Math.PI); br = [.2 + e * 2, .2 + e * 2]; ca[0] = -.22 * e; y = e * .05; resp = -.07 * e; }
    else if (p === 'rasca') { br[1] = 2 + Math.sin(t * 22) * .16; ca[2] = -.2 + Math.sin(t * 22) * .025; }
    else if (p === 'huele') { ca[0] = -.24 + Math.sin(t * 14) * .035; ca[1] = Math.sin(t * 1.8) * .55; cu[0] = -.05; }
    else if (p === 'equilibrio') { const w = Math.sin(t * 5); cu[2] = w * .12; br = [1.5 - w * .5, 1.5 + w * .5]; pi = [0, -1.1]; ca[2] = -w * .12; }
    else if (p === 'sienta') { y = -.16; pi = [-1.45, -1.45]; br = [.3, .3]; }
    const q = this.sq + resp, S = [1 + q * .7, 1 - q, 1 + q * .7]; y += this.y; const gi = (x, yy, z, rx, ry, rz) => M.por(M.trs(x, yy, z, rx, ry, rz), M.trs(-x, -yy, -z));
    const raiz = M.por(M.trs(this.x, y + (acu ? .52 * m.w : 0), this.z, 0, this.yaw, cu[2] + this.ladeo), M.trs(acu ? 0 : 0, acu ? -.6 : 0, 0, cu[0], 0, 0, ...S)); this.raiz = raiz;
    B[0] = M.uno(); const C = B[1] = gi(0, .95 * m.h, 0, ca[0], ca[1], ca[2]); B[2] = gi(-m.br, .8 * m.h, .05, ba[0], 0, -br[0]); B[3] = gi(m.br, .8 * m.h, .05, ba[1], 0, br[1]); B[4] = gi(-m.pi, .34, 0, pi[0], 0, 0); B[5] = gi(m.pi, .34, 0, pi[1], 0, 0); B[6] = gi(0, .34, -.36, 0, col, 0);
    const o = new Float32Array(112); B.forEach((b, i) => o.set(b, i * 16)); this.B = B; this.cabM = M.por(raiz, C); return o;
  },
  dibujaCara(S) {
    const g = this.ges, m = this.med, niv = S.nivel, r = (v) => Math.round(v * 40) / 40, par = r(Math.min(g.parp * this.parpK, g.parp)), ma = g.mast > .1 ? r(Math.sin(this.t * 13) * .5 + .5) * g.mast : 0;
    const k = [par, r(g.ceja), r(g.boca), r(g.abre), r(g.lag), r(g.rubor), r(g.arco), r(g.lado), r(this.ojo[0]), r(this.ojo[1]), ma, S.yo.ojos, niv, this.k, r(S.limpio / 100)].join(); if (k === this.caraK) return; this.caraK = k;
    const c = this.cx, X = (x) => (x / 1.8 + .5) * HUE, Y = (y) => (1 - y / 2.1) * HUA, u = HUE / 1.8, TT = '#1a1728'; c.clearRect(0, 0, HUE, HUA); c.lineCap = c.lineJoin = 'round';
    // Anillos: uno por nivel. Cada diez, uno grueso.
    const by = Y(.6 * m.h), R = Math.min(94, 40 + niv * .55), n = Math.max(1, niv); c.save(); c.translate(X(0), by); for (let i = n; i >= 1; i--) { const q = R * i / n; if (n > 40 && i % 2 && i % 10) continue; c.beginPath(); for (let a = 0; a <= 40; a++) { const t = a / 40 * TAU, w = q * (1 + .045 * Math.sin(t * 3 + 1) + .02 * Math.sin(t * 7 + i * .1)); c[a ? 'lineTo' : 'moveTo'](Math.cos(t) * w, Math.sin(t) * w * .95); } c.strokeStyle = i === n ? '#5b3524' : 'rgba(91,53,36,' + (i % 10 ? .42 : .85) + ')'; c.lineWidth = i === n ? 4.5 : i % 10 ? Math.min(2.4, R / n * .4) : 2.8; if (i === n) { c.fillStyle = 'rgba(246,214,160,.92)'; c.fill(); } c.stroke(); } c.fillStyle = '#5b3524'; c.beginPath(); c.arc(0, 0, 3.4, 0, TAU); c.fill(); c.restore();
    // Cara
    const ey = 1.24 * m.h + .0, ex = .25 * Math.min(1.05, m.w), ir = IRIS[S.yo.ojos] || IRIS.nuez, chico = mez(1.12, .95, m.g);
    for (const s of [-1, 1]) {
      const x = X(s * ex + g.lado * .02 * s), y = Y(ey), rx = .15 * u * chico, ry = .185 * u * chico * (s > 0 ? 1.06 : .97); c.save(); c.translate(x, y); c.rotate(s * -.05);
      if (par < .12) { c.beginPath(); const q = g.arco > .4 ? -1 : 1; c.moveTo(-rx, 0); c.quadraticCurveTo(0, q * ry * .75, rx, 0); c.lineWidth = 9; c.strokeStyle = TT; c.stroke(); if (q > 0) for (const w of [-.8, 0, .8]) { c.beginPath(); c.moveTo(rx * w, ry * .4 * (1 - w * w * .7)); c.lineTo(rx * w * 1.2, ry * .4 * (1 - w * w * .7) + 11); c.lineWidth = 5; c.stroke(); } }
      else {
        const b = Math.min(1.15, par); c.beginPath(); c.ellipse(0, 0, rx, ry * b, 0, 0, TAU); c.fillStyle = '#fffdf6'; c.fill(); c.save(); c.clip(); const mx = this.ojo[0] * rx * .34, my = -this.ojo[1] * ry * .3; const kk = S.yo.ojos === 'dispares' ? (s < 0 ? 0 : 1) : 1;
        c.translate(mx, my + 2); c.beginPath(); c.ellipse(0, 0, rx * .74, ry * .78, 0, 0, TAU); c.fillStyle = S.yo.ojos === 'dispares' ? ir[kk] : ir[1]; c.fill(); c.beginPath(); c.ellipse(0, -ry * .1, rx * .74, ry * .66, 0, 0, TAU); c.fillStyle = S.yo.ojos === 'dispares' ? 'rgba(20,16,40,.45)' : ir[0]; c.fill(); this.pupila(c, S.yo.ojos, rx, ry, ir); if (S.yo.ojos !== 'hondo') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-rx * .26, -ry * .32, rx * .23, ry * .2, -.4, 0, TAU); c.fill(); c.beginPath(); c.arc(rx * .3, ry * .28, rx * .1, 0, TAU); c.fill(); } c.restore();
        c.beginPath(); c.ellipse(0, 0, rx, ry * b, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = TT; c.stroke(); c.beginPath(); c.ellipse(0, 0, rx, ry * b, 0, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 12; c.stroke();
      }
      c.restore(); // Cejas gruesas: la izquierda partida, de una caída vieja
      c.save(); c.translate(x, y - ry - 13 - g.parp * 4 + (g.lado > .3 && s > 0 ? -13 : 0)); c.rotate(s * g.ceja * .42); c.fillStyle = TT; c.beginPath(); c.moveTo(-rx * .8, 5); c.quadraticCurveTo(0, -13, rx * .85, 2); c.quadraticCurveTo(0, 2, -rx * .8, 5); c.fill(); if (s < 0) { c.clearRect(rx * .22, -16, 6, 26); } c.restore();
      c.save(); c.translate(X(s * .47), Y(ey - .2)); c.globalAlpha = .5 + .5 * lim(g.rubor + (g.boca > .8 ? .4 : 0)); c.fillStyle = '#ff6f91'; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { c.beginPath(); c.arc(i * 9 + (j & 1 ? 4.5 : 0), j * 8, 3.4 - Math.abs(i) * .6, 0, TAU); c.fill(); } c.restore();
    }
    const by2 = Y(ey - .27), w = 34 + g.boca * 9, cv = g.boca * 17, ab = Math.max(0, g.abre) * 40 * (g.mast > .1 ? .35 + ma : 1); c.save(); c.translate(X(0) + g.lado * 9, by2); c.beginPath(); c.moveTo(-w, -cv * .5); c.quadraticCurveTo(0, cv * 1.1, w, -cv * .5);
    if (ab > 5) { c.quadraticCurveTo(w * .8, cv + ab, 0, cv * .8 + ab); c.quadraticCurveTo(-w * .8, cv + ab, -w, -cv * .5); c.fillStyle = '#7a1733'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff7d92'; c.beginPath(); c.ellipse(0, cv * .8 + ab, w * .6, ab * .45, 0, 0, TAU); c.fill(); c.restore(); }
    c.lineWidth = 7; c.strokeStyle = TT; c.stroke(); c.beginPath(); const dx = w * .45, dy = cv * .22; c.moveTo(dx - 8, dy); c.lineTo(dx, dy + 14); c.lineTo(dx + 9, dy - 3); c.closePath(); c.fillStyle = '#fffdf0'; c.fill(); c.lineWidth = 3.5; c.stroke(); c.restore(); // su único diente
    if (g.lag > .4) { c.fillStyle = '#7fd4f7'; c.strokeStyle = TT; c.lineWidth = 3; const f = 1; c.beginPath(); const lx = X(-ex - .06), ly = Y(ey - .2); c.moveTo(lx, ly - 15 * f); c.quadraticCurveTo(lx + 14, ly + 10, lx, ly + 13); c.quadraticCurveTo(lx - 14, ly + 10, lx, ly - 15 * f); c.fill(); c.stroke(); }
    if (S.limpio < 45) { const r2 = azarDe(4); c.fillStyle = 'rgba(82,58,36,' + (.75 - S.limpio / 80) + ')'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(X((r2() - .5) * .95), Y(.35 + r2() * 1.1), 10 + r2() * 14, 7 + r2() * 9, r2() * 3, 0, TAU); c.fill(); } }
    GL.cara(this.lienzo);
  },
  pupila(c, o, rx, ry, ir) {
    c.fillStyle = '#120f1e'; if (o === 'estrella') { c.fillStyle = '#ffe27a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = (i % 2 ? .25 : .58) * rx; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 1.15); } c.fill(); return; }
    if (o === 'espiral') { c.strokeStyle = '#d8fff0'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .42; c.lineTo(Math.cos(a) * i * rx * .017, Math.sin(a) * i * rx * .02); } c.stroke(); return; }
    if (o === 'boton') { c.fillStyle = '#6b6f80'; for (const [x, y] of [[-.18, -.2], [.18, -.2], [-.18, .2], [.18, .2]]) { c.beginPath(); c.arc(x * rx, y * ry, 4, 0, TAU); c.fill(); } return; }
    if (o === 'luna') { c.fillStyle = ir[1]; c.beginPath(); c.arc(0, 0, rx * .42, .6, TAU - .6); c.arc(rx * .2, 0, rx * .32, TAU - .9, .9, true); c.fill(); return; }
    if (o === 'infinito') { c.strokeStyle = '#ffe3f0'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, d = 1 + Math.sin(t) ** 2; c.lineTo(Math.cos(t) * rx * .5 / d, Math.sin(t) * Math.cos(t) * rx * .62 / d); } c.stroke(); return; }
    c.beginPath(); c.ellipse(0, 0, rx * (o === 'ambar' ? .16 : .36), ry * .42, 0, 0, TAU); c.fill();
  },
  pinta(S, noche, sombra = true) {
    const H = this.huesos(), m = this.med, mu = noche > .01 ? mezC([1, 1, 1], [.72, .76, 1], noche) : [1, 1, 1]; this.dibujaCara(S);
    GL.pon(this.cuerpo, this.raiz, { huesos: H, piel: this.piel, ink: .026, sombra: sombra });
    const cab = this.cabM, top = M.por(cab, M.trs(0, m.tope, 0)); const som = this.ropa.cabeza.k; GL.pon(this.cop, M.por(top, M.trs(...(som && !['flor', 'audifonos', 'anillos', 'torcida', 'farol'].includes(som) ? [0, .22, -.08] : [0, 0, 0]))), { ink: .012, mult: mu, sombra, viento: 1 + Math.abs(this.sqv) });
    if (this.ropa.cabeza.m) GL.pon(this.ropa.cabeza.m, M.por(top, M.trs(0, .02, 0, 0, 0, 0, m.caR[0] / .62, 1, m.caR[2] / .54)), { ink: .018, mult: mu });
    if (this.ropa.cara.m) GL.pon(this.ropa.cara.m, M.por(cab, M.trs(0, 1.24 * m.h, m.caR[2] + .015, 0, 0, 0, Math.min(1.05, m.w))), { ink: .013, mult: mu, doble: true });
    if (!som || !['audifonos', 'casco', 'lana', 'dormir', 'embudo', 'helice'].includes(som)) for (const s of [-1, 1]) GL.pon(this.oreja[(s + 1) / 2], M.por(cab, M.trs(s * m.caR[0] * .9, m.ca[1] + .2, -.02, 0, 0, s * (Math.sin(this.t * 1.7 + s) * .06 - this.sqv * .05 - (S.animo < 30 ? .7 : 0)))), { ink: .017, mult: mu, sombra, viento: 0, doble: true });
    const cue = M.por(this.raiz, M.trs(0, .84 * m.h, .01, 0, 0, 0, m.w * 1.03, 1, m.w * 1.02)); if (this.ropa.cuello.m) GL.pon(this.ropa.cuello.m, cue, { ink: .017, mult: mu });
    if (this.ropa.espalda.m) GL.pon(this.ropa.espalda.m, M.por(this.raiz, M.trs(0, .68 * m.h, -.36 * m.w)), { ink: .017, mult: mu, viento: 0 });
    for (const e of this.espuma) GL.pon(Mundo.espuma, M.por(this.raiz, M.trs(e[0], e[1], e[2], 0, 0, 0, e[3] * (1 + Math.sin(this.t * 3 + e[0] * 9) * .08))), { ink: .012, brillo: .6 });
  },
  /** Un punto al azar de la piel, para la espuma. */
  poro() { const m = this.cuerpo.m; let i, n = 0; do i = Math.floor(Math.random() * m.p.length / 3) * 3; while (m.n[i + 2] < .1 && n++ < 9); return [m.p[i], m.p[i + 1], m.p[i + 2], .07 + Math.random() * .08]; }
};
