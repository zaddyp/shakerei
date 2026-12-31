// 3D-Bilder der Drinks: Glas, Inhalt mit Farbverlauf, Eis, Schaum und Garnitur. Alles berechnet, ohne Bilddateien.
import * as THREE from '../lib/three.module.min.js';
import { mat, mesh, group, tube, leaf, bumpy, rnd, citrusFace, iceMat, eisStueck, box, wrap, raspberries, passionHalf } from './zutat3d.js';
import { glassMat, liquidMat, metal, srgb } from './material.js';
import { DRINKS } from './drinks.js';
import { PFLANZEN3D } from './pflanzen3d.js';

// out: Aussenlinie, inn: Innenlinie, je [Radius, Höhe] von unten nach oben. foot: Stiel und Fuss.
export const GLASSES = {
  Tumbler: { out: [[.4, 0], [.44, .03], [.47, .86]], inn: [[.38, .12], [.415, .16], [.445, .86]], fill: .7, ice: [[-.17, .3, .1, .3, .3], [.17, .3, -.04, -.4, .3], [-.05, .58, -.1, .7, .29], [.14, .61, .14, .1, .27]], big: [0, .43, .02, .5, .5] },
  Longdrink: { out: [[.27, 0], [.3, .03], [.32, 1.36]], inn: [[.25, .1], [.275, .13], [.297, 1.36]], fill: .86, ice: [[-.06, .28, .05, .3, .29], [.07, .56, -.02, -.4, .28], [-.06, .83, .04, .8, .28], [.06, 1.1, .02, .2, .27]] },
  Coupette: { out: [[.05, .56], [.24, .61], [.45, .74], [.53, .92], [.54, 1.02]], inn: [[0, .6], [.22, .635], [.43, .76], [.51, .92], [.52, 1.02]], fill: .84, foot: .56 },
  Martiniglas: { out: [[.03, .6], [.08, .64], [.6, 1.16]], inn: [[0, .67], [.05, .68], [.58, 1.16]], fill: .84, foot: .6 },
  Flöte: { out: [[.04, .46], [.13, .54], [.2, .8], [.215, 1.1], [.19, 1.46]], inn: [[0, .52], [.11, .56], [.18, .8], [.195, 1.1], [.172, 1.46]], fill: .84, foot: .46 },
  Weinglas: { out: [[.04, .44], [.24, .5], [.43, .68], [.47, .88], [.42, 1.12], [.37, 1.28]], inn: [[0, .48], [.22, .525], [.41, .69], [.45, .88], [.4, 1.12], [.352, 1.28]], fill: .74, foot: .44, ice: [[-.16, .72, .08, .3, .29], [.17, .74, -.02, -.4, .29], [-.02, .98, .06, .8, .28]] },
  Henkelglas: { out: [[.12, .16], [.27, .22], [.33, .4], [.345, 1.12]], inn: [[0, .24], [.24, .27], [.305, .42], [.32, 1.12]], fill: .82, foot: .16, handle: 1, ice: [[-.05, .5, .05, .3, .28], [.05, .8, 0, .7, .28]] },
  Kupferbecher: { out: [[.38, 0], [.43, .05], [.46, .3], [.44, .82]], inn: [[.36, .06], [.41, .1], [.435, .3], [.42, .82]], fill: .84, handle: 1, metal: 1, ice: [[-.17, .66, .08, .3, .28], [.16, .68, -.08, -.4, .28], [.02, .7, .22, .9, .24]] },
};
const V2 = p => new THREE.Vector2(...p);
const smooth = pts => pts.length < 4 ? pts : new THREE.SplineCurve(pts.map(V2)).getPoints(28).map(v => [Math.max(0, v.x), v.y]);
const lathe = (pts, m, order) => { const o = mesh(new THREE.LatheGeometry(pts.map(V2), 72), m); o.renderOrder = order; return o; };
function radius(pts, y) { for (let i = 1; i < pts.length; i++) if (y <= pts[i][1]) { const [a, b] = [pts[i - 1], pts[i]], t = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, t)); } return pts.at(-1)[0]; }
/** Körper aus der Innenlinie zwischen zwei Höhen, oben mit Deckel */
function slice(inn, y0, y1, shrink, dome = 0) { const p = [[0, y0], [radius(inn, y0) * shrink, y0]]; for (let i = 1; i < 24; i++) { const y = y0 + (y1 - y0) * i / 24; p.push([radius(inn, y) * shrink, y]); } const r = radius(inn, y1) * shrink; p.push([r, y1], [r * .96, y1 + dome * .6], [r * .6, y1 + dome], [0, y1 + dome]); return p; }

