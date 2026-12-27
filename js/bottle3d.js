// 3D-Flaschen. Jede Form ist ein Profil (Radius, Höhe); Glas, Inhalt und Etikett entstehen daraus.
// Die Füllhöhe wird über das Volumen des Profils berechnet, nicht linear über die Höhe.
import * as THREE from '../lib/three.module.min.js';
import { buildZutat, hasModel, bottled } from './zutat3d.js';

// pts: [Radius, Höhe, Rundung]; n: 2 = rund, grösser = eckiger; d: Tiefe im Verhältnis zur Breite
// label: [von, bis, halber Winkel in Grad]; cap: [Radius, Höhe]; full: Füllhöhe einer vollen Flasche
const S = {
  round: { n: 2, d: 1, pts: [[.46, 0, .05], [.46, 1.62, .3], [.17, 2.14, .16], [.155, 2.62, 0]], label: [.35, 1.35, 62], cap: [.175, .3], full: 2.28 },
  tall: { n: 2, d: 1, pts: [[.36, 0, .05], [.38, 1.95, .28], [.14, 2.4, .14], [.135, 2.86, 0]], label: [.45, 1.55, 62], cap: [.155, .3], full: 2.5 },
  square: { n: 7, d: 1, pts: [[.42, 0, .04], [.42, 1.68, .16], [.17, 1.98, .1], [.16, 2.45, 0]], label: [.32, 1.42, 40], cap: [.185, .3], full: 2.12 },
  squat: { n: 2, d: 1, pts: [[.55, 0, .09], [.57, 1.12, .34], [.17, 1.62, .13], [.165, 1.98, 0]], label: [.28, .98, 56], cap: [.215, .32], full: 1.72 },
  shoulder: { n: 2, d: 1, pts: [[.42, 0, .05], [.48, 1.6, .2], [.17, 1.88, .1], [.16, 2.4, 0]], label: [.38, 1.3, 60], cap: [.18, .3], full: 2.02 },
  flask: { n: 2.6, d: .62, pts: [[.44, 0, .06], [.62, .62, .5], [.5, 1.42, .4], [.16, 1.82, .14], [.15, 2.32, 0]], label: [.38, 1.16, 44], cap: [.175, .3], full: 1.96 },
  aperitivo: { n: 2, d: 1, pts: [[.45, 0, .05], [.41, 1.3, .3], [.33, 1.75, .3], [.15, 2.4, .2], [.145, 2.72, 0]], label: [.35, 1.18, 62], cap: [.165, .26], full: 2.36 },
  wine: { n: 2, d: 1, pts: [[.43, 0, .04], [.43, 1.62, .24], [.17, 2.02, .14], [.15, 2.72, 0]], label: [.38, 1.32, 62], cap: [.165, .34], full: 2.3 },
  cube: { n: 6, d: .84, pts: [[.55, 0, .05], [.55, 1.18, .14], [.17, 1.4, .08], [.165, 1.76, 0]], label: [.26, .98, 40], cap: [.22, .3], full: 1.5 },
  bitters: { n: 2, d: 1, pts: [[.27, 0, .03], [.27, 1.0, .16], [.1, 1.26, .08], [.095, 1.5, 0]], label: [.12, .96, 72], cap: [.125, .2], full: 1.3 },
  soda: { n: 2, d: 1, pts: [[.27, 0, .05], [.27, .82, .22], [.11, 1.2, .1], [.1, 1.5, 0]], label: [.2, .72, 66], cap: [.135, .09], full: 1.32 },
  jar: { n: 2, d: 1, pts: [[.42, 0, .07], [.42, .8, .12], [.36, .9, 0]], label: [.18, .66, 50], cap: [.4, .2], full: .84 },
  milk: { n: 2, d: 1, pts: [[.33, 0, .06], [.33, .95, .3], [.19, 1.3, .12], [.21, 1.5, 0]], label: [.25, .8, 50], cap: [.23, .1], full: 1.4 },
};
const WALL = .035, BASE = .07, SEG = 96;
const HALF_W = .78, VIEW_H = 3.42; // Bildausschnitt, für alle Formen gleich, damit Grössen vergleichbar bleiben

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function profile(def) { // Ecken abrunden
  const p = def.pts, out = [[p[0][0] - p[0][2], 0]];
  const all = [[0, 0, 0], ...p];
  for (let i = 1; i < all.length; i++) {
    const [r, y, f] = all[i], a = all[i - 1], b = all[i + 1];
    if (!b || !f) { out.push([r, y]); continue; }
    const la = Math.hypot(r - a[0], y - a[1]), lb = Math.hypot(b[0] - r, b[1] - y), k = Math.min(f, la * .5, lb * .5);
    const A = [r + (a[0] - r) * k / la, y + (a[1] - y) * k / la], B = [r + (b[0] - r) * k / lb, y + (b[1] - y) * k / lb];
    for (let j = 0; j <= 10; j++) { const t = j / 10, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * r + t * t * B[0], u * u * A[1] + 2 * u * t * y + t * t * B[1]]); }
  }
  return out;
}

