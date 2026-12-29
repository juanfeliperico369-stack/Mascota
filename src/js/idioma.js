// Los idiomas: un texto por idioma, con secciones. La interfaz va por llave; lo demás, por orden.
const IDIOMAS = ['es', 'en', 'fr', 'pt', 'it', 'ru', 'ja', 'zh', 'hi'], LENGUAS = { es: 'Español', en: 'English', fr: 'Français', pt: 'Português', it: 'Italiano', ru: 'Русский', ja: '日本語', zh: '简体中文', hi: 'हिन्दी' };
const PALABRAS = {/*IDIOMAS*/};
const Voz = {
  l: 'es', nombre: () => 'Ocobo',
  pon(l) { this.l = IDIOMAS.includes(l) ? l : 'es'; this.d = PALABRAS[this.l]; document.documentElement.lang = this.l === 'es' ? 'es-CO' : this.l === 'zh' ? 'zh-Hans' : this.l; },
  suya() { for (const l of navigator.languages || [navigator.language || 'es']) { const c = l.slice(0, 2).toLowerCase(); if (IDIOMAS.includes(c)) return c; } return 'en'; },
  llena(t, v = {}) { return t.replace(/\{(\w+)\}/g, (m, k) => k === 'n' && v.n === undefined ? this.nombre() : v[k] ?? m); }
};
const T = (k, v) => Voz.llena(Voz.d.ui[k] ?? PALABRAS.es.ui[k] ?? k, v);
/** Un renglón de una sección (historia, regalos, paseos…), ya partido por sus barras. */
const L = (sec, i, v) => Voz.llena(Voz.d[sec][i] ?? '', v).split('|');
const nombreDe = (id) => { if (id.startsWith('plato:')) return L('platos', PLATOS.indexOf(id.slice(6)))[0]; const i = REGALOS.indexOf(id); return i < 0 ? T('b_' + id.split(':')[0]) : L('regalos', i)[0]; };
