// Sucht eine aufrechte Flasche vor beliebigem Hintergrund und stellt sie frei. Läuft nur auf dem Gerät.
// Flaschen sind links und rechts gleich: Gesucht ist der Weg vom Verschluss bis zum Boden, auf dem beide Seiten zugleich die klarste Kante haben.
const canvas = (w, h) => { const c = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const H0 = 300, DOWN = .2, SIDE = .3, IN = .2, THIN = 6; // Rechenhöhe, nötige Kante je Zeile, Kosten je Schritt zur Seite, Aufschlag nach innen, kleinste halbe Breite

/** guide: { x, top, end } Achse und Höhe des Rahmens in der Kamera, in Anteilen. Liefert { x, tilt, top, end, r } oder null; r: halbe Breite je Zeile, alles in Anteilen der Bildhöhe */
export function umriss(img, guide) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, H = H0, W = Math.max(40, Math.min(H * 2, Math.round(iw / ih * H))), c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H); const F = field(g.getImageData(0, 0, W, H).data, W, H);
  const from = guide ? W * guide.x - W * .13 : W * .15, to = guide ? W * guide.x + W * .13 : W * .85; let best = null;
  const run = (x, t, keep) => { const p = path(F, W, H, x, t, guide, keep); if (p && (!best || p.v > best.v)) best = p; };
  for (let x = from; x <= to; x += 3) for (const t of [-.05, 0, .05]) run(x, t);
  if (!best) return null; const { x, t } = best; for (let dx = -2; dx <= 2; dx++) for (let dt = -.03; dt <= .031; dt += .015) run(x + dx, t + dt);
  best = path(F, W, H, best.x, best.t, guide, true); return best && check(best, H) ? { x: best.x / H, tilt: best.t, top: best.top / H, end: best.end / H, r: best.r.map(v => +(v / H).toFixed(4)) } : null;
}
/** Kantenstärke 0 bis 1 aus dem Farbunterschied zweier kleiner Flächen: X quer, Y hoch */
function field(d, W, H) {
  const S = [0, 1, 2].map(k => { const s = new Float32Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let t = 0; for (let x = 0; x < W; x++) { t += d[(y * W + x) * 4 + k]; s[(y + 1) * (W + 1) + x + 1] = s[y * (W + 1) + x + 1] + t; } } return s; });
  const mean = (s, a, b, e, f) => (s[f * (W + 1) + e] - s[b * (W + 1) + e] - s[f * (W + 1) + a] + s[b * (W + 1) + a]) / ((e - a) * (f - b)), X = new Float32Array(W * H), Y = new Float32Array(W * H);
  const jump = (a, b) => { let t = 0; for (const s of S) t += Math.abs(mean(s, ...a) - mean(s, ...b)); return Math.min(1, t / 90); };
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { X[y * W + x] = jump([x - 3, y - 2, x, y + 3], [x + 1, y - 2, x + 4, y + 3]); Y[y * W + x] = jump([x - 2, y - 3, x + 3, y], [x - 2, y + 1, x + 3, y + 4]); }
  return { X, Y };
}
/** Bester Weg vom Verschluss (halbe Breite 0) bis zum Boden (wieder 0). Je Zeile drei Stände: D von oben, O nach aussen, I nach innen */
function path({ X, Y }, W, H, x0, t, guide, keep) {
  const R = Math.min(Math.round(H * .34), Math.floor(Math.min(x0, W - 1 - x0)) - 3); if (R < 14) return null; const n = R + 1;
  const at = (E, y, r) => { const x = x0 + t * (y - H / 2), a = E[y * W + Math.round(x - r)] || 0, b = E[y * W + Math.round(x + r)] || 0; return Math.min(a, b) * .65 + (a + b) * .175; }, near = (y, z) => z == null ? 0 : -Math.abs(y / H - z) * 26;
  let f = new Float32Array(n).fill(-1e9), s = new Int16Array(n), v = 0, end = 0, top = 0; const code = keep && new Uint8Array(n * H); // 1, 2: Stand der Zeile kommt aus O, I; 4, 8: Kette läuft weiter; 16: Anfang
  const side = new Float32Array(n), O = new Float32Array(n), I = new Float32Array(n), so = new Int16Array(n), si = new Int16Array(n);
  for (let y = 3; y < H - 3; y++) {
    const D = new Float32Array(n), sd = new Int16Array(n), k = y * n; for (let r = 1; r < n; r++) { D[r] = r < THIN ? -1e9 : f[r] + at(X, y, r) - DOWN; sd[r] = s[r]; }
    for (let r = 0; r < n; r++) side[r] = -.02 - SIDE * (1 - at(Y, y, r)); D[0] = near(y, guide?.top); sd[0] = y; if (keep) code[k] |= 16;
    O[0] = D[0]; so[0] = y; for (let r = 1; r < n; r++) { const w = O[r - 1] + side[r]; if (w > D[r]) { O[r] = w; so[r] = so[r - 1]; if (keep) code[k + r] |= 4; } else { O[r] = D[r]; so[r] = sd[r]; } }
    I[R] = D[R]; si[R] = sd[R]; for (let r = R - 1; r >= 0; r--) { const w = I[r + 1] + side[r] - IN; if (r === 0 || w > D[r]) { I[r] = w; si[r] = si[r + 1]; if (keep) code[k + r] |= 8; } else { I[r] = D[r]; si[r] = sd[r]; } }
    const e = I[0] + near(y, guide?.end); if (e > v && y - si[0] > H * .3) { v = e; end = y; top = si[0]; }
    f = new Float32Array(n); s = new Int16Array(n); for (let r = 0; r < n; r++) { const o = O[r] >= I[r]; f[r] = o ? O[r] : I[r]; s[r] = o ? so[r] : si[r]; if (keep) code[k + r] |= o ? 1 : 2; }
  }
  if (v <= 0) return null; if (!keep) return { v, x: x0, t };
  const rows = []; let r = 0, how = 2; for (let y = end; y >= top; y--) { const k = y * n; if (how === 2) while (code[k + r] & 8 && r < R) r++; else while (code[k + r] & 4 && r > 0) r--; if (y === end || r > 0) rows.push(r); else rows.push(rows.at(-1) || 0); if (r === 0) break; how = code[(y - 1) * n + r] & 1 ? 1 : 2; }
  // je Zeile zählt die grösste Breite: Schultern liegen auf einer Zeile
  rows.reverse(); return { v, x: x0, t, top: end - rows.length + 1, end, r: glatt(rows) };
}
/** Klares Glas verschwindet neben dem Etikett oft im Hintergrund. Der Bauch springt deshalb nicht: Er wird nach oben und unten höchstens langsam schmaler */
export function glatt(r) {
  const m = Math.max(...r), n = r.length, foot = Math.round(n * .965); let a = r.indexOf(m), b = a; while (a > 0 && r[a - 1] > m * .7) a--; while (b < foot - 1 && r[b + 1] > m * .6) b++;
  const o = [...r]; for (let i = a + 1; i <= b; i++) o[i] = Math.max(o[i], o[i - 1] - .06); for (let i = b - 2, auf = false; i >= a; i--) { auf = o[i] < o[i + 1] - .3 && (auf || o[i] < o[i + 2] - m * .07); if (auf) o[i] = o[i + 1] - .3; } // nach oben nur bei einem Sprung, Schultern bleiben
  return o.map((v, i) => { const l = o.slice(Math.max(0, i - 2), i + 3).sort((x, y) => x - y); return i < 3 || i > n - 4 ? v : l[l.length >> 1]; });
}
/** Eine einzelne, stehende Flasche: schlank und mit einem Hals, der schmaler ist als der Bauch */
function check({ r, top, end }, H) { const h = end - top + 1, m = Math.max(...r), neck = [...r.slice(Math.round(h * .05), Math.round(h * .14))].sort((a, b) => a - b); return h > H * .3 && h / (2 * m) > 1.25 && h / (2 * m) < 7 && neck[neck.length >> 1] < m * .8; }
/** Freigestellte, gerade gestellte Flasche auf durchsichtigem Grund */
export function freistellen(img, u) {
  const ih = img.naturalHeight || img.height, h = (u.end - u.top) * ih, m = Math.max(...u.r) * ih, pad = Math.round(h * .03) + 2, c = canvas(Math.round(2 * m + 2 * pad), Math.round(h + 2 * pad)), g = c.getContext('2d'), n = u.r.length;
  const y = i => pad + (i + .5) / n * h, half = i => (u.r[i] || 0) * ih + ih / H0 * .3; g.translate(c.width / 2, 0); g.beginPath(); g.moveTo(-half(0), pad); g.lineTo(half(0), pad); for (let i = 0; i < n; i++) g.lineTo(half(i), y(i)); g.lineTo(half(n - 1), pad + h); g.lineTo(-half(n - 1), pad + h); for (let i = n - 1; i >= 0; i--) g.lineTo(-half(i), y(i)); g.closePath(); g.clip();
  g.imageSmoothingQuality = 'high'; g.transform(1, 0, -u.tilt, 1, 0, 0); // Scherung statt Drehung: Für wenige Grad ist der Unterschied nicht zu sehen
  g.drawImage(img, -u.x * ih + u.tilt * (ih / 2 - u.top * ih + pad) , pad - u.top * ih); return c;
}
