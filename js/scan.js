// Flasche und Etikett scannen: Kamera mit Umriss, Auswertung auf dem Gerät, Rand nachziehen, Kontrolle an der 3D-Flasche. Vorbild ist der Weinkeller.
import { analyse } from './foto.js';
import { freistellen } from './umriss.js';
import { ringThin, zuschnitt } from './zuschnitt.js';
import { Stage, etikettLage } from './bottle3d.js';

const $ = (s, r = document) => r.querySelector(s), FMT = { hoch: ['Hochformat', .72], quad: ['Quadratisch', 1], quer: ['Querformat', 1.4] };
const MITTE = [.24, .4, .52, .36]; // hier sitzt das Etikett auf einem Flaschenfoto meistens
const X = 'M6 6l12 12M18 6L6 18', KAM = 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', BILD = 'M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M9 8.500a1 1 0 1 1-2 0a1 1 0 0 1 2 0z', LICHT = 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3z';
const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;

// ---------- Auswertung ----------
let W = null, N = 0, ruhe = 0; const offen = new Map(), schluss = () => { W?.terminate(); W = null; };
/** Rechnet im Hintergrund, ohne Worker in Häppchen auf der Seite. Nach einer Pause wird der Speicher wieder frei */
async function rechne(job, img, ...args) {
  const hier = async () => (await import(job === 'umriss' ? './umriss.js' : './etikett.js'))[job](img, ...args); if (W === false || !window.Worker || !window.OffscreenCanvas) return hier();
  try {
    const bmp = await createImageBitmap(img); if (!W) { W = new Worker(new URL('./etikett-arbeiter.js', import.meta.url), { type: 'module' }); W.onmessage = ({ data: d }) => { const q = offen.get(d.n); offen.delete(d.n); d.x ? q?.[1](new Error(d.x)) : q?.[0](d.r); clearTimeout(ruhe); if (!offen.size) ruhe = setTimeout(schluss, 30000); }; W.onerror = e => { e.preventDefault(); schluss(); W = false; offen.forEach(q => q[1](new Error('Arbeiter'))); offen.clear(); }; }
    clearTimeout(ruhe); return await new Promise((ok, no) => { const n = ++N; offen.set(n, [ok, no]); W.postMessage({ n, job, img: bmp, args }, [bmp]); });
  } catch { return hier(); }
}
const runde = p => p.map(q => q.map(v => +v.toFixed(4)));
/** Ausgeschnittenes, geglättetes Etikett: { bild: Canvas, lab }. lab: r Breite zu Höhe, b halber Winkel in Grad, y Mitte in Promille der Höhe, cut Umriss */
async function etikett(src, a, lage) {
  const m = await import('./etikett.js'), e = m.unwrap(src, a), c = e.img, u = Math.min(.97, (a.u || .9) * (e.part || 1)), cut = e.cut && runde(e.cut.length > 60 ? ringThin(e.cut, c.width, c.height, Math.max(c.width, c.height) * .003) : e.cut);
  return { bild: c, lab: { r: +(c.width / c.height).toFixed(3), b: Math.round(Math.asin(u) * 180 / Math.PI), y: Math.round(((a.low ?? .12) + (a.hoch ?? .4) / 2) * 1000), ...lage, ...(cut ? { cut } : {}) } };
}
/** Wertet ein Foto der ganzen Flasche aus. Liefert null, wenn keine Flasche zu erkennen ist, sonst { form, glass, liquid, label, cap, src, a, bild, lab }; ohne erkanntes Etikett fehlen a, bild und lab */
export async function lesen(foto, hint, guide) {
  let src = foto, f = guide ? null : ruhig(analyse(foto, hint)), frei = false; // Aufnahmen aus der Kamera haben nie einen einfarbigen Hintergrund
  if (!f) { const u = await rechne('umriss', foto, guide); if (u) { src = freistellen(foto, u); f = analyse(src, hint); frei = !!f; } if (!f) { src = foto; f = guide ? ruhig(analyse(foto, hint)) : null; } if (!f) return null; }
  const a = await rechne('detect', src).catch(() => null), { box, ...o } = f; if (frei && hint === '#dfeaea' && o.glass === '#e4efee') o.liquid = hint; // durch klares Glas scheint der Raum
  if (a?.capl > .04 && a.capl < .3) o.form = { ...o.form, c: Math.round(a.capl * 1000) }; if (!a) return { ...o, src };
  const e = await etikett(src, a); return { ...o, src, a, ...e };
}
/** Eine Flasche wird vom Hals zum Bauch breiter und kaum wieder schmaler. Ein zackiger Umriss gehört zum Hintergrund */
const ruhig = f => { if (!f) return null; const p = f.form.p, m = Math.max(...p); let v = 0; for (let i = 1; i < p.length; i++) v += Math.abs(p[i] - p[i - 1]); return v < m * 1.7 ? f : null; };
const NAH = [[.12, .16, .76, .68], [.16, .24, .68, .5], [.2, .3, .6, .4], MITTE]; // Nahaufnahme ohne Rahmen: verschiedene Grössen, das grösste klar erkannte Etikett gilt
const leinwand = (img, max = 1800) => { const w = img.videoWidth || img.naturalWidth || img.width, h = img.videoHeight || img.naturalHeight || img.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };

