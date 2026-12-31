// Schweizer Musik zum Drink: nur Namen, Titel und Suchlinks. Es wird nichts eingebettet, geladen oder kopiert.
/** [Kennung, Name, Kurzbeschrieb, Titel als [Künstler, Titel]] */
export const MUSIK = [
  ['apero', 'Apéro', 'Locker in den Abend', [['Baschi', 'Vino Rosso'], ['Les Touristes', 'Tutto Bene'], ['RIANA', 'Kafi Crème'], ['Halunke', 'Amore'], ['Hecht', 'Mon Amour'], ['Lo & Leduc', 'SOLA'], ['Stubete Gäng', 'C\'est La Vie'], ['Les Touristes', 'Alles guet']]],
  ['rap', 'Mundart-Rap', 'Jule X, Jamal und mehr', [['Jule X', 'Wohlensee Problem'], ['JAMAL', 'Back 2 Back'], ['Jule X', 'Zistig'], ['JAMAL', 'Gester'], ['Jule X', 'Du & ig Bebe'], ['JAMAL', 'Summersprosse'], ['Jule X', 'Wieso kompliziert?'], ['Pronto', 'RIP'], ['EAZ', '7 Days'], ['L Loko & Drini', 'WILL NOMEH'], ['Splendid', 'Chalt im Quartier'], ['Stereo Luchs', 'Ziitreis'], ['LCone', 'Walti'], ['Stress', '247']]],
  ['party', 'Party', 'Wenn die Runde lauter wird', [['Lo & Leduc', '079'], ['Dabu Fantastic', 'Freedrinks und Applaus'], ['Edb', 'SAD BOY DISCO'], ['Hecht', 'Kawasaki'], ['Bligg', 'Musigg i dä Schwiiz'], ['Baschi', 'Bring en hei'], ['Trauffer', 'Heiterefahne'], ['DJ Bobo', 'Chihuahua'], ['Pepe Lienhard Band', 'Swiss Lady']]],
  ['ruhig', 'Ruhig', 'Für den letzten Schluck', [['Züri West', 'I schänke dir mis Härz'], ['Patent Ochsner', 'Für immer uf di'], ['elin', 'ohni dich'], ['Adrian Stern', 'Amerika'], ['Dachs', 'Es Chunnt Mir Irgendwie Bekannt Vor'], ['Black Sea Dahu', 'In Case I Fall for You'], ['Stephan Eicher', 'Déjeuner en paix'], ['Nina Valotti', 'Spinn']]],
  ['klassiker', 'Klassiker', 'Kennen alle, singen alle mit', [['Polo Hofer', 'Alperose'], ['Patent Ochsner', 'Scharlachrot'], ['Patent Ochsner', 'W. Nuss vo Bümpliz'], ['Gölä', 'Schwan'], ['Plüsch', 'Heimweh'], ['Span', 'Louenesee'], ['Mani Matter', 'Hemmige'], ['Rumpelstilz', 'Kiosk'], ['Mash', 'Ewigi Liäbi'], ['Grauzone', 'Eisbär'], ['Krokus', 'Bedside Radio'], ['Gotthard', 'Heaven']]],
];
/** Wo die Titel geöffnet werden: [Kennung, Name, Suchadresse] */
export const DIENSTE = [
  ['spotify', 'Spotify', 'https://open.spotify.com/search/'],
  ['apple', 'Apple Music', 'https://music.apple.com/ch/search?term='],
  ['youtube', 'YouTube', 'https://www.youtube.com/results?search_query='],
];
export const dienst = id => DIENSTE.find(d => d[0] === id) || DIENSTE[0];
export const songUrl = ([wer, titel], id) => dienst(id)[2] + encodeURIComponent(`${wer} ${titel}`.replace(/[?/]/g, ''));
/** Passende Stimmung und ein fester Titel zu einem Drink: { stimmung, song }. taste: Geschmack aus tasteOf */
export function musikZu(r, taste) {
  const t = taste.join(' '), id = /cremig|samtig|warm|Kaffee|schokoladig/.test(t) ? 'ruhig' : /kräftig|rauchig|bitter|trocken/.test(t) ? 'rap' : /tropisch|scharf|minzig|kühl|festlich|süss-sauer|fruchtig-sauer/.test(t) ? 'party' : /spritzig|leicht|erfrischend|blumig|herb/.test(t) ? 'apero' : 'klassiker';
  const s = MUSIK.find(m => m[0] === id), n = [...r.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); return { stimmung: s, song: s[3][n % s[3].length] };
}
