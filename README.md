# 🕯️ Zwei Lichter

Ein Online-Adventskalender für zwei: für Lauri & Noah, Frankfurt ✦ Alicante.

24 Türchen, hinter jedem ein anderes Rätsel: Wordle, Kreuzworträtsel, Sudoku, Labyrinth, Memory, Pictionary und vieles mehr.
Jedes gelöste Türchen hängt eine Kugel mit einem Buchstaben an euren Baum. An Heiligabend ergeben alle Kugeln zusammen eine Botschaft.

## So spielt ihr

1. Ruft euch an. 📞
2. Öffnet beide die Seite und gebt den Zugangscode ein.
3. Einer wählt **Noah**, der andere **Lauri**. Der Raumcode muss bei beiden gleich sein (Standard passt).
4. Tippt auf das Türchen des Tages. Wenn einer ein Türchen öffnet, geht der andere automatisch mit.

- Ab dem 1. Dezember geht jeden Tag ein Türchen auf (deutsche Zeit). Verpasste Tage könnt ihr nachholen.
- Bei vielen Türchen seht ihr **unterschiedliche** Dinge und müsst miteinander reden. Bei manchen spielt ihr gemeinsam dasselbe live.
- Für jedes Rätsel gibt es drei Tipps: zwei Hinweise und die Lösung. Tipps sehen immer beide.
- Über ☰ könnt ihr ein Rätsel neu starten oder den Spieler wechseln.

## Persönliche Nachricht (optional)

In `js/nachricht.js` kann eine Nachricht stehen, die im Finale nach Türchen 24 erscheint. Leer lassen = keine Nachricht.

## Technik

Statische Seite (HTML/CSS/JavaScript) auf GitHub Pages. Die beiden Bildschirme werden über öffentliche MQTT-Server live synchronisiert. Die Lösungen sind verschleiert gespeichert. Bitte nicht im Code nachschauen. 😉
