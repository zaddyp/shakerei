// Feste Kataloge: Zutatenindex, klassische Rezepte, Flaschenvorlagen.
// Persönliche Daten (eigene Flaschen, Rezepte, Leute, Trinkbuch) stehen nie hier, sondern im Speicher (store.js).

import { NEU } from './rezepte2.js';
import { PFLANZEN } from './pflanzen.js';

export const GROUPS = [
  ['spirit', 'Spirituosen'], ['liqueur', 'Liköre'], ['bitter', 'Bitter & Aperitif'], ['wine', 'Wermut & Schaumwein'],
  ['mixer', 'Filler & Säfte'], ['sweet', 'Sirup & Süsses'], ['fresh', 'Frisches'], ['herb', 'Kräuter & Sträucher'], ['spice', 'Gewürze & Gin-Zutaten'], ['other', 'Weiteres'],
];

// [id, Name, Gruppe, Oberbegriff]. Eine Flasche erfüllt auch jede Zutat, die ihr Oberbegriff ist:
// Bourbon passt, wo «Whisky» steht, aber Whisky nicht, wo «Bourbon» verlangt ist.
const ING = [
  ['gin', 'Gin', 'spirit'], ['old-tom', 'Old Tom Gin', 'spirit', 'gin'], ['sloe-gin', 'Sloe Gin', 'liqueur'],
  ['vodka', 'Vodka', 'spirit'], ['vodka-citron', 'Vodka Citron', 'spirit', 'vodka'],
  ['rum', 'Rum', 'spirit'], ['rum-white', 'Weisser Rum', 'spirit', 'rum'], ['rum-gold', 'Goldener Rum', 'spirit', 'rum'], ['rum-dark', 'Dunkler Rum', 'spirit', 'rum'],
  ['rum-jamaica', 'Jamaika-Rum', 'spirit', 'rum-dark'], ['rhum-agricole', 'Rhum agricole', 'spirit', 'rum'], ['cachaca', 'Cachaça', 'spirit'],
  ['whisky', 'Whisky', 'spirit'], ['bourbon', 'Bourbon', 'spirit', 'whisky'], ['rye', 'Rye Whiskey', 'spirit', 'whisky'], ['scotch', 'Scotch', 'spirit', 'whisky'],
  ['scotch-islay', 'Islay-Scotch (rauchig)', 'spirit', 'scotch'], ['irish', 'Irish Whiskey', 'spirit', 'whisky'], ['whisky-jp', 'Japanischer Whisky', 'spirit', 'whisky'], ['tennessee', 'Tennessee Whiskey', 'spirit', 'whisky'],
  ['tequila', 'Tequila', 'spirit'], ['tequila-reposado', 'Tequila Reposado', 'spirit', 'tequila'], ['mezcal', 'Mezcal', 'spirit'],
  ['brandy', 'Weinbrand', 'spirit'], ['cognac', 'Cognac', 'spirit', 'brandy'], ['calvados', 'Calvados', 'spirit'], ['pisco', 'Pisco', 'spirit'],
  ['grappa', 'Grappa', 'spirit'], ['kirsch', 'Kirsch', 'spirit'], ['williams', 'Williams', 'spirit'], ['obstbrand', 'Obstbrand', 'spirit'], ['absinthe', 'Absinth', 'spirit'], ['pastis', 'Pastis', 'spirit'], ['armagnac', 'Armagnac', 'spirit', 'brandy'], ['rum-spiced', 'Spiced Rum', 'spirit', 'rum'], ['aquavit', 'Aquavit', 'spirit'],
  ['triple-sec', 'Triple Sec / Orangenlikör', 'liqueur'], ['cointreau', 'Cointreau', 'liqueur', 'triple-sec'], ['curacao', 'Orange Curaçao', 'liqueur', 'triple-sec'], ['blue-curacao', 'Blue Curaçao', 'liqueur'],
  ['maraschino', 'Maraschino', 'liqueur'], ['violette', 'Crème de Violette', 'liqueur'], ['elderflower', 'Holunderblütenlikör', 'liqueur'],
  ['chartreuse-green', 'Chartreuse verte', 'liqueur'], ['chartreuse-yellow', 'Chartreuse jaune', 'liqueur'], ['benedictine', 'Bénédictine', 'liqueur'], ['drambuie', 'Drambuie', 'liqueur'],
  ['coffee-liqueur', 'Kaffeelikör', 'liqueur'], ['amaretto', 'Amaretto', 'liqueur'], ['cream-liqueur', 'Rahmlikör', 'liqueur'], ['limoncello', 'Limoncello', 'liqueur'], ['cassis', 'Crème de Cassis', 'liqueur'],
  ['cacao', 'Crème de Cacao', 'liqueur'], ['mint-liqueur', 'Crème de Menthe', 'liqueur'], ['peach', 'Pfirsichlikör', 'liqueur'], ['sambuca', 'Sambuca', 'liqueur'], ['passionfruit', 'Passionsfruchtlikör', 'liqueur'], ['nut', 'Nusslikör', 'liqueur'], ['liqueur-other', 'Anderer Likör', 'liqueur'], ['herbal', 'Kräuterlikör', 'liqueur'],
  ['campari', 'Campari', 'bitter'], ['aperol', 'Aperol', 'bitter'], ['aperitivo', 'Anderer Aperitif', 'bitter'], ['amaro', 'Amaro', 'bitter'], ['amaro-nonino', 'Amaro Nonino', 'bitter', 'amaro'], ['cynar', 'Cynar', 'bitter', 'amaro'], ['fernet', 'Fernet', 'bitter', 'amaro'],
  ['angostura', 'Angostura Bitters', 'bitter'], ['orange-bitters', 'Orange Bitters', 'bitter'], ['peychauds', 'Peychaud’s Bitters', 'bitter'],
  ['vermouth-red', 'Roter Wermut', 'wine'], ['vermouth-dry', 'Trockener Wermut', 'wine'], ['vermouth-white', 'Weisser Wermut (bianco)', 'wine'], ['lillet', 'Lillet Blanc', 'wine'], ['prosecco', 'Prosecco', 'wine'], ['champagne', 'Champagner', 'wine'],
  ['soda', 'Sodawasser', 'mixer'], ['tonic', 'Tonic Water', 'mixer'], ['ginger-beer', 'Ginger Beer', 'mixer'], ['cola', 'Cola', 'mixer'], ['grapefruit-soda', 'Grapefruit-Limonade', 'mixer'],
  ['orange-juice', 'Orangensaft', 'mixer'], ['cranberry', 'Cranberrysaft', 'mixer'], ['pineapple', 'Ananassaft', 'mixer'], ['tomato', 'Tomatensaft', 'mixer'], ['espresso', 'Espresso', 'mixer'], ['coffee', 'Kaffee', 'mixer'],
  ['sugar-syrup', 'Zuckersirup', 'sweet'], ['sugar', 'Zucker', 'sweet'], ['honey-syrup', 'Honigsirup', 'sweet'], ['honey-ginger', 'Honig-Ingwer-Sirup', 'sweet'], ['agave', 'Agavensirup', 'sweet'], ['orgeat', 'Orgeat (Mandelsirup)', 'sweet'], ['grenadine', 'Grenadine', 'sweet'], ['elder-syrup', 'Holunderblütensirup', 'sweet'],
  ['lime', 'Limettensaft', 'fresh'], ['lemon', 'Zitronensaft', 'fresh'], ['mint', 'Minze', 'herb'], ['orange', 'Orange', 'fresh'], ['egg-white', 'Eiweiss', 'fresh'], ['cream', 'Rahm', 'fresh'], ['ginger', 'Ingwer', 'fresh'], ['cucumber', 'Gurke', 'fresh'], ['basil', 'Basilikum', 'herb'],
  ['ice', 'Eis', 'other'], ['coconut-cream', 'Kokosnusscreme', 'other'], ['salt', 'Salz', 'other'], ['cherries', 'Cocktailkirschen', 'other'], ['olives', 'Oliven', 'other'], ['tabasco', 'Tabasco', 'other'], ['worcester', 'Worcestersauce', 'other'],
  ['blackberry', 'Brombeerlikör', 'liqueur'], ['raspberry-liqueur', 'Himbeerlikör', 'liqueur'], ['cherry-liqueur', 'Kirschlikör', 'liqueur'], ['pimms', 'Pimm’s No. 1', 'liqueur'], ['gentian', 'Enzian-Aperitif', 'bitter'], ['red-wine', 'Rotwein', 'wine'],
  ['grapefruit', 'Grapefruitsaft', 'mixer'], ['apple', 'Apfelsaft', 'mixer'], ['lemonade', 'Zitronenlimonade', 'mixer'], ['ginger-ale', 'Ginger Ale', 'mixer'], ['tea', 'Schwarztee', 'mixer'], ['peach-puree', 'Pfirsichpüree', 'mixer'], ['passion-puree', 'Passionsfruchtpüree', 'mixer'],
  ['aperitif-0', 'Alkoholfreier Aperitif', 'mixer'], ['sparkling-0', 'Alkoholfreier Schaumwein', 'mixer'], ['raspberry-syrup', 'Himbeersirup', 'sweet'], ['vanilla-syrup', 'Vanillesirup', 'sweet'], ['raspberry', 'Himbeeren', 'fresh'], ['rosemary', 'Rosmarin', 'herb'],
  ...PFLANZEN,
];
export const INGREDIENTS = ING.map(([id, l, g, p]) => ({ id, l, g, p: p || null }));