// Umriss aus einem Foto (js/foto.js): Radien in Promille der Höhe, Verschlusshöhe, Lage des Etiketts.
// Die Grösse folgt aus dem Inhalt, damit eine 50-cl-Flasche neben einer 70er wirklich kleiner ist.
export const CUTS = [['rund', 'Rund'], ['eckig', 'Eckig'], ['flach', 'Flach']];
function fromPhoto(f, size, cut) {
  const [n, d] = { eckig: [6, .95], flach: [2.8, .6] }[cut] || [2, 1], N = f.p.length - 1, c = f.c / 1000, body = Math.max(...f.p) / 1000;
  let v = 0; for (const r of f.p) v += Math.PI * (r / 1000) ** 2 / N; v *= d * (n > 4 ? 1.15 : 1);
  const h = clamp(Math.cbrt((size || 700) / 700 * 1.02 / v), .75, Math.min(3.22, .76 / body));
  const raw = f.p.map((r, i) => [r / 1000 * h, i / N * h]).filter(q => q[1] <= (1 - c) * h + 1e-6), pr = [[raw[0][0] * .86, 0]];
  for (let i = 0; i < raw.length; i++) { const a = raw[Math.max(0, i - 1)], b = raw[i], e = raw[Math.min(raw.length - 1, i + 1)]; pr.push([i ? (a[0] + 2 * b[0] + e[0]) / 4 : Math.max(b[0], e[0] * .97), i ? b[1] : h * .012]); }
  const top = pr.at(-1), capR = Math.max(...f.p.slice(Math.ceil((1 - c) * N))) / 1000 * h, neck = Math.min(top[0], capR);
  pr.push([neck * .94, (1 - c) * h + .06]); const li = 1 - c, fullY = clamp(li - .07, .5, .93) * h;
  return { n, d, pr, pts: [[body * h, 0, 0], [neck * .94, 0, 0]], label: [f.l[0] / 1000 * h, Math.min(f.l[1] / 1000, li - .03) * h, Math.asin(Math.min(.97, f.l[2] / 100)) * 180 / Math.PI], cap: [capR + .004, c * h, true], full: fullY, own: true };
}
const shapes = {};
function shape(key) {
  const b = typeof key === 'object' ? key : { shape: key }, own = b.form?.p?.length > 8; key = own ? JSON.stringify([b.form, b.size, b.cut]) : b.shape;
  if (shapes[key]) return shapes[key];
  const def = own ? fromPhoto(b.form, b.size, b.cut) : S[key] || S.round, pr = def.pr || profile(def), rmax = Math.max(...pr.map(p => p[0])), rmin = def.pts.at(-1)[0];
  const at = y => { for (let i = 1; i < pr.length; i++) if (pr[i][1] >= y) { const [a, b] = [pr[i - 1], pr[i]]; const t = (y - a[1]) / (b[1] - a[1] || 1); return lerp(a[0], b[0], clamp(t, 0, 1)); } return pr.at(-1)[0]; };
  const body = r => { const t = clamp((r - rmin) / (rmax - rmin) * 1.5, 0, 1); return t * t * (3 - 2 * t); };
  const point = (r, y, a) => { const k = body(r), n = lerp(2, def.n, k), c = Math.sin(a), s = Math.cos(a); const f = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n); return [r * f * c, y, r * f * s * lerp(1, def.d, k)]; };
  // Volumentabelle des Innenraums
  const N = 240, y0 = BASE, vol = [0]; let v = 0;
  const area = y => { const r = Math.max(.02, at(y) - WALL); let A = 0, p = point(r, y, 0); for (let j = 1; j <= 24; j++) { const q = point(r, y, j / 24 * Math.PI * 2); A += p[2] * q[0] - q[2] * p[0]; p = q; } return Math.abs(A) / 2; };
  for (let i = 1; i <= N; i++) { v += area(lerp(y0, def.full, (i - .5) / N)); vol.push(v); }
  const level = f => { f = clamp(f, 0, 1) * v; let i = 1; while (i < N && vol[i] < f) i++; const t = (f - vol[i - 1]) / (vol[i] - vol[i - 1] || 1); return lerp(y0, def.full, (i - 1 + clamp(t, 0, 1)) / N); };
  return shapes[key] = { def, pr, at, point, level, top: pr.at(-1)[1] };
}
export const levelY = (key, f) => shape(key).level(f);