const C = { orange: ['#ef8a1d', '#f8b04a'], lemon: ['#f2cf2b', '#f9ea93'], lime: ['#5f9c2c', '#c5dc7a'], cucumber: ['#2f6a2c', '#d6ebb0'], grapefruit: ['#f0a35a', '#ea6a5a'] };
function wheel(kind, r = .2) { const [a, b] = C[kind], f = mat('#fff', .5, { map: citrusFace(a, b) }), o = mesh(new THREE.CylinderGeometry(r, r, .035, 40), [mat(a, .5), f, f]); o.geometry.rotateX(Math.PI / 2); return o; }
const cherry = () => group(mesh(bumpy(.085, .01, 5), mat('#7a0f1f', .22)), tube([[0, .07, 0], [.03, .18, 0], [.1, .27, 0]], .007, mat('#5d7a35', .7)));
function zest(kind) { // gedrehtes Schalenband
  const pos = [], idx = [], N = 40; for (let i = 0; i <= N; i++) { const t = i / N, a = t * 5.2, x = Math.sin(a) * .07, y = .13 - t * .42, z = Math.cos(a) * .07, w = .035 * Math.sin(Math.PI * (.12 + t * .76)); pos.push(x, y + w, z, x, y - w, z); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, mat(C[kind][0], .5, { side: THREE.DoubleSide }));
}
function sprig(color, n, len, wide, jag) { const g = group(); for (let i = 0; i < n; i++) { const l = leaf(len * (i > 3 ? .7 : 1), wide, color, jag, .5); l.rotation.order = 'YXZ'; l.rotation.y = i * 1.65 + .4; l.rotation.x = i > 3 ? .35 : .95; l.position.y = i > 3 ? .04 : 0; g.add(l); } return g; }

// Garnitur aus dem Text lesen, damit auch eigene Rezepte ein passendes Bild bekommen
const GAR = [[/salz/i, 'salt'], [/(orange\w*zeste|orangenschale)/i, 'zest:orange'], [/(zitrone\w*zeste|zitronenschale)/i, 'zest:lemon'], [/(limette\w*zeste)/i, 'zest:lime'], [/orange(?!\w*(zeste|schale))/i, 'wheel:orange'], [/zitrone(?!\w*(zeste|schale))/i, 'wheel:lemon'], [/limette(?!\w*(zeste|stück))/i, 'wheel:lime'], [/grapefruit/i, 'wheel:grapefruit'], [/gurke/i, 'wheel:cucumber'], [/minz/i, 'mint'], [/basilikum/i, 'basil'], [/rosmarin|thymian/i, 'rosemary'], [/himbeer/i, 'raspberry'], [/passionsfrucht/i, 'passion'], [/kirsche/i, 'cherry'], [/olive/i, 'olive'], [/kaffeebohne/i, 'beans'], [/ingwer/i, 'ginger'], [/sellerie/i, 'celery'], [/ananas/i, 'pineapple'], [/erdbeer/i, 'strawberry'], [/chili/i, 'chili']];
export function garnish(text) { const out = []; for (const part of String(text || '').split(/,|\+| und /i)) { const one = part.split(/ oder /i)[0]; for (const [re, k] of GAR) if (re.test(one) && !out.includes(k)) { out.push(k); break; } } return out.slice(0, 3); }

