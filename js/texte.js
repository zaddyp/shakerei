// Alle längeren Texte: Neuigkeiten, Patch Notes, Rundgang, Anleitung, Infos, Rechtliches.
// Neue Funktionen erhöhen die zweite Stelle (3.17 → 3.18), Detailanpassungen die dritte (3.17 → 3.17.1, ohne Hinweis beim Start).
// Bei jeder neuen Funktion hier VERSION, NEWS, VERLAUF, TOUR und ANLEITUNG nachführen.
export const VERSION = '3.19';

/** Erscheint beim Start einmal pro Version. go: Reiter oder Blatt zum Ausprobieren */
export const NEWS = [
  { v: '3.19', ic: 'M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0z', t: 'Jeder Drink hat seinen Song', x: 'Ein eigener Titel, der nach dem Drink klingt, mit einem Satz dazu.', go: 'musik', b: 'Zu den Songs' },
  { v: '3.18', ic: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 2-6 6-6s6 2 6 6M16 5.500a3 3 0 0 1 0 5.500M17.500 14.500c2.300.6 3.500 2.400 3.500 5.500', t: 'Übersicht über vergangene Runden', x: 'Alle geselligen Runden mit Drinks und Personen auf einen Blick.', go: 'runden', b: 'Zu den Runden' },
  { v: '3.18', ic: 'M4 6h16M7 12h10M10 18h4', t: 'Trinkbuch filtern', x: 'Nach Jahr, Monat, Tag, Personen, Runde oder Getränk.', go: 'trinkbuch', b: 'Zum Trinkbuch' },
  { v: '3.17', ic: 'M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z', t: '«Spritzer» als Menge', x: 'In Zaddys Amaretto Sour steht neu 1 Spritzer Zitronensaft.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.16', ic: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9', t: 'Eissorten in den Rezepten', x: 'Jedes Rezept nennt das passende Eis und führt direkt zur Bar-Bibel.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.16', ic: 'M4 4h16l-8 9zM12 13v7M8 20h8', t: 'Zaddys Amaretto Sour', x: 'Neu mit Orangensaft und einem Spritzer Zitrone, ohne Eiweiss.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.15', ic: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', t: 'Runden nachträglich anpassen', x: 'Drinks, Speisen und Dauer lassen sich auch nach dem Beenden ändern.', go: 'promille', b: 'Zur Runde' },
  { v: '3.13', ic: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.500 14L7 21l5-2.500 5 2.500-1.500-7', t: 'Ein neues geheimes Abzeichen', x: 'Unter den Abzeichen gibt es ein geheimes mehr.', go: 'abzeichen', b: 'Zu den Abzeichen' },
  { v: '3.12', ic: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9', t: 'Acht Eis-Arten', x: 'Jeder Drink zeigt das passende Eis, die Bar-Bibel erklärt alle Arten.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.11', ic: 'M4 4h16l-8 9zM12 13v7M8 20h8', t: '20 neue Cocktails', x: 'Lynchburg Lemonade, Blue Lagoon, Swimming Pool, Hurricane und weitere Spezialdrinks.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.10', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', t: 'Flaschen scannen', x: 'Ein Foto genügt: Form, Verschluss, Glas und Etikett kommen auf die 3D-Flasche.', go: 'add', b: 'Flasche erfassen' },
  { v: '3.9', ic: 'M12 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0zM2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', t: 'Gesellige Runde in Sekunden', x: 'Wähle nur, wie viele ihr seid. Bier und Wein trägst du direkt von der Startseite aus ein, am Ende gibt es eine Schlussbilanz.', go: 'promille', b: 'Zur Runde' },
  { v: '3.9', ic: 'M4 4h16l-8 9zM12 13v7M8 20h8', t: 'Cocktail mixen, Schritt für Schritt', x: 'Im Cocktail wählst du «Cocktail mixen» oder «Bereits gemixt» und tippst an, wer mittrinkt.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.8', ic: 'M4 3h16v17H4zM4 11h16M7 20v2M17 20v2M8 11V7h2v4M14 11V6h2v5M8 20v-5h3v5', t: '19 neue Regaldesigns', x: 'Vom Fasskeller bis zum Neonstrand. Sechs stehen sofort zur Wahl, 13 schaltest du mit Abzeichen frei.', go: 'regale', b: 'Design wählen' },
  { v: '3.7', ic: 'M8 5l11 7-11 7z', t: 'Tutorials', x: 'Kurze Tutorials zeigen dir jede Funktion beim ersten Benutzen. Du findest sie auch unter «Mehr» und in der Anleitung.', go: 'tutorials', b: 'Zu den Tutorials' },
  { v: '3.7', ic: 'M6 3h12l-4 9 3 9H7l3-9z', t: 'Dein Messbecher zuerst', x: 'Vor dem ersten Mixen legst du die Grösse deines Messbechers fest. Danach steht bei jeder Menge die passende Füllung.', go: 'jigger', b: 'Zum Messbecher' },
  { v: '3.6', ic: 'M12 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0zM2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', t: 'Gesellige Runde einfacher', x: 'Der Name genügt, alles Weitere lässt sich später ergänzen. Speisen trägst du vor oder während der Runde ein.', go: 'promille', b: 'Zur Runde' },
  { v: '3.5', ic: 'M4 3h16v17H4zM4 11h16M7 20v2M17 20v2M8 11V7h2v4M14 11V6h2v5M8 20v-5h3v5', t: 'Sechs Regaldesigns', x: 'Von der klassischen Bar bis zum Gewölbekeller. Du wechselst über das Möbelzeichen oben rechts.', go: 'regale', b: 'Design wählen' },
  { v: '3.5', ic: 'M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7', t: 'Deine Top 3', x: 'Pinne bis zu drei Flaschen zuoberst ins Regal.', go: 'top3', b: 'Top 3 wählen' },
  { v: '3.4', ic: 'M12 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0zM2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', t: 'Gesellige Runde und Alkoholrechner', x: 'Drinks, Bier und Wein pro Person, mit grober Schätzung der Promille. Sie sagt nie, ob jemand fahren darf.', go: 'promille', b: 'Zur Runde' },
  { v: '3.3', ic: 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', t: 'Eigene Fotos und Bewertungen', x: 'Gib deinen Drinks Sterne, eine Notiz und ein Foto.', go: 'cocktails', b: 'Zu den Cocktails' },
  { v: '3.2', ic: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5', t: 'Flaschenverzeichnis', x: 'Suche nach Flaschen mit Preis und stell sie direkt ins Regal.', go: 'verzeichnis', b: 'Verzeichnis öffnen' },
  { v: '3.0', ic: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', t: 'Cocktail-Bibel', x: 'Technik, Zutaten, Ausrüstung und Hintergründe zum Nachschlagen.', go: 'wissen', b: 'Zur Bibel' },
  { v: '3.0', ic: 'M4 6h16M7 12h10M10 18h4', t: '110 Cocktails mit Filter', x: 'Such nach Anlass, Essen, Geschmack oder Flasche. 14 Drinks sind alkoholfrei.', go: 'cocktails', b: 'Zu den Cocktails' },
];
/** Patch Notes: grob, ein Stichwort pro Neuerung. Gestaltung nur als «Design- und Stilanpassungen». */
export const VERLAUF = [
  { v: '3.19', d: '1. Januar 2027', t: ['Zu jedem Drink ein eigener Song', 'Neue Songliste anstelle der bisherigen Musik'] },
  { v: '3.18', d: '1. Januar 2027', t: ['Übersicht über vergangene Runden', 'Trinkbuch nach Zeit, Personen und Runden filtern', 'Drinks direkt oben in der Schlussbilanz hinzufügen'] },
  { v: '3.17', d: '1. Januar 2027', t: ['«Spritzer» als Menge'] },
  { v: '3.16', d: '1. Januar 2027', t: ['Eissorten in den Rezepten aufgeführt und verlinkt', 'Zaddys Amaretto Sour mit Orangensaft'] },
  { v: '3.15', d: '1. Januar 2027', t: ['Eingetragene Drinks nachträglich anpassen', 'Dauer einer Runde ändern', 'Drinks und Speisen nach dem Beenden nachtragen'] },
  { v: '3.14', d: '1. Januar 2027', t: ['Schweizer Musik zu jedem Drink und in der Runde', 'Moscato d’Asti in der geselligen Runde'] },
  { v: '3.13', d: '1. Januar 2027', t: ['Ein neues geheimes Abzeichen'] },
  { v: '3.12', d: '31. Dezember 2026', t: ['Acht Eis-Arten', 'Eis-Arten in der Bar-Bibel', 'Freundliche Rüge, wenn es zu viel wird', 'Stilistische Anpassungen'] },
  { v: '3.11', d: '31. Dezember 2026', t: ['20 neue Cocktails', 'Lynchburg Lemonade und weitere Spezialdrinks', 'Blue Curaçao als Zutat'] },
  { v: '3.10', d: '31. Dezember 2026', t: ['Ganze Flasche scannen, auch vor normalem Hintergrund', 'Etikett einzeln neu scannen', 'Etiketten in jeder Form', 'Etikett auf der Flasche verschieben', 'Stilistische Anpassungen'] },
  { v: '3.9', d: '31. Dezember 2026', t: ['Gesellige Runde rascher starten, auch ohne Namen', 'Laufende Runde auf der Startseite', 'Cocktails Schritt für Schritt mixen', 'Vorabwarnung bei 0.5 und 0.8 Promille', 'Schlussbilanz mit Empfehlungen', 'Stilistische Anpassungen'] },
  { v: '3.8.1', d: '28. Dezember 2026', t: ['19 weitere Regaldesigns', 'Regaldesigns mit Abzeichen freischalten', 'App-Icon: Text auch über dem Symbol', 'Stilistische Anpassungen'] },
  { v: '3.7', d: '28. Dezember 2026', t: ['Überblick beim ersten Start', 'Kurze Tutorials zu jeder Funktion', 'Messbechergrösse vor dem ersten Mixen', 'Stilistische Anpassungen'] },
  { v: '3.6', d: '27. Dezember 2026', t: ['Personen nur mit Name erfassen und später bearbeiten', 'Speisen vor und während der Runde', 'Stilistische Anpassungen'] },
  { v: '3.5', d: '27. Dezember 2026', t: ['Regaldesigns', 'Top 3 im Regal', 'Einkaufsliste im Reiter «Zutaten»', 'Stilistische Anpassungen'] },
  { v: '3.4', d: '27. Dezember 2026', t: ['Gesellige Runde', 'Drinks auf Personen verteilen', 'Stilistische Anpassungen'] },
  { v: '3.3', d: '27. Dezember 2026', t: ['Eigene Fotos beim Cocktail', 'Stilistische Anpassungen'] },
  { v: '3.2', d: '27. Dezember 2026', t: ['Alkoholrechner', 'Flaschenverzeichnis', 'Bewertungen', 'Flaschen als Geschenk', 'Weitere Zutaten und Flaschenformen', 'Stilistische Anpassungen'] },
  { v: '3.0', d: '27. Dezember 2026', t: ['Cocktail-Bibel und Lernvideos', 'Weitere Cocktails, auch alkoholfrei', 'Cocktail-Filter', 'Einkaufsliste mit Stückzahlen', 'Englisch und Französisch', 'Stilistische Anpassungen'] },
  { v: '2.7', d: '27. Dezember 2026', t: ['App zum Installieren, auch offline nutzbar', 'Eigenes Icon'] },
  { v: '2.5', d: '27. Dezember 2026', t: ['3D-Bild und Anleitung zu jedem Drink', 'Messbecher-Finder', 'Stilistische Anpassungen'] },
  { v: '2.0', d: '27. Dezember 2026', t: ['Regalwert und Übersicht', 'Suche nach Flaschen mit Preis', 'Originaletikett auf der Flasche', 'Excel, CSV und Sicherung', 'Abzeichen', 'Stilistische Anpassungen'] },
  { v: '1.0', d: '27. Dezember 2026', t: ['Erste Version'] },
];

/** Kurztexte hinter den «i»-Knöpfen */
export const INFO = {
  quellen: 'Ausgeschaltete Verzeichnisse fehlen in der Suche, beim Erfassen und im Preisvergleich. Deine Flaschen im Regal bleiben unverändert. Du kannst jederzeit wieder einschalten.',
  promille: 'Tippe auf Bier, Wein oder Cocktail und wähle, wer trinkt. Gerechnet wird mit dem Körperwasser, dem Essen und einem Abbau von 0.1 bis 0.2 Promille pro Stunde. Fehlen Angaben, rechnet die App mit einem Mann von 80 kg und zeigt eine breitere Spanne. Medikamente, Müdigkeit und Gesundheit kennt sie nicht. Zum Fahren taugt die Schätzung nie.',
  runde: 'Die Anzahl genügt. Ohne weitere Angaben rechnet die App mit einem Mann von 80 kg. Für Frauen und leichtere Personen ist der Wert dann zu tief. Tippe auf «Frau» oder «Mann», der Stift öffnet Gewicht, Grösse, Statur und Alter. Alles lässt sich auch später ändern. Trag andere nur mit ihrem Einverständnis ein, und nur Erwachsene.',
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
  etikett: '«Flasche scannen» übernimmt Form, Verschluss, Glas, Inhalt und Etikett aus einem Foto. Danach wählst du, was davon auf die Flasche kommt. «Etikett scannen» ändert nur das Etikett. Ausgewertet wird auf deinem Gerät, gespeichert wird nur das ausgeschnittene Etikett.',
  zaehlt: 'Bestimmt, in welchen Rezepten die Flasche passt. Ein Bourbon zählt auch als Whisky, umgekehrt nicht.',
  darstellung: 'Automatisch folgt dem Gerät. Die Wahl gilt auf allen deinen Geräten.',
  icon: 'Das Icon gilt für die installierte App. Wähle es, bevor du die App lädst. Innerhalb von Claude zeigt der Home-Bildschirm immer das Symbol von Claude.',
  sicherung: 'Die Sicherung enthält alles samt Etikettbildern und ist zum Zurückspielen oder Umziehen gedacht. Einträge mit gleicher Kennung werden überschrieben, alle anderen bleiben.',
  export: 'Excel enthält drei Blätter: Flaschen, eigene Rezepte und Trinkbuch. CSV enthält die Flaschen und öffnet sich in jedem Tabellenprogramm.',
  import: 'Nötig ist eine Kopfzeile mit «Name» und einer weiteren Spalte wie Zutat, Grösse, Preis oder Alkohol. Vor dem Übernehmen siehst du, was erkannt wurde. Eine Händlerliste kannst du auch nur als Verzeichnis ablegen, dann steht sie bei der Flaschensuche bereit.',
  abzeichen: 'Abzeichen gibt es fürs Sammeln, Mixen und Ausprobieren. Beispielflaschen zählen nicht. Einige sind geheim.',
};

/** Überblick beim ersten Start: Reiter, hervorgehobenes Element, Titel, Text */
export const TOUR = [
  ['regal', '', 'Willkommen', 'In einer Minute siehst du, wo du was findest. Unten wechselst du zwischen fünf Reitern.'],
  ['regal', '.shelf', 'Regal: deine Flaschen', 'Hier stehen deine Flaschen mit echtem Füllstand. Darüber siehst du Inhalt, Restwert und wie viele Cocktails möglich sind.'],
  ['cocktails', '.kats', 'Cocktails: was du mixen kannst', '«Jetzt möglich» zeigt alles, wofür dein Vorrat reicht. Beim Mixen zieht die App die Mengen von deinen Flaschen ab.'],
  ['zutaten', '.um', 'Zutaten: Vorrat und Einkauf', 'Links siehst du, was du zu Hause hast. Rechts steht deine Einkaufsliste.'],
  ['trinkbuch', '.bibel', 'Barbuch: Wissen und Runden', 'Hier findest du die Cocktail-Bibel, die gesellige Runde, den Messbecher-Finder, den Alkoholrechner, vergangene Runden und dein Trinkbuch.'],
  ['mehr', '#hilfe', 'Mehr: Einstellungen und Hilfe', 'Hier findest du alle Tutorials und die Anleitung wieder. Weiter oben sicherst du deine Daten und passt die App an.'],
];
/** Kurze Tutorials, einmal beim ersten Benutzen: [Ort, Element, Titel, Text, darf hier enden] (siehe tutorial.js). braucht: 'flasche' = erst mit einer Flasche im Regal */
export const TUTORIALS = [
  { id: 'flasche', t: 'Flasche erfassen', x: 'Vom Suchen bis zum Speichern', s: [
    ['regal', '#fab, .empty [data-act=add]', 'Neue Flasche', 'Tippe hier, um eine Flasche zu erfassen.'],
    ['fbottle', '[name=tq]', 'Zuerst suchen', 'Gib den Namen ein. Ein Treffer füllt Form, Farbe, Alkohol und Preis für dich aus.'],
    ['fbottle', '#photobox', 'Scannen, freiwillig', 'Ein Foto bringt Form und Etikett deiner Flasche auf die 3D-Flasche.'],
    ['fbottle', '#form .two', 'Grösse und Inhalt', 'Ist die Flasche schon offen, passe an, wie viel noch drin ist.'],
    ['fbottle', '#form .btn.wide:not([type]):not(a):not(label)', 'Speichern', 'Danach steht die Flasche in deinem Regal.']] },
  { id: 'einschenken', t: 'Einschenken', x: 'Füllstand und Menge', braucht: 'flasche', s: [
    ['regal', '.shelf .bot[data-act=bottle]', 'Flasche öffnen', 'Tippe auf eine Flasche.'],
    ['bottle', '.lvl', 'Stand setzen', 'Stimmt der Füllstand nicht, schiebst du ihn hier zurecht.'],
    ['bottle', '.lvl + .sect', 'Einschenken', 'Ein Tipp auf die Menge zieht sie ab und trägt sie ins Trinkbuch ein.'],
    ['bottle', '#bt h2:has([data-id=reicht])', 'Reicht noch für', 'Darunter stehen die Cocktails, die du mit dieser Flasche mixen kannst.']] },
  { id: 'finden', t: 'Cocktail finden', x: 'Auswahl und Filter', s: [
    ['cocktails', '.kats', 'Schnell auswählen', '«Jetzt möglich» zeigt, wofür dein Vorrat reicht. Bei «1 Zutat fehlt» brauchst du nur noch wenig.'],
    ['cocktails', '#filt', 'Genauer filtern', 'Such nach Anlass, Essen, Geschmack, Stärke oder einer bestimmten Flasche.']] },
  { id: 'mixen', t: 'Cocktail mixen', x: 'Vom Rezept zum Eintrag', s: [
    ['cocktails', '.list .item', 'Cocktail öffnen', 'Tippe auf einen Cocktail.'],
    ['recipe', '.mixb .step', 'Anzahl wählen', 'Mit Plus und Minus rechnet das Rezept alle Mengen um. Läuft eine Runde, steht die Zahl der Personen schon da.'],
    ['recipe', '.mixb', 'Mixen oder eintragen', '«Cocktail mixen» führt dich durch das Rezept. Steht der Drink schon da, nimmst du «Bereits gemixt».', 1],
    ['mixen', '.mixl.nr', 'Schritt für Schritt', 'Tippe an, was erledigt ist. Unten geht es mit «Fertig gemixt» weiter.', 1],
    ['wer', '[data-act=wok]', 'Wer trinkt?', 'Wähle, wer mittrinkt, und trag ein. Die App zieht jede Zutat aus der passenden Flasche ab.', 1],
    ['eintrag', '.starpick', 'Wie ist er geworden?', 'Vergib Sterne. Ein Foto und eine Notiz sind freiwillig.']] },
  { id: 'eigene', t: 'Eigenes Rezept', x: 'Klassiker anpassen oder neu schreiben', s: [
    ['cocktails', '#fab', 'Neues Rezept', 'Tippe auf das Plus. Einen Klassiker passt du im Cocktail zuunterst mit «Eigene Variante» an.'],
    ['frecipe', '#form .edit', 'Zutaten und Mengen', 'Wähle Zutat, Menge und Einheit. «Darf fehlen» heisst, der Drink geht auch ohne.'],
    ['frecipe', '[name=steps]', 'Zubereitung', 'Schreib einen Schritt pro Zeile.'],
    ['frecipe', '#form .btn.wide', 'Speichern', 'Dein Rezept steht danach bei den Cocktails unter «Eigene».']] },
  { id: 'vorrat', t: 'Zutaten markieren', x: 'Was du zu Hause hast', s: [
    ['zutaten', '.kats', 'Kategorie wählen', 'Tippe auf eine Kachel, um ihre Zutaten zu sehen.'],
    ['zutaten', '.bot.z .tick', 'Als vorhanden markieren', 'Mit dem kleinen Knopf sagst du, was du zu Hause hast. Flaschen aus deinem Regal zählen von selbst.']] },
  { id: 'einkauf', t: 'Einkaufsliste', x: 'Sammeln und abhaken', s: [
    ['zutaten', '.um [data-id="1"]', 'Zur Einkaufsliste', 'Tippe auf «Einkaufsliste».'],
    ['einkauf', '#shop', 'Etwas hinzufügen', 'Schreib auf, was fehlt. Im Cocktail setzt ein Knopf alle fehlenden Zutaten darauf.'],
    ['einkauf', '.item.buy .ok', 'Abhaken', 'Der Kreis hakt Gekauftes ab. Zutaten gelten danach als vorhanden.']] },
  { id: 'regal', t: 'Regal einrichten', x: 'Top 3 und Design', s: [
    ['regal', '.shelf [data-id=top3]', 'Lieblinge zuoberst', 'Hier pinnst du bis zu drei Flaschen an.'],
    ['regal', '#hact [data-id=regale]', 'Design wählen', 'Tippe auf das Möbelzeichen.', 1],
    ['regale', '.regale', 'Regaldesigns', 'Ein Tipp stellt um, auch bei den Zutaten. Die Designs mit Schloss schaltest du mit Abzeichen frei.', 1],
    ['top3', '.list', 'Deine Top 3', 'Tippe bis zu drei Flaschen in deiner Reihenfolge an. Sie stehen dann zuoberst.']] },
  { id: 'verzeichnis', t: 'Flaschenverzeichnis', x: 'Stöbern und übernehmen', s: [
    ['regal', '[data-act=verz]', 'Verzeichnis öffnen', 'Tippe auf «Flaschenverzeichnis».'],
    ['verzeichnis', '#dq', 'Suchen', 'Gib Name, Art, Hersteller oder Land ein. Darunter ordnest du nach Preis.'],
    ['verzeichnis', '#dl .item', 'Flasche öffnen', 'Tippe auf eine Flasche. Von dort stellst du sie ins Regal oder setzt sie auf die Einkaufsliste.']] },
  { id: 'bibel', t: 'Cocktail-Bibel', x: 'Wissen nachschlagen', s: [
    ['trinkbuch', '.bibel', 'Bibel öffnen', 'Tippe auf die Cocktail-Bibel.'],
    ['wissen', '#wq', 'Suchen', 'Die Suche geht über alle Bereiche, zum Beispiel «Schütteln» oder «Wermut».'],
    ['wissen', '#wl', 'Stöbern', 'Öffne einen Bereich. Fang am besten mit den Grundlagen an.']] },
  { id: 'messbecher', t: 'Messbecher bestimmen', x: 'Grösse wählen oder ausmessen', s: [
    ['trinkbuch', '.duo [data-id=jigger]', 'Messbecher öffnen', 'Tippe auf «Messbecher».'],
    ['jigger', '#sbody .seg', 'Unbekannte Grösse', 'Ist dein Becher nicht beschriftet, misst, wägst oder zählst du. Die App nennt die passende Grösse.'],
    ['jigger', '#paare', 'Bekannte Grösse', 'Steht sie auf dem Becher, tippst du sie direkt an. Danach zeigen alle Rezepte die passende Füllung.']] },
  { id: 'runde', t: 'Gesellige Runde', x: 'Personen, Drinks und Speisen', s: [
    ['trinkbuch', '.rstart', 'Runde beginnen', 'Tippe hier, um eine Runde zu beginnen.'],
    ['rstart', '.zahlen', 'Wie viele seid ihr?', 'Die Anzahl genügt. Namen und weitere Angaben sind freiwillig und machen die Schätzung genauer.'],
    ['rstart', '.rlos', 'Runde starten', 'Das war schon alles. Tippe hier, um loszulegen.'],
    ['promille', '.kacheln', 'Drinks und Speisen eintragen', 'Tippe auf eine Kachel und wähle, wer trinkt oder isst. Die laufende Runde steht auch zuoberst auf der Startseite.'],
    ['promille', '[data-act=rende]', 'Runde beenden', 'Am Ende siehst du die Schlussbilanz mit Empfehlungen. Die Schätzung bleibt grob und sagt nie, ob du fahren darfst.']] },
  { id: 'sichern', t: 'Sicherung', x: 'Daten speichern und einlesen', s: [
    ['mehr', '[data-act=sheet][data-id=daten]', 'Daten öffnen', 'Tippe auf «Listen und Sicherung».'],
    ['daten', '[data-act=export]', 'Sicherung speichern', 'Leg die Datei an einen sicheren Ort. Damit holst du alles zurück, auch auf einem neuen Gerät.', 1],
    ['daten', '[data-act=xlsx]', 'Als Liste speichern', 'Für Excel speicherst du deine Flaschen hier.']] },
];

export const ANLEITUNG = [
  ['Tutorials', ['Beim ersten Benutzen einer Funktion zeigt dir ein kurzes Tutorial, wie sie geht. Du kannst es jederzeit beenden.', 'Alle Tutorials stehen unter «Mehr». Dort schaltest du auch aus, dass sie von selbst erscheinen.'], ['uebersicht']],
  ['Flaschen erfassen', ['Tippe im Regal auf das Plus und such den Namen. Vorschläge kommen aus den Vorlagen, dem Händlerverzeichnis und deinen Listen.', 'Mit «Bei Galaxus suchen» fragst du das aktuelle Angebot samt Preis ab. Dafür muss der Galaxus-Connector in Claude verbunden sein, beim ersten Mal fragt Claude nach deiner Erlaubnis.', 'Alles lässt sich vor dem Speichern anpassen, auch Form, Farben und Preis.', 'Hast du die Flasche bekommen, setz «Als Geschenk erhalten» und trag ein, von wem. Im Regal findest du sie unter «Geschenke».'], ['flasche']],
  ['Flaschenverzeichnis', ['Im Regal oder unter «Mehr» öffnest du das Verzeichnis. Such nach Name, Art, Hersteller oder Land und ordne nach Preis.', 'Eine Flasche stellst du von dort ins Regal oder setzt sie auf die Einkaufsliste.', 'Unter «Verzeichnisse wählen» schaltest du jede Quelle ein oder aus, auch deine eigenen Listen.'], ['verzeichnis']],
  ['Flasche und Etikett scannen', ['Öffne die Flasche, tippe auf «Bearbeiten» und dann auf «Flasche scannen». Stell die ganze Flasche gerade in den Umriss und nimm sie auf. Ein vorhandenes Bild geht ebenso.', 'In der Kontrolle siehst du das Ergebnis in 3D. Form, Verschluss, Glas und Etikett schaltest du einzeln ein oder aus.', 'Sitzt das Etikett nicht, tippe auf «Rand anpassen» und zieh die Ecken. Mit «Etikett neu scannen» nimmst du es von nahem auf, der Rest der Flasche bleibt.', 'Höhe und Breite des Etiketts änderst du später mit «Etikett anpassen».', 'Ist die Flasche eckig oder flach, stellst du das bei «Querschnitt» ein. Ein Bild von vorne verrät die Tiefe nicht.'], ['flasche']],
  ['App laden', ['Unter «Mehr» tippst du auf «App laden». Die App erkennt Gerät und Browser und zeigt die passenden Schritte.', 'Wähle Name und Icon vorher. Eine schon installierte App übernimmt ein neues Icon nicht.', 'Auf dem iPhone hat die installierte App einen eigenen Speicher. Speichere vorher eine Sicherung und lies sie beim ersten Start ein.'], ['sichern']],
  ['Private Bilddatei', ['Unter «Mehr» liest du eine ZIP mit Originalbildern ein. Wie du sie erstellst, steht dort.', 'Mit «Auf die Flaschen legen» bekommen alle passenden Flaschen im Regal Etikett, Form und Farben vom Original. Bei neuen Flaschen aus dem Verzeichnis passiert das automatisch.', 'Öffne die ZIP auf dem iPhone nicht vorher, sonst wird sie entpackt.']],
  ['Einschenken und mixen', ['In der Flasche wählst du 2, 4 oder 6 cl oder eine eigene Menge.', 'Im Cocktail stellst du die Anzahl ein. «Cocktail mixen» zeigt das Rezept Schritt für Schritt, «Bereits gemixt» überspringt es. Danach wählst du, wer mittrinkt, und die App zieht jede Zutat aus der passenden Flasche ab.', 'Verschätzt? «Rückgängig» gleich danach, oder den Eintrag im Trinkbuch löschen.', 'Nach dem Mixen kannst du Sterne vergeben, ein Foto einfügen und eine Notiz schreiben. Später tippst du dafür im Trinkbuch auf den Eintrag.', 'Ein eigenes Bild für den Cocktail selbst wählst du im Rezept unten rechts im Bild mit «Eigenes Foto».'], ['einschenken', 'mixen']],
  ['Reicht noch für', ['Jede Flasche zeigt, für welche Drinks sie reicht und was sonst zuerst ausgeht.', 'Beim Cocktail steht, wie viele Drinks möglich sind und welche Zutat begrenzt.'], ['einschenken']],
  ['Cocktails filtern', ['Tippe bei den Cocktails auf «Filter». Du wählst Anlass, Essen, Geschmack, Stärke, Glas und Zutaten. Aktive Filter stehen über der Liste und lassen sich einzeln entfernen.', 'Unter «Ohne» schliesst du Drinks mit Ei, Milch, Mandeln oder Koffein aus. Verbindlich ist bei Allergien immer das Etikett.', 'Im Cocktail selbst führt «Passt zu» direkt zu ähnlichen Drinks.'], ['finden']],
  ['Eigene Rezepte', ['Öffne einen Klassiker und tippe auf «Eigene Variante». Schreib bei der Zubereitung einen Schritt pro Zeile. Das Original bleibt unverändert, Abweichungen werden angezeigt.', 'Eine Zutat kannst du an eine bestimmte Flasche binden oder als «Darf fehlen» markieren.'], ['eigene']],
  ['Regal einrichten', ['Bis zu drei Lieblinge stehen zuoberst. Wähle sie über den Stift bei «Meine Top 3» oder tippe in der Flasche auf «Anpinnen».', 'Mit dem Möbelzeichen oben rechts wählst du dein Regaldesign. Weitere schaltest du mit Abzeichen frei, das nötige steht beim Design. Die Wahl gilt auch für die Zutaten.', 'Die Lupe oben rechts öffnet die Suche.'], ['regal']],
  ['Zutaten und Einkaufsliste', ['Tippe auf das Zeichen an einer Zutat, sobald du sie zu Hause hast.', 'In der Zutat selbst setzt du sie auf die Einkaufsliste. Diese steht im Reiter «Zutaten» neben dem Vorrat. Im Cocktail setzt ein Knopf alles Fehlende auf einmal darauf.', 'Du schreibst auch freie Einträge auf die Liste. Der Kreis hakt sie ab.', 'Stell über der Liste ein, für wie viele Drinks pro Cocktail du einkaufst. Die App rechnet daraus Früchte, Packungen und Flaschen aus.'], ['vorrat', 'einkauf']],
  ['Cocktail-Bibel und Lernvideos', ['Die Bibel im Reiter «Barbuch» ist nach sechs Bereichen geordnet: Grundlagen, Mixen, Drinks, Zutaten, Ausrüstung und Gäste. Die Suche geht über alles.', 'Unter «Die erste Hausbar» setzt du fehlende Flaschen direkt auf die Einkaufsliste.', 'Bei Cocktails und Techniken stehen Lernvideos. Sie öffnen sich bei YouTube, in der App selbst wird nichts von dort geladen.'], ['bibel']],
  ['Messbecher', ['Vor dem ersten Mixen fragt die App nach der Grösse deines Messbechers. Ändern kannst du sie jederzeit im «Barbuch».', 'Der Messbecher-Finder bestimmt den Inhalt unbeschrifteter Becher: mit der Waage, dem Lineal oder einem Messlöffel. Speicherst du deinen Becher, steht im Rezept bei jeder Menge die passende Füllung.', 'Beim Messen tippst du zuerst auf die Form deines Bechers. Das grosse Bild zeigt sie in 3D.'], ['messbecher']],
  ['Gesellige Runde und Alkoholrechner', ['Tippe im «Barbuch» auf «Gesellige Runde beginnen» und wähle, wie viele ihr seid. Namen, Geschlecht, Gewicht und Statur sind freiwillig, ohne Angaben rechnet die App mit einem Mann von 80 kg. Dort sagst du auch, ob ihr schon gegessen habt und wer fährt.', 'Die Runde läuft im Hintergrund weiter und steht zuoberst auf der Startseite. Bier und Wein trägst du dort direkt ein. Andere Mengen, eine geteilte Flasche oder eine frühere Zeit findest du unter «Mehr».', 'Beim Cocktail schlägt die App so viele Drinks vor, wie ihr Personen seid. Wer fährt, ist bei Alkohol nicht vorgewählt. Verteilt wird gleichmässig auf alle, die du antippst.', 'Bringt ein Drink jemanden voraussichtlich über 0.5 oder 0.8 Promille, warnt dich die App vor dem Eintragen. Gerechnet wird vorsichtig, mit dem hohen Wert der Spanne.', 'Drinks aus deinem Regal ohne Namen stehen unter «Noch nicht zugeteilt». Verteile sie auf alle, auf eine Person oder in ungleichen Anteilen.', 'Mit «Beenden» erscheint die Schlussbilanz: gesamthaft, pro Person und mit einer Empfehlung, was jetzt gut tut. Die Schätzung bleibt grob und sagt nie, ob du fahren darfst.', 'Auch später lässt sich alles korrigieren: Tippe in der Runde oder in der Schlussbilanz auf einen Eintrag. Unter «Dauer ändern» passt du Beginn und Ende an, mit «Drinks» ergänzt du Vergessenes.'], ['runde']],
  ['Wert des Regals', ['Gerechnet wird Kaufpreis mal Füllstand. Trag fehlende Preise in der Flasche nach, dort hilft auch die Suche bei Galaxus.']],
  ['Listen und Sicherung', ['Unter «Mehr» speicherst du eine Sicherung oder eine Excel-Liste und liest beides wieder ein.', 'Eine Händlerliste kannst du als eigenes Verzeichnis ablegen, ohne dass alle Flaschen im Regal landen.'], ['sichern']],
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
  'Fotos von Flaschen und Etiketten werden auf deinem Gerät ausgewertet. Gespeichert wird nur das ausgeschnittene Etikett. Die Kamera läuft nur, solange der Scan offen ist.',
  'Fotos deiner Drinks, Bewertungen und Notizen liegen am selben Ort wie deine übrigen Daten. Standortangaben im Foto werden beim Verkleinern entfernt.',
  'Runden, Speisen, Geschlecht, Statur, Gewicht, Körpergrösse und Alter im Alkoholrechner sind freiwillig und bleiben ebenfalls dort. Sie gehen an niemanden. Trag andere Personen nur mit ihrem Einverständnis ein, löschen kannst du sie jederzeit.',
  'Bei der Suche bei Galaxus geht dein Suchbegriff über den Claude-Connector an Galaxus. Das passiert nur, wenn du auf den Knopf tippst.',
  'Lernvideos und Musiktitel sind gewöhnliche Links. Erst wenn du einen antippst, öffnet sich YouTube, Spotify oder Apple Music und erhält deine Verbindungsdaten.',
  'Trägst du Namen von Gästen ein, sag es ihnen am besten. Du kannst Einträge jederzeit löschen.',
  'Teilst du die App oder eine Sicherung, sehen andere auch das Trinkbuch.',
];
export const RECHT = {
  haftung: ['Haftung', ['Mengen, Alkoholgehalt, Preise und Werte sind Richtwerte ohne Gewähr. Massgebend sind Etikett und Händler.', 'Die Angabe in Gramm Alkohol ist eine Schätzung. Sie sagt nichts über Fahrtüchtigkeit oder Gesundheit aus. Wer trinkt, fährt nicht.', 'Achte bei Gästen auf Allergien, etwa bei Eiweiss, Nüssen oder Milch. Spirituosen sind ab 18 Jahren.']],
  nutzung: ['Copyright und Nutzung', ['© 2026 @zaddyp. Alle Rechte an Programm, Gestaltung, Zeichnungen und eigenen Texten vorbehalten.', 'Die App ist für den privaten, nicht kommerziellen Gebrauch gedacht. Jede andere Nutzung braucht das Einverständnis von @zaddyp.']],
  videos: ['Lernvideos', ['Die Videos stammen von unabhängigen Kanälen auf YouTube. Die Rechte liegen bei ihnen. Die App verlinkt nur und bettet nichts ein.', 'Es besteht keine Verbindung zu den Kanälen. Auf Inhalt, Werbung und Verfügbarkeit der Videos hat die App keinen Einfluss.']],
  musik: ['Musik', ['Die App nennt nur Künstler und Titel und verlinkt auf die Suche bei Spotify, Apple Music oder YouTube. Musik wird weder gespeichert noch abgespielt.', 'Die Rechte liegen bei den Künstlerinnen, Künstlern und Labels. Es besteht keine Verbindung zu ihnen oder zu den Diensten.']],
  marken: ['Marken und Etiketten', ['Marken- und Produktnamen gehören ihren Inhabern und stehen hier nur zur Beschreibung. Es besteht keine Verbindung zu Herstellern oder Händlern.', 'Etiketten und Produktfotos sind meist urheberrechtlich geschützt. Die App liefert deshalb keine mit. Im Verzeichnis stehen nur Angaben und gemessene Umrisse und Farben.', 'Bilder, die du selbst lädst, sind für deinen privaten Gebrauch. Gib sie nicht öffentlich weiter, auch nicht über eine geteilte App.']],
};
export const LIZENZEN = [
  ['three.js 0.170', 'MIT-Lizenz, © 2010–2024 three.js authors. 3D-Darstellung.', 'https://github.com/mrdoob/three.js/blob/dev/LICENSE'],
  ['SheetJS Community Edition 0.20.3', 'Apache-Lizenz 2.0, © 2012–heute SheetJS LLC. Lesen und Schreiben von Excel-Dateien.', 'https://docs.sheetjs.com/docs/miscellany/license/'],
];
export const QUELLEN = 'Name, Preis, Grösse, Alkoholgehalt und Herkunft im Verzeichnis stammen von den öffentlichen Seiten von Mövenpick Wein, Schuler, Denner, Manor und Otto’s, Stand ';
