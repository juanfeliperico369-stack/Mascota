// Empaqueta el juego para Windows, Mac y Linux con Electron: sin internet, sin permisos de más, ventana aislada.
//   node tools/pc.mjs [pc|premium] [win|mac|macintel|linux …]   (sin plataformas: todas)
// Sale en dist/pc/ con su huella SHA-256. No van firmados: la firma de Windows y Apple la pone el autor (docs/LLAVES.md).
import { execFileSync as run } from 'node:child_process'; import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { construye } from './construir.mjs';
const R = fileURLToPath(new URL('..', import.meta.url)), { version: V, nombre: N } = JSON.parse(readFileSync(R + 'package.json', 'utf8')), EV = process.env.ELECTRON_VERSION || '38.2.0', a = process.argv.slice(2), canal = a.includes('premium') ? 'premium' : 'pc';
const T = R + 'dist/taller-pc/', S = R + 'dist/pc/', P = { win: ['win32-x64', 'Windows'], mac: ['darwin-arm64', 'Mac-Apple'], macintel: ['darwin-x64', 'Mac-Intel'], linux: ['linux-x64', 'Linux'] }; mkdirSync(T, { recursive: true }); mkdirSync(S, { recursive: true });
const html = construye(canal), icono = readFileSync(R + 'web/icono-512.png'), sha = (b) => createHash('sha256').update(b).digest('hex');
const MAIN = `const { app, BrowserWindow, shell, session, Menu, Tray, ipcMain, screen, nativeImage } = require('electron'), path = require('path');
const icono = path.join(__dirname, 'icono.png'), pagina = path.join(__dirname, 'index.html'), linux = process.platform === 'linux'; let w = null, modo = '', bandeja = null, voz = ['Mascot', '✕'];
const casa = (u) => u.startsWith('file://');
// Una sola ventana a la vez: la casa, o la barra transparente pegada al borde de la barra de tareas
function abre(m) {
  if (m === modo && w) { w.show(); return; } const vieja = w; modo = m; const prefs = { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'puente.js') };
  if (m === 'barra') {
    w = new BrowserWindow({ ...sitio(), frame: false, transparent: true, hasShadow: false, resizable: false, movable: false, minimizable: false, maximizable: false, skipTaskbar: true, alwaysOnTop: true, fullscreenable: false, show: false, title: '${N}', icon: icono, webPreferences: { ...prefs, backgroundThrottling: false } });
    w.setAlwaysOnTop(true, 'pop-up-menu'); if (process.platform === 'darwin') w.setVisibleOnAllWorkspaces(true); if (!linux) w.setIgnoreMouseEvents(true, { forward: true }); w.once('ready-to-show', () => w && w.showInactive()); w.loadFile(pagina, { hash: 'barra' });
  } else { w = new BrowserWindow({ width: 1180, height: 760, minWidth: 420, minHeight: 480, backgroundColor: '#17152a', title: '${N}', icon: icono, webPreferences: prefs }); w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') w.setFullScreen(!w.isFullScreen()); }); w.loadFile(pagina); }
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\\/\\//.test(url)) shell.openExternal(url); return { action: 'deny' }; }); w.webContents.on('will-navigate', (e, u) => { if (!casa(u)) e.preventDefault(); }); const yo = w; w.on('closed', () => { if (w === yo) { w = null; app.quit(); } });
  if (vieja) vieja.destroy(); // la nueva ya existe: así el programa nunca se queda sin ventanas y no se cierra solo
}
// Encima de la barra de tareas, a todo lo ancho. En Linux el clic no puede atravesar la ventana: ahí es más corta.
function sitio() { const a = screen.getPrimaryDisplay().workArea, an = linux ? Math.min(720, a.width) : a.width, al = 190; return { x: a.x + a.width - an, y: a.y + a.height - al, width: an, height: al }; }
const mia = (e) => w && e.sender === w.webContents;
const menu = () => { if (!bandeja) { bandeja = new Tray(nativeImage.createFromPath(icono).resize({ width: 18, height: 18 })); bandeja.setToolTip('${N}'); bandeja.on('click', () => abre('casa')); } bandeja.setContextMenu(Menu.buildFromTemplate([{ label: voz[0], click: () => abre('casa') }, { label: voz[1], click: () => app.quit() }])); };
if (!app.requestSingleInstanceLock()) app.quit(); else app.whenReady().then(() => {
  Menu.setApplicationMenu(null); session.defaultSession.setPermissionRequestHandler((x, p, si, d) => si(casa(d.requestingUrl || '') && (p === 'fullscreen' || p === 'clipboard-sanitized-write' || p === 'media' && !(d.mediaTypes || []).includes('video'))));
  app.on('second-instance', () => { if (w) { if (w.isMinimized()) w.restore(); w.show(); } }); screen.on('display-metrics-changed', () => { if (modo === 'barra' && w) w.setBounds(sitio()); });
  ipcMain.on('barra', (e, a, b) => { if (!mia(e)) return; voz = [String(a).slice(0, 60), String(b).slice(0, 60)]; setImmediate(() => { abre('barra'); try { menu(); } catch { /* escritorio sin bandeja */ } }); }); ipcMain.on('casa', (e) => { if (mia(e)) setImmediate(() => abre('casa')); }); ipcMain.on('raton', (e, si) => { if (mia(e) && modo === 'barra' && !linux) w.setIgnoreMouseEvents(!si, { forward: true }); });
  abre(process.argv.includes('--barra') ? 'barra' : 'casa');
  if (process.argv.includes('--prueba')) { const dime = async (n) => { try { console.log(n, await w.webContents.executeJavaScript('[CFG.canal, App.S.nivel, GL.ok, Barra.on, innerWidth, innerHeight, App.S.hojas].join(" ")')); } catch (e) { console.log('ERROR', e.message); } }; setTimeout(async () => { await dime('PRUEBA'); await w.webContents.executeJavaScript('App.S.hojas = 777; Barra.entra()'); setTimeout(async () => { await dime('BARRA'); console.log('LUGAR', JSON.stringify(w.getBounds()), w.isAlwaysOnTop()); require('fs').writeFileSync(process.env.FOTO || '/dev/null', (await w.webContents.capturePage()).toPNG()); await w.webContents.executeJavaScript('Barra.sale()'); setTimeout(async () => { await dime('CASA'); app.quit(); }, 4000); }, 6000); }, 4000); }
});
app.on('window-all-closed', () => { if (!w) app.quit(); });
`, PUENTE = `const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('Escritorio', { barra: (a, b) => ipcRenderer.send('barra', a, b), casa: () => ipcRenderer.send('casa'), raton: (si) => ipcRenderer.send('raton', !!si) });
`;
const pon = (d) => { mkdirSync(d, { recursive: true }); writeFileSync(d + '/index.html', html); writeFileSync(d + '/icono.png', icono); writeFileSync(d + '/main.js', MAIN); writeFileSync(d + '/puente.js', PUENTE); writeFileSync(d + '/package.json', JSON.stringify({ name: 'mascota', productName: N, version: V, main: 'main.js' })); };
const lenguas = (d) => { if (existsSync(d)) for (const f of readdirSync(d)) if (!/^(es|es-419|en-US|fr|pt-BR|it|ru|ja|zh-CN|hi)\.pak$/.test(f)) rmSync(d + '/' + f); };
const icns = () => { const h = (t, n) => { const b = Buffer.alloc(8); b.write(t, 0, 'latin1'); b.writeUInt32BE(n, 4); return b; }; return Buffer.concat([h('icns', icono.length + 16), h('ic09', icono.length + 8), icono]); };
const pide = a.filter((x) => P[x]);
for (const k of pide.length ? pide : Object.keys(P)) {
  const [plat, cual] = P[k], zip = `${T}electron-v${EV}-${plat}.zip`, sumas = `${T}SHASUMS-${EV}.txt`, url = `https://github.com/electron/electron/releases/download/v${EV}/`, D = T + k, B = `${D}/${N}`;
  if (!existsSync(zip)) run('curl', ['-fsSL', '-m', '280', '-o', zip, `${url}electron-v${EV}-${plat}.zip`]); if (!existsSync(sumas)) run('curl', ['-fsSL', '-m', '60', '-o', sumas, `${url}SHASUMS256.txt`]);
  if (!readFileSync(sumas, 'utf8').includes(`${sha(readFileSync(zip))} *electron-v${EV}-${plat}.zip`)) throw new Error('La huella de Electron no coincide: ' + plat);
  rmSync(D, { recursive: true, force: true }); mkdirSync(B, { recursive: true }); run('unzip', ['-q', zip, '-d', B]);
  if (k === 'mac' || k === 'macintel') {
    renameSync(B + '/Electron.app', `${B}/${N}.app`); const C = `${B}/${N}.app/Contents`; pon(C + '/Resources/app'); rmSync(C + '/Resources/default_app.asar', { force: true }); writeFileSync(C + '/Resources/electron.icns', icns());
    let l = readFileSync(C + '/Info.plist', 'utf8'); for (const [q, v] of Object.entries({ CFBundleDisplayName: N, CFBundleName: N, CFBundleIdentifier: 'com.onezero.mascota', CFBundleShortVersionString: V, CFBundleVersion: V, NSMicrophoneUsageDescription: 'Solo para tararearle. Nada se graba.' })) l = l.replace(new RegExp(`(<key>${q}</key>\\s*<string>)[^<]*`), '$1' + v); writeFileSync(C + '/Info.plist', l);
    if (process.env.RCODESIGN) run(process.env.RCODESIGN, ['sign', `${B}/${N}.app`], { stdio: 'ignore' }); else console.log('  sin firma: en Mac con chip Apple no abre hasta firmarla (docs/LLAVES.md)');
  } else {
    pon(B + '/resources/app'); rmSync(B + '/resources/default_app.asar', { force: true }); lenguas(B + '/locales'); if (k === 'win') renameSync(B + '/electron.exe', `${B}/${N}.exe`); else { renameSync(B + '/electron', `${B}/${N}`); writeFileSync(B + '/jugar.sh', `#!/bin/sh\ncd "$(dirname "$0")"\nif [ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = "1" ]; then exec "./${N}" --no-sandbox "$@"; fi\nexec "./${N}" "$@"\n`, { mode: 0o755 }); }
  }
  writeFileSync(B + '/LEEME.txt', `${N} ${V}\nUn juego de OneZero por Infinite Tree.\n\nWindows: abre ${N}.exe. Si sale SmartScreen: Más información, Ejecutar de todas formas.\nMac: clic derecho en ${N}, Abrir.\nLinux: ./jugar.sh\n\nAjustes, Modo barra: vive sobre la barra de tareas mientras haces otra cosa.\nF11: pantalla completa. Funciona sin internet y la partida queda en tu equipo (Ajustes, Copiar partida, para llevarla a otro).\n`);
  const o = `${S}${N}${canal === 'premium' ? '-premium' : ''}-${V}-${cual}.zip`; rmSync(o, { force: true }); run('zip', ['-q', '-6', '-r', '-y', o, N], { cwd: D }); const h = sha(readFileSync(o)); writeFileSync(o + '.sha256', `${h}  ${o.split('/').pop()}\n`); rmSync(D, { recursive: true, force: true }); console.log(o.split('/').pop(), (statSync(o).size / 1048576).toFixed(0) + ' MB', h.slice(0, 12));
}
