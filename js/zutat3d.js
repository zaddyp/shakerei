// 3D-Modelle für Zutaten. Alles aus einfachen Körpern, ohne Bilddateien. Stehen auf y = 0 und sind höchstens etwa 1,5 hoch.
import * as THREE from '../lib/three.module.min.js';
import { PFLANZEN3D } from './pflanzen3d.js';

export const mat = (color, roughness = .6, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...o });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.renderOrder = 4; return o; };
export const group = (...m) => { const g = new THREE.Group(); if (m.length) g.add(...m); return g; };
export const rnd = s => { s = Math.sin(s * 127.1) * 43758.5453; return s - Math.floor(s); }; // fester Zufall, damit jedes Bild gleich aussieht
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export function bumpy(r, amount, freq, sx = 1, sy = 1, sz = 1, seg = 48) { // Kugel mit unruhiger Oberfläche
  const g = new THREE.SphereGeometry(r, seg, seg >> 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, n = Math.sin(x * freq + 1.3) * Math.sin(y * freq * 1.1) * Math.sin(z * freq + .7), k = r * (1 + n * amount); p.setXYZ(i, x * k * sx, y * k * sy, z * k * sz); }
  g.computeVertexNormals(); return g;
}
export const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 24, r, 8), m);

/** Schnittfläche einer Zitrusfrucht */
export const citrusFace = (skin, flesh) => canvas(256, 256, (c, w) => { const m = w / 2; c.fillStyle = skin; c.fillRect(0, 0, w, w); c.fillStyle = '#fbf6df'; c.beginPath(); c.arc(m, m, m * .93, 0, 7); c.fill(); c.fillStyle = flesh; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, b = a + Math.PI * 2 / 9 - .09; c.beginPath(); c.moveTo(m + Math.cos((a + b) / 2) * 9, m + Math.sin((a + b) / 2) * 9); c.arc(m, m, m * .82, a + .04, b); c.closePath(); c.fill(); } });
function citrus(skin, flesh, nose) {
  const face = citrusFace(skin, flesh);
  const whole = mesh(bumpy(.46, .012, 26, nose ? 1.16 : 1, 1, 1), mat(skin, .5), -.3, .46, -.18);
  if (nose) { const n = mesh(new THREE.SphereGeometry(.12, 16, 12), mat(skin, .5), -.83, .47, -.18); n.scale.set(1.2, .8, .8); whole.userData.n = n; }
  const half = mesh(new THREE.SphereGeometry(.42, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(skin, .5)), cut = mesh(new THREE.CircleGeometry(.42, 48), mat('#fff', .4, { map: face })); cut.rotation.x = Math.PI / 2; cut.position.y = -.001; half.add(cut);
  const h = group(half); h.position.set(.36, .42, .32); h.rotation.set(-Math.PI / 2 + .22, 0, 0); return group(whole, h, ...(whole.userData.n ? [whole.userData.n] : []));
}
export function leaf(len, wide, color, jag, gloss) {
  const g = new THREE.PlaneGeometry(1, 1, 14, 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5, w = Math.sin(Math.PI * Math.min(1, t ** .8)) ** .75 * wide * (1 + jag * Math.abs(Math.sin(t * 30))); p.setXYZ(i, u * w / 2, t * len, Math.abs(u) * wide * .22 - (t ** 2) * len * .35 + Math.sin(t * 20) * .006); }
  g.computeVertexNormals(); const tex = canvas(64, 128, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(235,255,200,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); c.lineWidth = 1.4; for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, h - i * 14); c.lineTo(w / 2 + s * w / 2, h - i * 14 - 16); c.stroke(); } });
  return mesh(g, mat('#fff', gloss, { map: tex, side: THREE.DoubleSide }));
}
export function herb(color, wide, jag, gloss) {
  const g = group(); for (let s = 0; s < 3; s++) { const top = .95 + s * .12, dx = (s - 1) * .26; g.add(tube([[dx * .3, 0, 0], [dx * .7, top * .5, .02 * s], [dx * 1.4, top, 0]], .022, mat('#6f8f45', .7)));
    for (let k = 0; k < 4; k++) for (let e = 0; e < 2; e++) { const t = .35 + k * .21, l = leaf(.5 - k * .06, wide * (1 - k * .12), color, jag, gloss); l.position.set(dx * (.3 + t * 1.1), top * t, 0); l.rotation.order = 'YXZ'; l.rotation.y = k * 1.57 + e * Math.PI + s * .8 + .4; l.rotation.x = .95 - k * .22; g.add(l); } } return g;
}
function ginger() {
  const m = mat('#d3ab74', .85), g = group(), B = [[0, .34, 0, .34, 1.35, .9, 0], [-.48, .42, .02, .25, 1.2, 1, .5], [.46, .36, 0, .27, 1.25, .95, -.35], [-.15, .72, 0, .2, .9, 1.4, .15], [.3, .72, .02, .17, .85, 1.35, -.3], [-.62, .7, 0, .14, .85, 1.25, .4]];
  B.forEach(([x, y, z, r, sx, sy, a], i) => { const o = mesh(bumpy(r, .06, 11 + i, sx, sy, 1), m, x, y, z); o.rotation.z = a; g.add(o); for (let k = -1; k <= 1; k++) { const t = mesh(new THREE.TorusGeometry(r * .93, .007, 6, 40), mat('#a9824f', .9), x + Math.cos(a) * k * r * .45, y + Math.sin(a) * k * r * .45, z); t.rotation.y = Math.PI / 2; t.rotation.x = a; t.scale.set(1, sy * .97, 1); g.add(t); } });
  const c = mesh(new THREE.CylinderGeometry(.2, .2, .05, 32), mat('#f0d98a', .6), .72, .2, .32); c.rotation.x = 1.25; const s = mesh(new THREE.CylinderGeometry(.21, .21, .045, 32), m, .72, .2, .315); s.rotation.x = 1.25; g.add(c, s); g.position.y = -.02; return g;
}
function cucumber() {
  const skin = canvas(256, 64, (c, w, h) => { c.fillStyle = '#2f6a2c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#4a8a3b' : '#27591f'; c.fillRect(i * 16, 0, 7, h); } }), face = canvas(128, 128, (c, w) => { c.fillStyle = '#d6ebb0'; c.fillRect(0, 0, w, w); c.fillStyle = '#c2df96'; c.beginPath(); c.arc(64, 64, 40, 0, 7); c.fill(); c.fillStyle = '#f3f2cf'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.ellipse(64 + Math.cos(a) * 27, 64 + Math.sin(a) * 27, 8, 4, a, 0, 7); c.fill(); } });
  const b = mesh(new THREE.CapsuleGeometry(.24, 1.02, 12, 40), mat('#fff', .5, { map: skin }), 0, .3, -.2); b.rotation.z = Math.PI / 2 - .1; const g = group(b);
  for (let i = 0; i < 3; i++) { const s = mesh(new THREE.CylinderGeometry(.27, .27, .07, 40), [mat('#2f6a2c', .5), mat('#fff', .5, { map: face }), mat('#fff', .5, { map: face })], -.4 + i * .4, .25, .24 + i * .06); s.rotation.set(1.2, 0, -.15 + i * .15); g.add(s); } return g;
}
function egg() { const p = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; p.push(new THREE.Vector2(Math.sin(a) * .4 * (1 + .13 * Math.cos(a)), .52 - Math.cos(a) * .52)); } const e = mesh(new THREE.LatheGeometry(p, 56), mat('#f3e4d2', .55)), f = mesh(new THREE.LatheGeometry(p, 56), mat('#faf6ee', .5)); e.position.set(-.3, 0, -.1); f.rotation.z = 1.35; f.position.set(.72, .4, .25); f.scale.setScalar(.9); return group(e, f); }
export const box = (s, m, x, y, z, a) => { const o = mesh(new THREE.BoxGeometry(s, s, s), m, x, y, z); o.rotation.y = a; return o; };
const sugar = () => { const grain = canvas(128, 128, (c, w) => { c.fillStyle = '#f7f5f0'; c.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { c.fillStyle = rnd(i) > .5 ? '#fff' : '#dedad0'; c.fillRect(rnd(i + .3) * w, rnd(i + .7) * w, 2, 2); } }), m = mat('#fff', .9, { map: grain }); return group(box(.4, m, -.34, .2, .05, .3), box(.4, m, .22, .2, .18, -.25), box(.4, m, .1, .2, -.38, .6), box(.4, m, -.08, .6, .02, .15)); };
export const iceMat = soft => { const m = iceShader(); if (soft) m.fragmentShader = m.fragmentShader.replace("smoothstep(.8,1.,max(e.x,e.y))", ".12"); return m; };
const iceShader = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 n,v;varying vec2 q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;q=uv;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;varying vec2 q;void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),1.6);vec2 e=abs(q-.5)*2.;float r=smoothstep(.8,1.,max(e.x,e.y));float c=smoothstep(.55,.0,length(q-.5))*.2;vec3 k=mix(vec3(.72,.88,.95),vec3(1.),r*.8+.25*N.y+c);gl_FragColor=vec4(k,clamp(.24+f*.35+r*.45+c,0.,.92));}' });
/** Ein Stück Eis: kugel, stange, cracked oder nugget */
export function eisStueck(art, m, i = 0, s = 1) {
  const o = art === 'kugel' ? mesh(new THREE.SphereGeometry(.31 * s, 48, 32), m) : art === 'stange' ? mesh(new THREE.BoxGeometry(.3 * s, 1.1 * s, .3 * s), m) : art === 'nugget' ? mesh(new THREE.CapsuleGeometry(.05 * s, .05 * s, 6, 14), m) : mesh(new THREE.DodecahedronGeometry(.15 * s, 0), m);
  if (art === 'cracked') o.scale.set(.8 + rnd(i) * .5, .65 + rnd(i + .4) * .4, .8 + rnd(i + .7) * .4); if (art === 'cracked' || art === 'nugget') o.rotation.set(rnd(i + .2) * 3, rnd(i + .5) * 3, rnd(i + .9) * 3); o.renderOrder = 2; return o;
}
function ice() { // helle Kanten, durchsichtige Flächen
  const m = iceMat();
  const g = group(); [[-.36, .27, .08, .35, .54], [.28, .26, .2, -.3, .52], [-.02, .77, .05, .1, .5]].forEach(([x, y, z, a, s]) => g.add(box(s, m, x, y, z, a))); return g;
}
function bowl(fill, heap) { const p = [[.12, 0], [.34, .03], [.52, .22], [.6, .46], [.565, .46], [.48, .24], [.3, .1], [0, .08]].map(a => new THREE.Vector2(...a)), h = [[.56, .4], [.42, .5], [.2, .62], [0, .66]].map(a => new THREE.Vector2(a[0], .4 + (a[1] - .4) * heap)); return group(mesh(new THREE.LatheGeometry(p, 56), mat('#2f5f66', .35, { side: THREE.DoubleSide })), mesh(new THREE.LatheGeometry(h, 56), mat(fill, .95, { side: THREE.DoubleSide }))); }
const cherries = () => { const m = mat('#7a0f1f', .22), s = mat('#5d7a35', .7); return group(mesh(bumpy(.33, .01, 5, 1, .95, 1), m, -.36, .32, .06), mesh(bumpy(.33, .01, 5, 1, .95, 1), m, .36, .32, 0), tube([[-.36, .6, .06], [-.25, .95, .03], [.08, 1.35, 0]], .018, s), tube([[.36, .6, 0], [.33, .95, 0], [.08, 1.35, 0]], .018, s)); };
const olives = () => { const g = group(), m = mat('#8a9a3a', .35), r = mat('#c4341c', .5); [-.5, 0, .5].forEach(x => { const o = mesh(bumpy(.24, .01, 5, 1.18, 1, 1), m, x, .34, 0); g.add(o); const d = mesh(new THREE.SphereGeometry(.085, 16, 12), r, x + .06, .36, .2); g.add(d); }); const s = mesh(new THREE.CylinderGeometry(.018, .018, 1.9, 10), mat('#d8b98a', .7), 0, .34, -.02); s.rotation.z = Math.PI / 2; g.add(s); g.rotation.z = .12; g.position.y = .1; return g; };
function coconut() { const hair = canvas(256, 128, (c, w, h) => { c.fillStyle = '#6b4426'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.strokeStyle = rnd(i) > .5 ? '#8a5c35' : '#4b2d17'; c.beginPath(); const x = rnd(i + .2) * w, y = rnd(i + .4) * h; c.moveTo(x, y); c.lineTo(x + 3, y + 14); c.stroke(); } }), m = mat('#fff', .95, { map: hair }); const w = mesh(bumpy(.48, .03, 9), m, -.34, .48, -.24), h = group(mesh(new THREE.SphereGeometry(.46, 40, 20, 0, 6.2832, 0, Math.PI / 2), m), mesh(new THREE.RingGeometry(.3, .455, 48), mat('#fdfaf3', .5, { side: THREE.DoubleSide })), mesh(new THREE.SphereGeometry(.3, 32, 16, 0, 6.2832, 0, Math.PI / 2), mat('#f3eee2', .5, { side: THREE.DoubleSide }))); h.children[1].rotation.x = Math.PI / 2; h.children[1].position.y = -.002; h.position.set(.36, .46, .28); h.rotation.x = -Math.PI / 2 + .3; return group(w, h); }
function cup(tall) { const H = tall ? .95 : .62, R = tall ? .4 : .42, c = mat('#fbfaf6', .25, { side: THREE.DoubleSide }), p = [[.2, .06], [R * .82, .12], [R, H * .55], [R * 1.05, H], [R * .99, H], [R * .93, H * .55], [.2, .14], [0, .14]].map(a => new THREE.Vector2(...a)), s = [[.25, 0], [.62, .06], [.66, .09], [.3, .06], [0, .06]].map(a => new THREE.Vector2(...a)); const crema = canvas(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, tall ? '#3a2114' : '#c58a4c'); g.addColorStop(.75, tall ? '#2c180e' : '#a86a33'); g.addColorStop(1, '#4b2a16'); x.fillStyle = g; x.fillRect(0, 0, w, w); }); const f = mesh(new THREE.CircleGeometry(R * .99, 48), mat('#fff', .35, { map: crema }), 0, H * .86, 0); f.rotation.x = -Math.PI / 2; const h = mesh(new THREE.TorusGeometry(H * .24, .045, 12, 32), c, R + .1, H * .55, 0); const g = group(mesh(new THREE.LatheGeometry(p, 56), c), mesh(new THREE.LatheGeometry(s, 56), c), f, h); g.rotation.x = .28; g.position.y = .12; return g; }

