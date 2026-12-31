// Glas und Flüssigkeit für Flaschen und Drinks.
import * as THREE from '../lib/three.module.min.js';

export const VERT = 'varying vec3 n,v,o;varying float y;void main(){o=normal;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=position.y;gl_Position=projectionMatrix*p;}';
export const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
export const srgb = c => { const k = new THREE.Color(c); k.convertLinearToSRGB(); return k; };
export const lum = c => { const k = srgb(c); return .3 * k.r + .59 * k.g + .11 * k.b; };
/** Lichtstreifen wie von einem Fenster, an der Schulter ausgeblendet. Sie haften an der Flasche (o: Normale der Flasche) und drehen mit, gleich wie im Weinkeller */
const SHINE = `float bar(float p,float c,float w,float l,float r){float d=mod(p-c+3.14159,6.28318)-3.14159;return smoothstep(-w-l,-w,d)*(1.-smoothstep(w,w+r,d));}
      float shine(vec3 q,float h){vec3 M=normalize(q);float p=atan(M.x,M.z)-.16+M.y*.35;
      float s=bar(p,-.74,.05,.1,.3)*.5+bar(p,-.8,.012,.03,.05)*.2+bar(p,.98,.02,.12,.05)*.3+bar(p,-.2,.2,.5,.6)*.05+bar(p,2.45,.05,.28,.1)*.44+bar(p,-2.3,.03,.08,.16)*.3;
      return s*smoothstep(-.4,.05,M.y)*(1.-smoothstep(.3,.8,M.y))*(.72+.28*smoothstep(.1,1.5,h));}`;
/** Etikett: Papier, seitlich etwas dunkler, mit einem Hauch derselben Lichtstreifen. warm: gezeichnetes Etikett statt Foto */
export function labelMat(tex, warm) {
  return new THREE.ShaderMaterial({ transparent: true, uniforms: { m: { value: tex }, w: { value: warm ? new THREE.Vector3(.86, .82, .76) : new THREE.Vector3(1, 1, 1) } }, vertexShader: 'varying vec2 t;' + VERT.replace('o=normal;', 'o=normal;t=uv;'),
    fragmentShader: `varying vec2 t;varying vec3 n,v,o;varying float y;uniform sampler2D m;uniform vec3 w;
      ${SHINE}
      void main(){vec4 k=texture2D(m,t);float d=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(k.rgb*w*mix(.62,1.,smoothstep(0.,.75,d))+shine(o,y)*.05,k.a);
      #include <colorspace_fragment>
      }` });
}
/** Etikett von hinten: unbedruckt und gedämpft, im Inhalt von ihm gefärbt, darüber nur durchs Glas. Dunkles Glas oder dunkler Inhalt lässt nichts durch. uniforms.f: Höhe des Pegels */
export function labelBackMat(glass, liquid, tex) {
  const hell = c => Math.min(1, Math.max(0, (lum(c) - .3) / .6)), g = hell(glass), tint = c => srgb(c).lerp(new THREE.Color(1, 1, 1), .3).multiplyScalar(.66);
  return new THREE.ShaderMaterial({ ...blend, side: THREE.BackSide, uniforms: { c: { value: tint(liquid) }, e: { value: tint(glass) }, a: { value: new THREE.Vector2(.5 * g * hell(liquid), .5 * g) }, f: { value: 0 }, m: { value: tex } },
    vertexShader: 'varying float y;varying vec2 t;void main(){y=position.y;t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;varying vec2 t;uniform sampler2D m;uniform vec3 c,e;uniform vec2 a;uniform float f;void main(){float q=step(f,y),k=mix(a.x,a.y,q)*texture2D(m,t).a;gl_FragColor=vec4(mix(c,e,q)*k,k);}' });
}
/** dreht: Spiegelung haftet an der Flasche, sonst steht sie im Raum (Gläser) */
export function glassMat(color, back, dreht) {
  const l = lum(color), clear = l > .75;
  return new THREE.ShaderMaterial({ ...blend, side: back ? THREE.BackSide : THREE.FrontSide,
    uniforms: { c: { value: srgb(color) }, a: { value: back ? (clear ? .1 : .5) : (clear ? .06 : l < .2 ? .5 : .34) }, hl: { value: back ? .12 : 1 } }, vertexShader: VERT,
    fragmentShader: `varying vec3 n,v,o;varying float y;uniform vec3 c;uniform float a,hl;
      ${dreht ? SHINE : ''}
      float box(float x,float a,float b){return smoothstep(a,a+.07,x)*(1.-smoothstep(b-.07,b,x));}
      void main(){vec3 N=normalize(n),V=normalize(v);if(!gl_FrontFacing)N=-N;float f=pow(1.-abs(dot(N,V)),2.2);vec3 R=reflect(-V,N);
      float s=${dreht ? 'shine(o,y)+f*f*.16' : 'box(R.x,-.96,-.7)*box(R.y,-.6,.62)*.62+box(R.x,.74,.9)*box(R.y,-.6,.55)*.3'};s=s*hl;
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
