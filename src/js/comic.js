// Fotos de la mascota, los personajes a tinta y las páginas de historieta.
const POSE_DE = { feliz: 'brazos', risa: 'brazos', susto: 'tiembla', triste: 'llora', bravo: 'tiembla', duda: 'piensa', come: 'come', amor: 'saluda', canta: 'baila', calma: 'quieta' };
const FONDO_R = (n, noche = 0) => { const r = RAMAS[n]; return { a: mezC(hex3(r.a), [.05, .06, .2], noche * .82), z: mezC(hex3(r.z), [.2, .2, .42], noche * .7), h: mezC(hex3(r.h), [.07, .1, .22], noche * .62), f: mezC(hex3(r.f), [.05, .1, .18], noche * .6), esc: r.esc, noche }; };
/** Los marcos de la foto. Cada uno pinta el papel y dice de qué color van las letras. */
const Marco = {
  n: 0, hay: 5,
  pinta(q, k, w, h, foto, nombre, nivel) {
    const f = ['#FFFDF3', NEGRO, '#5DBB63', '#F0569A', '#FFC21A'][k], letra = k === 1 ? PAPEL : NEGRO, fino = k === 0 ? '#A02463' : letra; q.fillStyle = f; q.fillRect(0, 0, w, h);
    if (k === 1) { q.fillStyle = PAPEL; for (let y = 22; y < h - 20; y += 62) for (const x of [9, w - 27]) q.fillRect(x, y, 18, 32); }
    if (k === 2) { const r = azarDe(9); for (let i = 0; i < 46; i++) { const a = i / 46 * 4, l = Math.floor(a), u = (a - l) * w, x = [u, w - 14, w - u, 14][l], y = [14, u, h - 130, w - u][l]; Pin.hoja(q, x, y, 30 + r() * 14, r() * TAU, elige(['#2C7A5C', '#8FD14F', '#A8F0C6'], r), 5); } }
    if (k === 4) { q.fillStyle = '#F2802B'; for (let y = 0; y < h; y += 26) for (let x = (y / 26 % 2) * 13; x < w; x += 26) { q.beginPath(); q.arc(x, y, 7 * y / h + 1, 0, TAU); q.fill(); } }
    const m = k === 1 ? 44 : 34; q.drawImage(foto, m, m, w - m * 2, w - m * 2); q.lineWidth = 9; q.strokeStyle = NEGRO; q.strokeRect(m, m, w - m * 2, w - m * 2);
    if (k === 3) { q.save(); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i <= 24; i++) for (const [x, y] of [[i * w / 24, 0], [i * w / 24, h], [0, i * h / 24], [w, i * h / 24]]) { q.beginPath(); q.arc(x, y, 14, 0, TAU); q.fill(); } q.restore(); }
    if (nombre) { Pin.txt(q, nombre, 58, w + 52, 62, letra, 'left'); Pin.txt(q, nivel, w - 58, w + 52, 46, fino, 'right'); }
  }
};
const Foto = {
  /** Dibuja la mascota aparte y la devuelve en un lienzo. o: w,h, gesto,pose, cerca, giro, rama (con fondo), est, yo, deco, noche */
  saca(S, o) {
    const kk = Math.min(1, GL.c.width / o.w, GL.c.height / o.h), w = Math.round(o.w * kk), h = Math.round(o.h * kk), g = Bicho, gu = { x: g.x, z: g.z, yaw: g.yaw, y: g.y, sq: g.sq, sqv: g.sqv, gesto: g.gesto, pose: g.pose, ges: { ...g.ges }, ojo: g.ojo.slice(), meta: g.meta, t: g.t, tp: g.tp, espuma: g.espuma, parpK: g.parpK, vy: g.vy }, est = GL.est, tin = GL.tin, yo = S.yo;
    if (o.yo) { S.yo = { ...yo, ...o.yo }; g.viste(S); } Object.assign(g, { x: 0, z: 0, y: 0, sq: 0, sqv: 0, vy: 0, meta: 0, yaw: o.giro || 0, gesto: o.gesto || 'calma', pose: o.pose || 'quieta', ges: { ...GESTOS[o.gesto || 'calma'] }, parpK: 1, ojo: o.ojo || [0, 0], espuma: [], t: o.t ?? 1.13 });
    for (const k of ['lag', 'rubor', 'arco', 'mast', 'lado']) g.ges[k] = g.ges[k] || 0; if (o.est !== undefined) GL.est = o.est;
    const d = o.ojos ? 2.1 : o.cerca ? 3.6 : o.lejos || 5.4, cy = o.ojos ? 1.2 : o.cerca ? 1.25 : 1.12, e = [o.camx || 0, cy + (o.cerca ? .1 : .35), d], cam = { e, vp: M.por(M.persp(.72, w / h, .1, 60), M.mira(e, [o.camx || 0, cy, 0])), t: g.t }; GL.cuadro(cam, w, h, { d: V.uni([-.45, .75, .6]), a: 1, noche: o.noche || 0 }, o.px || Math.max(1, w / 420));
    if (o.rama !== undefined) { GL.tin = hex3(RAMAS[o.rama].h); GL.fondo({ ...FONDO_R(o.rama, o.noche || 0), x: (o.sem || 0) * 7, t: 3 }); } if (o.deco) GL.pon(Mundo.d[o.deco], M.trs(-1.15, 0, -.15, 0, .35, 0, 1.05), {}); g.pinta(S, 0, o.rama !== undefined); GL.cierra();
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(GL.c, 0, GL.c.height - h, w, h, 0, 0, w, h);
    Object.assign(g, gu); GL.est = est; GL.tin = tin; if (o.yo) { S.yo = yo; g.viste(S); } g.caraK = ''; return c;
  }
};
// ---- Los personajes: dibujados con pincel grueso en una caja de 200×200 ---
const Tinta = (c) => { const t = { f(col, p) { const q = new Path2D(p); if (col) { c.fillStyle = col; c.fill(q); } c.stroke(q); return t; }, l(p, w = 5) { c.save(); c.lineWidth = w; c.stroke(new Path2D(p)); c.restore(); return t; }, o(col, x, y, a, b = a, g = 0) { c.beginPath(); c.ellipse(x, y, a, b, g, 0, TAU); if (col) { c.fillStyle = col; c.fill(); } c.stroke(); return t; }, p(col, x, y, a, b = a) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = col; c.fill(); return t; } }; return t; };
const PJ = {
  m(t) { // Miga, la hormiga cartógrafa: visera, morral y un mapa más grande que ella
    t.f('#F6EBD2', 'M96 178 L176 150 L188 74 L112 100Z').l('M108 160 L178 134 M112 140 L140 118 L150 128 L180 96', 3).l('M142 132 l10 8 m0 -8 l-10 8', 5);
    t.f('#B0362F', 'M40 172 C14 166 14 124 44 122 C72 122 76 168 40 172Z').f('#C9463A', 'M52 128 C44 104 78 96 84 116 C88 134 62 142 52 128Z').l('M58 134 L46 158 L36 190 M74 130 L82 156 L76 190 M80 122 L104 128 L116 116', 6);
    t.f('#D9574A', 'M44 84 C34 46 72 28 98 44 C126 60 112 104 82 104 C60 106 48 100 44 84Z').l('M62 40 C52 18 38 16 28 20 M86 38 C90 16 104 10 114 14', 5).p('#17152a', 26, 21, 6).p('#17152a', 116, 14, 6).f('#2FA876', 'M42 66 C48 34 96 26 106 54 L128 60 C124 70 108 68 98 64 C80 58 56 60 42 66Z');
    t.o('#fff', 72, 78, 11, 13).o('#fff', 97, 78, 10, 12).p('#17152a', 76, 80, 5, 6).p('#17152a', 100, 80, 5, 6).l('M60 64 L80 66 M92 65 L108 62', 6).l('M76 96 Q86 92 96 95', 4);
  },
  v(t) { // Vela, la luciérnaga
    for (const [r, a] of [[78, .18], [58, .3]]) t.p(`rgba(255,214,70,${a})`, 100, 138, r); t.f('#CFEFFF', 'M92 84 C40 40 8 62 22 92 C36 116 74 108 94 98Z').f('#CFEFFF', 'M108 84 C160 40 192 62 178 92 C164 116 126 108 106 98Z').f('#FFE45C', 'M76 112 C70 160 86 186 100 190 C114 186 130 160 124 112Z').l('M76 134 Q100 144 124 134 M80 158 Q100 168 120 158', 4).f('#4A3A78', 'M72 104 C74 88 126 88 128 104 C126 122 74 122 72 104Z');
    t.f('#5B4892', 'M62 62 C62 24 138 24 138 62 C138 98 62 98 62 62Z').l('M82 34 C76 14 60 10 52 16 M118 34 C124 14 140 10 148 16', 5).o('#fff', 84, 64, 14, 16).o('#fff', 116, 64, 14, 16).p('#17152a', 86, 67, 7, 9).p('#17152a', 114, 67, 7, 9).p('#fff', 83, 63, 3).p('#fff', 111, 63, 3).l('M68 46 L88 42 M132 46 L112 42', 5).l('M92 86 Q100 80 108 86', 4);
  },
  l(t) { // Don Líquen: dos en uno
    t.f('#8C93A5', 'M20 190 C10 150 40 130 60 134 C90 116 150 120 164 140 C190 150 190 178 182 190Z').f('#A8C686', 'M50 142 C24 120 36 84 60 82 C52 48 88 24 108 40 C140 22 164 56 148 82 C178 92 176 132 148 142 C120 156 78 156 50 142Z').f('#E8A13C', 'M100 40 C138 24 164 56 148 82 C178 92 176 132 148 142 C132 150 116 152 102 152 C112 120 90 80 100 40Z');
    t.l('M58 108 q8 -10 14 0 M60 126 q8 6 16 0 M150 104 q8 -8 12 4 M134 56 q8 -6 10 4', 4).o('#F3F0D8', 80, 88, 15, 17).o('#F3F0D8', 124, 84, 17, 15).p('#17152a', 82, 90, 6).p('#17152a', 121, 86, 6).l('M62 70 Q78 60 94 72 M110 66 Q126 54 146 66', 7).f('#6B7A4C', 'M74 116 Q86 108 101 114 Q118 106 134 114 Q124 128 101 122 Q84 132 74 116Z').f('#D45A3A', 'M84 34 l-6 -20 l16 6 l8 -16 l8 18 l16 -4 l-8 18Z');
  },
  g(t) { // Gris, quien poda
    t.f('#3C404C', 'M28 196 C36 120 66 96 100 96 C136 96 164 120 172 196Z').f('#565B6B', 'M70 100 L100 134 L132 100 L124 88 L78 88Z').f('#C9B7A6', 'M66 60 C64 30 136 30 134 60 C136 98 116 112 100 112 C84 112 64 98 66 60Z').f('#8C93A5', 'M70 80 C74 112 90 128 100 130 C110 128 126 112 130 80 C120 92 80 92 70 80Z').f('#23252F', 'M34 52 C60 38 140 38 168 52 C160 62 42 62 34 52Z').f('#2E313D', 'M64 48 C64 8 136 8 136 48Z').l('M64 42 L136 42', 7);
    t.p('#17152a', 84, 70, 5, 6).p('#17152a', 116, 70, 5, 6).l('M72 62 L94 66 M128 62 L106 66', 6).l('M90 100 L110 100', 4).l('M78 78 q6 5 12 0 M110 78 q6 5 12 0', 3).f('#C9CFDB', 'M146 198 L168 104 L176 106 L160 198Z').f('#C9CFDB', 'M176 198 L150 104 L142 108 L162 198Z').o(null, 140, 92, 13, 15).o(null, 180, 92, 13, 15).p('#E5484D', 161, 142, 6);
  },
  r(t) { // La Raíz: un rostro en la madera
    t.f('#5B3A2A', 'M10 200 C30 150 20 90 60 40 C80 10 120 10 140 40 C180 90 170 150 190 200Z').l('M60 40 C46 90 60 140 40 196 M140 40 C154 90 140 140 160 196 M100 18 C96 34 104 44 100 56', 6).l('M20 190 C-4 176 8 160 -4 150 M180 190 C204 176 192 160 204 150', 9).f('#FFD98A', 'M62 84 Q78 68 92 86 Q78 96 62 84Z').f('#FFD98A', 'M138 84 Q122 68 108 86 Q122 96 138 84Z').p('#5B3A2A', 78, 84, 5).p('#5B3A2A', 122, 84, 5).l('M56 70 Q76 56 94 72 M144 70 Q124 56 106 72', 6).f('#2E1B14', 'M76 134 Q100 122 124 134 Q100 152 76 134Z').l('M84 168 a16 12 0 1 0 32 0 a16 12 0 1 0 -32 0 M92 168 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0', 3);
  }
};
function dibujaPJ(c, k, x, y, tam, dir = 1) { c.save(); c.translate(x, y); c.scale(tam / 200 * dir, tam / 200); if (dir < 0) c.translate(-200, 0); c.strokeStyle = '#17152a'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; PJ[k](Tinta(c)); c.restore(); }
const Comic = {
  /** Las viñetas del nivel n: el regalo se ve puesto, en uso o al lado. */
  vinetas(S, n) {
    const i = n - 1, rama = Math.floor(i / 10), quien = HABLA[i], ges = GLETRA[GESTO[i]], [slot, id] = REGALOS[i].split(':'), yo = {}; if (ROPERO.includes(slot)) yo[slot] = id; const est = slot === 'estilo' ? +id : [0, 5, 2, 3, 4, 6, 8, 7, 9, 0][rama] === 8 ? 0 : [0, 5, 2, 3, 4, 6, 8, 7, 9, 0][rama], noche = [4, 19, 67, 91, 99, 38].includes(n) ? 1 : 0, k = Math.min(2, devicePixelRatio || 1), L1 = Math.round(620 * k / 1.4), c = [];
    c.push(Foto.saca(S, { w: L1, h: Math.round(L1 * .56), rama, est, gesto: ges === 'triste' || ges === 'bravo' ? 'duda' : 'calma', pose: slot === 'deco' ? 'saluda' : n % 3 ? 'quieta' : 'sienta', yo, deco: slot === 'deco' ? id : 0, lejos: 8 + n % 3, camx: slot === 'deco' ? -.5 : n % 2 ? 1 : -1, sem: n, noche, ojo: [n % 2 ? .6 : -.6, .2] }));
    const w = Math.round(L1 * .5), b = Foto.saca(S, { w, h: w, rama, est, gesto: ges, pose: POSE_DE[ges], yo, cerca: 1, sem: n + 3, noche, giro: quien === 'o' ? 0 : -.4, t: n * .37 }); c.push(b);
    const d = document.createElement('canvas'); d.width = d.height = w; const q = d.getContext('2d'), col = RAMAS[rama]; q.fillStyle = quien === 'o' ? col.h : col.z; q.fillRect(0, 0, w, w); q.fillStyle = quien === 'o' ? col.a : col.a + '66'; for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { q.beginPath(); q.arc((x + y % 2 * .5) * w / 13, y * w / 13, w / 13 * .46 * (1 - y / 16), 0, TAU); q.fill(); }
    if (quien === 'o') { q.save(); q.translate(w * .5, w * .52); q.strokeStyle = '#17152a'; q.lineWidth = w * .012; q.fillStyle = '#fffdf4'; q.beginPath(); for (let a = 0; a < 28; a++) { const r = w * (a % 2 ? .4 : .47); q.lineTo(Math.cos(a * TAU / 28) * r, Math.sin(a * TAU / 28) * r); } q.closePath(); q.fill(); q.stroke(); q.restore(); this.icono(q, REGALOS[i], w * .5, w * .52, w * .5); } else dibujaPJ(q, quien, w * .08, w * .1, w * .88); c.push(d); return c;
  },
  /** El dibujo de un regalo: la pieza misma, en 3D, girada tres cuartos. */
  memo: new Map(),
  icono(q, id, x, y, tam) { const c = this.miniatura(id, 160); q.drawImage(c, x - tam / 2, y - tam / 2, tam, tam); },
  miniatura(id, px = 128) {
    const k = id + px; if (this.memo.has(k)) return this.memo.get(k); const [s, n] = id.split(':'), c = document.createElement('canvas'); c.width = c.height = px; const q = c.getContext('2d'); let b = null;
    if (ACCES[s]) { b = new Molde(); ACCES[s][n](b); } else if (s === 'copa') b = copa(n, 34); else if (s === 'deco') { b = new Molde(); DECO[n][3](b); } else if (s === 'plato') b = sirve(new Molde(), n); else if (s === 'comida') { b = new Molde(); const u = CULTIVOS[n]; u.f === 1 ? b.sup(0, 0, 0, .3, .75, .3, u.c, 1, 1, 18, 12) : u.f === 2 ? b.sup(0, 0, 0, .62, .56, .6, u.c, 1, 1, 20, 12) : [[0, 0, .2], [.3, .1, 0], [-.3, .08, 0], [0, .35, 0], [.16, -.28, .1], [-.18, -.25, .1]].forEach((p) => b.bola(...p, .27, u.c)); b.tubo([[0, .5, 0], [.08, .85, 0]], .05, MA).hoja([.05, .72, 0], [1, .5, .2], [0, .2, 1], .5, hex3(VE), 0); }
    if (b && GL.ok) { let a = [9, 9, 9], z = [-9, -9, -9]; for (let i = 0; i < b.p.length; i++) { const e = i % 3; a[e] = Math.min(a[e], b.p[i]); z[e] = Math.max(z[e], b.p[i]); } const ce = a.map((v, i) => (v + z[i]) / 2), r = V.lar(V.res(z, a)) / 2 * .92, m = GL.malla(b), est = GL.est; GL.est = 7; const px2 = Math.min(px, GL.c.width, GL.c.height), e = [0, r * .9, r * 2.9]; GL.cuadro({ e, vp: M.por(M.persp(.72, 1, .05, 60), M.mira(e, [0, 0, 0])), t: 0 }, px2, px2, { d: V.uni([-.45, .75, .6]), a: 1 }, 1); GL.pon(m, M.por(M.trs(0, 0, 0, 0, s === 'espalda' ? 2.7 : -.45, 0), M.trs(-ce[0], -ce[1], -ce[2])), { ink: r * .045, doble: true, viento: 0 }); GL.cierra(); q.drawImage(GL.c, 0, GL.c.height - px2, px2, px2, 0, 0, px, px); GL.suelta(m); GL.est = est; }
    else if (s === 'piel' || s === 'estilo' || s === 'ojos') { const f = Foto.saca({ ...App.S, yo: { ...App.S.yo, ...(s === 'estilo' ? {} : { [s]: n }), ...(s === 'estilo' ? {} : { cara: '', cuello: '', espalda: '' }) } }, { w: px, h: px, gesto: 'calma', yo: {}, ojos: s === 'ojos', est: s === 'estilo' ? +n : 0, rama: s === 'estilo' ? RAMAS.findIndex((r) => r.est === +n) : undefined }); q.drawImage(f, 0, 0, px, px); Bicho.viste(App.S); }
    if (this.memo.size > 260) this.memo.clear(); if (s !== 'piel' && s !== 'ojos' && s !== 'estilo') this.memo.set(k, c); return c;
  }
};
