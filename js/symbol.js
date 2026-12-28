// App-Icon als SVG: diagonaler Verlauf, helles Liniensymbol, wahlweise mit Beschriftung.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const BG = [['petrol', 'Petrol', '#2f6f69', '#0c2624'], ['bordeaux', 'Bordeaux', '#8a2742', '#3d0817'], ['bernstein', 'Bernstein', '#c98435', '#5d2f0d'], ['campari', 'Campari', '#d8382f', '#6d0d12'], ['wacholder', 'Wacholder', '#4d6f8f', '#15263a'], ['basilikum', 'Basilikum', '#4d8a4a', '#153218'], ['violett', 'Violett', '#7c5a9e', '#2c1745'], ['nacht', 'Nacht', '#3d4146', '#0d0f11'], ['creme', 'Crème', '#fbf6ea', '#dfd2b8']];
export const FG = [['auto', 'Automatisch', ''], ['creme', 'Crème', '#f6efe3'], ['gold', 'Gold', '#e4bf78'], ['mint', 'Mint', '#a9e0d2'], ['rose', 'Rosé', '#f7b8b0'], ['dunkel', 'Dunkel', '#1d2b2a']];
// 24er-Raster, nur Linien
export const SYM = [
  ['martini', 'Martiniglas', 'M4 5h16l-8 8.500zM12 13.500V20M8 20h8M7.500 8.700h9M14.500 7.200l4-4.200'],
  ['flasche', 'Schnapsflasche', 'M10 2.500h4v4.200c0 1 2.800 2 2.800 4.300v8.500a2 2 0 0 1-2 2H9.200a2 2 0 0 1-2-2V11c0-2.300 2.800-3.300 2.800-4.300zM7.200 12.500h9.600M7.200 17.300h9.600'],
  ['shaker', 'Shaker', 'M10 2.500h4v2.700h-4zM8.300 8.700l1.700-3.500h4l1.700 3.500zM7 8.700h10l-1.500 12.800h-7zM7.500 12.500h9'],
  ['tumbler', 'Tumbler', 'M5 5h14l-1.400 14.500H6.400zM5.500 10h13M9 12.500h3.500V16H9zM13.500 14.500l3 .7-.6 2.800'],
  ['coupette', 'Coupette', 'M4 5h16c0 5-3.500 8-8 8s-8-3-8-8zM12 13v7.500M8 20.500h8M4.800 8.500h14.400'],
  ['longdrink', 'Longdrink', 'M7 6.500h9l-1 15H8zM7.300 11h8.400M12.500 6.500L15 2.500h3M9.700 13.500h2.800v2.800H9.700z'],
  ['tiki', 'Tiki', 'M7 7h10l-1 14.500H8zM9.300 11h1.700M13 11h1.700M9.500 15h5v2.500h-5zM8 7c0-3 2-4.500 4-4.500S16 4 16 7'],
  ['limette', 'Zitrusscheibe', 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0zM18 12a6 6 0 1 1-12 0a6 6 0 0 1 12 0zM12 6v12M6 12h12M7.800 7.800l8.400 8.400M16.200 7.800l-8.400 8.400'],
  ['shot', 'Schnapsgläsli', 'M7.500 5h9l-1.700 14.500H9.200zM8 9.500h8M9 17h6'],
  ['minze', 'Minzzweig', 'M12 21.500V9M12 9C8.500 8 8.500 4 12 2c3.500 2 3.500 6 0 7zM12 14.500c-4 1-6.500-1.500-6.500-5C9.500 9 12 11 12 14.500zM12 14.500c4 1 6.500-1.500 6.500-5C14.500 9 12 11 12 14.500z'],
  ['initial', 'Initialen', ''],
];
export const LABEL = [['none', 'Ohne Schrift'], ['name', 'App-Name'], ['eigen', 'Eigener Text']];
export const DEFAULT = { bg: 'petrol', sym: 'martini', fg: 'auto', lab: 'eigen', txt: 'by zaddyp', oben: '' }; // Signatur im Standardicon, im eigenen Icon frei änderbar
export const initials = t => String(t || '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'S';
// Masse gelten auch für den Weinkeller (appSvg in index.html). mask: Inhalt im sicheren Bereich für runde Icons (Android)
export function appSvg(cfg = {}, name = '') {
  const o = { ...DEFAULT, ...cfg }, bg = BG.find(x => x[0] === o.bg) || BG[0], f = FG.find(x => x[0] === o.fg)?.[2] || (o.bg === 'creme' ? '#1f4d4a' : '#f6efe3'), sym = SYM.find(x => x[0] === o.sym) || SYM[0];
  const kurz = t => String(t || '').trim().slice(0, 16).toUpperCase(), oben = kurz(o.oben), lab = kurz(o.lab === 'name' ? name : o.lab === 'eigen' ? o.txt : ''), fs = Math.min(19, 126 / Math.max(1, Math.max(lab.length, oben.length) * .74)), box = lab || oben ? 78 : 100, cy = lab && oben ? 90.5 : lab ? 78 : oben ? 102 : 90;
  const id = 'g' + bg[0], text = (t, y, s, w, ls) => `<text x="90" y="${y.toFixed(1)}" text-anchor="middle" font-family="-apple-system,'SF Pro Display','Helvetica Neue',Arial,sans-serif" font-weight="${w}" font-size="${s.toFixed(1)}" letter-spacing="${ls}" fill="${f}">${esc(t)}</text>`;
  const mark = sym[0] === 'initial' ? text(initials(name), cy + box * .21, box * .6, 300, 1) : `<path transform="translate(${90 - box / 2} ${cy - box / 2}) scale(${box / 24})" d="${sym[2]}" fill="none" stroke="${f}" stroke-width="${(5 / (box / 24)).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const inhalt = `${mark}${lab ? text(lab, 148, fs, 600, 1.5) : ''}${oben ? text(oben, 32 + fs * .72, fs, 600, 1.5) : ''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[2]}"/><stop offset="1" stop-color="${bg[3]}"/></linearGradient></defs><rect width="180" height="180" fill="url(#${id})"/>${o.mask ? `<g transform="translate(14.4 14.4) scale(.84)">${inhalt}</g>` : inhalt}</svg>`;
}
export const svgUrl = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
export const png = (svg, size) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(i, 0, 0, size, size); c.toBlob(b => b ? res(b) : rej(new Error('Kein Bild')), 'image/png'); }; i.onerror = () => rej(new Error('Kein Bild')); i.src = svgUrl(svg); });