const FRUIT = { cranberry: () => { const g = group(), m = mat('#a30f25', .25); [[-.42, .2, .1], [0, .2, .25], [.42, .2, .08], [-.2, .2, -.2], [.22, .2, -.2], [-.2, .5, .02], [.2, .5, .04], [0, .77, 0]].forEach(([x, y, z], i) => g.add(mesh(bumpy(.21, .02, 6 + i), m, x, y, z))); return g; },
  pineapple: () => { const sk = canvas(256, 256, (c, w) => { c.fillStyle = '#d99a2b'; c.fillRect(0, 0, w, w); c.lineWidth = 5; c.strokeStyle = '#8a5a17'; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.moveTo(i * 32 + 256, 0); c.lineTo(i * 32, 256); c.stroke(); } }); const b = mesh(bumpy(.42, .015, 22, 1, 1.28, 1), mat('#fff', .7, { map: sk }), 0, .54, 0), g = group(b); for (let i = 0; i < 16; i++) { const l = leaf(.62 - (i % 4) * .08, .13, '#4d7f38', 0, .6); l.position.set(0, 1.0, 0); l.rotation.order = 'YXZ'; l.rotation.y = i * 2.4; l.rotation.x = .75 - Math.floor(i / 4) * .2; g.add(l); } return g; },
  tomato: () => { const g = group(mesh(bumpy(.55, .02, 4, 1.08, .86, 1.05), mat('#d4281c', .25), 0, .48, 0)); for (let i = 0; i < 5; i++) { const l = leaf(.36, .1, '#4c7f30', 0, .7); l.position.y = .93; l.rotation.order = 'YXZ'; l.rotation.y = i * 1.257; l.rotation.x = 1.35; g.add(l); } g.add(tube([[0, .92, 0], [.03, 1.02, 0], [.07, 1.12, 0]], .025, mat('#4c7f30', .7))); return g; } };

