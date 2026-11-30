# 🫖 Teale

Ein gemütliches Idle-Spiel über Tee – **[teale.playle.io](https://teale.playle.io)** · *A cosy idle game about tea.*

Du erbst den kleinen Teeladen deiner Großtante Erika. Draußen regnet es, der Kachelofen knistert, leise Lofi-Musik läuft – und Gäste kommen herein: „Meine Nase läuft!“, „Mir brummt der Schädel“, „Ich kann nicht schlafen“. Du baust Kräuter an, trocknest, röstest, zerstößt und setzt sie an, mischst daraus Tees und versorgst alle mit der passenden Tasse.

## So spielt es sich

- 🌱 **Garten** – Pflanzen vom aktiven Brett wachsen von selbst nach. Exoten brauchen das Gewächshaus. Der Kräuterhändler verkauft frische Bündel.
- 🔥 **Werkstatt** (Hauptfokus) – Frisches welkt, also verarbeiten:
  - 🧺 **Trockengestell**: langsam, schonend, beste Qualität für Blätter und Blüten
  - 🔥 **Kachelofen**: braucht Holz; *Dörren* 40 °C, *Darren* 75 °C (gut für Wurzeln, schlecht für zarte Blätter), *Rösten* 180 °C (Löwenzahn, Zichorie, Gerste, Reis, Mate …; Schwarztee → Rauchtee)
  - 🪨 **Mörser**: Samen +50 %, Wurzeln/Rinden +40 %; grüner Tee → Matcha
  - ⚗️ **Ansatzgläser**: Tinkturen in Weingeist, doppelt so stark
  - 🍃 **Teewerkstatt**: Welken → Erhitzen → Rollen → Oxidieren: weißer, grüner, Oolong-, Schwarz- und Pu-Erh-Tee; Rooibos & Honigbusch fermentieren
- 🥣 **Mischtisch** – 3–5 Zutaten pro Dose, Anteile 1–3. Wirkungen addieren sich, Geschmack und Koffein zählen. **57 klassische Rezepte** (Earl Grey, Chai, Genmaicha, Vier-Winde-Tee, Muckefuck …) werden beim Abfüllen entdeckt.
- 🫖 **Laden** – 24 Beschwerden mit je eigener Wirkungs-Kombination, dazu Geschmackswünsche („…aber bitte ohne Koffein“). Honig und Zitrone runden ab (und färben Schmetterlingserbsen-Tee violett 💜).
- 🗄️ **Brett & Schublade** – Die Schublade enthält **alle 112 Pflanzen** mit deutschem, englischem und lateinischem Namen, Familie, Pflanzenteil, genauer Beschreibung, Wirkungen, Geschmack, Brühtemperatur, Verarbeitungstipps und Warnhinweisen. Bis zu **25** davon stehen auf dem aktiven Brett.
- 🛠️ **Ausbau** – mehr Beete, Gestelle, Ofenbleche, Gläser; Helfer (Ofenwächter, Gärtnerin, Trockenhelfer, Lehrling) und gemütliche Einrichtung (Ladenkatze, Ohrensessel, Laterne, Plattenspieler …).
- 💤 **Idle** – Fortschritt läuft bis zu 8 Stunden offline weiter. Mit Lehrling werden auch Gäste bedient.

Die Musik (Rhodes-Akkorde, Kalimba-Melodie, Bass, gebürstete Drums, Vinyl-Knistern), der Regen und das Kaminfeuer werden live per WebAudio erzeugt – keine Audiodateien.

> Die Wirkungen beschreiben traditionelle Anwendungen der Volks- und Pflanzenheilkunde. Teale ist ein Spiel und ersetzt keinen ärztlichen Rat.

## Starten / Run it

Statische Seite ohne Build-Schritt und ohne Abhängigkeiten:

```bash
python -m http.server 8766
```

Dann http://localhost:8766 öffnen. Läuft so auch auf GitHub Pages (`CNAME` → teale.playle.io). Spielstand im `localStorage`. Sprache DE/EN über den Knopf oben rechts.

## Dateien

- `index.html` – App-Gerüst
- `css/style.css` – gemütliches Design, Szene mit Regenfenster und Kachelofen
- `js/plants.js` – Pflanzendatenbank (112 Pflanzen, DE/EN/Latein, Beschreibungen)
- `js/data.js` – Wirkungen, Geschmäcker, Teestile, Beschwerden, Rezepte, Ausbau, Einrichtung
- `js/i18n.js` – alle Oberflächentexte Deutsch/Englisch
- `js/icons.js` – gezeichnete SVG-Symbole je Pflanzenteil und Verarbeitung
- `js/audio.js` – generative Lofi-Musik, Regen, Feuer, Geräusche
- `js/game.js` – Spiellogik, Simulation, Speichern, Offline-Fortschritt
- `js/ui.js` – Oberfläche
