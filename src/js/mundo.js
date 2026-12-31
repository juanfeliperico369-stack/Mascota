// El mundo: diez ramas (temporadas) con su paleta y ocho claros sobre la gran rama. Puro salvo Mundo.
const RAMAS = [ // a cielo alto, z cielo bajo, h montes, f hojas, esc perfil, est estilo que se gana
  { a: '#4FB6D8', z: '#D9F2DC', h: '#3E9C78', f: '#2C7A5C', esc: 0, est: 1 }, { a: '#3B2E7E', z: '#F29BB8', h: '#7A4CA0', f: '#B2508E', esc: 1, est: 5 },
  { a: '#0F8C8C', z: '#CDEFC8', h: '#2F7F8F', f: '#57B8A0', esc: 2, est: 2 }, { a: '#F28A3C', z: '#FFE3A3', h: '#C9573C', f: '#6E8F3C', esc: 3, est: 3 },
  { a: '#B32248', z: '#F6C7A0', h: '#5A2A5E', f: '#2E2450', esc: 4, est: 4 }, { a: '#3C78C8', z: '#FBE6C4', h: '#D98A3D', f: '#A8503A', esc: 0, est: 6 },
  { a: '#7F9BC4', z: '#EEF3FA', h: '#8FA6C8', f: '#C9D8EA', esc: 0, est: 8 }, { a: '#5C6470', z: '#D8C6B0', h: '#7A6A62', f: '#54606A', esc: 8, est: 7 },
  { a: '#241A33', z: '#A8653C', h: '#4C2F3A', f: '#6B4030', esc: 9, est: 9 }, { a: '#2F9FD0', z: '#FFD9E6', h: '#3FAE72', f: '#F06FA6', esc: 0, est: 0 }
];
const ZONAS = ['nido', 'cocina', 'poza', 'hamaca', 'huerta', 'taller', 'claro', 'camino'], PASO = 8;
const MAD = '#B98355', MAD2 = '#8F5E3C', MAD3 = '#D9A873', VER = '#3C9E6B', PIE = '#9AA0AB';
const curva = (a, b, c, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]); });
function losa(b, i) {
  b.torno(0, -.62, 0, [[2.2, 0], [3, .12], [3.28, .4], [3.24, .58], [3.02, .62], [0, .62]], MAD2, 30).torno(0, -.02, 0, [[2.98, 0], [2.94, .025], [0, .025]], MAD3, 30);
  for (const r of [.8, 1.45, 2.05, 2.6]) b.aro(0, .0, 0, r, .022, MAD, 30);
  b.tubo(curva([-4.3, -1.1, -.6], [0, -1.7 + i % 2 * .3, -.8], [4.3, -1.1, -.6], 12), (u) => .62 + Math.sin(u * 9 + i) * .05, '#6E4A35', 12);
  for (const x of [3.35, 3.72, 4.1, 4.48]) b.caja(x, -.1, .1, .3, .1, 1.7, x % .5 > .2 ? MAD : MAD3);
  const r = azarDe(i * 31 + 5); for (let k = 0; k < 9; k++) { const a = Math.PI * (1.1 + r() * .8), x = Math.cos(a) * 3.05, z = Math.sin(a) * 2.95; for (let j = 0; j < 3; j++) b.hoja([x, -.02, z], [r() - .5, 1.2, r() - .5], [r(), 0, 1], .28 + r() * .25, hex3(elige(['#3C9E6B', '#5DBB63', '#2C7A5C'], r)), 0); }
}
const luzc = (b, x, y, z, c = '#FFE07A') => b.bola(x, y, z, .16, c, .2);
const CLAROS = {
  nido(b) {
    b.torno(-1.45, 0, -1.4, [[.5, 0], [.95, .1], [1.12, .45], [.98, .5], [.8, .28], [0, .22]], '#A87B45', 22); for (let i = 0; i < 4; i++) b.aro(-1.45, .16 + i * .1, -1.4, .98 + i * .045, .06, i % 2 ? '#C79A5B' : '#8A6236', 20); b.sup(-1.45, .32, -1.4, .75, .14, .7, '#F3A7C3');
    b.aro(.7, 2.2, -2.6, .92, .14, MAD2, 26, 'z').caja(.7, 2.2, -2.62, 1.7, .08, .08, MAD2).caja(.7, 2.2, -2.62, .08, 1.7, .08, MAD2);
    b.caja(2.2, .75, -1.75, 1, 1.5, .5, MAD2, .14); for (const y of [.35, .78, 1.2]) { b.caja(2.2, y - .17, -1.55, .86, .05, .45, MAD3); const c = [RO, AZ, AM, VE, RS, MO, CR]; for (let i = 0; i < 5; i++) b.caja(1.87 + i * .16, y + .02, -1.5, .11, .27 + (i * 7 % 3) * .03, .28, c[(i + y * 10 | 0) % 7], .2); }
    b.cil(2.15, 1.5, -1.75, .1, .06, .2, TI).torno(2.15, 1.7, -1.75, [[.28, 0], [.14, .34], [0, .35]], AM);
    b.tubo(curva([-3, 0, -1.8], [-3.2, 2.6, -2.4], [-.9, 3.1, -2.6]), (u) => .17 - u * .08, '#6E4A35');
  },
  cocina(b) {
    b.cil(-1.5, 0, -1.6, .95, .85, .95, MAD2, 22).cil(-1.5, .93, -1.6, 1.02, 1.02, .1, MAD3, 22); b.torno(-1.75, 1.03, -1.6, [[.1, 0], [.34, .06], [.4, .26], [.33, .36], [.36, .4], [0, .4]], TI).aro(-1.75, 1.35, -1.6, .36, .035, GR); b.bola(-1.05, 1.13, -1.35, .13, RO).bola(-.88, 1.12, -1.6, .11, AM).bola(-1.1, 1.13, -1.75, .12, VE);
    b.torno(1.3, 0, -1.7, [[.55, 0], [.62, .2], [.5, 1], [.46, 1.1], [0, 1.1]], CR, 20).torno(1.3, 1.02, -1.7, [[.3, -.08], [1, 0], [1.05, .14], [.8, .5], [.4, .72], [0, .78]], RO, 22); for (const [x, y, z] of [[.8, 1.4, -1.25], [1.75, 1.42, -1.3], [1.3, 1.62, -1.35], [.55, 1.18, -1.4]]) b.sup(x, y, z, .15, .1, .12, CR); b.sup(1.3, .42, -1.14, .27, .27, .08, TI, .8).sup(1.3, .36, -1.08, .16, .14, .05, NA);
    b.tubo(curva([-2.8, 2.35, -2], [0, 2.85, -2.3], [2.9, 2.35, -2]), .05, MAD2); for (const [x, c] of [[-2, AZ], [-1.2, NA], [-.3, VE], [.5, MO]]) { b.tubo([[x, 2.55, -2.1], [x, 2.25, -2.1]], .02, TI); b.torno(x, 1.98, -2.1, [[.05, 0], [.2, .05], [.22, .2], [.1, .28]], c); }
    for (let i = 0; i < 3; i++) b.cil(2.45, i * .36, -.9 + i * .04, .2, .2, .3, ['#E9A23B', '#C97B3A', '#8E3B46'][i]).cil(2.45, .3 + i * .36, -.9 + i * .04, .22, .22, .05, CR);
  },
  poza(b) {
    b.torno(0, 0, -1.3, [[.9, 0], [1.5, .12], [1.72, .5], [1.6, .66], [1.45, .6], [1.35, .42]], '#C98B4E', 26).torno(0, .46, -1.3, [[1.44, 0], [0, .015]], '#64C6E8', 26); b.aro(0, .485, -1.3, .7, .02, '#D8F5FF').aro(.3, .485, -1.2, .35, .02, '#D8F5FF');
    b.tubo(curva([2.3, 0, -2.2], [2.5, 2.9, -2.6], [.6, 2.5, -1.7]), (u) => .14 - u * .05, VER).hoja([.75, 2.52, -1.72], [-1, -.35, .3], [0, .2, 1], .85, hex3('#57B86A'), 0); for (let i = 0; i < 6; i++) b.bola(.06 - i * .01, 2.2 - i * .28, -1.5, .06, '#8FDCF5', .11);
    b.cil(-2.3, 0, -1.4, .3, .3, .75, MAD2); b.caja(-2.3, .82, -1.4, .42, .15, .3, '#F6B1CC', .5).sup(-2.3, 1.02, -1.4, .16, .12, .14, '#9BE0C2'); b.caja(-2.6, 1.7, -2.2, .1, 3, .1, MAD2).caja(-2.1, 2.5, -2.2, 1.1, .08, .08, MAD2).caja(-1.95, 2.1, -2.15, .55, .85, .08, CR, .3).caja(-1.95, 1.9, -2.12, .56, .1, .08, RS, .4);
    for (const [x, z, s] of [[1.9, -.7, .3], [2.4, -1, .22], [-1.6, -.5, .2]]) b.sup(x, s * .5, z, s, s * .6, s, PIE);
  },
  hamaca(b) {
    for (const s of [-1, 1]) b.tubo(curva([s * 2.6, 0, -1.9], [s * 2.9, 1.7, -1.9], [s * 2.2, 3.2, -2.2]), (u) => .2 - u * .1, '#6E4A35');
    const T = [RO, AM, AZ, CR, VE, RS, NA]; for (let i = 0; i < 7; i++) b.tubo(curva([-2.45, 1.75, -1.75 + i * .02], [0, -.55, -1.95 + i * .2], [2.45, 1.75, -1.75 + i * .02], 14), .075, T[i]); b.sup(-1.25, .82, -1.35, .42, .17, .3, CR, .7);
    b.en(M.trs(.2, 3, -2.4, 0, 0, -.4), (q) => q.aro(0, 0, 0, .5, .13, '#FFE9A0', 16, 'z', 3.9)); for (const [x, y, c] of [[-1.2, 2.6, AM], [-.5, 2.2, CE], [1.2, 2.35, RS], [1.7, 2.75, AM]]) b.tubo([[x, 3.3, -2.2], [x, y, -2.2]], .012, TI).sup(x, y, -2.2, .15, .15, .05, c, 1.6);
    b.cil(1.75, 0, -.8, .28, .28, .5, MAD2); luzc(b, 1.75, .68, -.8); b.caja(-1.9, .06, -.4, .45, .1, .35, AZ).caja(-1.88, .15, -.4, .4, .09, .3, RO);
  },
  huerta(b) {
    for (let i = 0; i < 4; i++) { const [x, z] = PLOT[i]; b.torno(x, 0, z, [[.5, 0], [.62, .1], [.58, .3], [.48, .3], [.44, .24], [0, .27]], i % 2 ? MAD : MAD2, 18).sup(x, .24, z, .46, .09, .46, '#5B3A2A'); }
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.12 + i * .076); b.caja(Math.cos(a) * 2.85, .42, Math.sin(a) * 2.75, .16, .8 + i % 3 * .12, .1, CR, .5); } b.aro(0, .45, 0, 2.8, .035, MAD2, 20, 'y', -Math.PI);
    b.torno(2.35, 0, -.35, [[.22, 0], [.26, .06], [.22, .42], [.12, .46]], AZ).tubo([[2.15, .15, -.3], [1.95, .3, -.22], [1.82, .48, -.18]], .045, AZ).aro(2.52, .28, -.4, .15, .03, AZ, 12, 'z');
    b.caja(-2.55, .9, -1.2, .1, 1.8, .1, MAD2).caja(-2.55, 1.3, -1.2, .95, .1, .1, MAD2).sup(-2.55, 1.85, -1.2, .27, .27, .24, '#E9C27A').torno(-2.55, 2, -1.2, [[.45, 0], [.44, .04], [.2, .1], [.16, .35], [0, .38]], NA).caja(-2.55, 1.1, -1.18, .6, .6, .2, RO, .5);
  },
  taller(b) {
    b.sup(-1.6, 1.25, -1.75, .85, 1.25, .1, MAD2, .55).sup(-1.6, 1.25, -1.67, .7, 1.08, .06, '#CFEFF5', .55).tubo([[-1.95, 1.6, -1.58], [-1.45, 2, -1.58]], .03, '#FFFFFF').tubo([[-1.9, 1.35, -1.58], [-1.35, 1.8, -1.58]], .02, '#FFFFFF');
    b.caja(1.3, .55, -1.7, 1.7, 1.1, .9, MAD, .2).caja(1.3, 1.14, -1.7, 1.85, .14, 1, MAD3, .3); for (const x of [.9, 1.7]) for (const y of [.35, .78]) b.caja(x, y, -1.24, .7, .34, .08, MAD2, .3).bola(x, y, -1.18, .05, AM);
    for (const [x, c] of [[.65, RO], [.98, AM], [1.3, AZ]]) b.cil(x, 1.2, -1.6, .13, .13, .26, GR).cil(x, 1.44, -1.6, .12, .12, .03, c); b.cil(1.9, 1.2, -1.7, .14, .05, .5, MAD2).sup(1.9, 1.82, -1.7, .22, .24, .22, CR).torno(1.9, 1.95, -1.7, [[.4, 0], [.38, .04], [.2, .07], [.18, .3], [0, .32]], MO);
    for (let i = 0; i < 9; i++) b.sup(-2.7 + i * .67, 3.05 - Math.sin(i / 8 * Math.PI) * .45, -2.2, .14, .19, .03, [RS, AM, VE, CE, NA][i % 5], 1.4); b.tubo(curva([-2.8, 3.25, -2.2], [0, 2.3, -2.2], [2.8, 3.25, -2.2]), .02, TI);
  },
  claro(b) {
    b.caja(-1.6, 1, -1.8, 1.25, 2, .9, MAD2, .2).sup(-1.6, 1.42, -1.33, .46, .38, .06, '#14323A', .4).sup(-1.6, 1.42, -1.29, .2, .2, .03, RS).caja(-1.6, .92, -1.2, 1.1, .1, .4, MAD3).bola(-1.85, 1.02, -1.15, .08, RO).bola(-1.45, 1, -1.12, .06, AM).bola(-1.28, 1, -1.12, .06, VE).caja(-1.6, 2.1, -1.65, 1.3, .3, .8, AM, .3); for (let i = 0; i < 5; i++) b.bola(-2.1 + i * .25, 2.1, -1.22, .05, i % 2 ? RO : CR);
    b.tubo(curva([.5, 0, -2.3], [2.4, 6.6, -2.5], [3, 0, -2.2]), .15, '#6E4A35'); for (const x of [1.3, 2.1]) b.tubo([[x, 3, -2.35], [x, .85, -2]], .025, CR); b.caja(1.7, .8, -2, 1.1, .1, .45, RO, .4);
    b.cil(2.3, 0, -.6, .34, .42, .55, NA).cil(2.3, .53, -.6, .44, .44, .06, CR); b.bola(-2.4, .3, -.5, .3, AZ).aro(-2.4, .3, -.5, .3, .03, CR, 16, 'z');
  },
  camino(b) {
    b.sup(-1.2, 1.5, -2.3, 1.35, 1.75, .5, '#6E4A35', .8).sup(-1.2, 1.2, -1.9, .72, 1.15, .18, TI, .7).sup(-1.2, 1.15, -1.82, .6, 1.02, .16, VE, .7).bola(-.82, 1.1, -1.64, .07, AM).aro(-1.2, 1.55, -1.66, .22, .04, CR, 14, 'z');
    b.cil(1.5, 0, -1.4, .1, .08, 2.4, MAD2); for (const [y, c, s, g] of [[2.1, AM, .15, .1], [1.7, RS, -.2, -.08], [1.3, CE, .1, .05]]) b.en(M.trs(1.5 + s, y, -1.3, 0, 0, g), (q) => q.caja(0, 0, 0, 1.15, .28, .1, c, .3));
    for (const [x, z] of [[-2.7, -.6], [2.6, -.5]]) { b.cil(x, 0, z, .07, .05, 1.2, TI); luzc(b, x, 1.38, z); } for (let i = 0; i < 5; i++) b.sup(-1.2 + i * .28, .04, -1.3 + i * .36, .26, .06, .2, PIE);
  }
};
/** Las lámparas que alumbran de noche: [x, y, z] dentro de su claro. */
const FAROS = { hamaca: [[1.75, .75, -.7]], camino: [[-2.7, 1.4, -.5], [2.6, 1.4, -.4]], nido: [[2.15, 1.75, -1.5]], cocina: [[1.3, .6, -.9]], taller: [[0, 2.7, -1.6]], claro: [[-1.6, 1.7, -1]] };
const PLOT = [[-1.7, -1.5], [-.55, -1.8], [.65, -1.8], [1.75, -1.4]];
/** Los diez regalos de las otras ramas: cada uno recuerda a un proyecto hermano. [claro, x, z, dibujo] */
const DECO = {
  libro: [0, 1.15, -.75, (b) => { b.en(M.trs(0, .42, 0, -.5), (q) => { for (const s of [-1, 1]) q.en(M.trs(s * .36, .02, 0, 0, 0, s * .14), (w) => w.caja(0, 0, 0, .7, .1, .9, CR, .2).caja(0, -.07, 0, .76, .05, .96, RO, .2)); }); b.cil(0, 0, 0, .3, .2, .3, MAD2); }],
  tocadiscos: [6, .35, -1.3, (b) => { b.caja(0, .35, 0, .9, .7, .7, MAD2, .2).cil(0, .7, 0, .34, .34, .04, TI, 20).cil(0, .73, 0, .1, .1, .02, RS).tubo([[.35, .75, -.2], [.35, .85, -.1], [.12, .78, .06]], .02, GR).torno(-.1, 1, -.35, [[.05, 0], [.1, .25], [.4, .65], [.42, .66]], AM); }],
  matraz: [1, .05, -1.95, (b) => { b.torno(0, 0, 0, [[.35, 0], [.42, .08], [.12, .6], [.12, .85], [.16, .9]], '#BFE9F0').torno(0, .02, 0, [[.36, 0], [.4, .08], [.24, .38], [0, .39]], VE); b.bola(.05, 1.05, 0, .07, '#A8F0C6').bola(-.08, 1.25, 0, .05, '#A8F0C6'); }],
  tren: [7, .4, -.95, (b) => { b.caja(0, .2, 0, 1.5, .34, .4, CR, .3).caja(0, .22, .02, 1.52, .09, .41, VE, .3); for (const x of [-.5, -.17, .17, .5]) b.caja(x, .3, .02, .2, .12, .41, TI, .3); b.caja(0, .01, -.12, 1.9, .03, .05, GR).caja(0, .01, .12, 1.9, .03, .05, GR); }],
  cartas: [6, 1.15, -1, (b) => { for (let i = 0; i < 4; i++) b.en(M.trs(i * .2 - .3, .42, i * .02, -.15, .1, .35 - i * .22), (q) => q.caja(0, 0, 0, .42, .62, .03, [RO, TI, AM, MO][i], .25).sup(0, 0, .02, .1, .13, .02, CR, 1.3)); }],
  caballete: [5, -.1, -1.9, (b) => { for (const x of [-.35, .35]) b.tubo([[x, 0, .2], [x * .3, 1.9, 0]], .04, MAD2); b.tubo([[0, 0, -.5], [0, 1.8, 0]], .04, MAD2).caja(0, 1.15, .1, .95, 1.1, .07, CR, .15).sup(-.15, 1.3, .15, .2, .2, .02, RS).sup(.18, 1.05, .15, .16, .16, .02, AZ, .4).tubo([[-.3, .8, .15], [0, .9, .15], [.3, .78, .15]], .025, VE); }],
  estufa: [0, -.1, -2, (b) => { b.torno(0, .1, 0, [[.38, 0], [.42, .08], [.4, .75], [.3, .85], [0, .87]], TI).cil(0, .9, 0, .1, .1, 1.6, TI).sup(0, .45, .38, .2, .18, .06, NA, .6); for (const a of [.6, 2.5, 4.6]) b.cil(Math.cos(a) * .28, 0, Math.sin(a) * .28, .05, .05, .14, TI); }],
  tijeras: [5, 2.65, -.8, (b) => { b.cil(0, 0, 0, .32, .26, .3, PIE); for (const s of [-1, 1]) b.tubo([[s * .2, 1.35, 0], [-s * .12, .3, 0]], (u) => .055 * (1.2 - u * .6), GR).aro(s * .26, 1.5, 0, .14, .045, RO, 12, 'z'); b.hoja([0, .85, .05], [.6, .8, .4], [1, 0, 0], .3, hex3(VE), 0); }],
  fosil: [2, 2.1, -.4, (b) => { b.sup(0, .3, 0, .5, .34, .3, PIE, .7); const l = []; for (let i = 0; i <= 28; i++) l.push([Math.cos(i * .5) * .008 * i, .32 + Math.sin(i * .5) * .008 * i, .29]); b.tubo(l, .035, '#E9D9B8'); }],
  brote: [4, .05, -.75, (b) => { b.torno(0, 0, 0, [[.3, 0], [.42, .38], [.38, .4], [.34, .34], [0, .34]], NA).tubo([[0, .34, 0], [.03, .6, 0], [-.02, .85, 0]], .035, VE).hoja([0, .8, 0], [-.8, .5, .1], [0, 1, .2], .32, hex3('#5DBB63'), 0).hoja([0, .84, 0], [.8, .6, .1], [0, 1, .2], .32, hex3(RS), 0); }]
};
/** Planta de la huerta según cuánto creció (0 a 1). */
function planta(b, x, z, col, forma, t) {
  const h = mez(.12, .75, t); b.tubo([[x, .28, z], [x + .03, .28 + h * .6, z], [x, .28 + h, z]], .03, '#3C8E4F', 6); const r = azarDe(x * 100 + 9);
  for (let i = 0; i < 2 + t * 6; i++) b.hoja([x, .3 + h * (.3 + i * .09), z], [Math.cos(i * 2.4), .6, Math.sin(i * 2.4)], [0, 1, .1], mez(.14, .32, t), hex3(i % 2 ? '#4DAF5C' : '#2F8F68'), 0);
  if (t >= 1) for (let i = 0; i < 4; i++) { const a = i * 1.6 + .5, y = .45 + i * .13; forma === 1 ? b.sup(x + Math.cos(a) * .2, y, z + Math.sin(a) * .2, .07, .16, .07, col) : b.bola(x + Math.cos(a) * .22, y, z + Math.sin(a) * .22, forma === 2 ? .15 : .1, col); } return b;
}
const Mundo = {
  arma() { this.z = ZONAS.map((k, i) => { const b = new Molde(); losa(b, i); CLAROS[k](b); return GL.malla(b); }); this.d = {}; for (const k in DECO) { const b = new Molde(); DECO[k][3](b); this.d[k] = GL.malla(b); } this.h = null; this.hk = ''; const e = new Molde(); e.bola(0, 0, 0, 1, '#FFFFFF', 1, 1, 10, 7); this.espuma = GL.malla(e); },
  huerta(S, ahora) {
    const pl = S.huerta.map((p) => p ? [p.k, Math.floor(crecido(p, ahora) * 5)] : 0), k = JSON.stringify(pl); if (k === this.hk) return; this.hk = k; const b = new Molde(); let hay = 0;
    pl.forEach((p, i) => { if (p) { const c = CULTIVOS[p[0]]; planta(b, PLOT[i][0], PLOT[i][1], c.c, c.f, p[1] / 5); hay = 1; } }); if (this.h) GL.suelta(this.h); this.h = hay ? GL.malla(b) : null;
  },
  pinta(camX, ancho, S, noche) {
    const br = noche * .0, mu = noche > .01 ? mezC([1, 1, 1], [.62, .66, .95], noche) : [1, 1, 1];
    this.z.forEach((m, i) => { if (Math.abs(i * PASO - camX) > ancho + 5) return; const T = M.trs(i * PASO, 0, 0); GL.pon(m, T, { ink: .024, mult: mu, brillo: br }); if (i === 4 && this.h) GL.pon(this.h, T, { mult: mu, ink: .016 }); });
    for (const k in DECO) if (S.deco.includes(k)) { const [z, x, q] = DECO[k]; if (Math.abs(z * PASO + x - camX) < ancho + 3) GL.pon(this.d[k], M.trs(z * PASO + x, 0, q), { mult: mu, ink: .02 }); }
  }
};
