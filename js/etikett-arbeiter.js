// Erkennung im Hintergrund, damit die Seite bedienbar bleibt. Die Bilder bleiben auf dem Gerät.
import { contour, detect, seek } from './etikett.js';
import { umriss } from './umriss.js';
const jobs = { contour, detect, seek, umriss };
onmessage = async e => {
  const { n, job, img, args } = e.data;
  try { postMessage({ n, r: await jobs[job](img, ...args) }); } catch (x) { postMessage({ n, x: String(x?.message || x) }); } finally { img.close(); }
};
