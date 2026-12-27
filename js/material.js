// Glas und Flüssigkeit für Flaschen und Drinks.
import * as THREE from '../lib/three.module.min.js';

export const VERT = 'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}';
export const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
export const srgb = c => { const k = new THREE.Color(c); k.convertLinearToSRGB(); return k; };
export const lum = c => { const k = srgb(c); return .3 * k.r + .59 * k.g + .11 * k.b; };
export function glassMat(color, back) {
  const l = lum(color), clear = l > .75;
  return new THREE.ShaderMaterial({ ...blend, side: back ? THREE.BackSide : THREE.FrontSide,
    uniforms: { c: { value: srgb(color) }, a: { value: back ? (clear ? .1 : .5) : (clear ? .06 : l < .2 ? .5 : .34) }, hl: { value: back ? .12 : 1 } }, vertexShader: VERT,
    fragmentShader: `varying vec3 n,v;varying float y;uniform vec3 c;uniform float a,hl;
      float box(float x,float a,float b){return smoothstep(a,a+.07,x)*(1.-smoothstep(b-.07,b,x));}
      void main(){vec3 N=normalize(n),V=normalize(v);if(!gl_FrontFacing)N=-N;float f=pow(1.-abs(dot(N,V)),2.2);vec3 R=reflect(-V,N);
      float s=box(R.x,-.96,-.7)*box(R.y,-.6,.62)*.62+box(R.x,.74,.9)*box(R.y,-.6,.55)*.3;s=s*hl;
      float al=clamp(a+f*.62,0.,.94);vec3 k=mix(c,c*.42,f);gl_FragColor=vec4(k*al+vec3(s),clamp(al+s,0.,1.));}` });
}
/** color: Farbe unten, o.top: Farbe oben, o.y0 und o.y1: wo der Verlauf liegt, o.a: Deckkraft */
export function liquidMat(color, o = {}) {
  const k = new THREE.Color(color), h = {}; k.getHSL(h, THREE.SRGBColorSpace); const water = h.l > .85 && h.s < .35;
  return new THREE.ShaderMaterial({ ...blend, side: THREE.FrontSide, uniforms: { c: { value: srgb(color) }, a: { value: o.a ?? (water ? .34 : .93) }, t: { value: srgb(o.top || color) }, r: { value: new THREE.Vector2(o.y0 ?? 0, o.y1 ?? 1) } }, vertexShader: VERT,
    fragmentShader: `varying vec3 n,v;varying float y;uniform vec3 c,t;uniform vec2 r;uniform float a;
      void main(){vec3 c0=mix(c,t,smoothstep(r.x,r.y,y));vec3 N=normalize(n),V=normalize(v);float d=abs(dot(N,V));vec3 k=mix(c0*.5,c0*1.12,smoothstep(0.,.9,d));k+=c0*.22*smoothstep(.7,0.,y);
      float top=smoothstep(.8,.98,N.y);k=mix(k,min(c0*${o.top ? '1.1+.05' : '1.25+.14'},1.),top);float al=mix(min(a+.25,.96),a,smoothstep(.0,.6,d));al=mix(al,min(1.,a+.3),top);gl_FragColor=vec4(clamp(k,0.,1.)*al,al);}` });
}

/** Metall ohne Umgebungsbild: die Spiegelung steckt in einer gezeichneten Kugel. */
const caps = {};
export function metal(kind = 'stahl') {
  if (!caps[kind]) {
    const [d, m, h] = { stahl: ['#4c545b', '#b4bcc3', '#ffffff'], kupfer: ['#5e2a14', '#c9713f', '#ffe0c4'], messing: ['#5f4417', '#c79a45', '#fff0c8'] }[kind], c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 128, 0); [[0, d], [.16, m], [.27, h], [.36, m], [.58, d], [.74, m], [.86, h], [1, d]].forEach(([p, k]) => g.addColorStop(p, k)); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const v = x.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(255,255,255,.75)'); v.addColorStop(.35, 'rgba(255,255,255,.05)'); v.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = v; x.fillRect(0, 0, 128, 128);
    caps[kind] = new THREE.CanvasTexture(c); caps[kind].colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshMatcapMaterial({ matcap: caps[kind], side: THREE.DoubleSide });
}
