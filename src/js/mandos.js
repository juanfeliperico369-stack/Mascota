// Las maneras de mandar: la Rama de lugares, el Pincel, las manos sobre la mascota, el control de juego y la hoja que las enseña.
/** La Rama: se desliza el dedo como por una regla y el mundo viaja con él. Un toque también sirve. */
const Rama = {
  arma() {
    let q = null; const n = () => $('#casa .zonas'), de = (x) => { const b = n().getBoundingClientRect(), z = getComputedStyle(n()).direction === 'rtl'; const u = lim((x - b.left - 6) / (b.width - 12)); return lim((z ? 1 - u : u) * 8 - .5, 0, 7); };
    document.addEventListener('pointerdown', (e) => { if (e.target.closest('#casa .zonas') && !Ui.pila.length) q = { x: e.clientX, id: e.pointerId, va: false }; });
    addEventListener('pointermove', (e) => { if (!q || e.pointerId !== q.id) return; if (!q.va && Math.abs(e.clientX - q.x) < 9) return; if (!q.va) { q.va = true; App.lejos = false; n().classList.add('viaja'); } const f = de(e.clientX), i = Math.round(f); App.riel = f; if (i !== App.zona) { App.ve(i, true); Son.nota(262 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i] / 12), 0, .16, .14, 'triangle'); Son.vibra(7); } $$('button', n()).forEach((b, k) => b.style.setProperty('--k', Math.max(0, 1 - Math.abs(k - f)).toFixed(2))); });
    const fin = (e) => { if (!q || e.pointerId !== q.id) return; if (q.va) { App.riel = null; this.fin = performance.now(); n().classList.remove('viaja'); $$('button', n()).forEach((b) => b.style.removeProperty('--k')); Ui.todo(); Ui.avisa(T(ZONAS[App.zona])); } q = null; }; addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  }
};
/** El Pincel: una hoja transparente sobre el mundo. Se escribe un signo y la mascota lo lee; cada signo también es un botón. */
const Pincel = {
  abre() {
    const el = $('#tinta'), S = App.S; this.guia = VOCES.find((k) => conoce(S, k) < SABE) || ''; if (VOCES.some((k) => conoce(S, k))) this.guia = ''; this.p = null; this.l = []; this.t = 0; el.innerHTML = `<canvas></canvas><header><h2 id="tinta-t">${T('tintap')}</h2><button class="redondo" data-a="cuaderno" data-v="" aria-label="${T('cuaderno')}">${ICO.cuento}</button><button class="redondo" data-a="tinta-no" data-v="" aria-label="${T('cerrar')}">${ICO.cerrar}</button></header><p id="tinta-r" role="status"></p><div class="tira">${this.fichas()}</div>`;
    Ui.capa(el, true, () => this.cierra()); const cv = this.cv = $('canvas', el), d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; this.c = cv.getContext('2d'); this.c.scale(d, d); Son.suena('pagina'); if (this.guia) this.di(T('sigueesto', { x: this.nom(this.guia) }));
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); this.p = e.pointerId; this.l = [[e.clientX, e.clientY]]; this.limpiaEl = 0; }; cv.onpointermove = (e) => { if (e.pointerId !== this.p) return; for (const q of e.getCoalescedEvents?.() || [e]) { const u = this.l[this.l.length - 1]; if (Math.hypot(q.clientX - u[0], q.clientY - u[1]) > 2) this.l.push([q.clientX, q.clientY]); } if (this.l.length % 14 === 0) Son.vibra(3); }; cv.onpointerup = (e) => { if (e.pointerId === this.p) { this.p = null; this.lee(); } }; cv.onpointercancel = () => { this.p = null; this.l = []; };
  },
  nom: (k) => L('palabras', VOCES.indexOf(k))[0], di(t) { const r = $('#tinta-r'); if (r) r.textContent = t; },
  fichas() { const S = App.S; return VOCES.map((k) => { const n = conoce(S, k); return `<button data-a="signo" data-v="${k}" class="${n >= SABE ? 'sabe' : ''}">${trazoSvg(S, k)}<span>${this.nom(k)}</span><i class="gotas" aria-label="${n}/${SABE}">${'●'.repeat(n)}${'○'.repeat(SABE - n)}</i></button>`; }).join(''); },
  cierra() { Ui.capa($('#tinta'), false); $('#tinta').innerHTML = ''; this.cv = null; App.ult = 0; Ui.todo(); },
  /** Un signo escrito con el dedo: si se entiende, sale al mundo desde donde se dibujó. */
  lee() { const l = this.l, lar = l.length > 1 ? largo(l) : 0; if (lar < 60) { this.l = []; return; } const q = leeTrazo(l); if (!q.k) { this.di(T('nolei')); this.limpiaEl = 1; Son.suena('mal'); return; } const x = l.map((p) => p[0]), y = l.map((p) => p[1]), en = App.mundoDe((Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2, 1); this.cierra(); App.palabra(q.k, l, [en[0], lim(en[1], 1.2, 3.3), 1]); },
  /** Tocar una ficha: si ya la oyó alguna vez, la dice; si no, primero enseña cómo se dibuja. Con teclado o un solo botón, la dice siempre. */
  toca(k, directo) { if (directo || conoce(App.S, k) || this.guia === k) { this.cierra(); App.palabra(k); return; } this.guia = k; this.t = 0; this.l = []; this.di(T('sigueesto', { x: this.nom(k) })); },
  pinta(dt) {
    const c = this.c; if (!this.cv) return; this.t += dt; c.clearRect(0, 0, innerWidth, innerHeight); c.lineCap = c.lineJoin = 'round';
    if (this.guia && !this.p && !(this.l.length && !this.limpiaEl)) { const r = Math.min(innerWidth * .56, innerHeight * .34), p = normal(SIGNOS[this.guia].m[0]).map(([x, y]) => [innerWidth / 2 + x * r, innerHeight * .4 + y * r]), n = App.S.set.quieto ? NT : Math.min(NT, Math.floor(this.t % 2.6 / 1.7 * NT)); c.setLineDash([3, 15]); c.beginPath(); p.forEach((q) => c.lineTo(...q)); c.lineWidth = 7; c.strokeStyle = 'rgba(23,21,42,.4)'; c.stroke(); c.setLineDash([]); if (n > 1) { c.beginPath(); p.slice(0, n).forEach((q) => c.lineTo(...q)); c.lineWidth = 11; c.strokeStyle = SIGNOS[this.guia].c; c.stroke(); Pin.circ(c, ...p[n - 1], 15, '#FFFDF4', 5); } }
    if (this.limpiaEl > 0 && (this.limpiaEl -= dt * 1.6) <= 0) this.l = []; const l = this.l; if (l.length > 1) { c.globalAlpha = this.limpiaEl > 0 ? this.limpiaEl : 1; for (let i = 1; i < l.length; i++) { const v = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); c.beginPath(); c.moveTo(...l[i - 1]); c.lineTo(...l[i]); c.lineWidth = mez(17, 9, lim(v / 30)); c.strokeStyle = '#17152a'; c.stroke(); } c.globalAlpha = 1; }
  }
};
/** Control de juego: cruceta o palanca para los lugares, A toca, X pincel, Y mima, B vuelve. Con una hoja abierta recorre los botones. */
const Control = {
  a: {}, lee() {
    const g = [...(navigator.getGamepads?.() || [])].find((x) => x?.connected); if (!g) return; const b = (i) => !!g.buttons[i]?.pressed, X = g.axes[0] || 0, Y = g.axes[1] || 0, n = { i: b(14) || X < -.55, d: b(15) || X > .55, a: b(12) || Y < -.55, b: b(13) || Y > .55, ok: b(0), no: b(1), x: b(2), y: b(3), l: b(4), r: b(5) }, v = this.a; this.a = n; const ya = Object.keys(n).filter((k) => n[k] && !v[k]), deja = Object.keys(n).filter((k) => !n[k] && v[k]); if (!ya.length && !deja.length) return;
    const J = Arcade.J, T2 = { i: 'ArrowLeft', d: 'ArrowRight', a: 'ArrowUp', b: 'ArrowDown', ok: ' ' }; if (J && !J.pausa && !J.acabo) { for (const [l, on] of [[ya, 1], [deja, 0]]) for (const k of l) if (T2[k]) Arcade.tecla({ key: T2[k], preventDefault() {} }, on); if (ya.includes('no')) Ui.atras(); return; }
    for (const k of ya) this.hace(k);
  },
  hace(k) {
    if (Barra.on) return; Son.abre(); const caja = Ui.pila[Ui.pila.length - 1]?.el || $('.barrafoto'), foco = document.activeElement; if (k === 'no') { if ($('.barrafoto')) App.nofoto(); else if (!Ui.atras()) foco?.blur?.(); return; }
    const l = $$('button:not(:disabled),a,select,input', caja || $('#casa')).filter((b) => b.offsetParent), i = l.indexOf(foco); if (k === 'ok') { if (i >= 0) foco.click(); else if (caja) l[0]?.focus(); else App.pica(); return; } if (k === 'a' || k === 'b' || caja && (k === 'i' || k === 'd')) { const s = k === 'a' || k === 'i' ? -1 : 1; if (foco?.type === 'range' && (k === 'i' || k === 'd')) { foco.value = +foco.value + s * (+foco.step || 1); foco.dispatchEvent(new Event('input', { bubbles: true })); return; } l[(i + s + l.length) % l.length]?.focus(); return; }
    if (caja) return; if (k === 'i' || k === 'l') App.ve(App.zona - 1); if (k === 'd' || k === 'r') App.ve(App.zona + 1); if (k === 'x') Pincel.abre(); if (k === 'y') App.mima('cabeza');
  }
};
/** Dibujitos de la hoja de controles: una línea que muestra el gesto y un dedo que la recorre. */
const GESTO_D = ['M8 46H92', 'M84 22H16', 'M30 34C36 20 64 20 70 34S36 48 30 34', 'M50 48V14', 'M50 44V44.500V16', 'M36 20a16 16 0 1 0 1-1', 'M24 46Q50 6 76 30', 'M22 50Q36 20 62 22', '', ''];
const gestoSvg = (i) => `<svg viewBox="0 0 100 62" class="gesto" aria-hidden="true">${GESTO_D[i] ? `<path d="${GESTO_D[i]}" class="g1"/><circle r="8" class="g2" ${App.S.set.quieto ? `cx="${/^M([\d.]+)/.exec(GESTO_D[i])[1]}" cy="${/^M[\d.]+ ([\d.]+)/.exec(GESTO_D[i])[1]}"/>` : `><animateMotion dur="2.200s" repeatCount="indefinite" path="${GESTO_D[i]}"/></circle>`}` : i === 8 ? '<path class="g1" d="M30 18h40c12 0 20 30 12 34-8 3-12-12-20-12H38c-8 0-12 15-20 12-8-4 0-34 12-34zM32 26v10M27 31h10"/><circle class="g2" cx="66" cy="28" r="4"/><circle class="g2" cx="73" cy="34" r="4"/>' : '<path class="g1" d="M14 14h72v34H14zM22 24h6M34 24h6M46 24h6M58 24h6M70 24h8M30 38h40"/>'}</svg>`;
