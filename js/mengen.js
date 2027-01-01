// Mengen und Sorten: Wie viel gibt eine Frucht her, wie viele Packungen braucht es, und welcher Filler passt?
// Alles Richtwerte aus eigener Zusammenstellung. ml = Ergebnis pro Stück oder Packung.
import { UNITS } from './data.js';

/** [ml, Einzahl, Mehrzahl, Hinweis] */
export const ERTRAG = {
  lime: [25, 'Limette', 'Limetten', 'Eine Limette ergibt etwa 2 bis 3 cl Saft. Harte, dunkelgrüne Früchte geben oft weniger.'],
  lemon: [40, 'Zitrone', 'Zitronen', 'Eine Zitrone ergibt etwa 4 bis 5 cl Saft, kleine Früchte nur rund 3 cl.'],
  'orange-juice': [75, 'Orange', 'Orangen', 'Eine Saftorange ergibt etwa 7 bis 8 cl Saft.'],
  grapefruit: [160, 'Grapefruit', 'Grapefruits', 'Eine Grapefruit ergibt etwa 15 bis 18 cl Saft.'],
  'passion-puree': [20, 'Passionsfrucht', 'Passionsfrüchte', 'Eine reife, schrumplige Passionsfrucht ergibt etwa 2 cl Fruchtfleisch mit Kernen.'],
  'peach-puree': [100, 'Pfirsich', 'Pfirsiche', 'Ein reifer weisser Pfirsich ergibt etwa 1 dl Püree.'],
  apple: [1000, 'Flasche à 1 l', 'Flaschen à 1 l', 'Frisch gepresst braucht es für 1 dl Saft etwa zwei Äpfel.'],
  pineapple: [1000, 'Packung à 1 l', 'Packungen à 1 l', 'Eine frische Ananas ergibt etwa 4 bis 5 dl Saft.'],
  cranberry: [1000, 'Packung à 1 l', 'Packungen à 1 l', 'Offen hält er gekühlt etwa eine Woche.'], tomato: [750, 'Flasche à 75 cl', 'Flaschen à 75 cl', 'Offen gekühlt innert drei Tagen brauchen.'],
  tonic: [200, 'Flasche à 20 cl', 'Flaschen à 20 cl', 'Eine Flasche à 20 cl reicht für einen Drink, mit wenig Tonic knapp für zwei.'], 'ginger-beer': [200, 'Flasche à 20 cl', 'Flaschen à 20 cl', 'Eine Flasche à 20 cl reicht für ein bis zwei Drinks.'], 'ginger-ale': [200, 'Flasche à 20 cl', 'Flaschen à 20 cl', 'Eine Flasche à 20 cl reicht für ein bis zwei Drinks.'],
  'grapefruit-soda': [330, 'Dose à 33 cl', 'Dosen à 33 cl', 'Eine Dose reicht für drei Palomas.'], cola: [330, 'Dose à 33 cl', 'Dosen à 33 cl', 'Eine Dose reicht für zwei bis drei Drinks.'], lemonade: [500, 'Flasche à 50 cl', 'Flaschen à 50 cl', 'Eine Flasche reicht für drei bis vier Drinks.'],
  soda: [500, 'Flasche à 50 cl', 'Flaschen à 50 cl', 'Kleine Flaschen kaufen, offene verlieren rasch die Kohlensäure.'], 'aperitif-0': [100, 'Fläschchen à 10 cl', 'Fläschchen à 10 cl', 'Ein Fläschchen à 10 cl reicht für ein bis zwei Drinks.'], 'sparkling-0': [750, 'Flasche à 75 cl', 'Flaschen à 75 cl', 'Eine Flasche ergibt sechs bis acht Gläser.'],
  prosecco: [750, 'Flasche à 75 cl', 'Flaschen à 75 cl', 'Eine Flasche ergibt rund acht Spritz.'], champagne: [750, 'Flasche à 75 cl', 'Flaschen à 75 cl', 'Eine Flasche ergibt sieben volle Gläser oder zwölf French 75.'], 'red-wine': [750, 'Flasche à 75 cl', 'Flaschen à 75 cl', 'Für einen Schwimmer genügen 1.5 bis 2 cl.'],
  cream: [250, 'Becher à 2.5 dl', 'Becher à 2.5 dl', 'Ein Becher reicht für fünf bis acht Drinks.'], 'coconut-cream': [400, 'Dose à 4 dl', 'Dosen à 4 dl', 'Eine Dose reicht für etwa zehn Drinks. Rest einfrieren.'],
  'egg-white': [0, 'Ei', 'Eier', 'Ein Ei liefert etwa 3 cl Eiweiss. Das genügt für einen Drink.', 1], mint: [0, 'Bund', 'Bund', 'Ein Bund hat etwa 50 schöne Blätter und reicht mit Garnitur für fünf bis sechs Mojitos.', 50], basil: [0, 'Topf', 'Töpfe', 'Ein Topf hat etwa 50 Blätter und reicht für vier Gin Basil Smash.', 50],
  raspberry: [0, 'Schale à 125 g', 'Schalen à 125 g', 'Eine Schale enthält rund 30 Himbeeren. Tiefgekühlte sind zum Zerdrücken gleich gut.', 30], rosemary: [0, 'Bund', 'Bund', 'Ein Bund enthält etwa zehn Zweige.', 10], cucumber: [0, 'Gurke', 'Gurken', 'Eine Gurke ergibt rund 40 dünne Scheiben.', 40], orange: [0, 'Orange', 'Orangen', 'Eine Orange ergibt etwa sechs Scheiben oder acht Zesten.', 1], ginger: [0, 'Stück', 'Stücke', 'Ein daumengrosses Stück wiegt etwa 30 g und reicht für vier Drinks oder 1 dl Sirup.', 4],
  'sugar-syrup': [0, '', '', '100 g Zucker und 100 g Wasser ergeben etwa 1.6 dl Sirup, genug für acht bis zehn Drinks.'], sugar: [0, '', '', 'Ein gestrichener Teelöffel Zucker wiegt etwa 4 g, ein Würfel ebenso.'], 'honey-syrup': [0, '', '', '100 g Honig und 100 g Wasser ergeben etwa 1.7 dl Sirup.'], espresso: [0, '', '', 'Ein Espresso ergibt etwa 3 cl.'], ice: [0, '', '', 'Rechne pro Drink mit 250 bis 300 g Eis.'], angostura: [0, '', '', 'Eine Flasche à 20 cl enthält über 200 Dash und hält jahrelang.'],
};
for (const t of ['indian', 'dry', 'mediterranean', 'elderflower', 'cucumber', 'citrus', 'pink']) ERTRAG['tonic-' + t] = ERTRAG.tonic;
ERTRAG['bitter-lemon'] = ERTRAG.tonic;
const GEFAESS = id => ERTRAG[id]?.[1] && (ERTRAG[id][0] || ERTRAG[id][4]) ? ERTRAG[id] : null, FRUCHT = new Set(['lime', 'lemon', 'orange-juice', 'grapefruit', 'passion-puree', 'peach-puree']);
/** Menge einer Zeile in der Einheit, in der ein Stück gezählt wird (ml, Blätter oder Stück) */
const roh = (slot, id) => { const e = ERTRAG[id]; return e?.[0] ? (+slot.n || 0) * (UNITS[slot.u] || 0) : (+slot.n || 0) * (id === 'mint' && slot.u === 'stk' ? 8 : 1); };
/** «1½ Limetten»: Früchte für eine Rezeptzeile, auf halbe Stücke aufgerundet. Leer, wenn es nichts zu zählen gibt. */
export function stueck(slot, n = 1) {
  if (!FRUCHT.has(slot.ing) || slot.u === 'spritzer') return ''; const e = ERTRAG[slot.ing], x = Math.ceil(roh(slot, slot.ing) * n / e[0] * 2 - .2) / 2; if (!(x > 0)) return '';
  return `${x % 1 ? (x > 1 ? Math.floor(x) : '') + '½' : x} ${x > 1 ? e[2] : e[1]}`;
}
/** Einkaufsmenge: slots = [[Zeile, Anzahl Drinks]]. Liefert {ml, n, text} oder null. */
export function einkauf(id, slots, flasche = 0) {
  const e = GEFAESS(id), sum = slots.reduce((s, [x, n]) => s + roh(x, id) * n, 0); if (!(sum > 0)) return null;
  if (!e) { const ml = slots.reduce((s, [x, n]) => s + (+x.n || 0) * (UNITS[x.u] || 0) * n, 0); return flasche && ml > 0 ? { ml, n: Math.ceil(ml / flasche - .001), text: '' } : ml > 0 ? { ml, n: 0, text: '' } : null; }
  const n = Math.max(1, Math.ceil(sum / (e[0] || e[4]) - .15)); return { ml: e[0] ? sum : 0, n, text: `${n} ${n > 1 ? e[2] : e[1]}` };
}

