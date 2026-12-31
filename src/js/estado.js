// La partida: qué se guarda, cómo pasa el tiempo y cómo se crece. Puro salvo guardar y leer.
const LLAVE = 'mascota.v1', NECES = ['hambre', 'limpio', 'energia', 'animo'];
const nueva = (ahora = Date.now()) => ({
  v: 1, nombre: '', nivel: 1, tareas: encargosDe(1), hojas: 60, hambre: 62, limpio: 70, energia: 78, animo: 66, duerme: 0, sem: Math.floor(ahora % 1e9) + 1,
  yo: { tono: 28, sat: .62, luz: .66, ancho: .5, alto: .5, copa: 'ocobo', piel: 'lisa', ojos: 'nuez', cabeza: '', cara: '', cuello: '', espalda: '' },
  tengo: BASE.slice(), deco: [], estilo: 0, comida: { manzana: 3, mora: 2 }, huerta: [null, null, null, null], rasgos: { c: 0, v: 0, s: 0, t: 0 }, decis: [], records: {}, paseos: 0, saberes: 1, platos: {}, recetas: [], visita: null, prox: 0, amigos: { m: 0, v: 0, l: 0, g: 0, r: 0 }, hechos: {}, sellos: [], voc: {}, letra: {}, frases: [], peloteo: 0, rincon: 0, casos: 0, tend: [], todo: false, t: ahora, inicio: ahora,
  set: { lang: '', musica: .5, sonido: .8, vibra: true, letra: 1, contraste: false, quieto: false, calma: false, zurda: false, boton: false, lectura: false, ganar: false, rayos: true, efectos: true, doce: false }
});
const num = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? lim(v, a, b) : d;
/** Toda partida que entra (guardada o traída de otro equipo) pasa por aquí: lista blanca, campo por campo. */
function limpia(o, ahora = Date.now()) {
  const d = nueva(ahora); if (!o || typeof o !== 'object') return d; const s = d; const ids = new Set([...REGALOS, ...BASE]);
  s.nombre = apodo(typeof o.nombre === 'string' ? o.nombre : ''); s.nivel = Math.floor(num(o.nivel, 1, 99999, 1)); for (const k of NECES) s[k] = num(o[k], 0, 100, d[k]); s.hojas = Math.floor(num(o.hojas, 0, 1e7, 60)); s.duerme = o.duerme ? 1 : 0; s.sem = num(o.sem, 1, 2e9, d.sem);
  const y = o.yo || {}; for (const k of ['sat', 'luz', 'ancho', 'alto']) s.yo[k] = num(y[k], 0, 1, d.yo[k]); s.yo.tono = num(y.tono, 0, 360, 28); for (const k of ROPERO) if (y[k] === '' && VACIOS.includes(k) || ids.has(k + ':' + y[k])) s.yo[k] = y[k];
  s.tengo = [...new Set([...BASE, ...(Array.isArray(o.tengo) ? o.tengo : []).filter((x) => ids.has(x))])]; s.deco = (Array.isArray(o.deco) ? o.deco : []).filter((k) => Object.hasOwn(DECO, k)); s.estilo = Math.floor(num(o.estilo, 0, 9, 0));
  s.comida = {}; for (const k in CULTIVOS) if (o.comida?.[k]) s.comida[k] = Math.floor(num(o.comida[k], 0, 999, 0)); s.huerta = [0, 1, 2, 3].map((i) => { const p = o.huerta?.[i]; return p && Object.hasOwn(CULTIVOS, p.k) ? { k: p.k, t: num(p.t, 0, ahora, ahora), r: num(p.r, 0, 1, 0) } : null; });
  for (const k in s.rasgos) s.rasgos[k] = num(o.rasgos?.[k], 0, 1e5, 0); s.decis = (Array.isArray(o.decis) ? o.decis : []).slice(0, 10).map((x) => x ? 1 : 0); for (const j of TODOS) if (o.records?.[j]) s.records[j] = num(o.records[j], 0, 1e7, 0);
  s.paseos = num(o.paseos, 0, 1e6, 0); s.saberes = Math.floor(num(o.saberes, 1, 16, 1)); s.todo = o.todo === true; s.t = num(o.t, 0, ahora, ahora); s.inicio = num(o.inicio, 0, ahora, ahora);
  for (const k in s.set) if (typeof o.set?.[k] === typeof s.set[k]) s.set[k] = typeof s.set[k] === 'number' ? num(o.set[k], 0, 2, s.set[k]) : typeof s.set[k] === 'string' ? (IDIOMAS.includes(o.set[k]) ? o.set[k] : '') : o.set[k];
  limpiaVida(s, o, ahora); limpiaTinta(s, o); s.tareas = encargosDe(s.nivel, s.sem); if (Array.isArray(o.tareas)) s.tareas.forEach((t, i) => { if (o.tareas[i]?.k === t.k) t.h = num(o.tareas[i].h, 0, t.n, 0); }); return s;
}
const crecido = (p, ahora) => lim((ahora - p.t) / (CULTIVOS[p.k].m * 60000 * (p.r ? .5 : 1)));
/** Pasa el tiempo. Cerrada, la app gasta poco y nunca baja de un piso: aquí nadie se muere por haber tenido un día ocupado. */
function pasaTiempo(S, seg, fuera) {
  const v = fuera ? { hambre: 7 / 3600, limpio: 4 / 3600, energia: 4 / 3600, animo: 5 / 3600 } : { hambre: .9 / 60, limpio: .5 / 60, energia: .5 / 60, animo: .6 / 60 }, piso = fuera ? 22 : 8;
  for (const k of NECES) if (S[k] > piso) S[k] = Math.max(piso, S[k] - v[k] * seg * (S.duerme ? .4 : 1)); if (S.duerme) S.energia = Math.min(100, S.energia + (fuera ? 50 / 3600 : 3.4) * seg + v.energia * seg * .4);
}
const necesita = (S) => NECES.map((k) => [S[k], k]).sort((a, b) => a[0] - b[0])[0];
const rasgo = (S) => { const l = Object.entries(S.rasgos).sort((a, b) => b[1] - a[1]); return l[0][1] ? l[0][0] : 't'; };
const tiene = (S, id) => S.tengo.includes(id) || S.todo || (CFG.abierto && !S.set.ganar);
function avanza(S, k, n = 1, j) { let hizo = false; for (const t of S.tareas) if (t.k === k && t.h < t.n && (k !== 'record' || t.j === j && n >= t.n)) { t.h = k === 'record' ? t.n : Math.min(t.n, t.h + n); hizo = t.h >= t.n || hizo; } return hizo; }
const listo = (S) => S.tareas.every((t) => t.h >= t.n);
/** Cierra el nivel: entrega el regalo y arma los encargos del siguiente. */
function crece(S) {
  const n = S.nivel, r = { n, id: '', hojas: 25 + Math.min(75, n), repetido: false };
  if (n <= 100) { r.id = REGALOS[n - 1]; r.repetido = S.tengo.includes(r.id); if (r.repetido) r.hojas += 60; else S.tengo.push(r.id); const [s, k] = r.id.split(':'); if (s === 'deco' && !S.deco.includes(k)) S.deco.push(k); if (s === 'comida') S.comida[k] = (S.comida[k] || 0) + 3; }
  S.hojas += r.hojas; S.nivel++; S.saberes = Math.min(16, 1 + Math.floor(S.nivel / 6)); for (const k of NECES) S[k] = Math.max(25, S[k] - 14); S.tareas = encargosDe(S.nivel, S.sem); return r;
}
const Caja = {
  lee() { try { return limpia(JSON.parse(localStorage.getItem(LLAVE))); } catch { return nueva(); } }, hay() { try { return !!localStorage.getItem(LLAVE); } catch { return false; } },
  guarda(S) { S.t = Date.now(); try { localStorage.setItem(LLAVE, JSON.stringify(S)); return true; } catch { return false; } }
};