// Umrechnung in ml
export const UNITS = { cl: 10, ml: 1, dash: 0.9, spritzer: 5, bl: 5, tl: 5, stk: 0, blatt: 0 };
export const UNIT_LABEL = { cl: 'cl', ml: 'ml', dash: 'Dash', spritzer: 'Spritzer', bl: 'Barlöffel', tl: 'TL', stk: 'Stk.', blatt: 'Blätter' };

// Kurzform «zutat:menge+einheit», «?» am Ende = darf fehlen
const slots = s => s.trim().split(/\s+/).map(x => {
  const m = x.match(/^([a-z0-9-]+):([\d.]+)([a-z]+)(\?)?$/);
  if (!m) throw new Error('Rezeptzeile: ' + x);
  return { ing: m[1], n: +m[2], u: m[3], ...(m[4] ? { opt: true } : {}) };
});
const R = (id, name, glass, method, s, garnish, steps) => ({ id, name, glass, method, slots: slots(s), garnish, steps, builtin: true });

export const RECIPES = [
  R('negroni', 'Negroni', 'Tumbler', 'Gerührt', 'gin:3cl campari:3cl vermouth-red:3cl', 'Orangenscheibe', 'Alles auf Eis im Tumbler verrühren, bis das Glas beschlägt.'),
  R('boulevardier', 'Boulevardier', 'Tumbler', 'Gerührt', 'bourbon:4.5cl campari:3cl vermouth-red:3cl', 'Orangenzeste', 'Auf Eis kalt rühren und auf einen grossen Eiswürfel abseihen.'),
  R('americano', 'Americano', 'Longdrink', 'Im Glas', 'campari:3cl vermouth-red:3cl soda:6cl', 'Orangenscheibe, Zitronenzeste', 'Campari und Wermut auf Eis geben, mit Soda auffüllen.'),
  R('old-fashioned', 'Old Fashioned', 'Tumbler', 'Gerührt', 'bourbon:4.5cl sugar:1stk angostura:2dash', 'Orangenzeste', 'Zucker mit Bitters und wenig Wasser auflösen, Bourbon und Eis dazu, rühren.'),
  R('manhattan', 'Manhattan', 'Coupette', 'Gerührt', 'rye:5cl vermouth-red:2cl angostura:1dash', 'Cocktailkirsche', 'Auf Eis kalt rühren und in die vorgekühlte Coupette abseihen.'),
  R('dry-martini', 'Dry Martini', 'Martiniglas', 'Gerührt', 'gin:6cl vermouth-dry:1cl', 'Olive oder Zitronenzeste', 'Auf viel Eis sehr kalt rühren, abseihen.'),
  R('vesper', 'Vesper', 'Martiniglas', 'Geschüttelt', 'gin:4.5cl vodka:1.5cl lillet:0.75cl', 'Zitronenzeste', 'Auf Eis schütteln und doppelt abseihen.'),
  R('gin-tonic', 'Gin & Tonic', 'Longdrink', 'Im Glas', 'gin:5cl tonic:15cl', 'Zitrone oder Gurke', 'Gin auf Eis, mit kaltem Tonic auffüllen, einmal kurz heben.'),
  R('gin-fizz', 'Gin Fizz', 'Longdrink', 'Geschüttelt', 'gin:4.5cl lemon:3cl sugar-syrup:1cl soda:5cl', 'Zitronenscheibe', 'Ohne Soda kräftig schütteln, abseihen, mit Soda auffüllen.'),
  R('tom-collins', 'Tom Collins', 'Longdrink', 'Im Glas', 'gin:4.5cl lemon:3cl sugar-syrup:1.5cl soda:6cl', 'Zitronenscheibe, Kirsche', 'Alles auf Eis ins Glas, mit Soda auffüllen.'),
  R('white-lady', 'White Lady', 'Coupette', 'Geschüttelt', 'gin:4cl triple-sec:3cl lemon:2cl egg-white:1stk?', '', 'Auf Eis schütteln und abseihen. Mit Eiweiss zuerst ohne Eis schütteln.'),
  R('bees-knees', 'Bee’s Knees', 'Coupette', 'Geschüttelt', 'gin:5cl lemon:2.5cl honey-syrup:2cl', 'Zitronenzeste', 'Auf Eis schütteln und doppelt abseihen.'),
  R('aviation', 'Aviation', 'Coupette', 'Geschüttelt', 'gin:4.5cl maraschino:1.5cl lemon:1.5cl violette:1bl', 'Cocktailkirsche', 'Auf Eis schütteln und abseihen.'),
  R('last-word', 'Last Word', 'Coupette', 'Geschüttelt', 'gin:2.25cl chartreuse-green:2.25cl maraschino:2.25cl lime:2.25cl', '', 'Alle Teile gleich, auf Eis schütteln und abseihen.'),
  R('corpse-reviver', 'Corpse Reviver No. 2', 'Coupette', 'Geschüttelt', 'gin:3cl triple-sec:3cl lillet:3cl lemon:3cl absinthe:1dash', 'Orangenzeste', 'Glas mit Absinth ausschwenken, Rest schütteln und abseihen.'),
  R('french-75', 'French 75', 'Flöte', 'Geschüttelt', 'gin:3cl lemon:1.5cl sugar-syrup:1.5cl champagne:6cl', 'Zitronenzeste', 'Ohne Champagner schütteln, abseihen, vorsichtig auffüllen.'),
  R('basil-smash', 'Gin Basil Smash', 'Tumbler', 'Geschüttelt', 'gin:6cl lemon:2.5cl sugar-syrup:2cl basil:12blatt', 'Basilikum', 'Basilikum andrücken, alles kräftig schütteln, doppelt auf Eis abseihen.'),
  R('whiskey-sour', 'Whiskey Sour', 'Tumbler', 'Geschüttelt', 'bourbon:4.5cl lemon:2.5cl sugar-syrup:2cl egg-white:1stk?', 'Orangenscheibe, Kirsche', 'Mit Eiweiss zuerst trocken schütteln, dann auf Eis, abseihen.'),
  R('penicillin', 'Penicillin', 'Tumbler', 'Geschüttelt', 'scotch:6cl scotch-islay:0.75cl lemon:2.25cl honey-ginger:2.25cl', 'Kandierter Ingwer', 'Ohne den rauchigen Whisky schütteln, abseihen, Islay-Scotch obenauf.'),
  R('paper-plane', 'Paper Plane', 'Coupette', 'Geschüttelt', 'bourbon:3cl aperol:3cl amaro-nonino:3cl lemon:3cl', '', 'Alle Teile gleich, auf Eis schütteln und abseihen.'),
  R('rusty-nail', 'Rusty Nail', 'Tumbler', 'Gerührt', 'scotch:4.5cl drambuie:2.5cl', 'Zitronenzeste', 'Direkt auf Eis im Tumbler rühren.'),
  R('irish-coffee', 'Irish Coffee', 'Henkelglas', 'Im Glas', 'irish:5cl coffee:12cl sugar:1tl cream:5cl', '', 'Whiskey, Zucker und heissen Kaffee verrühren, halb geschlagenen Rahm obenauf.'),
  R('daiquiri', 'Daiquiri', 'Coupette', 'Geschüttelt', 'rum-white:6cl lime:2cl sugar:2bl', 'Limettenscheibe', 'Zucker im Saft auflösen, mit Rum auf Eis schütteln, abseihen.'),
  R('mojito', 'Mojito', 'Longdrink', 'Im Glas', 'rum-white:4.5cl lime:2cl mint:6blatt sugar:2tl soda:6cl', 'Minzzweig', 'Minze mit Zucker und Limette leicht andrücken, Rum und Eis dazu, mit Soda auffüllen.'),
  R('mai-tai', 'Mai Tai', 'Tumbler', 'Geschüttelt', 'rum-jamaica:3cl rum-gold:3cl curacao:1.5cl orgeat:1.5cl sugar-syrup:0.75cl lime:3cl', 'Minze, Limettenschale', 'Auf Eis schütteln und auf Crushed Ice abseihen.'),
  R('dark-stormy', 'Dark & Stormy', 'Longdrink', 'Im Glas', 'rum-dark:6cl ginger-beer:10cl lime:1cl?', 'Limettenscheibe', 'Ginger Beer auf Eis, Rum langsam darüber giessen.'),
  R('cuba-libre', 'Cuba Libre', 'Longdrink', 'Im Glas', 'rum-white:5cl cola:12cl lime:1cl', 'Limettenschnitz', 'Alles auf Eis ins Glas geben.'),
  R('pina-colada', 'Piña Colada', 'Longdrink', 'Gemixt', 'rum-white:5cl coconut-cream:3cl pineapple:5cl', 'Ananas, Kirsche', 'Mit Eis im Mixer glatt mixen.'),
  R('caipirinha', 'Caipirinha', 'Tumbler', 'Im Glas', 'cachaca:6cl lime:3cl sugar:4tl', 'Limettenstücke', 'Limette mit Zucker andrücken, Eis und Cachaça dazu, umrühren.'),
  R('margarita', 'Margarita', 'Coupette', 'Geschüttelt', 'tequila:5cl triple-sec:2cl lime:1.5cl', 'Salzrand', 'Auf Eis schütteln und ins Glas mit Salzrand abseihen.'),
  R('tommys', 'Tommy’s Margarita', 'Tumbler', 'Geschüttelt', 'tequila:4.5cl lime:1.5cl agave:2bl', 'Limettenscheibe', 'Auf Eis schütteln und auf frisches Eis abseihen.'),
  R('paloma', 'Paloma', 'Longdrink', 'Im Glas', 'tequila:5cl lime:0.5cl grapefruit-soda:10cl salt:1stk?', 'Limettenscheibe', 'Tequila und Limette auf Eis, mit Grapefruit-Limonade auffüllen.'),
  R('naked-famous', 'Naked & Famous', 'Coupette', 'Geschüttelt', 'mezcal:2.25cl chartreuse-yellow:2.25cl aperol:2.25cl lime:2.25cl', '', 'Alle Teile gleich, auf Eis schütteln und abseihen.'),
  R('sidecar', 'Sidecar', 'Coupette', 'Geschüttelt', 'cognac:5cl triple-sec:2cl lemon:2cl', 'Orangenzeste', 'Auf Eis schütteln und abseihen.'),
  R('sazerac', 'Sazerac', 'Tumbler', 'Gerührt', 'cognac:5cl absinthe:1cl sugar:1stk peychauds:2dash', 'Zitronenzeste', 'Glas mit Absinth ausschwenken, Rest auf Eis rühren und abseihen.'),
  R('espresso-martini', 'Espresso Martini', 'Coupette', 'Geschüttelt', 'vodka:5cl coffee-liqueur:3cl sugar-syrup:1cl espresso:3cl', '3 Kaffeebohnen', 'Mit frischem Espresso sehr kräftig schütteln, doppelt abseihen.'),
  R('cosmopolitan', 'Cosmopolitan', 'Martiniglas', 'Geschüttelt', 'vodka:4cl triple-sec:1.5cl lime:1.5cl cranberry:3cl', 'Orangenzeste', 'Auf Eis schütteln und abseihen.'),
  R('moscow-mule', 'Moscow Mule', 'Kupferbecher', 'Im Glas', 'vodka:4.5cl ginger-beer:12cl lime:1cl', 'Limettenscheibe', 'Vodka und Limette auf Eis, mit Ginger Beer auffüllen.'),
  R('white-russian', 'White Russian', 'Tumbler', 'Im Glas', 'vodka:5cl coffee-liqueur:2cl cream:3cl', '', 'Vodka und Likör auf Eis rühren, Rahm darüber laufen lassen.'),
  R('bloody-mary', 'Bloody Mary', 'Longdrink', 'Gerührt', 'vodka:4.5cl tomato:9cl lemon:1.5cl worcester:2dash tabasco:1dash? salt:1stk?', 'Sellerie', 'Sanft auf Eis verrühren, abschmecken.'),
  R('aperol-spritz', 'Aperol Spritz', 'Weinglas', 'Im Glas', 'prosecco:9cl aperol:6cl soda:3cl', 'Orangenscheibe', 'Prosecco auf Eis, Aperol dazu, Spritzer Soda.'),
  R('hugo', 'Hugo', 'Weinglas', 'Im Glas', 'prosecco:12cl elder-syrup:2cl soda:4cl mint:4blatt', 'Limettenscheibe', 'Minze leicht andrücken, Eis, Sirup, Prosecco und Soda dazu.'),
  R('amaretto-sour', 'Amaretto Sour', 'Tumbler', 'Geschüttelt', 'amaretto:4.5cl bourbon:2cl? lemon:3cl sugar-syrup:0.5cl egg-white:1stk?', 'Kirsche', 'Zuerst ohne Eis, dann mit Eis schütteln, abseihen.'),
  R('garibaldi', 'Garibaldi', 'Longdrink', 'Im Glas', 'campari:4.5cl orange-juice:12cl', 'Orangenscheibe', 'Orangensaft schaumig aufschlagen, über Campari und Eis geben.'),
  ...NEU.map(([id, name, glass, method, s, garnish, d]) => R(id, name, glass, method, s, garnish, d.s.join('\n'))),
];
export const GLASSES = [...new Set(RECIPES.map(r => r.glass))].sort();
export const METHODS = [...new Set(RECIPES.map(r => r.method))].sort();

