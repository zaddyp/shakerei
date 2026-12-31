// Abzeichen. ok(x) bekommt { bottles, live, log, own, value, liters, possible, groups, people, fotos, done } ohne Beispieldaten.
const mixes = x => x.log.filter(e => e.recipe), sum = l => l.reduce((s, e) => s + (e.n || 0), 0), kinds = x => new Set(mixes(x).map(e => e.recipe)), had = (x, ...ids) => ids.every(id => kinds(x).has(id)), hour = e => new Date(e.at).getHours();
export const BADGES = [
  { id: 'first', ic: 'M10 3h4v4l2 3v11H8V10l2-3zM8 14h8', c: ['#c9a24a', '#8a6420'], t: 'Erste Flasche', x: 'Die erste eigene Flasche ins Regal gestellt.', ok: x => x.bottles.length >= 1 },
  { id: 'ten', ic: 'M4 20h16M4 11h16M7 11V5h2v6M12 11V4h2v7M7 20v-6h2v6M13 20v-6h2v6', c: ['#b7b9bd', '#6f7378'], t: 'Hausbar eröffnet', x: '10 Flaschen gleichzeitig im Regal.', ok: x => x.live.length >= 10 },
  { id: 'thirty', ic: 'M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6', c: ['#e3c25f', '#a37b14'], t: 'Barchef', x: '30 Flaschen gleichzeitig im Regal.', ok: x => x.live.length >= 30 },
  { id: 'value', ic: 'M6 8h12l3 4-9 9-9-9zM3 12h18M12 21l-4-9 4-4 4 4z', c: ['#7fd0c4', '#1f4d4a'], t: 'Flüssiges Vermögen', x: 'Der Inhalt deines Regals ist über CHF 1000 wert.', ok: x => x.value >= 1000 },
  { id: 'cheers', ic: 'M4 5h16l-8 8zM12 13v7M8 20h8', c: ['#d16b7d', '#8e1f3a'], t: 'Zum Wohl!', x: 'Den ersten Cocktail gemixt und eingetragen.', ok: x => mixes(x).length >= 1 },
  { id: 'kinds10', ic: 'M10 3h4v3h-4zM8 9l2-3h4l2 3zM7 9h10l-1.500 12h-7z', c: ['#f2a65a', '#a8541b'], t: 'Shaker warm', x: '10 verschiedene Cocktails gemixt.', ok: x => kinds(x).size >= 10 },
  { id: 'kinds25', ic: 'M12 3l2.600 5.600 6 .8-4.400 4.200 1.100 6L12 16.700 6.700 19.600l1.100-6L3.400 9.400l6-.8z', c: ['#ffd54f', '#b8860b'], t: 'Wandelndes Barbuch', x: '25 verschiedene Cocktails gemixt.', ok: x => kinds(x).size >= 25 },
  { id: 'hundred', ic: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h6', c: ['#90a4ae', '#455a64'], t: 'Hundertster Drink', x: '100 Drinks im Trinkbuch, über die ganze Zeit.', ok: x => sum(x.log) >= 100 },
  { id: 'own', ic: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', c: ['#9b7fc7', '#4b2a7a'], t: 'Eigene Handschrift', x: 'Das erste eigene Rezept gespeichert.', ok: x => x.own.length >= 1 },
  { id: 'signature', ic: 'M12 21s-8-5-8-11a4.500 4.500 0 0 1 8-3 4.500 4.500 0 0 1 8 3c0 6-8 11-8 11z', c: ['#ff8fa3', '#c2185b'], t: 'Hausdrink', x: 'Einen eigenen Cocktail zehnmal gemixt.', ok: x => x.own.some(r => sum(x.log.filter(e => e.recipe === r.id)) >= 10) },
  { id: 'negroni', ic: 'M5 5h14l-1.400 15H6.400zM5.500 10h13M9 13h4v4H9z', c: ['#ff7043', '#a3161d'], t: 'Drei gleiche Teile', x: 'Negroni, Boulevardier und Americano gemixt.', ok: x => had(x, 'negroni', 'boulevardier', 'americano') },
  { id: 'sour', ic: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0zM12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400', c: ['#f2df5a', '#a88c14'], t: 'Sauer macht lustig', x: 'Whiskey Sour, Daiquiri, Margarita und Sidecar gemixt.', ok: x => had(x, 'whiskey-sour', 'daiquiri', 'margarita', 'sidecar') },
  { id: 'groups', ic: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', c: ['#6fa8dc', '#1d4e89'], t: 'Von allem etwas', x: 'Spirituose, Likör, Bitter und Wermut gleichzeitig im Regal.', ok: x => ['spirit', 'liqueur', 'bitter', 'wine'].every(g => x.groups.has(g)) },
  { id: 'possible', ic: 'M5 12l5 5 9-10', c: ['#81c784', '#2e7d32'], t: 'Offene Karte', x: '20 Cocktails sind mit deinem Vorrat möglich.', ok: x => x.possible >= 20 },
  { id: 'social', ic: 'M12 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0zM2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', c: ['#5bc0be', '#1b6f6d'], t: 'Gesellige Runde', x: 'Mit 5 verschiedenen Personen angestossen.', ok: x => x.people >= 5 },
  { id: 'empty', ic: 'M9 3h6M10 3v5l-3 4v9h10v-9l-3-4V3M9 17l6-3', c: ['#bcaaa4', '#5d4037'], t: 'Bis zum letzten Tropfen', x: 'Eine Flasche ganz geleert.', ok: x => x.bottles.some(b => b.ml <= 0) },
  { id: 'backup', ic: 'M12 3v12M7 10l5 5 5-5M4 20h16', c: ['#90a4ae', '#37474f'], t: 'Auf Nummer sicher', x: 'Die erste Sicherung gespeichert.', ok: x => x.done.backup },
  { id: 'label', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', c: ['#ce93d8', '#6a1b9a'], t: 'Etikettiert', x: 'Ein Originaletikett auf eine 3D-Flasche gelegt.', ok: x => x.bottles.some(b => b.photo) },
  { id: 'foto', ic: 'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M8 8h8l-4 5zM12 13v4M9.500 17h5', c: ['#f6b26b', '#b45f06'], t: 'Schokoladenseite', x: 'Das erste eigene Foto eines Cocktails hinzugefügt.', ok: x => x.fotos >= 1 },
  { id: 'galerie', ic: 'M3 5h18v14H3zM7 9h.01M4 18l5-6 4 4 3-3 4 5', c: ['#76d7c4', '#0e6655'], t: 'Eigene Galerie', x: '10 verschiedene Cocktails fotografiert.', ok: x => x.fotos >= 10 },
  { id: 'swiss', ic: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', c: ['#e8565c', '#a3161d'], t: 'Heimvorteil', x: 'Kirsch, Williams oder Appenzeller im Regal.', ok: x => x.live.some(b => ['kirsch', 'williams'].includes(b.ing) || /appenzeller/i.test(b.name)) },
  { id: 'smoke', ic: 'M8 21c-5-6 4-7 0-13M13 21c-5-7 5-8 0-16M18 21c-4-5 3-6 0-11', c: ['#a1887f', '#3e2723'], secret: true, t: 'Rauchzeichen', x: 'Ein Islay-Scotch und ein Mezcal stehen gleichzeitig im Regal.', ok: x => x.live.some(b => b.ing === 'scotch-islay') && x.live.some(b => b.ing === 'mezcal') },
  { id: 'night', ic: 'M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z', c: ['#7986cb', '#1a237e'], secret: true, t: 'Letzte Runde', x: 'Zwischen 2 und 5 Uhr morgens noch etwas eingetragen.', ok: x => x.log.some(e => hour(e) >= 2 && hour(e) < 5) },
  { id: 'corpse', ic: 'M7 20v-3a7 7 0 1 1 10 0v3zM9.500 12h.01M14.500 12h.01M11 20v-2M13 20v-2', c: ['#b2dfdb', '#00695c'], secret: true, t: 'Von den Toten auferstanden', x: 'Vor dem Mittag einen Corpse Reviver gemixt.', ok: x => x.log.some(e => e.recipe === 'corpse-reviver' && hour(e) >= 5 && hour(e) < 12) },
];
/** Versteckte Rügen, wenn der geschätzte Pegel zu hoch wird. Beim ersten Mal zählen sie als geheimes Abzeichen, gerügt wird bei jedem Erreichen. ab: Promille, mittlere Schätzung */
export const RUEGEN = [
  { id: 'pegel1', ab: .8, ic: 'M7 3h10v18H7z', c: ['#f2c230', '#b8860b'], t: 'Gelbe Karte', x: 'Das reicht für heute. Schön war es, jetzt übernimmt das Wasser.', l: ['Ab jetzt Wasser statt Alkohol.', 'Etwas Richtiges essen.', 'Fahren ist gestrichen, auch mit dem Velo.'] },
  { id: 'pegel2', ab: 1.2, ic: 'M7 3h10v18H7zM10 9l4 6M14 9l-4 6', c: ['#e8565c', '#8e1f2a'], t: 'Rote Karte', x: 'Jetzt ist Schluss, und zwar ohne Diskussion. Auch der letzte Drink bleibt stehen.', l: ['Heute kein Alkohol mehr.', 'Wasser in kleinen Schlucken trinken und etwas essen.', 'Nicht allein nach Hause gehen.'] },
  { id: 'pegel3', ab: 1.5, ic: 'M12 3l10 18H2zM12 10v5M12 18h.01', c: ['#8a8f98', '#23272e'], t: 'Zapfenstreich', x: 'Das war deutlich zu viel. Kein Rekord, sondern ein Risiko.', l: ['Kein Schluck Alkohol mehr.', 'Nicht allein lassen, auch nicht beim Schlafen. Am besten in Seitenlage.', 'Kaum zu wecken, verwirrt, unterkühlt oder unregelmässiger Atem: sofort 144 anrufen.'] },
  { id: 'pegel4', ab: 2, ic: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z', c: ['#b3202c', '#4a0a10'], t: 'De Völlst isch dr Töllscht', x: 'Sagt man, stimmt aber nicht. 2 Promille sind gefährlich, jetzt zählt nur noch die Gesundheit.', l: ['Sofort Schluss mit Alkohol, ohne Ausnahme.', 'Niemals allein lassen, auch nicht zum Ausschlafen. In Seitenlage bringen und die Atmung kontrollieren.', 'Kaum zu wecken, verwirrt, unterkühlt oder auffälliger Atem: sofort 144 anrufen. Im Zweifel auch.'] },
];
BADGES.push(...RUEGEN.map(r => Object.assign(r, { secret: true, ok: () => false }))); // vergeben werden sie in der Runde, nicht über ok
/** Höchste erreichte Stufe für einen geschätzten Wert, sonst undefined */
export const ruege = wert => RUEGEN.filter(r => wert >= r.ab).at(-1);
/**
 * Gleicht die laufenden Rügen ab. leute: [[Name, höchster Wert ab jetzt, ab => Zeitpunkt, an dem der Pegel wieder unter ab fällt]], alt: [{name, id, bis}].
 * Liefert { list, neu: [[Rüge, Namen]] }: Eine Stufe rügt erst wieder, wenn der Pegel dazwischen darunter gefallen ist. Auf dem Weg nach unten rügt nichts.
 */
export function ruegenAbgleich(leute, alt, jetzt) {
  const da = new Set(leute.map(l => l[0])), list = alt.filter(x => !da.has(x.name) && x.bis >= jetzt - 6e5), neu = new Map();
  for (const [name, w, bis] of leute) {
    const vor = alt.filter(x => x.name === name && x.bis >= jetzt - 6e5), top = ruege(w); if (!top) continue;
    for (const r of RUEGEN) if (w >= r.ab) { const x = vor.find(x => x.id === r.id), b = bis(r.ab); list.push({ name, id: r.id, bis: x && Math.abs(x.bis - b) < 6e5 ? x.bis : b }); }
    if (!vor.some(x => x.id === top.id)) neu.set(top, [...(neu.get(top) || []), name]);
  }
  return { list, neu: [...neu].sort((a, b) => b[0].ab - a[0].ab) };
}
export function badgeSvg(b, locked) {
  const [a, z] = locked ? ['#cfcac2', '#8f8a83'] : b.c, id = 'b' + b.id + (locked ? 'L' : '');
  return `<svg viewBox="0 0 100 112" class="bdg" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${z}"/></linearGradient></defs><g stroke="none" fill="${z}" opacity=".85"><path d="M30 70L22 108l14-8 8 10 6-34z"/><path d="M70 70l8 38-14-8-8 10-6-34z"/></g><circle cx="50" cy="46" r="40" fill="url(#${id})" stroke="none"/><circle cx="50" cy="46" r="33" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="3 4"/><path transform="translate(32 28) scale(1.5)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${locked ? 'M6 10.500h12v9H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500' : b.ic}"/></svg>`;
}
