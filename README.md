# 🕯️ Zwei Lichter

Ein Adventskalender für zwei: für Lauri & Noah, Advent 2026.

24 Türchen, hinter jedem ein anderes Rätsel: Wordle, Kreuzworträtsel, Labyrinth, Memory, Pictionary, Buzzer-Quiz, Weihnachtsmarkt-Bingo und vieles mehr.
Jedes gelöste Türchen hängt eine Kugel mit einem Buchstaben an euren Baum. An Heiligabend ergeben alle Kugeln zusammen eine Botschaft.

## So spielt ihr

1. Ruft euch an. 📞
2. Öffnet beide die Seite und gebt den Zugangscode ein.
3. Einer wählt **Noah**, der andere **Lauri**. Der Raumcode muss bei beiden gleich sein (Standard passt).
4. Tippt auf das Türchen des Tages. Wenn einer ein Türchen öffnet, geht der andere automatisch mit.

- Ab dem 1. Dezember geht jeden Tag ein Türchen auf (deutsche Zeit). Verpasste Tage könnt ihr nachholen.
- **Fern-Tage** (1.–3. und 9.–17.12.): Ihr seid getrennt, telefoniert und seht oft **unterschiedliche** Dinge, müsst also miteinander reden.
- **Zusammen-Tage** 🫶 (4.–8. und ab 18.12.): Ihr sitzt nebeneinander in Frankfurt. Ein Gerät reicht. Am 4.12. wird echt gebacken, am 5.12. geht's auf den Weihnachtsmarkt.
- Für jedes Rätsel gibt es drei Tipps: zwei Hinweise und die Lösung. Tipps sehen immer beide.
- Über ☰ könnt ihr ein Rätsel neu starten oder den Spieler wechseln.

## Persönliche Nachricht (optional)

In `js/nachricht.js` kann eine Nachricht stehen, die im Finale nach Türchen 24 erscheint. Leer lassen = keine Nachricht.

## Technik

Statische Seite (HTML/CSS/JavaScript) auf GitHub Pages. Die beiden Bildschirme werden über öffentliche MQTT-Server live synchronisiert. Die Lösungen sind verschleiert gespeichert. Bitte nicht im Code nachschauen. 😉