/** Welche Sorte passt? [Kurzantwort, weitere Hinweise] */
export const SORTE = {
  cola: ['Cola mit Zucker', ['Der Zucker gibt dem Drink Körper und fängt Limette und Alkohol auf.', 'Zero oder Light geht, schmeckt aber dünner und hinten süsslich. Dann 0.5 cl Zuckersirup dazugeben oder mehr Limette nehmen.', 'Cola aus der Glasflasche hat meist mehr Kohlensäure. Würzige Craft-Cola passt zu dunklem Rum.']],
  tonic: ['Indian Tonic, trocken und kräftig in der Kohlensäure', ['Wacholderbetonter Gin wie Tanqueray oder Beefeater: klassisches Indian Tonic.', 'Blumiger oder feiner Gin wie Hendrick’s oder Monkey 47: mildes Tonic mit weniger Chinin und Zucker.', 'Mediterraner Gin wie Gin Mare: Tonic mit Kräutern.', 'Light-Tonic ist in Ordnung, wirkt aber bitterer. Aromatisierte Tonics überdecken guten Gin.', 'Unter «Filler & Säfte» steht jede Tonic-Sorte einzeln mit passendem Gin und Garnitur.']],
  soda: ['Neutrales Sodawasser mit viel Kohlensäure', ['Mineralwasser mit viel Salz oder Eisen verändert den Geschmack. Wähle ein neutrales.', 'Aus dem Sprudler: Wasser vorher kühlen und doppelt sprudeln.', 'Nie Zitronenlimonade statt Soda nehmen, sonst wird der Drink viel zu süss.']],
  'ginger-beer': ['Scharfes, trübes Ginger Beer', ['Es darf im Hals leicht brennen. Ginger Ale ist zu mild und zu süss für Mule und Dark & Stormy.', 'Die meisten Ginger Beer im Handel sind alkoholfrei. Ein Blick aufs Etikett lohnt sich.', 'Ist nur Ginger Ale da: eine Scheibe frischen Ingwer andrücken und mehr Limette nehmen.']],
  'ginger-ale': ['Trockenes Ginger Ale («dry»)', ['Milder und klarer als Ginger Beer. Gut zu Whiskey und Cognac.', 'Zu süsse Sorten mit einem Spritzer Zitrone ausgleichen.']],
  'grapefruit-soda': ['Limonade mit echtem Grapefruitsaft', ['Je weniger süss, desto besser. Mexikanische Sorten sind süsser als europäische.', 'Alternative: 5 cl Grapefruitsaft, 1 cl Agavensirup und 5 cl Soda.']],
  lemonade: ['Klare Zitronenlimonade, nicht zu süss', ['In England ist mit «Lemonade» genau diese sprudelnde Limonade gemeint.', 'Selber: 2 cl Zitronensaft, 2 cl Zuckersirup und 12 cl Soda.']],
  'orange-juice': ['Frisch gepresst', ['Sonst gekühlter Direktsaft. Saft aus Konzentrat schmeckt flach.', 'Orangensaft ist mild. Oft hilft ein Spritzer Zitrone.']],
  grapefruit: ['Rosa Grapefruit, frisch gepresst', ['Weisse Früchte sind bitterer, rosa Früchte süsser.', 'Grapefruit kann die Wirkung einiger Medikamente verstärken.']],
  cranberry: ['Cranberry-Getränk mit 25 bis 30 % Fruchtanteil', ['Reiner Muttersaft ist viel zu herb. Dann mit gleich viel Wasser und etwas Sirup mischen.', 'Ungesüsste Light-Sorten machen den Cosmopolitan dünn.']],
  pineapple: ['Direktsaft ohne Zuckerzusatz', ['Frisch entsaftet schäumt er beim Schütteln am schönsten.', 'Für Colada gefrorene Fruchtstücke mitmixen.']],
  tomato: ['Dicker Tomatensaft ohne Zusatz', ['Gesalzene Sorten zuerst probieren, dann würzen.', 'Bereits gewürzte Mischungen brauchen weniger Worcestersauce.']],
  apple: ['Trüber, naturreiner Apfelsaft', ['Klarer Saft ist süsser und hat weniger Aroma.', 'Säuerliche Sorten brauchen keine Zitrone mehr.']],
  prosecco: ['Prosecco Brut oder Extra Dry', ['«Brut» ist trockener als «Extra Dry», auch wenn es anders klingt.', 'Zum Aperol Spritz passt beides, zu Hugo und Bellini besser Brut.', 'Spumante hält die Bläschen länger als Frizzante.']],
  champagne: ['Trockener Schaumwein, Brut', ['Crémant oder guter Cava funktionieren in Cocktails genauso gut.', 'Teure Jahrgänge lieber pur trinken.']],
  'sparkling-0': ['Trockener alkoholfreier Schaumwein', ['Viele Sorten sind süss. Dann weniger Sirup verwenden.', 'Sehr kalt servieren, das strafft den Geschmack.']],
  'aperitif-0': ['Bitterer Aperitif ohne Alkohol', ['Bittersoda in kleinen Fläschchen ist bereits spritzig. Dann das Soda weglassen.', 'Sirupartige Alternativen aus der 70-cl-Flasche mit Schaumwein und Soda mischen.']],
  'vermouth-red': ['Italienischer roter Wermut', ['Leichte Sorten für Americano und Negroni, kräftige mit Vanille für Boulevardier und Manhattan.', 'Lieber eine kleine Flasche kaufen, die du in zwei Monaten aufbrauchst.']],
  'vermouth-dry': ['Französischer trockener Wermut', ['Hell und kräutrig, unter 5 % Zucker.', 'Frisch geöffnet schmeckt der Martini deutlich besser.']],
  'coconut-cream': ['Gesüsste Kokosnusscreme («Cream of Coconut»)', ['Sie ist nicht dasselbe wie Kokosmilch. Kokosmilch ist dünn und ungesüsst.', 'Ersatz: 2 Teile dicke Kokosmilch und 1 Teil Zuckersirup verrühren.']],
  cream: ['Vollrahm mit 35 % Fett', ['Halbrahm trennt sich schneller und bleibt nicht oben liegen.', 'Pflanzliche Alternative: Hafer-Rahm zum Schlagen.']],
  coffee: ['Kräftiger Filterkaffee, frisch gebrüht', ['Für Irish Coffee stark, für Kafi Luz dünn wie Tee.']], espresso: ['Frischer Espresso mit Crema', ['Kapselkaffee geht. Löslicher Kaffee gibt kaum Schaum.', 'Kalt gebrühter Kaffee schmeckt gut, schäumt aber weniger.']],
  tea: ['Kräftiger Schwarztee, zum Beispiel Assam oder Earl Grey', ['Doppelt so stark aufgiessen, weil Eis ihn verdünnt.']],
  sugar: ['Feiner weisser Zucker', ['Rohrzucker passt zu Rum und Cachaça, löst sich aber langsamer.']], grenadine: ['Grenadine aus Granatapfel', ['Viele Sirupe enthalten nur Aroma und Farbstoff. Ein Blick auf die Zutatenliste lohnt sich.']], orgeat: ['Mandelsirup mit echtem Mandelanteil', ['Vor Gebrauch schütteln. Nicht geeignet bei Nuss- oder Mandelallergie.']],
  lime: ['Frische, weiche Limetten', ['Saft aus der Plastiklimette schmeckt gekocht und bitter.', 'Limetten halten im Kühlschrank zwei bis drei Wochen.']], lemon: ['Unbehandelte Zitronen', ['Für Zesten zwingend unbehandelt oder Bio.', 'Meyer-Zitronen sind milder, dann weniger Zucker nehmen.']],
};
