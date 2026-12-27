// Reine Rechenlogik ohne DOM, getestet in test/logic.test.mjs
import { INGREDIENTS, UNITS } from './data.js';

export const ETHANOL = 0.789; // g/ml

export function makeIndex(custom = []) {
  const m = new Map(INGREDIENTS.map(i => [i.id, i]));
  for (const c of custom) m.set(c.id, c);
  return m;
}

/** Erfüllt eine Flasche mit Zutat `have` die verlangte Zutat `want`? (gleich oder Unterart davon) */
export function satisfies(index, have, want) {
  for (let i = have, n = 0; i && n < 8; n++) { if (i === want) return true; i = index.get(i)?.p; }
  return false;
}

export const slotMl = s => (+s.n || 0) * (UNITS[s.u] ?? 0);

/** Flaschen, aus denen eine Rezeptzeile eingeschenkt werden kann: offene zuerst, dann die mit weniger Inhalt. */
export function bottlesFor(slot, bottles, index) {
  return bottles.filter(b => !b.gone && b.ml > 0 && satisfies(index, b.ing, slot.ing))
    .sort((a, b) => (b.ing === slot.ing) - (a.ing === slot.ing) || (b.ml < b.size) - (a.ml < a.size) || a.ml - b.ml || String(a.id).localeCompare(String(b.id)));
}

/** Wie viele Drinks gibt diese eine Flasche für diese Zeile her? */
export const perBottle = (slot, bottle) => { const q = slotMl(slot); return q > 0 ? Math.floor((bottle.ml + 1e-6) / q) : Infinity; };

/**
 * Plant `servings` Drinks. picks: {Zeilenindex: Flaschen-ID} zwingt eine Zeile auf eine bestimmte Flasche.
 * Reicht eine Flasche nicht, wird aus der nächsten passenden ergänzt.
 * Ergebnis: {ok, uses:[{slot,id,ml}], missing:[Zeilenindex]}
 */
export function plan(recipe, bottles, pantry, index, servings = 1, picks = {}) {
  const left = new Map(bottles.map(b => [b.id, b.ml])), uses = [], missing = [];
  // Zeilen mit fester Flasche oder wenig Auswahl zuerst, damit sie anderen nicht weggetrunken werden
  const rows = recipe.slots.map((slot, i) => {
    const pick = picks[i] || slot.bottle;
    let c = bottlesFor(slot, bottles, index);
    if (pick) c = bottles.filter(b => b.id === pick && !b.gone);
    return { slot, i, c, pick };
  }).sort((a, b) => !!b.pick - !!a.pick || a.c.length - b.c.length);
  for (const { slot, i, c, pick } of rows) {
    const need = slotMl(slot) * servings;
    if (!pick && !c.length) { if (!pantry.has(slot.ing) && !slot.opt) missing.push(i); continue; }
    if (need <= 0) continue;
    let rest = need; const part = [];
    for (const b of c) {
      const take = Math.min(rest, left.get(b.id) ?? 0);
      if (take > 1e-6) { part.push({ slot: i, id: b.id, ml: take }); rest -= take; }
      if (rest <= 1e-6) break;
    }
    if (rest > 1e-6) { if (!slot.opt && !(pantry.has(slot.ing) && !pick)) missing.push(i); continue; }
    for (const p of part) { left.set(p.id, left.get(p.id) - p.ml); uses.push(p); }
  }
  missing.sort((a, b) => a - b);
  return { ok: !missing.length, uses, missing };
}

/** Anzahl möglicher Drinks. Infinity, wenn keine Zeile aus einer Flasche gemessen wird. */
export function capacity(recipe, bottles, pantry, index, picks = {}, max = 99) {
  const one = plan(recipe, bottles, pantry, index, 1, picks);
  if (!one.ok) return { n: 0, missing: one.missing, limit: null };
  if (!one.uses.length) return { n: Infinity, missing: [], limit: null };
  let n = 1, next;
  while (n < max && (next = plan(recipe, bottles, pantry, index, n + 1, picks)).ok) n++;
  return { n, missing: [], limit: n < max ? next.missing[0] : null };
}

/** Reiner Alkohol in Gramm für eine Liste {ml, abv} */
export const grams = parts => parts.reduce((s, p) => s + p.ml * (p.abv || 0) / 100 * ETHANOL, 0);

export const round1 = x => Math.round(x * 10) / 10;
export const fmtCl = ml => (round1(ml / 10)).toLocaleString('de-CH') + ' cl';
export const fmtN = x => (Math.round(x * 100) / 100).toLocaleString('de-CH');

/** Freie Eingabe wie «4,5» oder «4.5» */
export const num = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : NaN; };