// Beeren, Apfel, Pfirsich, Passionsfrucht
export const berry = (x, y, z, r, m) => { const g = group(); for (let i = 0; i < 34; i++) { const t = Math.acos(1 - 2 * (i + .5) / 34), a = i * 2.4; g.add(mesh(new THREE.SphereGeometry(r * .3, 12, 10), m, Math.sin(t) * Math.cos(a) * r * .8, Math.cos(t) * r, Math.sin(t) * Math.sin(a) * r * .8)); } g.position.set(x, y, z); return g; };
export const raspberries = (r = .3) => { const m = mat('#c21a45', .4); return group(berry(-r * 1.15, r, 0, r, m), berry(r * 1.05, r, r * .3, r, m), berry(0, r * 2.35, 0, r * .95, m)); };
export const passionHalf = () => { const face = canvas(128, 128, (c, w) => { c.fillStyle = '#f2e6c4'; c.fillRect(0, 0, w, w); c.fillStyle = '#e8a21f'; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.fill(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * 8.6; c.fillStyle = '#2a1a10'; c.beginPath(); c.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 5, 3.4, a, 0, 7); c.fill(); } }), skin = mat('#5a2340', .5), h = group(mesh(new THREE.SphereGeometry(.42, 40, 20, 0, 6.2832, Math.PI / 2, Math.PI / 2), skin), mesh(new THREE.CircleGeometry(.415, 48), mat('#fff', .3, { map: face }))); h.children[1].rotation.x = -Math.PI / 2; return h; };
const passion = () => { const h = passionHalf(); h.position.set(.4, .4, .2); h.rotation.x = .75; return group(mesh(bumpy(.42, .012, 6), mat('#5a2340', .5), -.4, .42, -.15), h); };
const orchard = (color, squash, cleft) => () => { const g = group(mesh(bumpy(.55, .015, 5, 1.02, squash, 1), mat(color, cleft ? .8 : .28), 0, .52, 0), tube([[0, .95, 0], [.03, 1.1, 0], [.08, 1.2, 0]], .024, mat('#5b3d22', .8))), l = leaf(.4, .2, '#4c7f30', 0, .6); l.position.set(.04, 1.06, 0); l.rotation.z = -1.1; g.add(l); return g; };