const mixRGB = l => { let R = 0, G = 0, B = 0, W = 0; for (const [c, w] of l) { const k = srgb(c); R += k.r * w; G += k.g * w; B += k.b * w; W += w; } const h = v => Math.round(Math.max(0, Math.min(1, W ? v / W : .9)) * 255).toString(16).padStart(2, '0'); return `#${h(R)}${h(G)}${h(B)}`; };
const STRONG = { campari: 3, aperol: 2, coffee: 3, espresso: 5, 'coffee-liqueur': 3, cola: 1.4, 'vermouth-red': 1.6, grenadine: 4, cassis: 4, 'mint-liqueur': 3, cranberry: 1.5, tomato: 3, cream: 2.2, 'coconut-cream': 2.2, soda: .8, tonic: .8, 'egg-white': .2 };
const ML = { cl: 10, ml: 1, dash: .8, spr: .8, tl: 5, bl: 4, st: 8, oz: 30 };
/** Alles, was das Bild braucht, als reine Daten. colorOf(id) gibt die übliche Farbe einer Zutat. */
export function drinkLook(r, colorOf) {
  const d = DRINKS[r.id], names = r.slots.map(s => s.ing), glass = GLASSES[r.glass] ? r.glass : /martini/i.test(r.glass) ? 'Martiniglas' : /wein|spritz|ballon/i.test(r.glass) ? 'Weinglas' : /flöte|sekt/i.test(r.glass) ? 'Flöte' : /schale|coup/i.test(r.glass) ? 'Coupette' : /becher|kupfer/i.test(r.glass) ? 'Kupferbecher' : /tumbler|old|rocks/i.test(r.glass) ? 'Tumbler' : 'Longdrink';
  let c = d?.c; if (!c) { const m = mixRGB(r.slots.filter(s => ML[s.u] || s.u === 'cl').map(s => [colorOf(s.ing), (ML[s.u] || 10) * s.n * (STRONG[s.ing] || 1)])); c = [m, mixRGB([[m, 3], ['#ffffff', 1]])]; }
  const stem = /Coupette|Martiniglas|Flöte/.test(glass), hot = names.includes('coffee') && !names.includes('ice');
  return { glass, c, fill: d?.fill, ice: d?.ice ?? (stem || hot ? '' : /crushed/i.test(r.steps) ? 'crushed' : /grosse[nr]? eisw/i.test(r.steps) ? 'big' : 'cubes'), foam: d?.foam || (names.includes('egg-white') ? '#fbf6ea' : ''), deep: d?.deep, split: d?.split, inside: d?.inside || (!d && names.includes('mint') ? 'mint' : ''), straw: d?.straw || 0, gar: garnish(r.garnish) };
}

