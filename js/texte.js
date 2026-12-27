// Alle längeren Texte: Neuigkeiten, Patch Notes, Rundgang, Anleitung, Infos, Rechtliches.
// Bei jeder neuen Funktion hier VERSION, NEWS, VERLAUF, TOUR und ANLEITUNG nachführen.
export const VERSION = '3.5.2';

/** Erscheint beim Start einmal pro Version. go: Reiter oder Blatt zum Ausprobieren */
export const NEWS = [
  { v: '3.5', ic: 'M4 3h16v17H4zM4 11h16M7 20v2M17 20v2M8 11V7h2v4M14 11V6h2v5M8 20v-5h3v5', t: 'Sechs Regaldesigns', x: 'Klassische Bar, Glasvitrine, Barschrank, modernes Kabinett, Gewölbekeller oder Marmor und Messing. Du wechselst über das Möbelzeichen oben rechts.', go: 'regale', b: 'Design wählen' },
  { v: '3.5', ic: 'M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7', t: 'Deine Top 3 zuoberst', x: 'Pinne bis zu drei Flaschen an. Der Überblick ist jetzt ein schmaler Balken, damit du dein Regal sofort siehst.', go: 'top3', b: 'Top 3 wählen' },
  { v: '3.5', ic: 'M3 4h3l2.500 11h9L20 8H7M10 20h.01M17 20h.01', t: 'Einkaufsliste bei den Zutaten', x: 'Im Reiter «Zutaten» wechselst du oben zwischen Vorrat und Einkaufsliste.', go: 'liste', b: 'Zur Einkaufsliste' },
  { v: '3.4', ic: 'M12 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0zM2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', t: 'Gesellige Runde', x: 'Beginne im «Barbuch» eine Runde und tippe an, wer dabei ist. Ein Tipp trägt für alle ein Bier oder ein Glas Wein ein. Gemixte Cocktails teilst du gleichmässig oder einzeln zu.', go: 'promille', b: 'Zur Runde' },
  { v: '3.4', ic: 'M5 3v6a2 2 0 0 0 4 0V3M7 3v18M17 3c-2 1-3 4-3 7v3h3v8z', t: 'Schätzen ohne Waage', x: 'Geschlecht und Statur genügen, sogar sie sind freiwillig. Wer auch das Essen einträgt, bekommt eine genauere Schätzung. Sie bleibt grob und sagt nie, ob jemand fahren darf.', go: 'promille', b: 'Zur Runde' },
  { v: '3.3', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', t: 'Dein Foto beim Drink', x: 'Öffne einen Cocktail und tippe im Bild auf «Eigenes Foto». Es ersetzt dort das 3D-Bild, das du jederzeit wieder einblenden kannst. Für deine Fotos gibt es zwei neue Abzeichen.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.2', ic: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', t: 'Ein Nachschlagewerk für alles', x: 'Cocktail-Bibel und Wissensbasis sind jetzt eins, geordnet nach sechs Bereichen und ohne Doppeltes. Die Suche geht über alles.', go: 'trinkbuch', b: 'Zum Barbuch' },
  { v: '3.2', ic: 'M3 4h3l2.5 11h9L20 8H7M10 20h.01M17 20h.01', t: 'Erste Hausbar direkt einkaufen', x: 'Jede Stufe zeigt die passenden Flaschen in 3D. Fehlendes setzt du mit einem Tipp auf die Einkaufsliste.', go: 'trinkbuch', b: 'Zum Barbuch' },
  { v: '3.2', ic: 'M7 3h10c0 6-1 10-5 10S7 9 7 3zM12 13v7M8 20h8', t: 'Alkoholrechner', x: 'Er schätzt pro Person Gramm und Promille aus Drinks, Bier und Wein, mit Verlauf über den Abend. Eine grobe Schätzung, keine Fahrerlaubnis.', go: 'promille', b: 'Zum Rechner' },
  { v: '3.2', ic: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5', t: 'Flaschenverzeichnis zum Stöbern', x: 'Suche zentral in allen Verzeichnissen und stell Flaschen direkt ins Regal. Welche Händler dabei sind, schaltest du selbst ein und aus.', go: 'verzeichnis', b: 'Verzeichnis öffnen' },
  { v: '3.2', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', t: 'Drinks bewerten', x: 'Nach dem Mixen vergibst du Sterne und schreibst eine Notiz. Der Durchschnitt steht beim Rezept.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.2', ic: 'M6 3h12l-4 9 3 9H7l3-9z', t: 'Messbecherformen in 3D', x: 'Tippe eine Form an und sieh sie von allen Seiten, bevor du misst.', go: 'jigger', b: 'Zum Messbecher' },
  { v: '3.2', ic: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-5 0-5-4-3-4s3 4 3 4c0 0 1-4 3-4s2 4-3 4z', t: 'Geschenke und mehr Flaschenformen', x: 'Erfasse, von wem du eine Flasche bekommen hast. 18 neue Formen stehen zur Wahl, vom Steingutkrug bis zur Taschenflasche.', go: 'add', b: 'Flasche erfassen' },
  { v: '3.2', ic: 'M12 21.500V9M12 9C8.500 8 8.500 4 12 2c3.500 2 3.500 6 0 7zM12 14.500c-4 1-6.500-1.500-6.500-5C9.500 9 12 11 12 14.500zM12 14.500c4 1 6.500-1.500 6.500-5C14.500 9 12 11 12 14.500z', t: '48 neue Zutaten', x: 'Kräuter, Sträucher, Gewürze und Gin-Zutaten sowie sieben Tonics, alle mit 3D-Bild und Beschrieb.', go: 'zutaten', b: 'Zutaten ansehen' },
  { v: '3.1', ic: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', t: 'Alles auf Englisch und Französisch', x: 'Jetzt sind auch Drinks, Schritte, Zutaten, Flaschen und die Cocktail-Bibel übersetzt. Die Sprache wechselst du unter «Mehr».', go: 'mehr', b: 'Zu «Mehr»' },
  { v: '3.0', ic: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', t: 'Die Cocktail-Bibel', x: 'Geschichte, Familien, Formeln, Eis, Sirupe und Hilfe bei misslungenen Drinks. Dazu stehen bei jedem Cocktail Hintergrund, Varianten und ein Kniff.', go: 'trinkbuch', b: 'Zum Barbuch' },
  { v: '3.0', ic: 'M4 5h16l-8 8zM12 13v7M8 20h8', t: '110 Cocktails, 14 davon ohne Alkohol', x: '52 weitere Klassiker und 14 Mocktails, alle mit 3D-Bild, Beschrieb, Schritten und Lernvideos.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.0', ic: 'M4 6h16M7 12h10M10 18h4', t: 'Den passenden Drink finden', x: 'Filtere nach Anlass, Essen, Geschmack, Stärke und Glas. Mit «Möglich mit» suchst du Drinks zu einer bestimmten Flasche.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.0', ic: 'M3 4h3l2.5 11h9L20 8H7M10 20h.01M17 20h.01', t: 'Einkaufen in Stück statt in cl', x: 'Die Einkaufsliste rechnet aus, wie viele Limetten, Zitronen und Flaschen du brauchst. Bei Cola, Tonic und Säften steht, welche Sorte passt.', go: 'liste', b: 'Zur Einkaufsliste' },
  { v: '3.0', ic: 'M11 3h2v5l3 3v10H8V11l3-3zM8 15h8', t: 'Was in der Flasche steckt', x: 'Jede Flasche zeigt Inhalt, Geschmack, Aromen und wofür sie am besten passt.', go: 'regal', b: 'Zum Regal' },
  { v: '2.7', ic: 'M12 4v11M7 10l5 5 5-5M5 20h14', t: 'Shakerei als richtige App', x: 'Lade die App auf iPhone, Android, Windows oder Mac. Sie erkennt dein Gerät, zeigt die passenden Schritte und nimmt dein eigenes Icon mit. Installiert läuft sie auch ohne Internet.', go: 'mehr', b: 'Zu «Mehr»' },
  { v: '2.7', ic: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', t: 'Deutsch, Englisch, Französisch', x: 'Wechsle die Sprache jederzeit unter «Mehr».', go: 'mehr', b: 'Zu «Mehr»' },
  { v: '2.6', ic: 'M11 3h2v5l3 3v10H8V11l3-3zM8 15h8', t: 'Stand setzen und zusehen', x: 'Der Schieber liegt jetzt direkt unter der 3D-Flasche. Beim Schieben siehst du Füllhöhe und Menge zugleich.', go: 'regal', b: 'Zum Regal' },
  { v: '2.5', ic: 'M4 5h16l-8 8zM12 13v7M8 20h8', t: 'Jeder Drink in 3D', x: 'Jeder Cocktail hat jetzt ein eigenes Bild mit Glas, Farbe, Eis und Garnitur. Dazu ein Beschrieb und die Zubereitung Schritt für Schritt. Eigene Rezepte bekommen ihr Bild automatisch.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '2.5', ic: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', t: 'Wissensbasis', x: 'Schlag nach, was hinter Spirituosen, Bitters und Zutaten steckt, wie Techniken gehen und wofür welches Werkzeug da ist. Du findest sie im «Barbuch».', go: 'trinkbuch', b: 'Zum Barbuch' },
  { v: '2.5', ic: 'M6 3h12l-4 9 3 9H7l3-9z', t: 'Messbecher-Finder', x: 'Dein Messbecher ist nicht angeschrieben? Wäge oder miss ihn aus, die App nennt die passende Grösse. Danach steht in jedem Rezept, wie du die Menge damit abmisst.', go: 'trinkbuch', b: 'Zum Barbuch' },
  { v: '2.5', ic: 'M3 4h3l2.5 11h9L20 8H7M10 20h.01M17 20h.01', t: 'Einkauf und Trinkbuch an einem Ort', x: 'Der Reiter heisst jetzt «Barbuch». Oben steht deine Einkaufsliste, auch mit freien Einträgen, darunter das Trinkbuch.', go: 'trinkbuch', b: 'Zum Barbuch' },
  { v: '2.4', ic: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5', t: '631 Flaschen im Verzeichnis', x: 'Neu mit dabei sind bekannte Marken wie Chivas Regal, Campari, Jim Beam, Jameson, Baileys und Cointreau, mit Preis und eigener 3D-Form. Deine private Bilddatei kann damit bis zu 513 Originalbilder enthalten.', go: 'add', b: 'Flasche suchen' },
  { v: '2.3', ic: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01', t: 'Private Bilddatei', x: 'Lies deine Originalbilder als ZIP ein. Die App ordnet sie den Flaschen zu und legt Etikett und Form auf das 3D-Render. Ohne Datei bleiben die Standardbilder.', go: 'mehr', b: 'Zu «Mehr»' },
  { v: '2.2', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', t: 'Originalbild direkt vom Händler', x: 'Bei Flaschen aus dem Verzeichnis öffnest du das Originalbild mit einem Tipp, kopierst es und fügst es in der App ein. Du findest es in der Flasche unter «Originaletikett».' },
  { v: '2.1', ic: 'M10 2.500h4v2.700h-4zM8.300 8.700l1.700-3.500h4l1.700 3.500zM7 8.700h10l-1.500 12.800h-7zM7.500 12.500h9', t: 'Aus Schnapsregal wird Shakerei', x: 'Die App hat einen neuen Namen. Flaschen, Rezepte und Einträge bleiben, wie sie sind. Einen eigenen Namen kannst du unter «Mehr» setzen.' },
  { v: '2.0', ic: 'M4 20h16M4 11h16M7 11V5h2v6M12 11V4h2v7M7 20v-6h2v6', t: 'Was dein Regal wert ist', x: 'Oben im Regal siehst du Flaschen, Restwert, Inhalt und mögliche Cocktails. Tippe auf den Wert für die Aufteilung.', go: 'regal', b: 'Zum Regal' },
  { v: '2.0', ic: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5', t: 'Flaschenverzeichnis mit Preisen', x: 'Beim Erfassen durchsuchst du das Verzeichnis mit Flaschen von Schweizer Händlern oder live das Angebot von Galaxus. Form, Farbe und Preis kommen mit.', go: 'add', b: 'Flasche suchen' },
  { v: '2.0', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', t: 'Dein Etikett auf der 3D-Flasche', x: 'Lade ein Foto oder Produktbild. Bei einem Bild mit ruhigem Hintergrund liest die App auch Umriss und Farben der Flasche.' },
  { v: '2.0', ic: 'M12 21.500V9M12 9C8.500 8 8.500 4 12 2c3.500 2 3.500 6 0 7zM12 14.500c-4 1-6.500-1.500-6.500-5C9.500 9 12 11 12 14.500zM12 14.500c4 1 6.500-1.500 6.500-5C14.500 9 12 11 12 14.500z', t: 'Alle Zutaten in 3D', x: 'Ingwer, Basilikum, Limette und Co. stehen im Regal, aufgeteilt in Spirituosen, Liköre, Bitter und Zutaten.', go: 'zutaten', b: 'Zutaten ansehen' },
  { v: '2.0', ic: 'M12 15a6 6 0 1 0 0-12a6 6 0 0 0 0 12zM8.500 14L7 21l5-2.500L17 21l-1.500-7', t: 'Abzeichen und eigenes App-Icon', x: 'Unter «Mehr» findest du 22 Abzeichen, das Icon zum Gestalten, Listen für Excel, den Rundgang und die Anleitung. Den Reiter «Leute» gibt es nicht mehr, Namen trägst du beim Mixen ein.', go: 'mehr', b: 'Zu «Mehr»' },
];
/** Patch Notes: grob, ein Stichwort pro Neuerung. Gestaltung nur als «Design- und Stilanpassungen». */
export const VERLAUF = [
  { v: '3.5.2', d: '27. Dezember 2026', t: ['3D-Flaschen: Spiegelung dreht mit, Etikett von hinten gedämpft'] },
  { v: '3.5.1', d: '27. Dezember 2026', t: ['Kategorien bei Zutaten und Cocktails als Kacheln', 'Design- und Stilanpassungen'] },
  { v: '3.5', d: '27. Dezember 2026', t: ['Sechs Regaldesigns', 'Top 3 im Regal anpinnen', 'Kompakter Überblick', 'Einkaufsliste neu im Reiter «Zutaten»', 'Design- und Stilanpassungen'] },
  { v: '3.4', d: '27. Dezember 2026', t: ['Gesellige Runde', 'Alkoholrechner vereinfacht', 'Drinks auf Personen verteilen', 'Speisen erfassen', 'Design- und Stilanpassungen'] },
  { v: '3.3', d: '27. Dezember 2026', t: ['Eigene Fotos direkt beim Cocktail', 'Mitgelieferte Cocktailfotos entfernt', 'Zwei neue Abzeichen', 'Aktuelles Datum vorausgefüllt', 'Design- und Stilanpassungen'] },
  { v: '3.2.1', d: '27. Dezember 2026', t: ['Sprachauswahl nur noch beim ersten Start'] },
  { v: '3.2', d: '27. Dezember 2026', t: ['Cocktail-Bibel und Wissensbasis vereint', 'Einkauf direkt aus «Die erste Hausbar»', 'Alkoholrechner', 'Flaschenverzeichnis mit Suche und wählbaren Quellen', 'Echte Cocktailfotos, eigene Fotos und Bewertungen', 'Messbecherformen in 3D', 'Flaschen als Geschenk', 'Neue Flaschenformen', 'Kräuter, Gewürze, Gin-Zutaten und Tonics', 'Design- und Stilanpassungen'] },
  { v: '3.1', d: '27. Dezember 2026', t: ['Drinks und Wissensbasis auf Englisch und Französisch'] },
  { v: '3.0', d: '27. Dezember 2026', t: ['Cocktail-Bibel', '66 neue Drinks, davon 14 alkoholfrei', 'Cocktail-Filter', 'Stückzahlen in Rezept und Einkaufsliste', 'Sortenberatung für Filler und Säfte', 'Beschriebe zu Flaschen', 'Lernvideos', 'Design- und Stilanpassungen'] },
  { v: '2.7', d: '27. Dezember 2026', t: ['App-Download mit Anleitung für dein Gerät', 'Eigenes Icon auf dem Home-Bildschirm', 'Deutsch, Englisch und Französisch', 'Bestimmungen beim ersten Start', 'Offline nutzbar', 'Sicherung mit Etikettbildern'] },
  { v: '2.6', d: '27. Dezember 2026', t: ['Fehlende 3D-Bilder behoben', 'Schieber mit Mengenangabe direkt bei der Flasche', 'Wissensbasis und Messbecher-Finder neu im «Barbuch»'] },
  { v: '2.5', d: '27. Dezember 2026', t: ['3D-Bild, Beschrieb und Schritt-für-Schritt-Anleitung zu jedem Drink', 'Wissensbasis', 'Messbecher-Finder', 'Einkaufsliste und Trinkbuch neu im Reiter «Barbuch»', 'Design- und Stilanpassungen'] },
  { v: '2.4', d: '27. Dezember 2026', t: ['Flaschenverzeichnis erweitert'] },
  { v: '2.3', d: '27. Dezember 2026', t: ['Private Bilddatei'] },
  { v: '2.2', d: '27. Dezember 2026', t: ['Originalbild vom Händler übernehmen'] },
  { v: '2.1', d: '27. Dezember 2026', t: ['Neuer Name: Shakerei'] },
  { v: '2.0', d: '27. Dezember 2026', t: ['Regalwert und Übersicht', 'Flaschenverzeichnis und Suche bei Galaxus', 'Originaletikett auf der 3D-Flasche', 'Zutaten in 3D', 'Listen als Excel und CSV, Sicherung', 'Abzeichen, Rundgang und Anleitung', 'Reiter «Mehr» statt «Leute»', 'Design- und Stilanpassungen'] },
  { v: '1.0', d: '27. Dezember 2026', t: ['Erste Version mit Regal, Cocktails, Zutaten und Trinkbuch'] },
];

/** Kurztexte hinter den «i»-Knöpfen */
export const INFO = {
  quellen: 'Ausgeschaltete Verzeichnisse fehlen in der Suche, beim Erfassen und im Preisvergleich. Deine Flaschen im Regal bleiben unverändert. Du kannst jederzeit wieder einschalten.',
  promille: 'Tippe an, für wen der nächste Drink ist, dann auf Bier oder Wein. Beide zählen nicht zu deinem Regal. Gerechnet wird mit dem Körperwasser, dem Essen und einem Abbau von 0.1 bis 0.2 Promille pro Stunde. Fehlen Angaben, nimmt die App übliche Werte und zeigt eine breitere Spanne. Medikamente, Müdigkeit und Gesundheit kennt sie nicht. Zum Fahren taugt die Schätzung nie.',
  runde: 'Aus Geschlecht und Statur schätzt die App das Gewicht. Ohne Angaben rechnet sie mit Mittelwerten, dann ist die Spanne breiter. Genaue Werte ergänzt du später bei der Person. Trag andere nur mit ihrem Einverständnis ein, und nur Erwachsene.',
  bewertung: 'Freiwillig. Der Durchschnitt steht beim Rezept, dein neustes Foto ebenso, solange du dort kein eigenes Bild gewählt hast. Eigene Fotos liegen bei deinen App-Daten.',
  bilder: 'Die Bilder bleiben auf diesem Gerät. Legst du sie auf deine Flaschen, wird der Etikett-Ausschnitt bei der Flasche gespeichert und ist überall sichtbar, wo du deine App öffnest. Flaschen mit eigenem Etikett werden nicht verändert.',
  uebersicht: 'Der Wert rechnet mit dem Rest in der Flasche: Kaufpreis mal Füllstand. Flaschen ohne Preis zählen nicht mit. Der Inhalt zählt alle Flaschen im Regal zusammen.',
  regal: 'Tippe eine Flasche an, um einzuschenken, den Stand zu setzen oder zu sehen, wofür sie noch reicht. Die Füllhöhe ist aus der Flaschenform berechnet. Der Balken darüber zeigt Anzahl, Inhalt, Restwert und mögliche Cocktails, antippen zeigt mehr.',
  cocktails: 'Die Zahl rechts sagt, wie viele Drinks dein Vorrat noch hergibt. Fehlt etwas, steht dort, was. Mit dem Herz merkst du dir Lieblinge.',
  filter: 'Alle gewählten Punkte müssen zutreffen. «Möglich mit» zeigt Drinks, in denen die Zutat vorkommt. Die Stärke ist aus üblichen Volumenprozenten geschätzt: leicht heisst unter 14 g Alkohol, kräftig ab 19 g.',
  zutaten: 'Farbig heisst vorhanden, blass heisst fehlt. Flaschen kommen automatisch aus dem Regal. Bei allem anderen tippst du auf das Zeichen oben rechts, sobald du es zu Hause hast.',
  naechstes: 'Hier steht, welche einzelne Zutat am meisten zusätzliche Cocktails möglich macht.',
  trinkbuch: 'Jeder Eintrag zieht die Menge aus der Flasche ab. Löschst du ihn, kommt sie zurück. Die Gramm Alkohol sind aus Menge und Volumenprozent geschätzt.',
  einkauf: 'Tippe auf den Kreis, sobald etwas gekauft ist. Zutaten gelten danach als vorhanden, Flaschen erfasst du im Regal. Freie Einträge wie «Servietten» gehen auch. Die Mengen sind Richtwerte: aus dem Rezept, über das du die Zutat hinzugefügt hast, sonst aus einer üblichen Menge pro Drink.',
  wissen: 'Sechs Bereiche, eine Suche. Eigene Texte zum Nachschlagen. Herkunftsgeschichten sind oft Überlieferung. Alkoholgehalt, Haltbarkeit und Allergene stehen verbindlich auf der Flasche.',
  jigger: 'Fülle den Becher beim Messen immer bis zum Rand, so ist er gedacht. Üblich sind Doppelbecher mit 4 und 2, 3 und 1.5 oder 5 und 2.5 cl. Die App vergleicht beide Becher miteinander, das ist zuverlässiger als einer allein.',
  einschenken: 'Zieht die Menge aus der Flasche ab und schreibt einen Eintrag ins Trinkbuch. Direkt danach lässt sich das rückgängig machen.',
  stand: 'Zieh den Schieber, bis die Flasche oben gleich voll ist wie deine echte. Zum Abgleichen mit der echten Flasche. Das wird nicht als getrunken gezählt.',
  reicht: 'Gerechnet mit dieser Flasche und allen anderen Zutaten, die du hast. Steht «Begrenzt durch», geht etwas anderes zuerst aus.',
  mixen: 'Die App nimmt offene Flaschen zuerst. Bei mehreren passenden kannst du unter der Zutat eine bestimmte wählen.',
  wer: 'Freiwillig. Mehrere Namen trennst du mit einem Komma, die Drinks werden gleichmässig aufgeteilt. Frühere Namen erscheinen als Vorschlag.',
  suche: 'Durchsucht die Vorlagen, das Händlerverzeichnis und deine eigenen Listen. Übernommen werden Name, Grösse, Volumenprozent, Preis, Form und Farben. Steht «ca.» beim Alkohol, ist es ein üblicher Richtwert, prüfe ihn auf dem Etikett.',
  etikett: 'Am besten klappt ein Produktbild mit einfarbigem Hintergrund und einer einzelnen, geraden Flasche. Dann übernimmt die App auch Umriss und Farben. Bei anderen Fotos ziehst du den Rahmen selbst um das Etikett. Verarbeitet wird das Bild auf deinem Gerät, gespeichert wird nur der Ausschnitt.',
  zaehlt: 'Bestimmt, in welchen Rezepten die Flasche passt. Ein Bourbon zählt auch als Whisky, umgekehrt nicht.',
  darstellung: 'Automatisch folgt dem Gerät. Die Wahl gilt auf allen deinen Geräten.',
  icon: 'Das Icon gilt für die installierte App. Wähle es, bevor du die App lädst. Innerhalb von Claude zeigt der Home-Bildschirm immer das Symbol von Claude.',
  sicherung: 'Die Sicherung enthält alles samt Etikettbildern und ist zum Zurückspielen oder Umziehen gedacht. Einträge mit gleicher Kennung werden überschrieben, alle anderen bleiben.',
  export: 'Excel enthält drei Blätter: Flaschen, eigene Rezepte und Trinkbuch. CSV enthält die Flaschen und öffnet sich in jedem Tabellenprogramm.',
  import: 'Nötig ist eine Kopfzeile mit «Name» und einer weiteren Spalte wie Zutat, Grösse, Preis oder Alkohol. Vor dem Übernehmen siehst du, was erkannt wurde. Eine Händlerliste kannst du auch nur als Verzeichnis ablegen, dann steht sie bei der Flaschensuche bereit.',
  abzeichen: 'Abzeichen gibt es fürs Sammeln, Mixen und Ausprobieren. Beispielflaschen zählen nicht. Einige sind geheim.',
};

/** Rundgang: Reiter, hervorgehobenes Element, Titel, Text */
export const TOUR = [
  ['regal', '', 'Willkommen', 'In einer Minute kennst du die wichtigsten Funktionen. Du kannst jederzeit abbrechen und den Rundgang unter «Mehr» neu starten.'],
  ['regal', '.leiste', 'Dein Regal auf einen Blick', 'Anzahl Flaschen, Inhalt, Restwert und wie viele Cocktails gerade möglich sind. Antippen zeigt mehr. Darüber stehen deine Top 3.'],
  ['regal', '.shelf', 'Flaschen mit echtem Füllstand', 'Tippe auf eine Flasche, um sie zu drehen, einzuschenken oder zu sehen, wofür sie noch reicht.'],
  ['regal', '#fab', 'Flasche erfassen', 'Suche im Händlerverzeichnis oder bei Galaxus. Mit einem Foto kommt das Originaletikett auf die Flasche.'],
  ['cocktails', '.kats', 'Was kannst du mixen?', '«Jetzt möglich» zeigt alles, wofür dein Vorrat reicht. Jeder Drink hat Bild, Beschrieb und Schritte. Mit dem Filter suchst du nach Anlass, Essen, Geschmack oder Zutat. Aus jedem Klassiker machst du mit «Eigene Variante» dein eigenes Rezept.'],
  ['zutaten', '.kats', 'Acht Kategorien', 'Tippe auf eine Kachel, um die Kategorie zu öffnen. Spirituosen, Liköre und Bitter kommen aus deinem Regal, den Rest markierst du selbst als vorhanden.'],
  ['trinkbuch', '#body', 'Barbuch: Wissen und Drinks', 'Cocktail-Bibel, gesellige Runde, Messbecher-Finder, Alkoholrechner und Trinkbuch an einem Ort. Beim Mixen und Einschenken entsteht automatisch ein Eintrag, auf Wunsch mit Namen, Foto und Bewertung.'],
  ['mehr', '#body .list', 'Alles Weitere', 'Abzeichen, Flaschenverzeichnis, eigenes Icon, Excel-Listen, Sicherung und Anleitung. Die kleinen «i» erklären jede Funktion an Ort und Stelle.'],
];

export const ANLEITUNG = [
  ['Flaschen erfassen', ['Tippe im Regal auf das Plus und such den Namen. Vorschläge kommen aus den Vorlagen, dem Händlerverzeichnis und deinen Listen.', 'Mit «Bei Galaxus suchen» fragst du das aktuelle Angebot samt Preis ab. Dafür muss der Galaxus-Connector in Claude verbunden sein, beim ersten Mal fragt Claude nach deiner Erlaubnis.', 'Alles lässt sich vor dem Speichern anpassen, auch Form, Farben und Preis.', 'Hast du die Flasche bekommen, setz «Als Geschenk erhalten» und trag ein, von wem. Im Regal findest du sie unter «Geschenke».']],
  ['Flaschenverzeichnis', ['Im Regal oder unter «Mehr» öffnest du das Verzeichnis. Such nach Name, Art, Hersteller oder Land und ordne nach Preis.', 'Eine Flasche stellst du von dort ins Regal oder setzt sie auf die Einkaufsliste.', 'Unter «Verzeichnisse wählen» schaltest du jede Quelle ein oder aus, auch deine eigenen Listen.']],
  ['Originaletikett übernehmen', ['Tippe in der Flasche auf «Originaletikett» und öffne das Originalbild. Tippe es lange an, wähle «Kopieren» und füge es in der App im gestrichelten Feld ein. Ein gesichertes Bild oder ein eigenes Foto geht ebenso.', 'Die App liest aus einem Produktbild Umriss, Glas, Inhalt, Verschluss und Etikett. Den Ausschnitt verschiebst du an den Ecken.', 'Ist die Flasche eckig oder flach, stellst du das bei «Querschnitt» ein. Ein Bild von vorne verrät die Tiefe nicht.']],
  ['App laden', ['Unter «Mehr» tippst du auf «App laden». Die App erkennt Gerät und Browser und zeigt die passenden Schritte.', 'Wähle Name und Icon vorher. Eine schon installierte App übernimmt ein neues Icon nicht.', 'Auf dem iPhone hat die installierte App einen eigenen Speicher. Speichere vorher eine Sicherung und lies sie beim ersten Start ein.']],
  ['Private Bilddatei', ['Unter «Mehr» liest du eine ZIP mit Originalbildern ein. Wie du sie erstellst, steht dort.', 'Mit «Auf die Flaschen legen» bekommen alle passenden Flaschen im Regal Etikett, Form und Farben vom Original. Bei neuen Flaschen aus dem Verzeichnis passiert das automatisch.', 'Öffne die ZIP auf dem iPhone nicht vorher, sonst wird sie entpackt.']],
  ['Einschenken und mixen', ['In der Flasche wählst du 2, 4 oder 6 cl oder eine eigene Menge.', 'Im Cocktail stellst du die Anzahl ein und tippst auf «Mixen und eintragen». Die App zieht jede Zutat aus der passenden Flasche ab.', 'Verschätzt? «Rückgängig» gleich danach, oder den Eintrag im Trinkbuch löschen.', 'Nach dem Mixen kannst du Sterne vergeben, ein Foto einfügen und eine Notiz schreiben. Später tippst du dafür im Trinkbuch auf den Eintrag.', 'Ein eigenes Bild für den Cocktail selbst wählst du im Rezept unten rechts im Bild mit «Eigenes Foto».']],
  ['Reicht noch für', ['Jede Flasche zeigt, für welche Drinks sie reicht und was sonst zuerst ausgeht.', 'Beim Cocktail steht, wie viele Drinks möglich sind und welche Zutat begrenzt.']],
  ['Cocktails filtern', ['Tippe bei den Cocktails auf «Filter». Du wählst Anlass, Essen, Geschmack, Stärke, Glas und Zutaten. Aktive Filter stehen über der Liste und lassen sich einzeln entfernen.', 'Unter «Ohne» schliesst du Drinks mit Ei, Milch, Mandeln oder Koffein aus. Verbindlich ist bei Allergien immer das Etikett.', 'Im Cocktail selbst führt «Passt zu» direkt zu ähnlichen Drinks.']],
  ['Eigene Rezepte', ['Öffne einen Klassiker und tippe auf «Eigene Variante». Schreib bei der Zubereitung einen Schritt pro Zeile. Das Original bleibt unverändert, Abweichungen werden angezeigt.', 'Eine Zutat kannst du an eine bestimmte Flasche binden oder als «Darf fehlen» markieren.']],
  ['Regal einrichten', ['Bis zu drei Lieblinge stehen zuoberst. Wähle sie über den Stift bei «Meine Top 3» oder tippe in der Flasche auf «Anpinnen».', 'Mit dem Möbelzeichen oben rechts wählst du zwischen sechs Regaldesigns. Die Wahl gilt auch für die Zutaten.', 'Die Lupe oben rechts öffnet die Suche.']],
  ['Zutaten und Einkaufsliste', ['Tippe auf das Zeichen an einer Zutat, sobald du sie zu Hause hast.', 'In der Zutat selbst setzt du sie auf die Einkaufsliste. Diese steht im Reiter «Zutaten» neben dem Vorrat. Im Cocktail setzt ein Knopf alles Fehlende auf einmal darauf.', 'Du schreibst auch freie Einträge auf die Liste. Der Kreis hakt sie ab.', 'Stell über der Liste ein, für wie viele Drinks pro Cocktail du einkaufst. Die App rechnet daraus Früchte, Packungen und Flaschen aus.']],
  ['Cocktail-Bibel und Lernvideos', ['Die Bibel im Reiter «Barbuch» ist nach sechs Bereichen geordnet: Grundlagen, Mixen, Drinks, Zutaten, Ausrüstung und Gäste. Die Suche geht über alles.', 'Unter «Die erste Hausbar» setzt du fehlende Flaschen direkt auf die Einkaufsliste.', 'Bei Cocktails und Techniken stehen Lernvideos. Sie öffnen sich bei YouTube, in der App selbst wird nichts von dort geladen.']],
  ['Messbecher', ['Der Messbecher-Finder bestimmt den Inhalt unbeschrifteter Becher: mit der Waage, dem Lineal oder einem Messlöffel. Speicherst du deinen Becher, steht im Rezept bei jeder Menge die passende Füllung.', 'Beim Messen tippst du zuerst auf die Form deines Bechers. Das grosse Bild zeigt sie in 3D.']],
  ['Gesellige Runde und Alkoholrechner', ['Tippe im «Barbuch» auf «Gesellige Runde beginnen» und wähle, wer dabei ist. Geschlecht, Statur und Gewicht sind freiwillig.', 'Ein Tipp auf «Bier» oder «Wein» trägt für alle gewählten Personen ein Glas ein. Andere Mengen, eine geteilte Flasche oder eine frühere Zeit findest du zum Aufklappen darunter.', 'Drinks aus deinem Regal ohne Namen stehen unter «Noch nicht zugeteilt». Verteile sie auf alle, auf eine Person oder in ungleichen Anteilen.', 'Trägst du auch das Essen ein, wird die Schätzung genauer. Sie bleibt grob und sagt nie, ob du fahren darfst.']],
  ['Wert des Regals', ['Gerechnet wird Kaufpreis mal Füllstand. Trag fehlende Preise in der Flasche nach, dort hilft auch die Suche bei Galaxus.']],
  ['Listen und Sicherung', ['Unter «Mehr» speicherst du eine Sicherung oder eine Excel-Liste und liest beides wieder ein.', 'Eine Händlerliste kannst du als eigenes Verzeichnis ablegen, ohne dass alle Flaschen im Regal landen.']],
];

/** Beim ersten Start zu akzeptieren. Bei wesentlichen Änderungen FASSUNG und STAND anpassen, dann fragt die App erneut. */
export const FASSUNG = '1';
export const STAND = 'Stand: 27. Dezember 2026';
export const BEDINGUNGEN = [
  ['Wofür die App gedacht ist', ['Shakerei ist ein privates Hobbyprojekt von @zaddyp für den privaten Gebrauch. Jede andere Nutzung braucht vorher sein Einverständnis.', 'Die App ist kostenlos, ohne Werbung und ohne Provision. Sie verkauft nichts und ist von keinem Händler oder Hersteller beauftragt.']],
  ['Alkohol', ['Die App richtet sich an Erwachsene ab 18 Jahren. Trink massvoll und fahre danach nicht.', 'Gramm Alkohol sind Schätzungen. Sie sagen nichts über Fahrtüchtigkeit oder Gesundheit aus.', 'Achte bei Gästen auf Allergien, etwa bei Eiweiss, Nüssen oder Milch.']],
  ['Inhalte und Bilder', ['Marken und Etiketten gehören ihren Inhabern. Lade nur Bilder, die du verwenden darfst, und gib Händlerbilder nicht weiter.']],
  ['Keine Gewähr', ['Rezepte, Mengen, Preise und Beschriebe können Fehler enthalten. Massgebend sind Etikett und Händler.', 'Sichere deine Daten selbst. Für Schäden aus der Nutzung wird nicht gehaftet, soweit das Gesetz es zulässt. Es gilt Schweizer Recht.']],
];
export const DATENSCHUTZ = cloud => [
  cloud ? 'Deine Flaschen, Rezepte, Einträge und Einstellungen liegen im Speicher dieser App in deinem Claude-Konto. Sie sind privat, solange du die App nicht teilst.' : 'Deine Flaschen, Rezepte, Einträge und Einstellungen liegen nur in diesem Browser auf diesem Gerät. Die App liegt bei GitHub Pages. GitHub sieht beim Laden deine IP-Adresse.',
  'Es gibt keine Werbung, keine Statistik und keine Weitergabe an Dritte durch diese App.',
  'Etikettfotos werden auf deinem Gerät ausgewertet. Gespeichert wird nur der zugeschnittene Ausschnitt.',
  'Fotos deiner Drinks, Bewertungen und Notizen liegen am selben Ort wie deine übrigen Daten. Standortangaben im Foto werden beim Verkleinern entfernt.',
  'Runden, Speisen, Geschlecht, Statur, Gewicht, Körpergrösse und Alter im Alkoholrechner sind freiwillig und bleiben ebenfalls dort. Sie gehen an niemanden. Trag andere Personen nur mit ihrem Einverständnis ein, löschen kannst du sie jederzeit.',
  'Bei der Suche bei Galaxus geht dein Suchbegriff über den Claude-Connector an Galaxus. Das passiert nur, wenn du auf den Knopf tippst.',
  'Lernvideos sind gewöhnliche Links. Erst wenn du einen antippst, öffnet sich YouTube und erhält deine Verbindungsdaten.',
  'Trägst du Namen von Gästen ein, sag es ihnen am besten. Du kannst Einträge jederzeit löschen.',
  'Teilst du die App oder eine Sicherung, sehen andere auch das Trinkbuch.',
];
export const RECHT = {
  haftung: ['Haftung', ['Mengen, Alkoholgehalt, Preise und Werte sind Richtwerte ohne Gewähr. Massgebend sind Etikett und Händler.', 'Die Angabe in Gramm Alkohol ist eine Schätzung. Sie sagt nichts über Fahrtüchtigkeit oder Gesundheit aus. Wer trinkt, fährt nicht.', 'Achte bei Gästen auf Allergien, etwa bei Eiweiss, Nüssen oder Milch. Spirituosen sind ab 18 Jahren.']],
  nutzung: ['Copyright und Nutzung', ['© 2026 @zaddyp. Alle Rechte an Programm, Gestaltung, Zeichnungen und eigenen Texten vorbehalten.', 'Die App ist für den privaten, nicht kommerziellen Gebrauch gedacht. Jede andere Nutzung braucht das Einverständnis von @zaddyp.']],
  videos: ['Lernvideos', ['Die Videos stammen von unabhängigen Kanälen auf YouTube. Die Rechte liegen bei ihnen. Die App verlinkt nur und bettet nichts ein.', 'Es besteht keine Verbindung zu den Kanälen. Auf Inhalt, Werbung und Verfügbarkeit der Videos hat die App keinen Einfluss.']],
  marken: ['Marken und Etiketten', ['Marken- und Produktnamen gehören ihren Inhabern und stehen hier nur zur Beschreibung. Es besteht keine Verbindung zu Herstellern oder Händlern.', 'Etiketten und Produktfotos sind meist urheberrechtlich geschützt. Die App liefert deshalb keine mit. Im Verzeichnis stehen nur Angaben und gemessene Umrisse und Farben.', 'Bilder, die du selbst lädst, sind für deinen privaten Gebrauch. Gib sie nicht öffentlich weiter, auch nicht über eine geteilte App.']],
};
export const LIZENZEN = [
  ['three.js 0.170', 'MIT-Lizenz, © 2010–2024 three.js authors. 3D-Darstellung.', 'https://github.com/mrdoob/three.js/blob/dev/LICENSE'],
  ['SheetJS Community Edition 0.20.3', 'Apache-Lizenz 2.0, © 2012–heute SheetJS LLC. Lesen und Schreiben von Excel-Dateien.', 'https://docs.sheetjs.com/docs/miscellany/license/'],
];
export const QUELLEN = 'Name, Preis, Grösse, Alkoholgehalt und Herkunft im Verzeichnis stammen von den öffentlichen Seiten von Mövenpick Wein, Schuler, Denner, Manor und Otto’s, Stand ';
