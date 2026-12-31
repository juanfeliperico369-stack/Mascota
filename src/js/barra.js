// Modo barra: la mascota vive en una rama angosta sobre la barra de tareas del computador, mientras la persona hace otra cosa.
const Barra = {
  on: false, hay: () => !!window.Escritorio, x: 0, t: 0, cosas: [], sig: 4, resto: 0,
  /** La ventana de la barra se abre con #barra. Es la misma partida: primero se guarda y luego se cambia de ventana. */
  entra() { App.guarda(); window.Escritorio?.barra(T('barracasa'), T('barrasale')); }, sale() { App.guarda(); window.Escritorio?.casa(); },
  abre() {
    this.on = true; document.documentElement.classList.add('enbarra'); const d = document.createElement('div'); d.id = 'barra'; document.body.append(d); this.malla(); this.menu(); d.addEventListener('pointerdown', () => Son.abre());
    addEventListener('mousemove', (e) => { const o = e.target.closest?.('#barra button') || this.toca(e.clientX, e.clientY); if (!!o !== this.den) { this.den = !!o; window.Escritorio?.raton(this.den); } });
    document.addEventListener('mouseleave', () => { this.den = false; window.Escritorio?.raton(false); });
  },
  malla() { const b = new Molde(), r = azarDe(8); this.larga = 60; b.tubo(arco(60, (t) => [(t - .5) * 60, -.12 + Math.sin(t * 40) * .05, 0]), (t) => .13 + Math.sin(t * 90) * .02, '#8F5E3C', 8); for (let i = 0; i < 60; i++) { const x = (i - 30) + r() * .8, s = r() < .5 ? -1 : 1; b.hoja([x, -.05, .05], [s * .7, .5 + r() * .5, .2], [0, 0, 1], .24 + r() * .14, hex3(r() < .2 ? '#F0569A' : r() < .5 ? '#5DBB63' : '#3C9E6B'), 0); } this.rama = GL.malla(b); const c = new Molde(); c.hoja([0, -.2, 0], [.2, 1, 0], [0, 0, 1], .5, hex3('#8FD14F'), 0); this.hojita = GL.malla(c); const f = new Molde(); f.bola(0, 0, 0, .2, '#FFC21A').hoja([0, .18, 0], [.5, .6, 0], [0, 0, 1], .2, hex3('#3C9E6B'), 0); this.dorada = GL.malla(f); },
  menu(q) {
    const S = App.S, d = $('#barra'), bo = (a, i, t, v = '') => `<button data-a="b-${a}" data-v="${v}" aria-label="${t}" title="${t}">${ICO[i] || i}</button>`, ya = VOCES.filter((k) => conoce(S, k));
    const h = q === 'tinta' ? ya.map((k) => bo('di', trazoSvg(S, k), L('palabras', VOCES.indexOf(k))[0], k)).join('') + bo('menu', 'cerrar', T('volver')) : `<span class="mini" aria-label="${S.hojas} ${T('hojas')}">${ICO.hoja}${S.hojas}</span><span class="cuatro">${NECES.map((k) => `<i title="${T(k)}" style="--c:${COLOR_N[k]};--v:${Math.round(S[k] / 4) * 4}%"></i>`).join('')}</span>` + bo('comer', 'hambre', nombreDe('comida:manzana')) + bo('bano', 'limpio', T('agua')) + bo('mimar', 'animo', T('cosquillas')) + bo('bola', 'pelota', L('palabras', 0)[0]) + (ya.length ? bo('tinta', 'pincel', T('pincel')) : '') + bo('casa', 'nido', T('barracasa'));
    this.q = q; if (d._x !== h) { d._x = h; d.innerHTML = h; }
  },
  toca(x, y) { const [a, b] = App.pantalla([Bicho.x, 1.1, Bicho.z]); if (Math.hypot(a - x, (b - y) * .7) < innerHeight * .36) return 'ella'; const p = Vivos.pelota; if (p) { const q = App.pantalla([p.x, p.y, p.z]); if (Math.hypot(q[0] - x, q[1] - y) < 26) return 'bola'; } const c = this.cosas.find((o) => { const q = App.pantalla([o.x, o.y, .8]); return Math.hypot(q[0] - x, q[1] - y) < 26; }); return c || null; },
  /** Lo que la mascota recoge sola vale una hoja; lo que la persona alcanza a tocar vale más. */
  recoge(o, mano) { if (o.ya) return; o.ya = 1; const S = App.S, n = (o.d ? 6 : 1) * (mano ? 2 : 1); S.hojas += n; App.chispa('hoja', o.x, o.y); if (mano) { Son.suena('hoja'); S.animo = Math.min(100, S.animo + 1); } if (o.d && Math.random() < .5) { const k = elige(Object.keys(CULTIVOS).filter((x) => x !== 'manzana')); S.comida[k] = (S.comida[k] || 0) + 1; } App.sello(); this.menu(this.q); },
  hace: {
    comer: () => App.come('manzana'), mimar: () => App.mima('panza'), bano: () => { const S = App.S; if (S.limpio > 94) { App.dice(20); return; } S.limpio = Math.min(100, S.limpio + 22); for (let i = 0; i < 9; i++) App.chispa('gota', Bicho.x, 1.9); Son.suena('agua'); Bicho.pon('risa', 'baila', 1.4); if (S.limpio > 88) { S.limpio = 100; App.hizo('banar'); } }, bola: () => Vivos.pelota ? Vivos.patea((Math.random() - .5) * 5, 6) : Vivos.saca(), tinta: () => Barra.menu('tinta'), menu: () => Barra.menu(), di: (v) => { Barra.menu(); App.palabra(v); }, casa: () => Barra.sale()
  },
  cuadro(dt, t) {
    const S = App.S, c = GL.c, asp = c.width / c.height, al = 3.35, D = al / .7536, an = al * asp; this.an = an; App.ancho = an; App.dist = D; App.lejos = false; this.t -= dt; pasaTiempo(S, dt, true); if (S.duerme && S.energia >= 99) S.duerme = 0;
    this.seg = (this.seg || 0) + dt; if (this.seg > 1) { this.seg = 0; this.menu(this.q); this.n = (this.n || 0) + 1; if (this.n % 15 === 0) App.guarda(); if (Math.random() < .03 && !Bicho.hasta && !S.duerme) App.dice(); if (S.energia < 14 && !S.duerme) S.duerme = 1; }
    if (this.t < 0) { this.t = 6 + Math.random() * 14; this.x = (Math.random() - .5) * (an - 3.5); } this.sig -= dt; if (this.sig < 0 && !S.duerme) { this.sig = 9 + Math.random() * 16; this.cosas.push({ x: (Math.random() - .5) * (an - 2), y: 4, d: Math.random() < .14, g: Math.random() * 6 }); }
    const cerca = this.cosas.filter((o) => !o.ya && o.y < .5).sort((a, b) => Math.abs(a.x - Bicho.x) - Math.abs(b.x - Bicho.x))[0]; if (cerca && !S.duerme) this.x = cerca.x; for (const o of this.cosas) { if (o.y > .35) { o.y -= dt * 1.1; o.x += Math.sin(t / 500 + o.g) * dt * .5; } if (Math.abs(o.x - Bicho.x) < .5 && o.y < 1.6 && !S.duerme) this.recoge(o); } this.cosas = this.cosas.filter((o) => !o.ya);
    Bicho.meta0 = 0; const pe = Vivos.mueve(dt, 0, an / 2 - .4); Bicho.meta = S.duerme ? Bicho.x : Vivos.pelota ? pe : this.x; if (S.duerme) { this.x = Bicho.x; if (Math.random() < dt * .5) App.chispa('z', Bicho.x + .3, 1.2); }
    const e = [0, 1.35, D], cam = App.cam = { e, vp: M.por(M.persp(.72, asp, .5, 160), M.mira(e, [0, 1.35, 0])), t: t / 1000 }; App.cx = 0; Bicho.paso(dt, App.base()); Vivos.paso(dt); GL.est = S.estilo; GL.tin = hex3(RAMAS[App.rama()].h); const h = new Date().getHours(), no = Vivos.cl.noche ? 1 : 0;
    GL.cuadro(cam, c.width, c.height, { ...luzDe(lim(h, 8, 16), 0), a: 1, noche: 0 }, App.px); GL.pon(this.rama, M.uno(), { ink: .024 }); for (const o of this.cosas) GL.pon(o.d ? this.dorada : this.hojita, M.trs(o.x, o.y, .8, 0, t / 900 + o.g, Math.sin(t / 400 + o.g) * .5), { ink: .02, viento: 0 }); Vivos.pinta(no, S.set.quieto); Bicho.pinta(S, 0, false); GL.cierra(); App.pintaFx(dt); App.ponGlobo(dt);
  }
};