export function buildDrink(k) {
  const G = GLASSES[k.glass] || GLASSES.Tumbler, g = group(), out = smooth(G.out), inn = smooth(G.inn), top = inn.at(-1)[1], y0 = inn[0][1], R = inn.at(-1)[0], lv = y0 + (top - y0) * (k.fill ?? G.fill), clear = '#e8f1f0';
  const shell = [[0, out[0][1]], ...out, [(out.at(-1)[0] + R) / 2, top + .012], ...inn.slice().reverse(), [0, y0]];
  if (G.metal) { const m = lathe(shell, metal('kupfer'), 0); g.add(m); }
  else { // hinten, vorne und ein heller Rand
    g.add(lathe(shell, glassMat(clear, true), 1), lathe(out, glassMat(clear, false), 6)); const rim = mesh(new THREE.TorusGeometry((out.at(-1)[0] + R) / 2, .009, 8, 72), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false }), 0, top + .004); rim.rotation.x = Math.PI / 2; rim.renderOrder = 7; g.add(rim);
  }
  if (G.foot) { const f = G.foot, st = [[0, 0], [.33, 0], [.34, .015], [.2, .035], [.05, .06], [.028, .12], [.026, f - .08], [.05, f + .02], [0, f + .03]]; if (f < .3) st.splice(5, 2, [.05, .1]); g.add(lathe(st, glassMat(clear, true), 1), lathe(st, glassMat(clear, false), 6)); }
  if (G.handle) { const a = out[0][1], h = tube([[.4, top - .12, 0], [.62, top - .14, 0], [.7, (a + top) / 2 + .05, 0], [.6, a + .24, 0], [.38, a + .2, 0]], .032, G.metal ? metal('messing') : glassMat(clear, false)); h.renderOrder = 6; g.add(h); }
  if (k.empty) return wrap(g);
  const foam = k.foam ? k.deep || .07 : 0, liqTop = lv - foam, cream = /^#(f|e)/i.test(k.c[0]) && k.foam && k.glass === 'Longdrink', pale = srgb(k.c[0]).g > .7;
  const sp = k.split ?? 0, L = lathe(slice(inn, y0 + .006, liqTop, .985), liquidMat(k.c[0], { top: k.c[1], y0: y0 + (liqTop - y0) * (sp ? sp - .12 : .1), y1: y0 + (liqTop - y0) * (sp ? sp + .12 : 1), a: cream ? .97 : k.ice ? (pale ? .7 : .84) : pale ? .82 : .95 }), 3); g.add(L);
  if (foam) g.add(lathe(slice(inn, liqTop, lv, .984, .02), mat(k.foam, .95), 3));
  // Eis: Würfel, ein grosser Block oder Crushed Ice
  if (k.ice) { const m = iceMat(), add = (s, x, y, z, a, b = .2) => { const o = box(s, m, x, y, z, a); o.rotation.z = b; o.renderOrder = 2; g.add(o); };
    if (k.ice === 'big' && G.big) { const [x, y, z, a, s] = G.big; add(s, x, y, z, a, .06); }
    else if (k.ice === 'kugel' && k.glass === 'Tumbler') { const o = eisStueck('kugel', iceMat(true)); o.position.set(0, Math.max(y0 + .32, lv - .1), .02); g.add(o); }
    else if (k.ice === 'stange') { const s = Math.min(1, (top - y0) / 1.2), o = eisStueck('stange', m, 0, s); o.position.set(0, y0 + .57 * s, 0); o.rotation.y = .5; g.add(o); }
    else if (k.ice === 'cracked' || k.ice === 'nugget') { const n = k.ice === 'nugget' ? 90 : 16, u = iceMat(true), h1 = (k.ice === 'nugget' ? top + .05 : lv + .04), h0 = y0 + .08; for (let i = 0; i < n; i++) { const y = h0 + (h1 - h0) * (i + .5) / n, a = i * 2.4, r = Math.max(0, radius(inn, Math.min(y, top)) - (k.ice === 'nugget' ? .07 : .15)) * Math.sqrt(rnd(i + .8)), o = eisStueck(k.ice, u, i); o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(o); } }
    else if (k.ice === 'crushed') { const h0 = y0 + .1, h1 = top + .04; for (let i = 0; i < 46; i++) { const y = h0 + (h1 - h0) * rnd(i + .1), a = rnd(i + .5) * 6.28, r = Math.max(0, radius(inn, Math.min(y, top)) - .1) * Math.sqrt(rnd(i + .8)); add(.13 + rnd(i + .3) * .05, Math.cos(a) * r, y, Math.sin(a) * r, rnd(i) * 3, rnd(i + .6) * 3); } }
    else (G.ice || []).forEach(([x, y, z, a, s], i) => { if (y - s / 2 < lv + .1) add(s, x, Math.min(y, lv + .02), z, a, i % 2 ? .16 : -.14); if (k.ice === 'aroma') { const b = raspberries(.05); b.position.set(x - .02, Math.min(y, lv + .02) - .05, z); g.add(b); } }); }
  if (k.inside === 'mint') for (let i = 0; i < 7; i++) { const l = leaf(.2, .11, '#3f8f3c', .16, .6), a = i * 2.4; l.position.set(Math.cos(a) * R * .6, y0 + .12 + rnd(i) * (lv - y0) * .6, Math.sin(a) * R * .6); l.rotation.set(rnd(i) * 2, a, rnd(i + .4) * 2); g.add(l); }
  if (k.inside === 'lime') for (let i = 0; i < 5; i++) { const o = mesh(new THREE.SphereGeometry(.17, 20, 12, 0, 1), mat(i % 2 ? '#c5dc7a' : '#5f9c2c', .5, { side: THREE.DoubleSide })), a = i * 1.26 + .5; o.position.set(Math.cos(a) * R * .55, y0 + .16 + rnd(i) * .3, Math.sin(a) * R * .55); o.rotation.set(rnd(i) * 3, a, rnd(i + .5) * 3); g.add(o); }
  if (k.straw) { const s = mesh(new THREE.CylinderGeometry(.022, .022, top + .15, 12), mat('#2b2f36', .5), -.1, (top + .15) / 2 + y0, -.08); s.rotation.z = .1; g.add(s); }
  // Garnitur: Scheiben an den Rand, Zesten hängen, Kirsche und Olive im Drink
  let side = 1; const deepIn = lv + .01;
  for (const x of k.gar || []) { const [t, kind] = x.split(':'), px = side * R * .82, pz = .3 * R; let o;
    if (t === 'salt') { const m = mat('#ffffff', 1); for (let i = 0; i < 130; i++) { const a = -.3 + i / 130 * 3.7, s = mesh(new THREE.BoxGeometry(.022, .03, .022), m, Math.cos(a) * (R + .012), top - .02 + rnd(i) * .035, Math.sin(a) * (R + .012)); s.rotation.y = i; g.add(s); } continue; }
    if (t === 'wheel') { o = wheel(kind, k.glass === 'Longdrink' || k.glass === 'Flöte' ? .19 : .22); o.position.set(px, top + .05, pz); o.rotation.y = side * -.35; }
    if (t === 'zest') { o = zest(kind); o.position.set(side * (R + .02), top + .02, pz * .8); }
    if (t === 'mint' || t === 'basil') { o = t === 'mint' ? sprig('#3f8f3c', 7, .3, .2, .16) : sprig('#58a838', 5, .34, .27, 0); o.position.set(-side * R * .3, Math.max(lv, top - .08), .08); if (k.ice === 'crushed') o.position.y = top + .06; }
    if (t === 'rosemary') { const st = [[0, -.35, 0], [.02, .1, 0], [.09, .52, 0]]; o = group(tube(st, .012, mat('#7a6a45', .8))); for (let i = 0; i < 26; i++) { const t = i / 26, l = leaf(.15 * (1.1 - t * .4), .035, '#5f7f5a', 0, .8); l.position.set(.02 + t * .07, -.05 + t * .56, 0); l.rotation.order = 'YXZ'; l.rotation.y = i * 2.4; l.rotation.x = .75; o.add(l); } o.position.set(-side * R * .3, Math.max(lv, top - .1), .08); }
    if (t === 'raspberry') { o = raspberries(.085); o.position.set(-side * R * .25, lv - .03, R * .3); }
    if (t === 'strawberry' || t === 'chili') { const m = PFLANZEN3D[t]().children[0]; m.position.set(0, 0, 0); o = group(m); o.scale.setScalar(t === 'chili' ? .34 : .36); o.position.set(px, top + .04, pz); if (t === 'chili') o.rotation.z = side * -.5; }
    if (t === 'passion') { o = passionHalf(); o.scale.setScalar(.42); o.position.set(.04, lv + .03, .06); }
    if (t === 'cherry') { o = cherry(); if (k.ice || k.foam) o.position.set(-side * R * .3, lv + .07, R * .35); else o.position.set(-side * .1, lv + .03, .06); }
    if (t === 'olive') { const m = mat('#8a9a3a', .35), y = lv - .02; o = group(mesh(bumpy(.075, .01, 5, 1.25), m, -.05, y, .06), mesh(new THREE.SphereGeometry(.026, 10, 8), mat('#c4341c', .5), .04, y + .005, .06)); const s = mesh(new THREE.CylinderGeometry(.008, .008, .95, 8), mat('#c9a86a', .7), .12, y + .075, .06); s.rotation.z = -1.2; o.add(s); }
    if (t === 'beans') { o = group(); for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(.05, 16, 10), mat('#2b1409', .4), Math.sin(i * 2.09) * .075, lv + .03, Math.cos(i * 2.09) * .075 + .04); b.scale.set(.75, .5, 1.15); b.rotation.y = i * 2.09; o.add(b); } }
    if (t === 'ginger') { o = mesh(new THREE.BoxGeometry(.16, .2, .05), mat('#e6bd62', .7), px, top + .02, pz); o.rotation.set(0, -.3, .2); }
    if (t === 'celery') { o = tube([[.1, .2, 0], [.14, top, .04], [.2, top + .42, .05]], .05, mat('#a8c96a', .6)); const f = sprig('#6fa23c', 6, .22, .16, .2); f.position.set(.2, top + .4, .05); o.add(f); }
    if (t === 'pineapple') { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, .34, 1.1, 2.04); sh.lineTo(0, 0); o = group(mesh(new THREE.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false }), mat('#f4d35a', .6), 0, -.12)); const rind = mesh(new THREE.TorusGeometry(.34, .035, 8, 16, .94), mat('#a4702a', .8), 0, -.12, .03); rind.rotation.z = 1.1; o.add(rind); const f = sprig('#4c7f30', 5, .26, .07, 0); f.position.set(0, .22, .02); o.add(f); o.position.set(px, top + .02, pz); }
    if (o) { g.add(o); side = -side; } }
  return wrap(g);
}