// ---------- Fenster ----------
/** art: 'flasche', 'etikett' oder 'anpassen'. look: Flasche für die 3D-Ansicht. hint: übliche Farbe des Inhalts. kamera: Kamera in der App erlaubt. datei: Bild, das schon da ist. quelle: { src, a } des bisherigen Etiketts.
    Liefert null oder { werte, bild, lab, quelle }; werte sind die übernommenen Felder der Flasche */
export function scannen({ art, look, hint, kamera, datei, quelle }) {
  return new Promise(res => {
    const d = document.createElement('dialog'); d.id = 'scan'; document.body.append(d); let st = null, cut = null, strom = null, lauf = 0, fertig = null, zu = false, r = null, neu = null, fmt = 'hoch', ganz = art === 'flasche'; const an = { form: true, cap: true, glass: true, lab: true };
    let lab = look.lab ? { ...look.lab } : null, bild = null, url = look.photo || '', q = quelle || null, bereit = kamera && !!navigator.mediaDevices?.getUserMedia;
    const stopp = () => { lauf++; strom?.getTracks().forEach(t => t.stop()); strom = null; }, weg = () => { stopp(); cut?.end(); cut = null; st?.dispose(); st = null; };
    const titel = () => ganz ? 'Flasche scannen' : art === 'anpassen' && !neu ? 'Etikett anpassen' : 'Etikett scannen';
    const seite = (mode, html) => { weg(); d.dataset.mode = mode; d.innerHTML = `<div class="sbar"><button type="button" class="round" data-s="zu" aria-label="Schliessen">${ic(X)}</button><b>${titel()}</b><button type="button" class="round" data-s="licht" aria-label="Licht" hidden>${ic(LICHT)}</button></div>${html}`; };
    const waehlen = '<input type="file" accept="image/*" class="vh" data-f>', aufnehmen = '<input type="file" accept="image/*" capture="environment" class="vh" data-f>';
    // Kamera
    const kasten = () => { const v = $('.sv', d), w = v.clientWidth, h = v.clientHeight, k = FMT[fmt][1], b = Math.min(w * .78, h * .56 * k); return { w, h, b, x: (w - b) / 2, y: (h - b / k) / 2, hh: b / k }; };
    const fuehrung = () => { const g = $('.sv svg', d); if (!g) return; const k = kasten(), { w, h } = k; g.setAttribute('viewBox', `0 0 ${w} ${h}`); let p;
      if (ganz) { const H = h * .8, R = Math.min(w * .4, H * .17), n = R * .36, y = h * .1, c = w / 2; p = `M${c - n} ${y}H${c + n}V${y + H * .2}C${c + n} ${y + H * .29} ${c + R} ${y + H * .29} ${c + R} ${y + H * .4}V${y + H}H${c - R}V${y + H * .4}C${c - R} ${y + H * .29} ${c - n} ${y + H * .29} ${c - n} ${y + H * .2}Z`; } else p = `M${k.x} ${k.y}h${k.b}v${k.hh}h${-k.b}Z`;
      g.innerHTML = `<path fill-rule="evenodd" fill="rgba(0,0,0,.45)" d="M0 0H${w}V${h}H0Z${p}"/><path class="gl" d="${p}"/>`; };
    async function start() {
      const text = ganz ? 'Stell die ganze Flasche gerade in den Umriss, am besten vor einen ruhigen Hintergrund.' : 'Leg das Etikett in den Rahmen und halte das Handy gerade.';
      const ohneText = ganz ? 'Fotografiere die ganze Flasche gerade von vorne, am besten vor einem ruhigen Hintergrund.' : 'Fotografiere das Etikett von nahem und gerade von vorne.';
      const ohne = grund => seite('aus', `<div class="smitte">${ic(KAM)}<p>${grund || ohneText}</p><label class="btn wide">Foto aufnehmen${aufnehmen}</label><label class="btn ghost wide">Bild wählen${waehlen}</label></div>`);
      if (!bereit) return ohne();
      seite('kamera', `<div class="sv"><video playsinline muted autoplay></video><svg aria-hidden="true"></svg><p>${text}</p></div><div class="sfuss">${ganz ? '' : `<div class="chips">${Object.entries(FMT).map(([k, [l]]) => `<button type="button" class="chip" data-s="fmt" data-id="${k}" aria-pressed="${k === fmt}">${l}</button>`).join('')}</div>`}<div class="sknopf"><label class="sk">${ic(BILD)}<span>Bild wählen</span>${waehlen}</label><button type="button" data-s="knips" class="knips" aria-label="Auslösen"></button><label class="sk">${ic(KAM)}<span>Kamera-App</span>${aufnehmen}</label></div></div>`);
      const n = lauf; fuehrung();
      try { const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } }); if (n !== lauf || zu) { s.getTracks().forEach(t => t.stop()); return; } strom = s; const v = $('video', d); v.srcObject = s; await v.play().catch(() => {}); try { $('[data-s=licht]', d).hidden = !s.getVideoTracks()[0].getCapabilities?.().torch; } catch { /* ohne Licht */ } }
      catch (e) { if (n !== lauf || zu) return; bereit = false; ohne(e?.name === 'NotAllowedError' ? 'Die Kamera ist für die App nicht freigegeben. Nimm das Foto mit der Kamera-App auf oder wähle ein Bild.' : 'Die Kamera lässt sich hier nicht öffnen. Nimm das Foto mit der Kamera-App auf oder wähle ein Bild.'); }
    }
    function knips() { const v = $('video', d), vw = v.videoWidth, vh = v.videoHeight; if (!strom || !vw) return; const k = kasten(), z = Math.max(k.w / vw, k.h / vh), sw = k.w / z, sh = k.h / z, c = document.createElement('canvas'); c.width = Math.round(sw); c.height = Math.round(sh); c.getContext('2d').drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, c.width, c.height); foto(leinwand(c), ganz ? { x: .5, top: .1, end: .9 } : null, ganz ? null : [k.x / k.w, k.y / k.h, k.b / k.w, k.hh / k.h]); }
    // Auswertung
    async function foto(c, guide, box) {
      if (!ganz) return rand(c, { box: box || MITTE }, true);
      seite('warten', '<div class="smitte"><i class="dreht"></i><p role="status">Flasche wird ausgewertet …</p></div>'); const m = lauf; await new Promise(z => setTimeout(z, 60)); let e = null; try { e = await lesen(c, hint, guide); } catch (x) { console.warn(x); } if (zu || lauf !== m) return;
      if (!e) { seite('fehlt', `<div class="smitte"><h2>Keine Flasche erkannt</h2><p>Stell eine einzelne Flasche ganz und gerade vor einen ruhigen Hintergrund. Oder übernimm nur das Etikett.</p><button type="button" class="btn wide" data-s="nochmal">Nochmals aufnehmen</button><button type="button" class="btn ghost wide" data-s="nuretikett">Etikett aus diesem Bild</button></div>`); fertig = () => { ganz = false; rand(c, { box: MITTE }, true); }; return; }
      r = e; if (e.bild) { lab = e.lab; bild = e.bild; url = ''; q = { src: e.src, a: e.a }; } an.lab = !!e.bild; pruefen();
    }
    // Rand des Etiketts nachziehen
    async function sucht(src, t, b, still) {
      const rev = t.rev; let f = null; if (b === MITTE) { for (const n of NAH) { const x = await rechne('seek', src, n, true).catch(() => null), g = x && x.box[2] * x.box[3]; if (x && g < .92 && g > (f ? f.box[2] * f.box[3] * 1.05 : .05)) f = x; if (zu || cut !== t || t.rev !== rev) return; } } f ||= await rechne('seek', src, b || t.get().box).catch(() => null); if (zu || cut !== t || t.rev !== rev) return; if (f) t.set(f); else if (!still) melde('Hier ist kein Etikett zu erkennen. Zieh den Rahmen von Hand darum.');
    }
    const melde = t => { const p = $('.cz .hint', d); if (p) p.textContent = t; };
    function rand(src, a, suche) {
      seite('rand', `<div class="srand"></div><div class="sfuss"><div class="row2"><button type="button" class="btn ghost" data-s="${r || art === 'anpassen' ? 'pruefen' : 'nochmal'}">${r || art === 'anpassen' ? 'Zurück' : 'Neu aufnehmen'}</button><button type="button" class="btn" data-s="weiter">Weiter</button></div></div>`);
      const t = cut = zuschnitt($('.srand', d), src, a, x => sucht(src, x)); if (suche) sucht(src, t, a.box, true);
      fertig = async () => { const f = t.get(), kn = $('[data-s=weiter]', d); kn.disabled = true; try {
        const o = src === r?.src ? (await import('./etikett.js')).place(src, f.box) : null, l = lab || etikettLage(ansicht(true)); // im Bild der ganzen Flasche ist die Lage bekannt, sonst bleibt sie
        const e = await etikett(src, o ? { ...f, ...o, u: Math.min(.97, f.box[2] / 2 / o.ax[1]) } : { ...f, u: Math.sin(l.b * Math.PI / 180) }, o ? {} : { y: l.y, b: l.b }); lab = e.lab; bild = e.bild; url = ''; q = { src, a: f }; neu = true; an.lab = true; pruefen(); } catch (x) { console.warn(x); kn.disabled = false; melde('Der Ausschnitt ist zu klein. Zieh ihn etwas grösser.'); } };
    }
    // Kontrolle an der 3D-Flasche
    const werte = () => { const w = {}; if (r) { if (an.form) Object.assign(w, { form: an.cap || !look.form ? r.form : { ...r.form, c: look.form.c }, shape: 'foto' }); if (an.cap) w.cap = r.cap; if (an.glass) Object.assign(w, { glass: r.glass, liquid: r.liquid }); if (an.lab && bild) w.label = r.label; } return w; };
    function ansicht(ohne) { const w = werte(), l = { ...look, ...w }; if (l.shape !== 'foto') delete l.form; const m = !ohne && an.lab && (bild || url); return { ...l, photo: m ? url ||= bild.toDataURL('image/jpeg', .9) : an.lab ? '' : look.photo || '', lab: m ? lab : an.lab ? undefined : look.lab }; }
    function pruefen() {
      const z = [['form', 'Form und Hals'], ['cap', 'Verschluss', r?.cap], ['glass', 'Glas und Inhalt', r?.liquid], ['lab', 'Etikett']];
      seite('pruefen', `<div class="sstage"></div><div class="spr">${r ? `<div class="list">${z.map(([k, l, f]) => `<label class="item"><div><b>${l}</b>${k === 'lab' && !bild ? '<small>Kein Etikett erkannt</small>' : ''}</div>${f ? `<i class="fleck" style="background:${f}"></i>` : ''}<input type="checkbox" role="switch" data-an="${k}" ${an[k] && (k !== 'lab' || bild) ? 'checked' : ''} ${k === 'lab' && !bild ? 'disabled' : ''}></label>`).join('')}</div>` : ''}<div class="slab"></div><button type="button" class="btn wide" data-s="ok">Übernehmen</button></div>`); lage(); zeig();
    }
    function lage() {
      const da = an.lab && (bild || url) && lab; $('.slab', d).innerHTML = `${da ? `<label class="lab">Höhe<input type="range" data-l="y" min="80" max="800" value="${lab.y}"></label><label class="lab">Breite<input type="range" data-l="b" min="16" max="88" value="${lab.b}"></label>` : ''}<div class="row2">${q ? '<button type="button" class="btn ghost" data-s="kante">Rand anpassen</button>' : r ? '<button type="button" class="btn ghost" data-s="hand">Etikett auswählen</button>' : ''}<button type="button" class="btn ghost" data-s="nur">Etikett neu scannen</button></div>`;
      $('[data-s=ok]', d).disabled = !!r && !Object.values(an).some(Boolean);
    }
    const zeig = () => { if (st) return st.neu(ansicht()); st = new Stage($('.sstage', d), ansicht()); st.rot = st.aim = -.16; };
    const ende = x => { if (zu) return; zu = true; weg(); if (d.open) d.close(); d.remove(); res(x); };
    d.addEventListener('close', () => ende(null)); d.addEventListener('cancel', e => { if (e.target !== d) e.stopPropagation(); });
    d.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b || b.disabled) return; const s = b.dataset.s;
      if (s === 'zu') ende(null); else if (s === 'knips') knips(); else if (s === 'fmt') { fmt = b.dataset.id; d.querySelectorAll('[data-s=fmt]').forEach(x => x.setAttribute('aria-pressed', x === b)); fuehrung(); } else if (s === 'nochmal') start(); else if (s === 'weiter' || s === 'nuretikett') fertig(); else if (s === 'pruefen') pruefen();
      else if (s === 'nur') { ganz = false; neu = true; start(); } else if (s === 'kante') { ganz = false; rand(q.src, q.a); } else if (s === 'hand') { ganz = false; rand(r.src, { box: MITTE }, true); }
      else if (s === 'licht') { const t = strom?.getVideoTracks()[0], on = b.getAttribute('aria-pressed') !== 'true'; t?.applyConstraints({ advanced: [{ torch: on }] }).then(() => b.setAttribute('aria-pressed', on), () => {}); }
      else if (s === 'ok') ende({ werte: werte(), bild: an.lab ? bild : null, lab: an.lab ? lab : null, quelle: an.lab ? q : null }); });
    d.addEventListener('change', async e => { const t = e.target; if (t.dataset.an) { an[t.dataset.an] = t.checked; lage(); zeig(); } else if (t.matches('[data-f]') && t.files[0]) { const f = t.files[0]; t.value = ''; datei = f; laden(f); } });
    d.addEventListener('input', e => { const k = e.target.dataset?.l; if (!k) return; lab = { ...lab, [k]: +e.target.value }; cancelAnimationFrame(d.raf); d.raf = requestAnimationFrame(() => { if (!zu && $('.sstage', d)) zeig(); }); });
    const laden = async f => { try { foto(await bild1(f)); } catch (x) { console.warn(x); bereit = false; seite('aus', `<div class="smitte"><p role="alert">Das Bild konnte nicht gelesen werden.</p><label class="btn wide">Bild wählen${waehlen}</label></div>`); } };
    addEventListener('resize', fuehrung, { signal: (d.ab = new AbortController()).signal }); d.addEventListener('close', () => d.ab.abort());
    d.showModal(); if (datei) laden(datei); else if (art === 'anpassen') { if (!lab) lab = { r: 1, s: 1, ...etikettLage(ansicht(true)) }; const i = new Image(); i.onload = () => { if (!look.lab) lab.r = +(i.naturalWidth / i.naturalHeight).toFixed(3); if (!zu) pruefen(); }; i.onerror = () => { if (!zu) start(); }; i.src = url; } else start();
  });
}
export async function bild1(f) { if (f instanceof HTMLCanvasElement) return f; const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); return leinwand(i); } finally { URL.revokeObjectURL(u); } }
