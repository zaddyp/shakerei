// Ordnet Handelsnamen einer Zutat zu und räumt Namen auf. Gebraucht vom Verzeichnis, vom Listenimport und von der Galaxus-Suche.
const RULES = [
  [/0[.,]0 ?%|alkoholfrei|entalkohol|\bzero\b|lyre/i, null],
  [/adventskalender|calendrier|\bset\b|\d+ ?x ?\d+ ?cl|geschenk|probier|tasting|seltzer|smirnoff ice|\bice\b.*vodka|weekend|ready to|dose|floreale|vibrante|spritz\b|by the dram/i, null],
  [/angostura/i, 'angostura'], [/peychaud/i, 'peychauds'], [/orange bitter/i, 'orange-bitters'],
  [/campari/i, 'campari'], [/aperol/i, 'aperol'], [/cynar/i, 'cynar'], [/fernet/i, 'fernet'], [/nonino.*(amaro|quintess)|amaro nonino/i, 'amaro-nonino'], [/averna|montenegro|\bamaro\b|ramazzotti|lucano/i, 'amaro'],
  [/lillet/i, 'lillet'], [/chartreuse.*(jaune|gelb|yellow)/i, 'chartreuse-yellow'], [/chartreuse/i, 'chartreuse-green'], [/b[ée]n[ée]dictine/i, 'benedictine'], [/drambuie/i, 'drambuie'], [/cointreau/i, 'cointreau'], [/grand marnier|cura[cç]ao/i, 'curacao'], [/triple sec/i, 'triple-sec'],
  [/maraschino/i, 'maraschino'], [/violette/i, 'violette'], [/st[.-]? ?germain|holunder.*lik/i, 'elderflower'], [/kahl[uú]a|kaffeelik|coffee liq|tia maria/i, 'coffee-liqueur'], [/amaretto|disaronno/i, 'amaretto'], [/baileys|amarula|\bcream\b|rahmlik/i, 'cream-liqueur'], [/limonce|limoncino/i, 'limoncello'], [/cassis/i, 'cassis'], [/cacao/i, 'cacao'], [/menthe|pfefferminz|\bmint\b/i, 'mint-liqueur'], [/sambuca/i, 'sambuca'], [/passo[aã]|passion/i, 'passionfruit'],
  [/sarti|ap[ée]rosa|aperitif bitter|\baperitivo\b/i, 'aperitivo'], [/vermouth|vermut|wermut|martini/i, t => /dry|extra dry|trocken/i.test(t) ? 'vermouth-dry' : /bianco|blanc|white/i.test(t) ? 'vermouth-white' : 'vermouth-red'],
  [/sloe/i, 'sloe-gin'], [/gin lik/i, 'liqueur-other'], [/absinth/i, 'absinthe'], [/pastis|pernod|ricard/i, 'pastis'],
  [/j[äa]germeister|kr[äa]uterlik|alpenbitter|appenzeller|kloster/i, 'herbal'], [/n[uü]ss|haselnu|\bnuss\b|frangelico|nocino/i, 'nut'], [/lik[öo]r|liqueur|liquore|bull vodka/i, 'liqueur-other'],
  [/old tom/i, 'old-tom'], [/\bgin\b|jinpero|gordon|tanqueray|\bgins\b/i, 'gin'], [/vod?ka|wodka/i, 'vodka'],
  [/mezcal/i, 'mezcal'], [/tequila/i, t => /reposado|a[ñn]ejo/i.test(t) ? 'tequila-reposado' : 'tequila'], [/cacha[cç]a/i, 'cachaca'], [/pisco/i, 'pisco'],
  [/spiced/i, 'rum-spiced'], [/agricole/i, 'rhum-agricole'], [/jamaica|appleton|smith ?& ?cross/i, 'rum-jamaica'], [/bacardi.*(blanca|white)|havana.*3|white rum/i, 'rum-white'], [/\brum\b|\brhum\b|\bron\b|bacardi|zacapa|diplom[aá]tico|planteray|havana|captain morgan/i, 'rum-dark'],
  [/armagnac/i, 'armagnac'], [/cognac|hennessy|r[ée]my martin/i, 'cognac'], [/calvados/i, 'calvados'], [/grappa|distillato d.uva/i, 'grappa'], [/kirsch/i, 'kirsch'], [/williams|birne/i, 'williams'], [/prune|abricot|pflaume|zwetsch|marille|quitte|obstbr|himbeer/i, 'obstbrand'], [/brandy|carlos i|weinbrand|changyu koya/i, 'brandy'],
  [/\brye\b/i, 'rye'], [/tennessee|jack daniel/i, 'tennessee'], [/bourbon|maker.?s mark|knob creek|buffalo trace|bulleit|woodford|second glance/i, t => /lady of the glen|speyside|scotch/i.test(t) ? 'scotch' : 'bourbon'],
  [/irish|redbreast|jameson|bushmills/i, 'irish'], [/nikka|japan|\bmars\b|yamazaki|hibiki|suntory/i, 'whisky-jp'], [/islay|laphroaig|lagavulin|ardbeg|caol ila|bruichladdich|bowmore|port charlotte/i, 'scotch-islay'],
  [/langatun|goldw[äa]scher|kavalan|inquota/i, 'whisky'], [/scotch|highland|speyside|macallan|balvenie|glen|talisker|oban|dalwhinnie|arran|monkey shoulder|johnnie|auchentoshan|deanston|tamdhu|dalmore|loch lomond|miltonduff|single malt/i, 'scotch'], [/whisk/i, 'whisky'], [/aquavit/i, 'aquavit'],
];
/** Liefert Zutat-ID, null (gehört nicht ins Regal) oder undefined (unbekannt). */
export function guessIng(text) { for (const [re, v] of RULES) if (re.test(text)) return typeof v === 'function' ? v(text) : v; return undefined; }

