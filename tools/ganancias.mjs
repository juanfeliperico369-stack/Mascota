// Simulación de ingresos del primer año (Monte Carlo). Son supuestos, no promesas: cámbialos aquí.
// Uso: node tools/ganancias.mjs
const VUELTAS = 20000;
let semilla = 7;
const azar = () => { semilla = (semilla * 48271) % 2147483647; return semilla / 2147483647; };
/** Reparto triangular: mínimo, lo más probable, máximo. */
const tri = ([a, m, b]) => { const u = azar(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
const ESCENARIOS = {
  'Sin promoción': { inst: [300, 1500, 5000], niveles: [2, 5, 10], ecpm: [0.5, 1.5, 3], todo: [0.001, 0.004, 0.01], pieza: [0.001, 0.003, 0.008], pc: [5, 40, 200], gasto: [60, 150, 300] },
  'Comunidad constante': { inst: [5000, 20000, 70000], niveles: [3, 7, 14], ecpm: [0.7, 2, 4], todo: [0.002, 0.007, 0.015], pieza: [0.002, 0.005, 0.012], pc: [50, 300, 1500], gasto: [200, 700, 1800] },
  'Un video se vuelve viral': { inst: [80000, 300000, 1200000], niveles: [3, 6, 12], ecpm: [0.7, 2, 4], todo: [0.002, 0.006, 0.014], pieza: [0.002, 0.005, 0.012], pc: [500, 2500, 12000], gasto: [800, 3000, 9000] }
};
const PRECIO = 5, PIEZA = 0.5;
const PLAY = 0.85;               // Google Play cobra 15 % del primer millón
const PC_NETO = 5 * 0.7 * 0.85;  // la tienda de PC cobra 30 %; otro 15 % se va en devoluciones e impuestos
const percentil = (l, q) => l[Math.floor(q * (l.length - 1))];
const f = (x) => Math.round(x).toLocaleString('es-CO');
console.log('| Escenario (12 meses) | Instalaciones | Anuncios US$ | Compras US$ | PC US$ | Neto malo (P10) | Neto medio (P50) | Neto bueno (P90) |');
console.log('|---|---:|---:|---:|---:|---:|---:|---:|');
for (const [nombre, e] of Object.entries(ESCENARIOS)) {
  const L = { inst: [], anuncios: [], compras: [], pc: [], neto: [] };
  for (let v = 0; v !== VUELTAS; v++) {
    const i = tri(e.inst), a = i * tri(e.niveles) * tri(e.ecpm) / 1000;
    const c = i * (tri(e.todo) * PRECIO + tri(e.pieza) * PIEZA * 2) * PLAY, pc = tri(e.pc) * PC_NETO;
    L.inst.push(i); L.anuncios.push(a); L.compras.push(c); L.pc.push(pc); L.neto.push(a + c + pc - tri(e.gasto));
  }
  for (const l of Object.values(L)) l.sort((x, y) => x - y);
  console.log(`| ${nombre} | ${f(percentil(L.inst, 0.5))} | ${f(percentil(L.anuncios, 0.5))} | ${f(percentil(L.compras, 0.5))} | ${f(percentil(L.pc, 0.5))} | ${f(percentil(L.neto, 0.1))} | **${f(percentil(L.neto, 0.5))}** | ${f(percentil(L.neto, 0.9))} |`);
}
const tope = 100 * 2 / 1000, compra = PRECIO * PLAY;
console.log(`\nTope de anuncios por persona que termina los cien niveles: 100 avisos a US$2 por mil = US$${tope.toFixed(2)}. Una compra de US$5 deja US$${compra.toFixed(2)}: vale por ${Math.round(compra / tope)} partidas completas con anuncios.`);