const MODELS = {
  grapefruit: () => citrus('#f0a35a', '#ea6a5a'), raspberry: () => raspberries(), rosemary: () => herb('#5f7f5a', .09, 0, .8), apple: orchard('#c8322a', .9), 'peach-puree': orchard('#f0a45c', .95, 1), 'passion-puree': passion, tea: () => cup(true),
  lime: () => citrus('#5f9c2c', '#c5dc7a'), lemon: () => citrus('#f2cf2b', '#f9ea93', true), orange: () => citrus('#ef8a1d', '#f8b04a'), 'orange-juice': () => citrus('#ef8a1d', '#f8b04a'), 'grapefruit-soda': () => citrus('#f0a35a', '#ea6a5a'),
  mint: () => herb('#3f8f3c', .34, .16, .75), basil: () => herb('#58a838', .62, 0, .34), ginger, cucumber, 'egg-white': egg, sugar, ice, salt: () => bowl('#ffffff', 1), cherries, olives, 'coconut-cream': coconut, espresso: () => cup(false), coffee: () => cup(true), ...FRUIT, ...PFLANZEN3D,
};
export const hasModel = id => id in MODELS;
/** Textur samt Zeichenfläche freigeben. Auf dem iPhone ist der Speicher für Zeichenflächen knapp, danach blieben Bilder leer. */
export const freeTex = t => { if (!t) return; t.dispose(); const c = t.image; if (c?.getContext) c.width = c.height = 0; };
/** Fasst ein Modell für die Kamera ein: mittig, mit Höhe und Breite in userData. */
export function wrap(o) { const g = new THREE.Group(); g.add(o); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()); o.position.x -= c.x; o.position.z -= c.z; g.userData.h = b.max.y - Math.min(0, b.min.y); g.userData.w = b.max.x - b.min.x; g.userData.fill = () => {}; g.userData.dispose = () => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { freeTex(m.map); freeTex(m.alphaMap); m.dispose(); } } }); return g; }
export const buildZutat = id => wrap(MODELS[id]());

