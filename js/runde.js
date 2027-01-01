// Nachträgliche Änderungen an Runden und Einträgen. Reine Rechnung ohne DOM, getestet in test/v315.test.mjs.
export const RUNDE_MAX = 16 * 36e5;
export const beginn = R => R.von || R.at, schluss = R => R.end || R.at + RUNDE_MAX;
/** Wie weit Beginn und Ende reichen dürfen, ohne eine andere Runde zu berühren: [frühestens, spätestens] */
export function spielraum(R, runden, jetzt) {
  const vor = runden.filter(r => r.id !== R.id && r.at < R.at).map(schluss), nach = runden.filter(r => r.id !== R.id && r.at > R.at).map(beginn);
  return [Math.max(0, ...vor.map(t => Math.min(t, beginn(R)))), Math.min(jetzt, ...nach.map(t => Math.max(t, R.end || 0)))];
}
/** Prüft neue Zeiten. Liefert '' oder den Grund, warum sie nicht gehen. */
export function zeitFehler(R, von, end, runden, jetzt) {
  const [a, b] = spielraum(R, runden, jetzt), e = end ?? jetzt; if (!Number.isFinite(von) || !Number.isFinite(e)) return 'Gib Beginn und Ende an.'; if (von > jetzt || (end != null && end > jetzt)) return 'Der Zeitpunkt liegt in der Zukunft.';
  if (end != null && end <= von) return 'Das Ende muss nach dem Beginn liegen.'; if (e - von > RUNDE_MAX) return 'Eine Runde dauert höchstens 16 Stunden.'; if (von < a || (end != null && end > b)) return 'In dieser Zeit lief schon eine andere Runde.'; return '';
}
/** Verlängert eine Runde so, dass der Zeitpunkt t hineinpasst. Liefert {von, end, fehler}; vor: so viel früher darf t liegen, ohne dass sich etwas ändert (Speisen). */
export function einpassen(R, t, runden, jetzt, vor = 0) {
  let von = beginn(R), end = R.end ?? null; if (t < von - vor) von = t; if (end != null && t > end) end = t;
  if (von === beginn(R) && end === (R.end ?? null)) return { von, end, fehler: '' }; return { von, end, fehler: zeitFehler(R, von, end, runden, jetzt) && 'Dieser Zeitpunkt passt nicht zu dieser Runde.' };
}
/** Eintrag mit neuer Anzahl: Alkohol, Mengen aus Flaschen und Anteile wachsen mit */
export function mitAnzahl(e, n, r1 = x => Math.round(x * 10) / 10) {
  const k = n / e.n; return k === 1 ? e : { ...e, n, g: r1((e.g || 0) * k), uses: (e.uses || []).map(u => ({ ...u, ml: r1(u.ml * k) })), people: (e.people || []).map(p => ({ ...p, n: Math.round(p.n * k * 1000) / 1000 })) };
}
/** Was eine Änderung an den Flaschen bewirkt: Map von Flasche zu ml, positiv heisst zusätzlich verbraucht */
export function unterschied(alt, neu) {
  const m = new Map(); for (const [e, z] of [[alt, -1], [neu, 1]]) for (const u of e.uses || []) m.set(u.id, Math.round(((m.get(u.id) || 0) + z * u.ml) * 10) / 10); return new Map([...m].filter(x => x[1]));
}
/** Anzahl Drinks aus Einträgen, auf eine Stelle gerundet */
export const drinksVon = log => Math.round(log.reduce((s, e) => s + (+e.n || 0), 0) * 10) / 10;
/** Rückblick über Runden [{ r, log, who }]: Summen, die fünf häufigsten Drinks und wer wie oft dabei war */
export function rueckblick(l) {
  const t = new Map(), d = new Map(), plus = (m, k, n) => m.set(k, (m.get(k) || 0) + n), sort = m => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'de')).map(([k, n]) => [k, Math.round(n * 10) / 10]);
  for (const { log, who } of l) { for (const e of log) plus(t, e.name, +e.n || 0); for (const n of who) plus(d, n, 1); }
  return { drinks: drinksVon(l.flatMap(x => x.log)), stunden: Math.round(l.reduce((s, { r }) => s + schluss(r) - beginn(r), 0) / 36e5), top: sort(t).slice(0, 5), dabei: sort(d) };
}
