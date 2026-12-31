// Dos juegos sin afán: Constelación (un solo trazo) y Parejas (memoria).
Juego.estrellas = {
  ini(J) { J.foco = -1; this.arma(J); },
  /** Se dibuja caminando: así siempre existe un trazo que la completa. */
  arma(J) {
    const n = Math.min(11, 5 + Math.floor(J.puntos * .7)), an = Math.min(J.W - 50, 600), al = J.H - 330, x0 = J.W / 2 - an / 2, dist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = lim(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)); return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t); };
    for (let v = 0; v < 200; v++) {
      const ce = revuelve(Array.from({ length: 16 }, (_, i) => i), J.r).slice(0, n), e = J.e2 = ce.map((c) => ({ x: x0 + (c % 4 + .5 + (J.r() - .5) * .5) * an / 4, y: 92 + ((c >> 2) + .5 + (J.r() - .5) * .5) * al / 4 })), l = [], hay = new Set(), vis = new Set([0]); let q = 0;
      while (l.length < n + 1 + Math.floor(J.puntos / 3) || vis.size < n) { const op = e.map((_, i) => i).filter((i) => i !== q && !hay.has(this.ll(i, q)) && e.every((p, k) => k === i || k === q || dist(p, e[i], e[q]) > 27)); if (!op.length) break; const nu = op.filter((i) => !vis.has(i)), i = elige(nu.length && J.r() < .7 ? nu : op, J.r); hay.add(this.ll(i, q)); l.push([q, i]); vis.add(i); q = i; if (l.length > n + 9) break; }
      if (vis.size === n && l.length <= n + 9) { J.li = l; J.hay = hay; break; } J.li = null;
    }
    if (!J.li) { J.li = J.e2.slice(1).map((_, i) => [i, i + 1]); J.hay = new Set(J.li.map(([a, b]) => this.ll(a, b))); } J.tr = []; J.gano = 0; J.lleva = 0; const g = J.e2.map((_, i) => J.li.filter((x) => x.includes(i)).length); J.puerta = g.map((x, i) => x % 2 ? i : -1).filter((i) => i >= 0);
  },
  ll: (a, b) => a < b ? a + '-' + b : b + '-' + a, usa(J) { const s = new Set(); for (let i = 1; i < J.tr.length; i++) s.add(this.ll(J.tr[i - 1], J.tr[i])); return s; },
  va(J, i, toque) {
    if (J.gano) return; const u = J.tr[J.tr.length - 1]; if (u === undefined || J.tr.length === 1 && i !== u && !J.hay.has(this.ll(i, u))) { J.tr = [i]; Son.suena('toque'); return; } if (i === u) { if (toque) { J.tr.pop(); Son.suena('cierra'); } return; }
    const k = this.ll(i, u); if (!J.hay.has(k)) return; if (this.usa(J).has(k)) { if (toque) Son.suena('mal'); return; } J.tr.push(i); Son.tecla(392 * Math.pow(2, [0, 2, 4, 7, 9][J.tr.length % 5] / 12 + Math.floor(J.tr.length / 5) * .5), (Son.c?.currentTime || 0), .16); if (J.tr.length - 1 === J.li.length) { J.gano = 1.5; J.suma(1, J.W / 2, J.H * .35); Son.suena('tarea'); }
  },
  cerca(J, x, y, r) { let m = -1, d = r; J.e2.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; m = i; } }); return m; }, boton: (J) => [J.W / 2 + 24, J.H - 92, Math.min(170, J.W / 2 - 34), 54],
  paso(J, dt) { J.lleva += dt; if (J.gano && (J.gano -= dt) <= 0) this.arma(J); },
  toca(J, x, y, t) { if (t === 'baja') { const [a, b, w, h] = this.boton(J); if (x > a && x < a + w && y > b && y < b + h) { J.tr = []; Son.suena('cierra'); return; } const i = this.cerca(J, x, y, 38); J.arr = i >= 0; J.dedo = [x, y]; if (i >= 0) this.va(J, i, true); } else if (t === 'mueve' && J.arr) { J.dedo = [x, y]; const i = this.cerca(J, x, y, 28); if (i >= 0 && i !== J.tr[J.tr.length - 1]) this.va(J, i); } else if (t === 'sube') J.arr = false; },
  tecla(J, k) { if (k === 'ok') { this.va(J, Math.max(0, J.foco), true); return; } const D = { i: [-1, 0], d: [1, 0], a: [0, -1], b: [0, 1] }[k]; if (!D) return; if (J.foco < 0) { J.foco = 0; return; } const o = J.e2[J.foco]; let m = -1, v = 1e9; J.e2.forEach((p, i) => { const x = p.x - o.x, y = p.y - o.y, f = x * D[0] + y * D[1], l = Math.abs(x * D[1]) + Math.abs(y * D[0]); if (i !== J.foco && f > 4 && f + l * 2.2 < v) { v = f + l * 2.2; m = i; } }); if (m >= 0) J.foco = m; },
  pinta(J, c) {
    const g = c.createLinearGradient(0, 0, 0, J.H); g.addColorStop(0, '#141238'); g.addColorStop(.7, '#3A3A86'); g.addColorStop(1, '#7A5AA8'); c.fillStyle = g; c.fillRect(-1500, 0, J.W + 3000, J.H); for (let i = 0; i < 70; i++) { const x = h2(i) * (J.W + 600) - 300, y = h2(i + 99) * J.H * .8; c.globalAlpha = .35 + .3 * Math.sin(J.seg * 1.5 + i); Pin.circ(c, x, y, 1.6, PAPEL, 0); } c.globalAlpha = 1;
    const u = this.usa(J), tz = (a, b, col, w, raya) => { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.setLineDash(raya || []); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); }; for (const [a, b] of J.li) if (!u.has(this.ll(a, b))) tz(J.e2[a], J.e2[b], 'rgba(200,205,255,.6)', 4, [3, 12]); for (let i = 1; i < J.tr.length; i++) { const a = J.e2[J.tr[i - 1]], b = J.e2[J.tr[i]]; tz(a, b, NEGRO, 14); tz(a, b, J.gano ? '#FFF3B0' : '#FFC21A', 7); }
    const ul = J.tr[J.tr.length - 1]; if (J.arr && ul !== undefined && J.dedo && !J.gano) tz(J.e2[ul], { x: J.dedo[0], y: J.dedo[1] }, 'rgba(255,228,92,.5)', 5); const pista = !J.tr.length && (J.calma || J.lleva > 35);
    J.e2.forEach((p, i) => { const on = J.tr.includes(i), r = (i === ul ? 19 : 14) + (J.gano ? Math.sin(J.seg * 12 + i) * 3 : 0); if (pista && J.puerta.includes(i)) { c.globalAlpha = .4; Pin.circ(c, p.x, p.y, 25 + Math.sin(J.seg * 4) * 4, '#F0569A', 0); c.globalAlpha = 1; } c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10 - Math.PI / 2 + i, q = k % 2 ? r * .55 : r * 1.25; c.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); } c.closePath(); c.fillStyle = i === ul ? '#F0569A' : on ? '#FFC21A' : PAPEL; c.fill(); Pin.tr(c, 4); if (J.foco === i) { c.beginPath(); c.arc(p.x, p.y, 30, 0, TAU); c.strokeStyle = PAPEL; c.lineWidth = 5; c.stroke(); } });
    J.bicho(c, J.gano ? 'feliz' : J.tr.length ? 'calma' : 'duda', J.W / 2 - Math.min(80, J.W * .23), J.H - 12, 150); const [x, y, w, h] = this.boton(J); Pin.caja(c, x, y, w, h, 16, PAPEL); const t = T('reiniciar'); Pin.txt(c, t, x + w / 2, y + h / 2 + 2, Math.min(22, w * 1.55 / t.length + 5));
  }
};
const h2 = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
Juego.parejas = {
  CARAS: 16, ini(J) { J.ronda = 0; J.foco = -1; J.di = {}; this.arma(J); },
  arma(J) { const p = J.pares = Math.min(10, 3 + J.ronda++), l = revuelve(Array.from({ length: this.CARAS }, (_, i) => i), J.r).slice(0, p); J.m = revuelve([...l, ...l], J.r).map((v) => ({ v, a: 0, up: 0, ya: 0, vio: 0 })); J.ab = []; J.t = 0; J.gano = 0; J.queda = p + 2; },
  mesa(J) { const n = J.m.length; let o = null; for (let k = 3; k < 8; k++) { const f = Math.ceil(n / k), t = Math.min((J.W - 26) / k, (J.H - 270) / f, 150); if (!o || t > o.t + .5) o = { k, f, t }; } o.x = J.W / 2 - o.k * o.t / 2; o.y = 78; return o; },
  da(J, i) {
    const q = J.m[i]; if (!q || q.ya || q.up || J.ab.length > 1 || J.gano) return; q.up = 1; J.ab.push(i); Son.suena('hoja'); if (J.ab.length < 2) return; const [a, b] = J.ab.map((k) => J.m[k]), M = this.mesa(J);
    if (a.v === b.v) { a.ya = b.ya = 1; J.ab = []; J.suma(1, M.x + (i % M.k + .5) * M.t, M.y + ((i / M.k | 0) + .5) * M.t); Son.suena('bien'); if (J.m.every((x) => x.ya)) { J.gano = 1.3; Son.suena('tarea'); } }
    else { const sabia = a.vio && J.m.some((x, k) => x.v === a.v && x !== a && x.vio) || b.vio; if (sabia && !J.calma && --J.queda < 0) { J.golpe(); J.fin(); } J.t = J.calma ? 1.5 : .95; } a.vio = b.vio = 1;
  },
  paso(J, dt) { for (const q of J.m) q.a = hacia(q.a, q.up || q.ya ? 1 : 0, 14, dt); if (J.ab.length > 1 && (J.t -= dt) <= 0) { for (const i of J.ab) J.m[i].up = 0; J.ab = []; } if (J.gano && (J.gano -= dt) <= 0) this.arma(J); },
  cara(J, v) { if (J.di[v]) return J.di[v]; const d = J.di[v] = document.createElement('canvas'); d.width = d.height = 180; const q = d.getContext('2d'); if (v < 5) dibujaPJ(q, AMIGOS[v], 14, 6, 152); else { const f = Object.keys(CULTIVOS)[v - 5 + (v - 5 >= 7 ? 1 : 0)]; q.drawImage(Comic.miniatura('comida:' + f, 160), 10, 10, 160, 160); } return d; },
  pinta(J, c) {
    const M = this.mesa(J), s = M.t; J.m.forEach((q, i) => { const x = M.x + (i % M.k + .5) * s, y = M.y + ((i / M.k | 0) + .5) * s, k = Math.abs(q.a * 2 - 1), w = (s - 10) * Math.max(.06, k), h = s - 10; c.save(); c.translate(x, y); if (q.ya && !J.gano) c.globalAlpha = .6; Pin.caja(c, -w / 2, -h / 2, w, h, 12, q.a > .5 ? PAPEL : '#2FA876', 5); if (q.a > .5) { c.scale(k, 1); c.drawImage(this.cara(J, q.v), -h * .44, -h * .44, h * .88, h * .88); } else { c.scale(k, 1); for (const r of [.34, .22, .1]) { c.beginPath(); c.ellipse(0, 0, h * r, h * r * .92, .2, 0, TAU); c.strokeStyle = '#DFF5C8'; c.lineWidth = 4; c.stroke(); } } c.restore(); if (J.foco === i) Pin.caja(c, x - s / 2, y - s / 2, s, s, 14, null, 8); });
    J.bicho(c, J.gano ? 'feliz' : J.ab.length ? 'duda' : 'calma', J.W / 2, J.H - 12, 150); if (!J.calma) for (let i = 0; i < J.pares + 2; i++) Pin.hoja(c, J.W / 2 + (i - (J.pares + 1) / 2) * 22, M.y + M.f * s + 14, 9, -.6, i < J.queda ? '#8FD14F' : '#8a90a0', 3);
  },
  toca(J, x, y, t) { if (t !== 'baja') return; const M = this.mesa(J), a = Math.floor((x - M.x) / M.t), b = Math.floor((y - M.y) / M.t); if (a >= 0 && a < M.k && b >= 0) this.da(J, a + b * M.k); },
  tecla(J, k) { const M = this.mesa(J); if (k === 'ok') { this.da(J, Math.max(0, J.foco)); return; } const d = { i: -1, d: 1, a: -M.k, b: M.k }[k]; if (!d) return; if (J.foco < 0) J.foco = 0; else if (J.foco + d >= 0 && J.foco + d < J.m.length) J.foco += d; }
};