// Was in eine Flasche oder ein Glas gehört, zeichnet die Flaschen-Engine: [Form, Inhalt, Etikett, Verschluss, Glas]
const BOTTLED = {
  soda: ['soda', '#dfeaea', '#cfe3ee', '#2c5d86'], tonic: ['soda', '#e6eeda', '#f2df5a', '#c0a060'], 'ginger-beer': ['soda', '#e2c58a', '#f1e6cd', '#7a5a34', '#5b3414'], 'tonic-indian': ['soda', '#eaf1e2', '#f2df5a', '#c0a060'], 'tonic-dry': ['soda', '#eef3f0', '#e9edf0', '#7f8a92'], 'tonic-mediterranean': ['soda', '#e6efe8', '#a9cfe0', '#2c6d8c'], 'tonic-elderflower': ['soda', '#eef0d2', '#dfe8b4', '#6f9440'], 'tonic-cucumber': ['soda', '#dcecd2', '#8fc08a', '#2f6b45'], 'tonic-citrus': ['soda', '#f4efc4', '#f6d35c', '#d98a1e'], 'tonic-pink': ['soda', '#f2b8bf', '#f7dbe0', '#c2486a'], 'bitter-lemon': ['soda', '#eee9a8', '#f3e36a', '#2f6b45'], cola: ['soda', '#2a120a', '#d8323a', '#d8323a'],
  lemonade: ['soda', '#f1efc4', '#f6f2c8', '#e0b92c'], 'ginger-ale': ['soda', '#e3b765', '#f0e2b8', '#3f7a4a'], 'aperitif-0': ['soda', '#e2521f', '#f8e3d0', '#e2521f'], 'sparkling-0': ['wine', '#efe0a0', '#f3efe2', '#c0a060', '#3f5a34'], 'raspberry-syrup': ['soda', '#a8123c', '#f7dbe0', '#8c1f3c'], 'vanilla-syrup': ['soda', '#ead9a6', '#f7eed2', '#8a6236'],
  'sugar-syrup': ['soda', '#f3ecd6', '#f4f1ea', '#c0a060'], 'honey-syrup': ['jar', '#d9962e', '#f6e9c8', '#c0a060'], 'honey-ginger': ['jar', '#c9882a', '#efe0bd', '#8a6236'], agave: ['soda', '#c98a3a', '#dfe8c4', '#2f6b45'], orgeat: ['soda', '#f2e8d4', '#efe0bd', '#8a6236'], grenadine: ['soda', '#b3122a', '#f6d9d4', '#8c1f28'], 'elder-syrup': ['soda', '#efe19a', '#eef0dc', '#2f6b45'],
  cream: ['milk', '#fbf6ea', '#dcecf5', '#2c5d86', '#f0ede6'], tabasco: ['bitters', '#c4261c', '#f4efdf', '#b3222b'], worcester: ['bitters', '#3a1a0c', '#f0b765', '#1b1d22', '#5b3414'],
};
export const bottled = id => { const b = BOTTLED[id]; return b && { shape: b[0], liquid: b[1], label: b[2], cap: b[3], glass: b[4] || '#e4efee' }; };