const GENERIC = /^(single|blended|japanese|straight|kentucky|tennessee|premium|dry|craft|western|highlands?|isle|of|islay|fine|grande|double|cask|quarter|malt|whiske?y|gin|rum|ron|spiced|mediterranean|pacific|ocean|water|yuzu|atlantic|galician|rheinland|schwarzwald|tequila|limoncello|bourbon|rye|pure|swiss|95%|distilleria|reserva|exclusiva|bodega|sherry|finish)$/i;
/** «Dry Gin Knut Hansen» wird zu «Knut Hansen Dry Gin», Grössen und Prozente fallen weg. */
export function tidy(name) {
  let s = String(name).replace(/\b\d+([.,]\d+)? ?%( ?(vol|alc)\.?(\/vol)?)?/gi, '').replace(/\b\d+([.,]\d+)? ?(cl|ml|dl|liter)\b/gi, '').replace(/\s*,?\s*villa ?de ?varda/gi, ', Villa de Varda').replace(/\b(Portugal|Spanien|Island)\b\s*$/i, '').replace('Goldfitter', 'Goldflitter').replace(/[\s,]+$/, '').replace(/\s+/g, ' ').trim();
  const w = s.split(' '); let i = 0; while (i < w.length - 1 && GENERIC.test(w[i])) i++;
  if (i && /^(gin|whiske?y|rum|ron|tequila|cask|limoncello)$/i.test(w[i - 1])) { const head = w.slice(0, i).join(' ').replace(/^(.*)\b(Gin|Rum) \2$/i, '$1$2'), rest = w.slice(i).join(' '); s = new RegExp('\\b' + w[i - 1] + '\\b', 'i').test(rest) ? rest : `${rest} ${head}`; }
  return s.replace(/^(Nonino Distillatori|Distilleria Berta|Distillerie Berta|Pères Chartreux|Distilleria Levi)\s+/, (m, a) => a.includes('Chartreux') ? '' : a.replace(/Distillator[ei]|Distilleri[ea]/g, '').trim() + ' ').replace(/^(Berta) (\d{4}) (.*)$/, '$1 $3 $2').trim();
}
/** Übliche Volumenprozente, wenn das Verzeichnis keine nennt. */
export const typicalAbv = g => ({ spirit: 40, liqueur: 20, bitter: 23, wine: 16 }[g] ?? 40);
/** Farbe des Inhalts, wenn Glas oder Etikett sie verdecken. */
export const typicalLiquid = ing => /^(gin|old-tom|vodka|vodka-citron|rum-white|tequila|mezcal|kirsch|williams|obstbrand|grappa|cointreau|triple-sec|sambuca|cachaca|pisco|maraschino|aquavit)$/.test(ing) ? '#dfeaea' : /^(vermouth-red|fernet|coffee-liqueur|herbal|amaro|cynar|angostura)$/.test(ing) ? '#5a2412' : /^(vermouth-dry|vermouth-white|lillet|elderflower)$/.test(ing) ? '#f0dc9c' : /^(cream-liqueur)$/.test(ing) ? '#d9bd9a' : /^(campari|peychauds|sloe-gin|cassis|aperitivo|passionfruit)$/.test(ing) ? '#c4161c' : ing === 'aperol' ? '#f0591e' : ing === 'absinthe' || ing === 'chartreuse-green' ? '#a5bd3c' : ing === 'limoncello' || ing === 'chartreuse-yellow' ? '#ecd04a' : /^(scotch|irish|cognac|tequila-reposado)/.test(ing) ? '#d9962e' : '#a8541b';
