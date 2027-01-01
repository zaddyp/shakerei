// Eis-Arten: Wissen für die Bibel und Wahl im Rezept. Reine Daten und Logik ohne DOM.
/** [Kennung, Form im 3D-Bild, Name, Kurzbeschrieb, wie schnell es schmilzt, Beschrieb, selber machen] */
export const EIS = [
  ['wuerfel', 'cubes', 'Eiswürfel', 'Der Alleskönner', 'mittelschnell', 'Würfel mit 2 bis 3 cm Kante kühlen rasch und verdünnen mässig. Du brauchst sie zum Schütteln und Rühren und in jedem Longdrink.', 'Form randvoll füllen und über Nacht gefrieren lassen. Direkt aus dem Tiefkühler verwenden: Nasses, angetautes Eis verwässert den Drink.'],
  ['gross', 'big', 'Grosser Würfel', 'Für kräftige, gerührte Drinks', 'langsam', 'Ein Würfel mit rund 5 cm Kante hat im Verhältnis zu seinem Gewicht wenig Oberfläche. Er schmilzt darum langsam, und ein Old Fashioned oder Negroni bleibt lange kräftig.', 'Silikonform mit 5 cm Kante verwenden und mindestens 12 Stunden gefrieren lassen. Vor dem Eingiessen eine Minute antauen lassen, dann springt der Würfel nicht.'],
  ['kugel', 'kugel', 'Eiskugel', 'Für Whisky und Drinks pur auf Eis', 'langsam', 'Die Kugel hat von allen Formen am wenigsten Oberfläche und schmilzt am langsamsten. Bekannt wurde sie durch japanische Bars, wo sie von Hand geschnitzt wird. Schön zu Whisky, Godfather und Rusty Nail.', 'Kugelform bis zur Markierung füllen, denn Wasser dehnt sich beim Gefrieren aus. Die Kugel vorsichtig ins schräg gehaltene Glas gleiten lassen, sonst kann es brechen.'],
  ['stange', 'stange', 'Eisstange', 'Für Highball und Collins', 'langsam', 'Ein langer Quader, der das Longdrinkglas fast ausfüllt. Er kühlt bis zum Boden, schmilzt langsam und schont die Kohlensäure. Ideal für Highball, Tom Collins und Gin & Tonic.', 'Es gibt Silikonformen für Stangen von rund 3 mal 12 cm. Oder zwei bis drei grosse Würfel im Glas aufeinanderstapeln.'],
  ['cracked', 'cracked', 'Gebrochenes Eis', 'Zwischen Würfel und Crushed Ice', 'mittelschnell', 'Unregelmässige Stücke, etwa halb so gross wie ein Würfel. Sie kühlen schneller als ganze Würfel und verdünnen weniger als Crushed Ice. In alten Rezepten heisst das «Cracked Ice».', 'Einen Würfel in die flache Hand legen und mit dem Rücken des Barlöffels anschlagen, bis er in drei bis vier Stücke bricht.'],
  ['crushed', 'crushed', 'Crushed Ice', 'Für Julep, Bramble und Tiki', 'schnell', 'Fein zerstossenes Eis kühlt sofort und verdünnt kräftig. Das passt zu starken, süssen oder sauren Drinks wie Mai Tai, Bramble und Mint Julep, die mit etwas Wasser erst rund werden.', 'Würfel in ein sauberes Küchentuch wickeln und mit dem Wallholz zerschlagen. Das Tuch saugt das Schmelzwasser auf. Erst kurz vor dem Servieren machen.'],
  ['nugget', 'nugget', 'Nugget-Eis', 'Weiche Körner für Swizzle und Mojito', 'schnell', 'Kleine, luftige Körner aus gepressten Eisflocken, auch Pebble Ice genannt. Sie sind weich, nehmen Geschmack an und türmen sich schön im Glas. In Bars beliebt für Swizzle und Julep.', 'Dafür braucht es eine eigene Maschine. Zu Hause kommt grob zerstossenes Eis am nächsten.'],
  ['aroma', 'aroma', 'Aroma-Eis', 'Mit Beeren, Kräutern oder Kaffee', 'mittelschnell', 'Würfel mit Himbeeren, Minze oder Zitronenschale sehen gut aus und geben beim Schmelzen etwas Geschmack ab. Schön in Gin & Tonic, Spritz und Mocktails.', 'Beeren oder Blätter in die Form legen, halb mit Wasser füllen, anfrieren lassen und dann auffüllen. So bleiben sie in der Mitte. Gefrorener Kaffee hält Espresso-Drinks kalt, ohne sie zu verwässern.'],
];
export const eisArt = id => EIS.find(e => e[0] === id);
const HOCH = ['wuerfel', 'stange', 'aroma'], KLEIN = ['crushed', 'nugget', 'cracked'], BREIT = ['gross', 'kugel', 'wuerfel'], KUGEL = ['godfather', 'rusty-nail', 'french-connection', 'black-russian'], STANGE = ['highball', 'tom-collins', 'gin-tonic', 'ranch-water'], AROMA = ['holunder-fizz', 'shirley-temple', 'espresso-tonic'], GROB = ['caipirinha'], WEICH = ['mojito', 'virgin-mojito'];
/**
 * Welches Eis ins Glas gehört: { wahl: [empfohlen, ...andere], mix }. look: Bild des Drinks aus drinkLook.
 * wahl ist leer, wenn der Drink ohne Eis serviert wird. mix: Eis zum Schütteln, Rühren oder für den Mixer, sonst leer.
 */