function skin(sh, prof, capTop) { // rundum geschlossene Haut, Boden zu, Deckel optional
  const pos = [], idx = []; const M = prof.length;
  for (const [r, y] of prof) for (let j = 0; j < SEG; j++) pos.push(...sh.point(r, y, j / SEG * Math.PI * 2));
  for (let i = 0; i < M - 1; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + (j + 1) % SEG, c = a + SEG, d = b + SEG; idx.push(a, b, d, a, d, c); }
  const lid = (ring, y, up) => { const start = pos.length / 3; for (let j = 0; j < SEG; j++) pos.push(pos[(ring * SEG + j) * 3], y, pos[(ring * SEG + j) * 3 + 2]); const c = pos.length / 3; pos.push(0, y, 0); for (let j = 0; j < SEG; j++) up ? idx.push(start + j, start + (j + 1) % SEG, c) : idx.push(start + (j + 1) % SEG, start + j, c); };
  lid(0, prof[0][1], false); if (capTop) lid(M - 1, prof[M - 1][1], true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function liquidGeo(sh, f) {
  const y1 = sh.level(f), pr = []; const M = 44;
  for (let i = 0; i <= M; i++) { const y = lerp(BASE, y1, i / M); pr.push([Math.max(.02, sh.at(y) - WALL), y]); }
  return skin(sh, pr, true);
}
function labelGeo(sh, sine) {
  const [a, b, deg] = sh.def.label, A = deg * Math.PI / 180, U = 40, V = 14, pos = [], uv = [], idx = [];
  for (let i = 0; i <= V; i++) for (let j = 0; j <= U; j++) { const y = lerp(a, b, i / V); pos.push(...sh.point(sh.at(y) + .008, y, lerp(-A, A, j / U))); uv.push(sine ? Math.sin(lerp(-A, A, j / U)) / Math.sin(A) / 2 + .5 : j / U, i / V); }
  for (let i = 0; i < V; i++) for (let j = 0; j < U; j++) { const p = i * (U + 1) + j; idx.push(p, p + 1, p + U + 2, p, p + U + 2, p + U + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const w = sh.point(sh.at((a + b) / 2), 0, A)[0] * 2 * (sh.def.n > 4 || sine ? 1 : 1.15); return { g, ratio: w / (b - a) };
}

const VERT = 'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}';
const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const srgb = c => { const k = new THREE.Color(c); k.convertLinearToSRGB(); return k; };
const lum = c => { const k = srgb(c); return .3 * k.r + .59 * k.g + .11 * k.b; };
function glassMat(color, back) {
  const l = lum(color), clear = l > .75;
  return new THREE.ShaderMaterial({ ...blend, side: back ? THREE.BackSide : THREE.FrontSide,
    uniforms: { c: { value: srgb(color) }, a: { value: back ? (clear ? .1 : .5) : (clear ? .06 : l < .2 ? .5 : .34) }, hl: { value: back ? .12 : 1 } }, vertexShader: VERT,
    fragmentShader: `varying vec3 n,v;varying float y;uniform vec3 c;uniform float a,hl;
      float box(float x,float a,float b){return smoothstep(a,a+.07,x)*(1.-smoothstep(b-.07,b,x));}
      void main(){vec3 N=normalize(n),V=normalize(v);if(!gl_FrontFacing)N=-N;float f=pow(1.-abs(dot(N,V)),2.2);vec3 R=reflect(-V,N);
      float s=box(R.x,-.96,-.7)*box(R.y,-.6,.62)*.62+box(R.x,.74,.9)*box(R.y,-.6,.55)*.3;s=s*hl;
      float al=clamp(a+f*.62,0.,.94);vec3 k=mix(c,c*.42,f);gl_FragColor=vec4(k*al+vec3(s),clamp(al+s,0.,1.));}` });
}
function liquidMat(color) {
  const k = new THREE.Color(color), h = {}; k.getHSL(h, THREE.SRGBColorSpace); const water = h.l > .85 && h.s < .35;
  return new THREE.ShaderMaterial({ ...blend, side: THREE.FrontSide, uniforms: { c: { value: srgb(color) }, a: { value: water ? .34 : .93 } }, vertexShader: VERT,
    fragmentShader: `varying vec3 n,v;varying float y;uniform vec3 c;uniform float a;
      void main(){vec3 N=normalize(n),V=normalize(v);float d=abs(dot(N,V));vec3 k=mix(c*.5,c*1.12,smoothstep(0.,.9,d));k+=c*.22*smoothstep(.7,0.,y);
      float top=smoothstep(.8,.98,N.y);k=mix(k,min(c*1.25+.14,1.),top);float al=mix(min(a+.25,.96),a,smoothstep(.0,.6,d));al=mix(al,min(1.,a+.3),top);gl_FragColor=vec4(clamp(k,0.,1.)*al,al);}` });
}

function drawLabel(b, ratio, photo) {
  const W = 512, H = Math.round(clamp(W / ratio, 256, 900)), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  if (photo) { const k = Math.max(W / photo.width, H / photo.height); x.drawImage(photo, (W - photo.width * k) / 2, (H - photo.height * k) / 2, photo.width * k, photo.height * k); return c; }
  const bg = b.label || '#f1ead6', ink = lum(bg) > .5 ? '#1d1a17' : '#f6f0e2', acc = b.cap && Math.abs(lum(b.cap) - lum(bg)) > .22 ? b.cap : ink;
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = acc; x.lineWidth = 7; x.strokeRect(20, 20, W - 40, H - 40); x.lineWidth = 2; x.strokeRect(34, 34, W - 68, H - 68);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  const words = String(b.name || '').split(/\s+/); let size = 92, lines;
  for (; size > 26; size -= 4) { x.font = `700 ${size}px Georgia,"Times New Roman",serif`; lines = []; let l = ''; for (const w of words) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > W - 110 && l) { lines.push(l); l = w; } else l = t; } lines.push(l); if (lines.length * size * 1.08 < H * .56 && lines.every(t => x.measureText(t).width <= W - 100)) break; }
  const y0 = H * .45 - (lines.length - 1) * size * .54; lines.forEach((t, i) => x.fillText(t, W / 2, y0 + i * size * 1.08));
  x.fillStyle = acc; x.fillRect(W / 2 - 50, H * .76, 100, 5); x.fillStyle = ink; x.font = '500 34px Georgia,serif';
  x.fillText([b.size > 1 ? (b.size / 10).toLocaleString('de-CH') + ' cl' : '', b.abv ? b.abv.toLocaleString('de-CH') + ' %' : ''].filter(Boolean).join('  ·  '), W / 2, H * .85); return c;
}

const photos = new Map(); // URL -> Bild | null
export function loadPhoto(url) {
  if (!url) return Promise.resolve(null);
  if (photos.has(url)) return Promise.resolve(photos.get(url));
  return new Promise(res => { const i = new Image(); i.onload = () => { photos.set(url, i); res(i); }; i.onerror = () => { photos.set(url, null); res(null); }; i.src = url; });
}

/** Baut die Flasche als THREE.Group. group.userData.fill(anteil) setzt den Stand. */
function build(b, photo) {
  const sh = shape(b), g = new THREE.Group(), add = (geo, mat, order) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = order; g.add(m); return m; };
  const glass = skin(sh, sh.pr, false);
  add(glass, glassMat(b.glass || '#e4efee', true), 1);
  const liq = add(new THREE.BufferGeometry(), liquidMat(b.liquid || '#d9962e'), 2);
  const front = add(glass, glassMat(b.glass || '#e4efee', false), 3);
  const { g: lg, ratio } = labelGeo(sh, !!photo); let tex, lm;
  const mkTex = p => { const t = new THREE.CanvasTexture(drawLabel(b, ratio, p)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  tex = mkTex(photo); lm = add(lg, new THREE.MeshStandardMaterial({ map: tex, roughness: .75, side: THREE.DoubleSide }), 4);
  lm.material.transparent = true; // hinter dem Inhalt nicht vordrängeln, aber nach dem Glas zeichnen
  const [cr, ch] = sh.def.cap, cm = new THREE.MeshStandardMaterial({ color: b.cap || '#1b1d22', roughness: .42, metalness: .15 });
  const cp = [[0, 0], [cr, 0], [cr, ch - .03], [cr - .03, ch], [0, ch]].map(p => new THREE.Vector2(...p));
  const cap = add(new THREE.LatheGeometry(cp, 48), cm, 5); cap.geometry.computeVertexNormals(); cap.position.y = sh.top - .1;
  const ring = add(new THREE.CylinderGeometry(cr + .006, cr + .006, .035, 48), new THREE.MeshStandardMaterial({ color: '#c9b083', roughness: .35, metalness: .3 }), 5); ring.position.y = sh.top - .1 + .05;
  g.userData.fill = f => { liq.geometry.dispose(); liq.visible = f > .002; if (liq.visible) liq.geometry = liquidGeo(sh, f); };
  g.userData.fill(clamp((b.ml ?? 0) / (b.size || 700), 0, 1));
  g.userData.dispose = () => { g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); };
  void front; return g;
}
function world() {
  const s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#ffffff', '#8a7d70', 1.7)); const k = new THREE.DirectionalLight('#fff6e8', 2.1); k.position.set(-2.5, 3, 4); s.add(k);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20); return { s, cam };
}
function frame(cam, w, h, viewH, t = .075, off = .1) { const half = viewH / 2, hw = half * w / h; Object.assign(cam, { left: -hw, right: hw, top: half, bottom: -half }); const cy = viewH / 2 - off; cam.position.set(0, cy + 8 * Math.sin(t), 8 * Math.cos(t)); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
function renderer(canvas) { const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !canvas }); r.setClearColor(0, 0); return r; }

// ---------- Vorschaubilder ----------
const BLANK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="6" r="3" fill="#8fb59c"/></svg>');
let T3 = null, failed = false; const cache = new Map(), queue = []; let busy = false;
const TW = 176, TH = Math.round(TW * VIEW_H / (HALF_W * 2));
const keyOf = b => JSON.stringify([b.zutat, b.shape, b.form, b.cut, b.glass, b.liquid, b.label, b.cap, b.name, b.abv, b.size, b.photo, Math.round(clamp((b.ml ?? 0) / (b.size || 700), 0, 1) * 200)]);
const ZW = 200, zview = g => Math.max(1.35, g.userData.h + .5, g.userData.w * 1.12);
function draw(b, photo) {
  if (!failed && !T3) try { const r = renderer(); r.setSize(TW, TH, false); T3 = { r, ...world() }; frame(T3.cam, TW, TH, VIEW_H); } catch (e) { failed = true; console.warn('WebGL nicht verfügbar', e); }
  if (failed) return b.zutat && hasModel(b.zutat) ? BLANK : flat(b);
  const z = b.zutat && hasModel(b.zutat), g = z ? buildZutat(b.zutat) : build(b, photo), sq = z; g.rotation.y = z ? .25 : -.16; T3.s.add(g);
  try { const w = sq ? ZW : TW, h = sq ? ZW : TH; T3.r.setSize(w, h, false); frame(T3.cam, w, h, z ? zview(g) : VIEW_H, z ? .3 : .075, z ? .24 : .1); T3.r.render(T3.s, T3.cam); return T3.r.domElement.toDataURL('image/png'); } catch (e) { console.warn(e); return b.zutat && hasModel(b.zutat) ? BLANK : flat(b); } finally { T3.s.remove(g); g.userData.dispose(); }
}
/** Bild einer Zutat: eigenes Modell, sonst eine neutrale Flasche mit dem Namen der Zutat. */
export function zutatLook(i, liquid, shapeOf) {
  if (hasModel(i.id)) return { id: i.id, zutat: i.id, name: i.l };
  const b = bottled(i.id); if (b) return { ...b, zutat: i.id, name: i.l, ml: .92, size: 1 };
  const g = { spirit: 'round', liqueur: 'flask', bitter: 'aperitivo', wine: 'wine', mixer: 'soda', sweet: 'soda' }[i.g] || 'jar';
  return { zutat: i.id, name: i.l, shape: shapeOf || g, glass: '#e4efee', liquid, label: '#f1ead6', cap: '#1b1d22', ml: .9, size: 1 };
}
/** Füllt <img> mit dem 3D-Render; gerechnet wird häppchenweise, damit die Liste flüssig bleibt. */
export function thumb(img, b) {
  const k = keyOf(b); if (cache.has(k)) { img.src = cache.get(k); return; }
  queue.push([img, { ...b }, k]); if (!busy) { busy = true; requestAnimationFrame(work); }
}
async function work() {
  const t = performance.now();
  while (queue.length && performance.now() - t < 14) {
    for (let i = queue.length; i--;) if (!queue[i][0].isConnected) queue.splice(i, 1); // Seite inzwischen gewechselt
    if (!queue.length) break; const at = queue.findIndex(([i]) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }), [img, b, k] = queue.splice(Math.max(0, at), 1)[0]; if (!cache.has(k)) { const ph = b.photo ? await loadPhoto(b.photo) : null; if (cache.size > 400) cache.delete(cache.keys().next().value); cache.set(k, draw(b, ph)); }
    img.src = cache.get(k);
  }
  if (queue.length) requestAnimationFrame(work); else busy = false;
}
/** Ersatzbild ohne WebGL: gleiche Silhouette, gleicher Stand. */
function flat(b) {
  const sh = shape(b), X = x => (x + HALF_W) * 100, Y = y => (VIEW_H - .1 - y) * 100, hex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#cccccc';
  const path = (pr) => 'M' + pr.map(p => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L') + 'L' + [...pr].reverse().map(p => `${X(-p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L') + 'Z';
  const y1 = sh.level((b.ml || 0) / (b.size || 700)), inn = []; for (let i = 0; i <= 40; i++) { const y = lerp(BASE, y1, i / 40); inn.push([sh.at(y) - WALL, y]); }
  const [a, z] = sh.def.label, w = sh.at((a + z) / 2) * .72, [cr, ch] = sh.def.cap;
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HALF_W * 200} ${VIEW_H * 100}"><path d="${path(sh.pr)}" fill="${hex(b.glass)}" fill-opacity=".5" stroke="#fff" stroke-opacity=".5"/>${b.ml > 0 ? `<path d="${path(inn)}" fill="${hex(b.liquid)}"/>` : ''}<rect x="${X(-w)}" y="${Y(z)}" width="${w * 200}" height="${(z - a) * 100}" fill="${hex(b.label)}"/><rect x="${X(-cr)}" y="${Y(sh.top + ch - .1)}" width="${cr * 200}" height="${ch * 100}" rx="4" fill="${hex(b.cap)}"/></svg>`);
}

