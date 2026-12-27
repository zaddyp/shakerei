// Schreibt icons/ aus der Standardvorlage. Aufruf wie tools/formen.mjs, ohne Argument.
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { appSvg } from '../js/symbol.js';
const { chromium } = createRequire(process.env.NODE_PATH_PLAYWRIGHT || import.meta.url)('playwright'), svg = appSvg(), dir = new URL('../icons/', import.meta.url); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(new URL('icon.svg', dir), svg);
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), p = await b.newPage();
for (const s of [180, 512]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>body{margin:0}svg{width:${s}px;height:${s}px;display:block}</style>${svg}`); await p.screenshot({ path: new URL(`icon-${s}.png`, dir).pathname }); }
await b.close();
