// Los casos del Claro: algo se perdió, cada quien dice algo y exactamente una persona miente. Siempre hay una sola respuesta.
/** f(quién lo tiene, quién habla, a, b, quién miente) dice si la frase es cierta. El texto va por orden en @dichos. */
const DICHOS = [(c, y) => c !== y, (c, y, a) => c === a, (c, y, a) => c !== a, (c, y, a, b) => c === a || c === b, (c, y, a, b, m) => m === a, (c, y, a, b, m) => m !== a];
/** Con quiénes cuadra la historia si `c` lo tiene: la lista de mentirosos posibles. */
const cuadra = (q, c) => q.gente.filter((m) => q.dichos.every((d) => DICHOS[d.t](c, d.y, d.a, d.b, m) === (d.y !== m)));
function casoDe(semilla, n) {
  const r = azarDe(semilla), cuantos = n < 3 ? 3 : n < 8 ? 4 : 5;
  for (let v = 0; v < 4000; v++) {
    const gente = revuelve(AMIGOS, r).slice(0, cuantos), tipos = n < 2 ? 3 : n < 5 ? 4 : 6, dichos = gente.map((y) => { const [a, b] = revuelve(gente.filter((x) => x !== y), r); return { y, t: Math.floor(r() * tipos), a, b }; }), q = { gente, dichos };
    if (new Set(dichos.map((d) => d.t)).size < Math.min(cuantos, 3)) continue; const s = gente.filter((c) => cuadra(q, c).length); if (s.length !== 1) continue; const m = cuadra(q, s[0]); if (m.length !== 1) continue; return { ...q, quien: s[0], miente: m[0], cosa: Math.floor(r() * 8), motivo: Math.floor(r() * 8) };
  }
  return { gente: ['m', 'v', 'g'], dichos: [{ y: 'm', t: 0, a: 'v', b: 'g' }, { y: 'v', t: 1, a: 'm', b: 'g' }, { y: 'g', t: 0, a: 'm', b: 'v' }], quien: 'm', miente: 'm', cosa: 0, motivo: 0 };
}
const semCaso = (S) => (S.sem + S.casos * 7919) % 2147483647 + 1;
