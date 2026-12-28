// App auf das Gerät bringen: Gerät und Browser erkennen, Anleitung dazu, Name und Icon für die Installation bereitstellen.
import { appSvg, png, DEFAULT } from './symbol.js';
export const WEB = 'https://zaddyp.github.io/shakerei/';
export const inClaude = !!globalThis.window?.claude?.use;
export const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { return false; } };

/** Liefert { os, br, v, name, app }: os ios|ipad|android|windows|mac|linux, br Browser, v Version von Safari, app = Browser innerhalb einer anderen App */
export function detect(ua = navigator.userAgent, touch = navigator.maxTouchPoints || 0) {
  const has = r => r.test(ua), ipad = has(/iPad/) || (has(/Macintosh/) && touch > 1), ios = ipad || has(/iPhone|iPod/);
  const os = ipad ? 'ipad' : ios ? 'ios' : has(/Android/) ? 'android' : has(/Windows/) ? 'windows' : has(/Macintosh/) ? 'mac' : 'linux';
  const br = has(/SamsungBrowser/) ? 'samsung' : has(/Firefox|FxiOS/) ? 'firefox' : has(/Edg(e|A|iOS)?\//) ? 'edge' : has(/OPR\/|OPT\/|Opera/) ? 'opera' : has(/Chrome|CriOS|Chromium/) ? 'chrome' : has(/Safari/) || ios || os === 'mac' ? 'safari' : 'other';
  const v = +(ua.match(/Version\/(\d+)/)?.[1] || 0);
  const app = has(/FBAN|FBAV|Instagram|Line\/|MicroMessenger|WhatsApp|Snapchat|TikTok|; wv\)/) || (ios && br === 'safari' && !v);
  return { os, br, v, app, name: `${{ ios: 'iPhone', ipad: 'iPad', android: 'Android', windows: 'Windows', mac: 'Mac', linux: 'Linux' }[os]} · ${{ safari: 'Safari', chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', samsung: 'Samsung Internet', opera: 'Opera', other: 'Browser' }[br]}${br === 'safari' && v ? ' ' + v : ''}` };
}
// Zeichen vor den Schritten: Teilen, Plus, Menüpunkte, Linien, Haken, Pfeil, App
export const SIGN = { share: 'M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1', plus: 'M4 4h16v16H4zM12 8v8M8 12h8', dots: 'M6 12h.01M12 12h.01M18 12h.01', dotsv: 'M12 6h.01M12 12h.01M12 18h.01', lines: 'M4 7h16M4 12h16M4 17h10', ok: 'M5 12l5 5 9-10', down: 'M7 10l5 5 5-5', load: 'M12 4v11M7 10l5 5 5-5M5 20h14', app: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', compass: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0zM15.500 8.500l-2 5-5 2 2-5z', file: 'M4 5h16v14H4zM4 9h16' };
const HOME = ['plus', 'Wähle «Zum Home-Bildschirm».'], ADD = ['ok', 'Lass «Als Web-App öffnen» eingeschaltet, prüfe den Namen und tippe auf «Hinzufügen».'], MORE = ['down', 'Tippe auf «Mehr anzeigen», den runden Knopf mit dem Pfeil nach unten. Fehlt er, scrolle nach unten.'];
/** [Schlüssel, Bezeichnung, [[Zeichen, Schritt]]] je Betriebssystem */
export const GUIDE = {
  ios: [
    ['safari27', 'Safari ab iOS 27', [['lines', 'Tippe links in der Adressleiste auf die drei Linien. Siehst du keine Knöpfe, tippe zuerst auf die Adresse.'], ['share', 'Tippe auf «Teilen».'], MORE, HOME, ADD]],
    ['safari26', 'Safari mit iOS 26', [['dots', 'Tippe rechts neben der Adresse auf «•••» und dann auf «Teilen». Je nach Einstellung siehst du das Teilen-Symbol direkt.'], MORE, HOME, ADD]],
    ['safari', 'Safari bis iOS 18', [['share', 'Tippe unten in der Mitte auf das Teilen-Symbol, das Quadrat mit dem Pfeil.'], ['plus', 'Scrolle nach unten und wähle «Zum Home-Bildschirm».'], ['ok', 'Prüfe den Namen und tippe auf «Hinzufügen».']]],
    ['chrome', 'Chrome', [['share', 'Tippe rechts in der Adressleiste auf das Teilen-Symbol.'], HOME, ['ok', 'Tippe auf «Hinzufügen». Fehlt der Eintrag, öffne die Seite in Safari.']]],
    ['edge', 'Edge', [['lines', 'Öffne das Menü unten in der Mitte und tippe auf «Teilen».'], HOME, ['ok', 'Tippe auf «Hinzufügen». Fehlt der Eintrag, öffne die Seite in Safari.']]],
    ['firefox', 'Firefox', [['lines', 'Öffne das Menü und tippe auf «Teilen».'], HOME, ['ok', 'Tippe auf «Hinzufügen». Fehlt der Eintrag, öffne die Seite in Safari.']]],
  ],
  android: [
    ['chrome', 'Chrome', [['dotsv', 'Öffne oben rechts das Menü mit den drei Punkten.'], ['load', 'Wähle «Zum Startbildschirm hinzufügen» oder «App installieren».'], ['ok', 'Tippe auf «Installieren». Die App liegt danach auf dem Startbildschirm und in der App-Übersicht.']]],
    ['samsung', 'Samsung Internet', [['load', 'Tippe in der Adressleiste auf das Installieren-Symbol. Fehlt es, öffne unten rechts das Menü und wähle «Seite hinzufügen zu», dann «Startbildschirm».'], ['ok', 'Bestätige mit «Installieren».'], ['app', 'Samsung Internet nimmt immer das Standardicon. Für dein eigenes Icon installierst du mit Chrome.']]],
    ['firefox', 'Firefox', [['dotsv', 'Öffne das Menü mit den drei Punkten.'], ['load', 'Wähle «App installieren» oder «Zum Startbildschirm hinzufügen».'], ['ok', 'Bestätige mit «Hinzufügen».']]],
    ['edge', 'Edge', [['lines', 'Öffne unten das Menü.'], ['load', 'Wähle «Zum Telefon hinzufügen» und dann «Installieren».']]],
  ],
  windows: [
    ['edge', 'Edge', [['app', 'Klicke rechts in der Adressleiste auf das Symbol für Apps. Fehlt es, öffne das Menü «•••», dann «Apps».'], ['load', 'Wähle «Diese Seite als App installieren» und bestätige.']]],
    ['chrome', 'Chrome', [['load', 'Klicke rechts in der Adressleiste auf das Installieren-Symbol. Fehlt es, öffne das Menü, dann «Streamen, speichern und teilen».'], ['ok', 'Wähle «Seite als App installieren» und bestätige.']]],
    ['firefox', 'Firefox ab Version 143', [['app', 'Klicke rechts in der Adressleiste auf das Symbol für Web-Apps. In privaten Fenstern fehlt es.'], ['ok', 'Bestätige. Die App liegt danach in der Taskleiste und im Startmenü.']]],
  ],
  mac: [
    ['safari', 'Safari ab macOS Sonoma', [['file', 'Öffne oben in der Menüleiste «Ablage».'], ['plus', 'Wähle «Zum Dock hinzufügen».'], ['ok', 'Prüfe den Namen und klicke auf «Hinzufügen».']]],
    ['chrome', 'Chrome und Edge', [['load', 'Klicke rechts in der Adressleiste auf das Installieren-Symbol. Fehlt es, öffne das Menü, dann «Streamen, speichern und teilen».'], ['ok', 'Bestätige mit «Installieren».']]],
    ['firefox', 'Firefox', [['compass', 'Firefox kann auf dem Mac keine Web-Apps installieren. Öffne die Adresse in Safari oder Chrome.']]],
  ],
  linux: [
    ['chrome', 'Chrome und Edge', [['load', 'Klicke rechts in der Adressleiste auf das Installieren-Symbol. Fehlt es, öffne das Menü, dann «Streamen, speichern und teilen».'], ['ok', 'Bestätige mit «Installieren».']]],
    ['firefox', 'Firefox', [['compass', 'Firefox kann unter Linux keine Web-Apps installieren. Öffne die Adresse in Chrome oder Edge.']]],
  ],
};
/** Passender Eintrag aus GUIDE */
export function guideFor(d = detect()) {
  const l = GUIDE[d.os === 'ipad' ? 'ios' : d.os], k = d.br === 'safari' && d.os !== 'mac' ? (d.v >= 27 || !d.v ? 'safari27' : d.v === 26 ? 'safari26' : 'safari') : d.br;
  let g = l.find(x => x[0] === k) || (d.os === 'mac' && k === 'edge' || d.os === 'linux' ? l.find(x => x[0] === 'chrome') : null) || l[0];
  if (d.os === 'ipad' && k === 'safari') g = [g[0], g[1], [['share', 'Tippe oben rechts auf das Teilen-Symbol, das Quadrat mit dem Pfeil.'], ...g[2].slice(1)]];
  return g;
}

