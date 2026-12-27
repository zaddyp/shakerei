# Schnapsregal

Web-App für die eigene Schnaps-, Likör- und Bittersammlung mit Füllständen, 3D-Flaschen und Cocktailbuch. Schwester der Weinkeller-App.

- **Regal:** Flaschen als 3D-Render mit echtem Füllstand, einschenken, Stand von Hand abgleichen, Etikettfoto auf die Flasche legen.
- **Cocktails:** klassische Rezepte, eigene Rezepte und Varianten. Zeigt pro Rezept und pro Flasche, für wie viele Drinks der Vorrat reicht.
- **Zutaten:** Index mit Vorrat, Einkaufsliste und Hinweis, welche Zutat die meisten Cocktails möglich macht.
- **Leute und Trinkbuch:** wer was mag, wer wann wie viel hatte. Löschen eines Eintrags gibt die Menge zurück in die Flasche.

## Aufbau

Kein Build-Schritt. `index.html` lädt ES-Module.

| Datei | Inhalt |
| --- | --- |
| `js/data.js` | Zutatenindex, Rezepte, Flaschenvorlagen, Formen und Farben |
| `js/logic.js` | Rechnen: passende Flaschen, Anzahl Drinks, Alkohol |
| `js/bottle3d.js` | Flaschenprofile, Füllhöhe über das Volumen, Vorschaubilder, drehbare Ansicht |
| `js/store.js` | Speicher: Datenbank des claude.ai-Artifacts, sonst IndexedDB im Browser |
| `js/app.js` | Oberfläche |
| `lib/` | three.js 0.170.0 (MIT) |

Mengen sind intern in ml. Eine Flasche erfüllt auch die Oberbegriffe ihrer Zutat (Bourbon zählt als Whisky, nicht umgekehrt).

## Entwickeln

```
npm start   # http://localhost:8080
npm test
```

Im Repository stehen keine persönlichen Daten. Neue Rezepte und Vorlagen kommen als Zeile in `js/data.js`.