export const SHAPES = [
  ['round', 'Klassisch rund'], ['tall', 'Schlank & hoch'], ['square', 'Eckig'], ['squat', 'Bauchig, kurzer Hals'], ['shoulder', 'Breite Schultern'], ['flask', 'Cognac, geschwungen'],
  ['aperitivo', 'Konisch (Aperitivo)'], ['wine', 'Wermut / Weinform'], ['cube', 'Niedrig & kantig'], ['bitters', 'Kleine Bittersflasche'],
  ['cylinder', 'Gerader Zylinder'], ['slim', 'Sehr schmal (Grappa)'], ['bell', 'Glocke'], ['ball', 'Kugelflasche'], ['decanter', 'Karaffe'], ['apotheke', 'Apothekerflasche'], ['triangle', 'Dreikantig'], ['hexagon', 'Sechskantig'], ['octagon', 'Achtkantig'], ['waist', 'Tailliert'], ['cone', 'Hoher Kegel'], ['pocket', 'Flachmann'], ['jug', 'Steingutkrug'], ['lowwide', 'Breit & flach'], ['longneck', 'Langer Hals'], ['champ', 'Schaumwein'], ['swing', 'Bügelflasche'], ['mini', 'Miniatur'],
];
export const GLASS_COLORS = [['#e4efee', 'Klar'], ['#2f6b45', 'Grün'], ['#5b3414', 'Braun'], ['#1b1d22', 'Schwarz'], ['#8ac6dc', 'Hellblau'], ['#f0ede6', 'Weiss']];
export const LIQUID_COLORS = [['#dfeaea', 'Farblos'], ['#f0dc9c', 'Hellgelb'], ['#d9962e', 'Gold'], ['#a8541b', 'Bernstein'], ['#5a2412', 'Dunkelbraun'], ['#c4161c', 'Rot'], ['#f0591e', 'Orange'], ['#8fae2f', 'Grün'], ['#6f4a8e', 'Violett'], ['#d9bd9a', 'Crème']];