// ---------- Übergabe an die installierte App ----------
// Auf dem iPhone hat die installierte App einen eigenen, leeren Speicher. Sprache, Zustimmung, Name und Icon reisen deshalb
// hinter dem «#» der Adresse mit. Dieser Teil wird nie an einen Server gesendet.
export const pack = o => 'start=' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unpack(hash) {
  try { const m = String(hash).match(/start=([\w-]+)/); if (!m) return null; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); if (!o || typeof o !== 'object') return null;
    const s = (x, n) => typeof x === 'string' ? x.slice(0, n) : ''; const i = o.i && typeof o.i === 'object' ? Object.fromEntries(Object.keys(DEFAULT).filter(k => typeof o.i[k] === 'string').map(k => [k, s(o.i[k], 16)])) : null;
    return { l: s(o.l, 2), t: s(o.t, 12), n: s(o.n, 24), i, g: s(o.g, 8) }; } catch { return null; }
}

// ---------- Name und Icon ----------
const CACHE = 'shakerei-icon', dataUrl = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
const link = (rel, attrs) => { let l = document.querySelector(`link[rel="${rel}"]`); if (!l) { l = document.createElement('link'); l.rel = rel; document.head.append(l); } Object.assign(l, attrs); return l; };
const meta = (name, content) => { let m = document.querySelector(`meta[name="${name}"]`); if (!m) { m = document.createElement('meta'); m.name = name; document.head.append(m); } m.content = content; };
let last = '', queue = Promise.resolve();
/** Legt Icon und Manifest so ab, dass der Browser sie beim Installieren übernimmt. */
export function identity(cfg, name, hash, lang) { queue = queue.then(() => apply(cfg, name, hash, lang)).catch(e => console.warn(e)); return queue; }
async function apply(cfg, name, hash, lang) {
  document.title = name; meta('apple-mobile-web-app-title', name); if (inClaude) return;
  const key = JSON.stringify([cfg, name, hash, lang]); if (key === last) return;
  const custom = !!cfg && Object.keys(DEFAULT).some(k => (cfg[k] ?? DEFAULT[k]) !== DEFAULT[k]), svg = appSvg(cfg || {}, name), base = new URL('./', location.href).href;
  const pics = custom ? await Promise.all([180, 192, 512].map(async n => [n, await png(svg, n)])) : [];
  link('apple-touch-icon', { href: custom ? await dataUrl(pics[0][1]) : 'icons/icon-180.png' });
  if ('caches' in window) {
    const c = await caches.open(CACHE), v = Date.now().toString(36), src = n => custom && detect().br !== 'samsung' ? `eigen/icon-${n}.png?v=${v}` : `icons/icon-${n}.png`;
    for (const [n, b] of pics) await c.put(`${base}eigen/icon-${n}.png`, new Response(b, { headers: { 'Content-Type': 'image/png' } }));
    const icons = [192, 512].flatMap(n => ['any', 'maskable'].map(purpose => ({ src: src(n), sizes: `${n}x${n}`, type: 'image/png', purpose })));
    await c.put(`${base}manifest.webmanifest`, new Response(JSON.stringify({ id: './', name, short_name: name.slice(0, 14), lang, start_url: './' + (hash ? '#' + hash : ''), scope: './', display: 'standalone', background_color: '#0f1f1e', theme_color: '#0f1f1e', icons }), { headers: { 'Content-Type': 'application/manifest+json' } }));
    if (navigator.serviceWorker?.controller) link('manifest', { href: 'manifest.webmanifest?v=' + v });
  }
  last = key;
}

// ---------- Installieren ----------
let prompt = null; const waiting = new Set();
export const canPrompt = () => !!prompt, onInstall = f => { waiting.add(f); };
export async function install() { const e = prompt; if (!e) return false; prompt = null; await e.prompt(); return (await e.userChoice)?.outcome === 'accepted'; }
if (globalThis.window && !inClaude) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; waiting.forEach(f => f('ready')); });
  addEventListener('appinstalled', () => { prompt = null; waiting.forEach(f => f('done')); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) { navigator.serviceWorker.register('sw.js').catch(e => console.warn(e)); navigator.serviceWorker.addEventListener('controllerchange', () => { last = ''; waiting.forEach(f => f('control')); }); }
}
