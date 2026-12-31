// Contenido sin palabras: regalos, cultivos, encargos y números. Las palabras viven en src/idiomas.
const CFG = { version: '__VERSION__', canal: '__CANAL__', nombre: '__NOMBRE__', web: 'https://juanfeliperico369-stack.github.io/Mascota/', donar: '__DONAR__', correo: '' };
CFG.abierto = CFG.canal !== 'tienda'; CFG.anuncios = CFG.canal === 'web' || CFG.canal === 'tienda' || CFG.canal === 'pc' || CFG.canal === 'libre';
/** El regalo de cada nivel, en orden: diez por temporada. */
const REGALOS = `comida:mora cuello:panuelo piel:musgo cabeza:dormir deco:libro comida:tomate cabeza:cascaron espalda:morral ojos:estrella estilo:1
cabeza:audifonos comida:maiz copa:guayacan cuello:cascabel deco:tocadiscos piel:ondas cara:redondas ojos:sonador espalda:alas estilo:5
cara:quimica comida:lulo piel:cristal cabeza:embudo deco:matraz cuello:atomo copa:yarumo ojos:espiral espalda:tanque estilo:2
cuello:silbato cabeza:casco comida:mango piel:rayas deco:tren cara:visor copa:arce espalda:capa cabeza:helice estilo:3
cabeza:copete cara:antifaz piel:rombos comida:aji deco:cartas cuello:corbatin ojos:dispares copa:jacaranda cabeza:torcida estilo:4
cabeza:boina piel:retazos cuello:bufanda comida:calabaza deco:caballete cara:bigote ojos:boton copa:cerezo espalda:pinceles estilo:6
cabeza:lana cuello:ruana piel:escarcha comida:papa deco:estufa cara:nariz ojos:luna copa:araucaria espalda:cobija estilo:8
piel:lunares cuello:medallon cabeza:flor piel:oro deco:tijeras comida:frijol copa:sauce espalda:samara ojos:hondo estilo:7
cabeza:farol piel:micelio cabeza:hongo cara:corteza deco:fosil cuello:espiral ojos:ambar copa:baobab espalda:caracol estilo:9
piel:galaxia cara:pecas espalda:mapa comida:granada deco:brote cuello:guirnalda ojos:infinito copa:infinita comida:uchuva cabeza:anillos`.split(/\s+/);
const BASE = ['comida:manzana', 'copa:ocobo', 'piel:lisa', 'ojos:nuez', 'estilo:0'];
const ROPERO = ['cabeza', 'cara', 'cuello', 'espalda', 'copa', 'piel', 'ojos'], VACIOS = ['cabeza', 'cara', 'cuello', 'espalda'];
const PRECIO = { comida: 40, deco: 160, estilo: 220, copa: 180, piel: 140, ojos: 110, cabeza: 120, cara: 90, cuello: 90, espalda: 120 };
/** c color, f fruto (0 racimo, 1 alargado, 2 grande), m minutos, s sacia, q ánimo */
const CULTIVOS = { manzana: { c: '#E5484D', f: 2, m: 0, s: 14, q: 0 }, mora: { c: '#6B2A6E', f: 0, m: 1, s: 16, q: 3 }, tomate: { c: '#E8432E', f: 2, m: 1.5, s: 18, q: 2 }, maiz: { c: '#FFC21A', f: 1, m: 2, s: 24, q: 2 }, lulo: { c: '#F59A23', f: 2, m: 2, s: 16, q: 6 }, mango: { c: '#FFB02E', f: 2, m: 3, s: 20, q: 9 }, aji: { c: '#D11F2F', f: 1, m: 1.5, s: 6, q: 5 }, calabaza: { c: '#F2802B', f: 2, m: 4, s: 34, q: 3 }, papa: { c: '#C79A5B', f: 2, m: 3, s: 32, q: 2 }, frijol: { c: '#8E3B46', f: 1, m: 2.5, s: 28, q: 2 }, granada: { c: '#C2224B', f: 2, m: 5, s: 22, q: 12 }, uchuva: { c: '#FFB52E', f: 0, m: 3, s: 18, q: 14 } };
const JUEGOS = ['cosecha', 'rama', 'eco', 'savia', 'vuelo', 'bosque'], TODOS = [...JUEGOS, 'estrellas', 'parejas', 'trazo'];
const METAS = { cosecha: [120, 22], rama: [25, 6], eco: [4, .5], savia: [2, .45], vuelo: [8, 2.4], bosque: [150, 60], estrellas: [5, 1], parejas: [12, 2], trazo: [40, 8] };
const HABLA = 'ooooooomoo' + 'ovvomvomvm' + 'oomomomvom' + 'ooommovggo' + 'movommovom' + 'oovovmoogo' + 'oommomvooo' + 'gomogovogm' + 'vllollorlr' + 'ovmgmooroo';
const GESTO = 'dcfdrfasfd' + 'dsfdfdlfss' + 'rdsfrdfars' + 'dbcsfrfsda' + 'scdrftdfdf' + 'dafdfrafdf' + 'sadctrddsf' + 'tbtadbtffd' + 'sdfradatfs' + 'dadrdsadaf';
const GLETRA = { d: 'duda', c: 'come', f: 'feliz', r: 'risa', a: 'amor', s: 'susto', b: 'bravo', t: 'triste', l: 'canta' };
/** Cada decisión inclina dos rasgos: c curiosa, v valiente, s serena, t tierna. */
const RASGO_D = ['vc', 'vs', 'ct', 'st', 'tc', 'tc', 'st', 'vt', 'cs', 'vs'], RASGO_P = ['tc', 'ts', 'vs', 'st', 'vs', 'ts', 'vt', 'st', 'sc', 'cs', 'vt', 'vt', 'tv', 'vs', 'ts', 'cs'];
/** Los primeros diez niveles enseñan una cosa cada uno; de ahí en adelante se arman con semilla. */
const INICIO = [['mimar:5'], ['comer:2'], ['banar:1', 'palabra:1'], ['dormir:1', 'comer:1'], ['jugar:1', 'mimar:5'], ['sembrar:1', 'cosechar:1'], ['vestir:1', 'comer:1'], ['pasear:1', 'caso:1'], ['cantar:1', 'banar:1'], ['foto:1', 'record:cosecha', 'comer:2']];
const PESOS = ['', 'cantar cantar record:eco vestir', 'sembrar cosechar record:savia cocinar', 'pasear cocinar record:vuelo record:cosecha', 'jugar record:bosque record:rama vestir', 'decorar vestir foto record:savia', 'dormir cocinar comer record:bosque', 'mimar pasear sembrar record:vuelo', 'cocinar pasear record:savia record:eco', 'mimar cantar foto pasear record:rama'];
function encargosDe(n, semilla = 1) {
  if (n <= 10) return INICIO[n - 1].map(aTarea(n)); const r = azarDe(n * 7919 + (n > 100 ? semilla : 0)), t = n > 100 ? Math.floor(r() * 9) + 1 : Math.floor((n - 1) / 10);
  const pr = revuelve(PESOS[t].split(' '), r), otros = revuelve(['comer', 'banar', 'dormir', 'mimar', 'jugar', 'cosechar', 'pasear', 'record:' + elige(JUEGOS, r)], r), l = []; for (const k of [pr[0], pr[1], ...otros]) if (l.length < 3 && !l.some((x) => x.split(':')[0] === k.split(':')[0])) l.push(k); if (n % 3 === 0) l[2] = n % 6 ? 'palabra' : 'caso'; return l.map(aTarea(n));
}
const CUANTO = { mimar: 8, palabra: 3, comer: 2, cosechar: 2, sembrar: 2, jugar: 2 };
const aTarea = (n) => (x) => { const [k, v] = x.split(':'); if (k === 'record') { const m = METAS[v], g = Math.round((m[0] + m[1] * Math.min(n / 10, 9))); return { k, j: v, n: v === 'cosecha' || v === 'bosque' ? Math.round(g / 10) * 10 : g, h: 0 }; } return { k, n: n <= 10 ? +v : CUANTO[k] || 1, h: 0 }; };
const HERMANOS = [['Like Book', 'Libros/', '#1D4E89', 'libro'], ['Like Music', 'Like-Music/', '#B2306E', 'nota'], ['Doc Element', 'doczero/', '#0F6E6E', 'matraz'], ['Nexus Caos', 'unonexus/', '#8E1F3F', 'cartas'], ['EnCicla', 'BicicletasUno/', '#1F8F5F', 'rueda'], ['Run Scooter', 'RunRunZero/', '#C2562B', 'rueda'], ['Run City', 'Run-City/', '#3C5BB8', 'camino']];
const nivelDe = (id) => REGALOS.indexOf(id) + 1;