// [Name, Zutat, Vol.-%, ml, Form, Glas, Flüssigkeit, Etikett, Verschluss]. Richtwerte, je nach Abfüllung verschieden.
const C = '#e4efee', G = '#2f6b45', B = '#5b3414', K = '#1b1d22', X = '#dfeaea', AU = '#d9962e', AM = '#a8541b', DK = '#5a2412';
const T = [
  ['Tanqueray London Dry', 'gin', 43.1, 700, 'shoulder', G, X, '#f1ead6', '#b3222b'], ['Bombay Sapphire', 'gin', 40, 700, 'square', '#8ac6dc', X, '#dcecf5', '#2c5d86'], ['Hendrick’s', 'gin', 41.4, 700, 'squat', K, X, '#e9e2cf', '#1b1d22'],
  ['Beefeater', 'gin', 40, 700, 'square', C, X, '#d8323a', '#d8323a'], ['Monkey 47', 'gin', 47, 500, 'squat', B, X, '#efe9d9', '#b08a56'], ['Gin Mare', 'gin', 42.7, 700, 'shoulder', C, X, '#cfe3ee', '#e8eef2'],
  ['Absolut Vodka', 'vodka', 40, 700, 'squat', C, X, '#e8edf5', '#9aa3ad'], ['Grey Goose', 'vodka', 40, 700, 'tall', C, X, '#cfdfee', '#33506f'],
  ['Havana Club 3 Años', 'rum-white', 40, 700, 'round', C, '#f0e6b8', '#f3efe2', '#b3222b'], ['Havana Club 7 Años', 'rum-dark', 40, 700, 'round', C, AM, '#5b1c1a', '#2a1a14'], ['Bacardí Carta Blanca', 'rum-white', 37.5, 700, 'round', C, X, '#f4f2ee', '#b3222b'],
  ['Diplomático Reserva Exclusiva', 'rum-dark', 40, 700, 'squat', G, AM, '#e8d9b0', '#6b4a2a'], ['Zacapa 23', 'rum-dark', 40, 700, 'squat', C, AM, '#d9b98a', '#3a2316'], ['Appleton Estate Signature', 'rum-jamaica', 40, 700, 'shoulder', C, AM, '#efe0bd', '#1f1712'], ['Gosling’s Black Seal', 'rum-dark', 40, 700, 'round', C, DK, '#1f1f22', '#1b1d22'],
  ['Bulleit Bourbon', 'bourbon', 45, 700, 'flask', C, AM, '#eb9a45', '#1b1d22'], ['Maker’s Mark', 'bourbon', 45, 700, 'cube', C, AM, '#f1e7cf', '#b3222b'], ['Buffalo Trace', 'bourbon', 40, 700, 'shoulder', C, AM, '#e6d5ae', '#7a5a34'], ['Woodford Reserve', 'bourbon', 43.2, 700, 'flask', C, AM, '#f0ead9', '#6b4a2a'],
  ['Rittenhouse Rye', 'rye', 50, 700, 'round', C, AM, '#e8c25a', '#1b1d22'], ['Jack Daniel’s Old No. 7', 'tennessee', 40, 700, 'square', C, AM, '#1b1d22', '#1b1d22'], ['Jameson', 'irish', 40, 700, 'round', G, AU, '#f1e8cf', '#2f6b45'],
  ['Johnnie Walker Black Label', 'scotch', 40, 700, 'square', C, AM, '#1b1d22', '#1b1d22'], ['Laphroaig 10', 'scotch-islay', 40, 700, 'round', G, AU, '#f5f2e8', '#1b1d22'], ['Lagavulin 16', 'scotch-islay', 43, 700, 'shoulder', G, AM, '#f0e4c4', '#3a2316'], ['Talisker 10', 'scotch', 45.8, 700, 'shoulder', C, AU, '#e4e6e4', '#2b3c4c'], ['Nikka From The Barrel', 'whisky-jp', 51.4, 500, 'cube', C, AM, '#f4f1ea', '#1b1d22'],
  ['Patrón Silver', 'tequila', 40, 700, 'squat', C, X, '#eef0e4', '#a9c37c'], ['Don Julio Blanco', 'tequila', 38, 700, 'shoulder', C, X, '#e6eaee', '#5a7ca5'], ['Espolòn Reposado', 'tequila-reposado', 40, 700, 'square', C, '#ecca72', '#efe6cf', '#1b1d22'], ['Del Maguey Vida', 'mezcal', 42, 700, 'wine', G, X, '#cfd9a8', '#1b1d22'],
  ['Hennessy V.S', 'cognac', 40, 700, 'flask', G, AM, '#eadfbe', '#c0a060'], ['Rémy Martin VSOP', 'cognac', 40, 700, 'flask', G, AM, '#d7bb70', '#8c1f28'], ['Zuger Kirsch', 'kirsch', 41, 700, 'tall', C, X, '#f1eee6', '#8c1f28'], ['Williams', 'williams', 43, 700, 'tall', C, X, '#eef0dc', '#c0a060'], ['Grappa', 'grappa', 40, 700, 'tall', C, X, '#efe9dc', '#7a5a34'], ['Absinth', 'absinthe', 68, 700, 'tall', G, '#b7cf5a', '#e4ecc9', '#1b1d22'],
  ['Campari', 'campari', 23, 700, 'aperitivo', C, '#c4161c', '#f1f4f6', '#c0a060'], ['Aperol', 'aperol', 11, 700, 'aperitivo', C, '#f0591e', '#e8eef6', '#2c4d86'], ['Cynar', 'cynar', 16.5, 700, 'aperitivo', G, DK, '#d8323a', '#c0a060'], ['Fernet-Branca', 'fernet', 39, 700, 'round', G, DK, '#efe8cf', '#2f6b45'], ['Averna', 'amaro', 29, 700, 'round', C, DK, '#f0e2bf', '#8c1f28'], ['Amaro Montenegro', 'amaro', 23, 700, 'squat', C, '#c0692a', '#f3ecd8', '#c0a060'], ['Amaro Nonino Quintessentia', 'amaro-nonino', 35, 700, 'shoulder', C, AM, '#f0e4c8', '#7a5a34'],
  ['Cointreau', 'cointreau', 40, 700, 'cube', '#b8651f', X, '#f2e9dd', '#e0762c'], ['Grand Marnier Cordon Rouge', 'curacao', 40, 700, 'flask', B, AU, '#f1e6cd', '#b3222b'], ['Luxardo Maraschino', 'maraschino', 32, 700, 'wine', G, X, '#e6d3a4', '#b3222b'], ['St-Germain', 'elderflower', 20, 700, 'shoulder', C, '#f0dc9c', '#d8e4ee', '#c0a060'],
  ['Chartreuse verte', 'chartreuse-green', 55, 700, 'wine', C, '#a5bd3c', '#eef0d8', '#2f6b45'], ['Chartreuse jaune', 'chartreuse-yellow', 43, 700, 'wine', C, '#ecd04a', '#f3efd4', '#c0a060'], ['Drambuie', 'drambuie', 40, 700, 'flask', B, AU, '#e4d3a8', '#1b1d22'], ['Kahlúa', 'coffee-liqueur', 16, 700, 'round', B, DK, '#f0c14c', '#b3222b'], ['Disaronno', 'amaretto', 28, 700, 'cube', C, AM, '#e3b75e', '#1b1d22'], ['Baileys', 'cream-liqueur', 17, 700, 'round', B, '#d9bd9a', '#e9dfc4', '#3a2316'],
  ['Appenzeller Alpenbitter', 'herbal', 29, 700, 'round', C, DK, '#f0dfae', '#8c1f28'], ['Jägermeister', 'herbal', 35, 700, 'square', G, DK, '#e8893a', '#2f6b45'], ['Limoncello', 'limoncello', 30, 700, 'tall', C, '#f2dc4a', '#f6f0c9', '#e8c52a'], ['Sambuca', 'sambuca', 40, 700, 'round', C, X, '#dfe6f2', '#2c4d86'],
  ['Martini Rosso', 'vermouth-red', 14.4, 750, 'wine', G, DK, '#f3efe6', '#b3222b'], ['Carpano Antica Formula', 'vermouth-red', 16.5, 1000, 'wine', G, DK, '#f0e2c0', '#1b1d22'], ['Noilly Prat Original Dry', 'vermouth-dry', 18, 750, 'wine', G, '#f0dc9c', '#e5ecd2', '#2f6b45'], ['Lillet Blanc', 'lillet', 17, 750, 'wine', C, '#f0dc9c', '#f3efe0', '#c0a060'],
  ['Angostura Bitters', 'angostura', 44.7, 200, 'bitters', B, DK, '#f4efdf', '#e8c52a'], ['Peychaud’s Bitters', 'peychauds', 35, 148, 'bitters', C, '#c4161c', '#f3e8cf', '#1b1d22'], ['Orange Bitters', 'orange-bitters', 28, 148, 'bitters', B, AU, '#f0b765', '#1b1d22'],
];
// Preise in CHF bei Galaxus, abgefragt am 27.12.2026. Vorlagen ohne Preis bekommen keinen erfundenen.
const PRICE = { 'Tanqueray London Dry': 25.5, 'Bulleit Bourbon': 46, 'Havana Club 3 Años': 24, 'Cointreau': 29.9, 'Angostura Bitters': 18, 'Appenzeller Alpenbitter': 37.4, 'Laphroaig 10': 56.7, 'Campari': 22 };
export const TEMPLATES = T.map(([name, ing, abv, size, shape, glass, liquid, label, cap]) => ({ name, ing, abv, size, shape, glass, liquid, label, cap, ...(PRICE[name] ? { price: PRICE[name] } : {}) }));

// Nur auf ausdrücklichen Tipp geladen, immer als Beispiel markiert und gesammelt entfernbar.
export const DEMO = [['Tanqueray London Dry', 420], ['Campari', 210], ['Martini Rosso', 540], ['Bulleit Bourbon', 610], ['Havana Club 3 Años', 130], ['Cointreau', 350], ['Angostura Bitters', 160], ['Appenzeller Alpenbitter', 480], ['Laphroaig 10', 560], ['Chartreuse verte', 300]];
export const DEMO_PANTRY = ['lemon', 'lime', 'sugar', 'sugar-syrup', 'soda', 'tonic', 'ice', 'orange'];
