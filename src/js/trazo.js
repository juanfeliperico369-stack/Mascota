// Trazo: se dibujan ramas de resorte para subir. La tinta es poca y vuelve con cada estrella.
Juego.trazo = {
  ini(J) { J.x = J.W / 2; J.y = J.H - 240; J.vx = 0; J.vy = -520; J.cam = 0; J.tin = 1; J.ram = []; J.lu = []; J.alto = 0; J.tope = 0; J.sig = J.H - 420; J.piso = J.H - 70; J.va = null; J.gi = 0; J.vivo = 0; while (J.sig > -400) this.siembra(J); },
  siembra(J) { J.lu.push({ x: 50 + J.r() * (J.W - 100), y: J.sig, g: J.r() * 6, n: J.r() < .12 ? 3 : 1 }); J.sig -= 95 + J.r() * 70 + Math.min(70, J.tope / 40); },
  rama(J, a, b) { let dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 26) return; const m = Math.min(l, 190, Math.max(60, J.tin * 420)); if (J.tin < .1) { Son.suena('mal'); return; } b = [a[0] + dx / l * m, a[1] + dy / l * m]; J.tin = Math.max(0, J.tin - m / 420 * (J.calma ? .5 : 1)); if (a[0] > b[0]) [a, b] = [b, a]; J.ram.push({ a, b, t: 0, v: 0 }); if (J.ram.length > 5) J.ram.shift(); Son.nota(300 + m, 0, .1, .1, 'triangle', Son.e, 520); },
  paso(J, dt) {
    J.tin = Math.min(1, J.tin + dt * (J.calma ? .3 : .13)); for (const r of J.ram) { r.t += dt; if (r.v) r.v = Math.max(0, r.v - dt * 3); } J.ram = J.ram.filter((r) => r.t < (J.calma ? 14 : 8)); const pasos = Math.ceil(dt / .008), h = dt / pasos;
    for (let i = 0; i < pasos; i++) {
      J.vy += (J.calma ? 640 : 820) * h; J.vy = Math.min(J.vy, 620); const x = J.x, y = J.y; J.x += J.vx * h; J.y += J.vy * h; J.vx *= 1 - .25 * h; if (J.x < 28 || J.x > J.W - 28) { J.x = lim(J.x, 28, J.W - 28); J.vx *= -.8; }
      if (J.vy > 0) for (const r of J.ram) { if (J.x < r.a[0] - 12 || J.x > r.b[0] + 12) continue; const k = (r.b[1] - r.a[1]) / Math.max(1, r.b[0] - r.a[0]), ry = (q) => r.a[1] + k * (lim(q, r.a[0], r.b[0]) - r.a[0]); if (y <= ry(x) + 3 && J.y >= ry(J.x)) { const n = Math.hypot(k, 1); J.y = ry(J.x) - 2; J.vx = lim(J.vx * .4 + k / n * 520, -420, 420); J.vy = -Math.max(430, 600 / n + 60); r.v = 1; r.t += 2; Son.suena('salta'); break; } }
    }
    if (J.piso !== null && J.y > J.piso && J.vy > 0) { J.y = J.piso; J.vy = -560; J.vx *= .5; Son.suena('salta'); } J.gi = hacia(J.gi, J.vx * .0011, 6, dt);
    J.cam = Math.max(J.cam, J.H * .46 - J.y); J.tope = Math.max(J.tope, J.H - 240 - J.y); const m = Math.floor(J.tope / 60); if (m > J.alto) { J.suma(m - J.alto); J.alto = m; } while (J.sig > -J.cam - 200) this.siembra(J);
    for (const s of J.lu) if (!s.ya && Math.hypot(s.x - J.x, s.y - J.y + 26) < 44) { s.ya = 1; J.tin = Math.min(1, J.tin + .34 * s.n); J.suma(3 * s.n, s.x, s.y + J.cam); Son.suena('hoja'); } J.lu = J.lu.filter((s) => !s.ya && s.y + J.cam < J.H + 60);
    if (J.piso !== null && J.piso + J.cam > J.H + 160) J.piso = J.calma ? J.H - 70 - J.cam : null; if (J.calma && J.piso !== null) J.piso = Math.min(J.piso, J.H - 40 - J.cam); if (J.y + J.cam > J.H + 70) { J.golpe(); J.fin(); }
  },
  pinta(J, c) {
    c.save(); c.translate(0, J.cam); if (J.piso !== null) { c.fillStyle = '#4F8A4B'; c.beginPath(); c.moveTo(-600, J.piso + 6); c.lineTo(J.W + 600, J.piso + 6); c.lineTo(J.W + 600, J.piso + 400); c.lineTo(-600, J.piso + 400); c.fill(); Pin.tr(c, 5); }
    for (const s of J.lu) { const e = 1 + Math.sin(J.seg * 4 + s.g) * .08, r = (s.n > 1 ? 24 : 16) * e; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; c.lineTo(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q); } c.closePath(); c.fillStyle = s.n > 1 ? '#F0569A' : '#FFC21A'; c.fill(); Pin.tr(c, 4); }
    for (const r of J.ram) { const mx = (r.a[0] + r.b[0]) / 2, my = (r.a[1] + r.b[1]) / 2 + Math.sin(r.v * 12) * r.v * 22; c.globalAlpha = lim(((J.calma ? 14 : 8) - r.t) * 1.2); for (const [w, col] of [[15, NEGRO], [8, '#B98355']]) { c.beginPath(); c.moveTo(...r.a); c.quadraticCurveTo(mx, my, ...r.b); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); } Pin.hoja(c, r.b[0] + 8, r.b[1] - 8, 12, -.6, '#8FD14F', 3); c.globalAlpha = 1; }
    if (J.va) { c.setLineDash([10, 9]); c.beginPath(); c.moveTo(J.va.a[0], J.va.a[1] - J.cam); c.lineTo(J.va.b[0], J.va.b[1] - J.cam); Pin.tr(c, 7); c.setLineDash([]); } J.bicho(c, J.vy < -80 ? 'feliz' : 'calma', J.x, J.y + 6, 105, J.gi); c.restore();
    Pin.caja(c, J.W / 2 - 80, 62, 160, 20, 10, PAPEL); if (J.tin > .04) Pin.caja(c, J.W / 2 - 77, 65, 154 * J.tin, 14, 7, J.tin < .15 ? '#E5484D' : NEGRO, 0);
  },
  toca(J, x, y, t) { if (t === 'baja') J.va = { a: [x, y], b: [x, y] }; else if (J.va) { J.va.b = [x, y]; if (t === 'sube') { const v = J.va; J.va = null; const w = ([p, q]) => [p, q - J.cam]; if (Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]) < 26) this.rama(J, w([x - 55, y]), w([x + 55, y])); else this.rama(J, w(v.a), w(v.b)); } } },
  tecla(J, k) { const s = { i: 1, d: -1, a: 0, ok: 0 }[k]; if (s === undefined) return; const y = J.y + 95; this.rama(J, [J.x - 60, y - s * 24], [J.x + 60, y + s * 24]); }
};