export function eisFuer(r, look) {
  const mix = /gemixt/i.test(r.method) ? 'crushed' : /geschüttelt|gerührt/i.test(r.method) ? 'wuerfel' : '', glas = look.glass, rein = l => ({ wahl: r.eis && eisArt(r.eis) ? [r.eis, ...l.filter(x => x !== r.eis)] : l, mix });
  if (glas === 'Henkelglas' && !r.eis) return { wahl: [], mix: '' }; if (!look.ice) return rein([]);
  if (look.ice === 'crushed') return rein(GROB.includes(r.id) ? ['cracked', 'crushed', 'nugget'] : KLEIN); if (glas !== 'Tumbler') return rein(AROMA.includes(r.id) ? ['aroma', 'wuerfel'] : WEICH.includes(r.id) ? ['wuerfel', 'nugget', 'crushed'] : STANGE.includes(r.id) ? ['stange', 'wuerfel', 'aroma'] : glas === 'Longdrink' ? HOCH : ['wuerfel', 'aroma']);
  const gross = look.ice === 'big' || /grosse[nr]? eisw/i.test([r.steps, ...(look.steps || [])].join(' ')); return rein(KUGEL.includes(r.id) ? ['kugel', 'gross', 'wuerfel'] : gross ? BREIT : ['wuerfel', 'gross', 'cracked']);
}
/** Welches Eis ein Schritt braucht, sonst leer. id: gewählte Art fürs Glas */
export function eisSchritt(text, { mix }, id) {
  const t = text.replace(/ohne (das )?Eis|das Eis|Viel Eis schmilzt[^.]*|oder mit Eis vorkühlen|auf Eis nicht/gi, ''); if (!/\bEis(würfeln?)?\b|Crushed Ice/.test(t)) return ''; if (!id || !mix) return id || mix || '';
  return !/Rührglas|Shaker/.test(t) && /Crushed Ice|frische[sm] Eis|mit Eis gefüllt|grossen Eiswürfel|nachlegen|(Tumbler|Glas|glas|Becher|becher) mit Eis füllen/.test(t) ? id : mix;
}
/** Eis bei den Zutaten: [[Art, Ort]]. Wird der Drink im Glas gebaut, braucht es kein zweites Eis. */
export function eisOrte(steps, ez, id) {
  const { mix } = ez, arten = steps.map(s => id && mix ? eisSchritt(s, { mix: 'mix' }, 'glas') : ''), nurGlas = arten.includes('glas') && !arten.includes('mix'), m = nurGlas ? '' : mix, ort = mix === 'crushed' ? 'Für den Mixer' : steps.some(s => /Shaker|schütteln/.test(s)) || !steps.some(s => /Rührglas|rühren/i.test(s)) ? 'Zum Schütteln' : 'Zum Rühren';
  return id && id === m ? [[id, `Fürs Glas und ${ort.replace(/^./, c => c.toLowerCase())}`]] : [id && [id, 'Fürs Glas'], m && [m, ort]].filter(Boolean);
}