// ---------- Grosse, drehbare Flasche ----------
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export class Stage {
  /** el: Behälter mit Position relativ. onScale(f => px): wird nach jeder Grössenänderung aufgerufen. */
  constructor(el, b, onScale) {
    this.el = el; this.b = { ...b }; this.onScale = onScale; this.z = !!b.zutat && hasModel(b.zutat); this.f = this.to = clamp((b.ml ?? 1) / (b.size || 1), 0, 1); this.rot = calm() ? -.16 : -1.1; this.vel = 0; this.aim = -.16; this.raf = 0; this.dead = false;
    this.viewH = this.z ? 1.9 : shape(b).top + shape(b).def.cap[1] + .18;
    const cv = this.cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `3D-Ansicht ${b.name}`); el.prepend(cv);
    try { this.r = renderer(cv); } catch { cv.remove(); this.img = new Image(); this.img.alt = b.name; this.img.src = this.z ? BLANK : flat(b); el.prepend(this.img); }
    if (this.r) { Object.assign(this, world()); this.g = this.z ? buildZutat(b.zutat) : build(b); if (this.z) { this.viewH = zview(this.g) + .35; this.aim = .25; } this.s.add(this.g); if (b.photo) loadPhoto(b.photo).then(p => { if (p && !this.dead) { this.s.remove(this.g); this.g.userData.dispose(); this.g = build({ ...this.b, ml: this.f * this.b.size }, p); this.s.add(this.g); this.kick(); } }); }
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.drag();
  }
  y(f) { const h = this.el.clientHeight, y = levelY(this.b, f); if (!this.r) return h * (1 - (y + .1) / VIEW_H); const p = new THREE.Vector3(0, y, 0).project(this.cam); return (1 - p.y) / 2 * h; }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; if (this.r) { this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); frame(this.cam, w, h, Math.max(this.viewH, this.z ? this.g.userData.w * 1.2 * h / w : 0), this.z ? .3 : .075, this.z ? .34 : .1); } this.onScale?.(f => this.y(f)); this.kick(); }
  set(ml) { this.to = clamp(ml / this.b.size, 0, 1); this.b.ml = ml; if (!this.r) { this.img.src = flat(this.b); return; } if (calm()) this.f = this.to + 1e-4; this.kick(); }
  drag() {
    let x = null; const c = this.r ? this.cv : null; if (!c) return; c.style.touchAction = 'pan-y'; c.style.cursor = 'grab';
    c.addEventListener('pointerdown', e => { x = e.clientX; this.aim = null; this.vel = 0; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (x == null) return; const d = (e.clientX - x) * .011; x = e.clientX; this.rot += d; this.vel = d; this.kick(); });
    const up = () => { x = null; if (calm()) this.vel = 0; this.kick(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); this.held = () => x != null;
  }
  kick() { if (this.r && !this.raf && !this.dead) this.raf = requestAnimationFrame(() => this.tick()); }
  tick() {
    this.raf = 0; if (this.dead) return; let more = false;
    if (Math.abs(this.f - this.to) > 5e-4) { this.f += (this.to - this.f) * .16; if (Math.abs(this.f - this.to) <= 5e-4) this.f = this.to; this.g.userData.fill(this.f); more = true; }
    if (this.aim != null) { const d = this.aim - this.rot; if (Math.abs(d) > .002) { this.rot += d * .07; more = true; } } else if (!this.held() && Math.abs(this.vel) > .0006) { this.rot += this.vel; this.vel *= .94; more = true; }
    this.g.rotation.y = this.rot; this.r.render(this.s, this.cam); if (more) this.kick();
  }
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); if (this.r) { this.g.userData.dispose(); this.r.dispose(); this.r.forceContextLoss(); } }
}
