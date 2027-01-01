# Shakerei

Private App für Hausbar und Cocktails. Reines HTML, CSS und JavaScript ohne Build-Schritt.

- **Regal**: Flaschen als 3D-Render mit Füllstand aus dem Volumen der Form, sechs Regaldesigns, Top 3, Übersicht mit Restwert, Inhalt und möglichen Cocktails
- **Cocktails**: 116 Klassiker und Spezialdrinks, 15 Mocktails, Filter nach Anlass, Essen und Geschmack, Hintergrund und Lernvideos, eigene Rezepte und Varianten, «Reicht noch für», Lieblinge
- **Zutaten**: Spirituosen, Liköre, Bitter und Zutaten in 3D, Einkaufsliste
- **Trinkbuch**: Einträge aus Mixen und Einschenken, Namen freiwillig
- **Mehr**: Icon und Name, Abzeichen, Darstellung, Excel, CSV, Sicherung, Tutorials, Anleitung, Patch Notes, Datenschutz, Lizenzen

## Starten

`npm start`, dann http://localhost:8080. Tests: `npm test`.
In Claude liegen die Daten im Speicher des Artifacts, sonst in der IndexedDB des Browsers.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/app.js` | Oberfläche und Aktionen |
| `js/data.js`, `js/logic.js`, `js/store.js` | Kataloge, Berechnung, Speicher |
| `js/bottle3d.js`, `js/zutat3d.js` | 3D-Flaschen und 3D-Zutaten |
| `js/scan.js`, `js/zuschnitt.js` | Flasche und Etikett scannen: Kamera, Rand nachziehen, Kontrolle in 3D |
| `js/umriss.js`, `js/foto.js`, `js/etikett.js` | Flasche freistellen, Form und Farben messen, Etikett finden und glätten (im Hintergrund über `js/etikett-arbeiter.js`) |
| `js/erkennen.js` | Zuordnung von Handelsnamen |
| `js/verzeichnis.js`, `js/katalog.json` | Händlerverzeichnis und Galaxus-Suche über den Claude-Connector |
| `js/listen.js` | CSV und Excel |
| `js/texte.js` | Neuigkeiten, Patch Notes, Rundgang, Anleitung, Rechtliches |
| `js/einstieg.js`, `js/geraet.js`, `sw.js`, `manifest.webmanifest` | Zugang (Sprache, Bestimmungen, Icon), Geräteerkennung, Installation, Offline-Betrieb |
| `js/sprache.js`, `js/texte.en.js`, `js/texte.fr.js` | Englisch und Französisch, Schlüssel ist der deutsche Text |
| `js/abzeichen.js`, `js/symbol.js` | Abzeichen, Rügen bei zu hohem Pegel und App-Icon |
| `js/eis.js` | Eis-Arten und welches Eis zu welchem Drink passt |
| `js/runde.js` | Nachträgliche Änderungen an Runden und Einträgen |
| `js/buch.js` | Filter des Trinkbuchs |
| `js/musik.js` | Zu jedem Drink ein Song mit Begründung, dazu Suchlinks |

**Bei jeder Änderung an Funktionen** in `js/texte.js` Version, Neuigkeiten, Patch Notes, Rundgang und Anleitung nachführen.

## Verzeichnis auffrischen

1. `python3 tools/katalog.py` lädt Angaben und Produktbilder in einen Arbeitsordner ausserhalb des Repos.
2. `node tools/formen.mjs <arbeitsordner>` misst Umriss und Farben und schreibt `js/katalog.json`.
3. `STAND` in `js/verzeichnis.js` anpassen.

Produktbilder und Etiketten gehören nicht ins Repo, sie sind meist geschützt.

## Private Bilddatei

Die App zeigt Standardbilder. Originalbilder liest man privat unter «Mehr» ein. Dieses Repo erstellt keine Bilddateien und enthält keine Händlerbilder.
Format: ZIP mit `bilder.json` (`{"app":"shakerei","art":"bilder","v":1,"name":"…"}`) und `b/<id aus js/katalog.json>.png|jpg|webp`. Ohne `bilder.json` gehen auch Bilder, die wie die Flasche heissen. Die Datei gehört nie ins Repo.

## Rechte

© 2026 @zaddyp, alle Rechte vorbehalten. Enthalten sind three.js (MIT) und SheetJS CE (Apache 2.0), Lizenztexte in `lib/`.
