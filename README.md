# NEUROS MOBILE 0.7

Voice-first PWA mit separatem Node.js-Backend für echte KI-Antworten. Die weiblich klingende deutsche Sprachausgabe nutzt die auf dem iPhone verfügbaren Web-Speech-Stimmen; die tatsächlich angebotenen Stimmen hängen von iOS/Safari ab.

## Dateien
- PWA-Dateien im Projektstamm: `index.html`, `app.js`, `manifest.webmanifest`, `sw.js`, Icons.
- `backend/`: separater Node.js-Server für die OpenAI Responses API.

## Wichtig: zwei getrennte Deployments
GitHub Pages hostet nur die statische PWA. Es führt keinen Node.js-Server aus. Das Backend muss separat auf einem Node-Hostingdienst oder deinem Windows-PC betrieben werden.

## Backend lokal unter Windows testen
1. Installiere Node.js 20 oder neuer.
2. Öffne PowerShell im Ordner `backend`.
3. Führe `npm install` aus.
4. Kopiere `.env.example` nach `.env` und trage deinen API-Schlüssel in `.env` ein.
5. Führe `npm start` aus.
6. Teste `http://localhost:3000/api/health`.

Den echten API-Schlüssel niemals in GitHub, `index.html`, `app.js` oder in die PWA-Einstellungen eintragen. Nur im geheimen Environment-Variable-Bereich des Backend-Hosters bzw. lokal in `.env` speichern.

## Backend deployen
Deploye ausschließlich den Ordner `backend` als Node-Web-Service. Setze `OPENAI_API_KEY`, `OPENAI_MODEL` und `ALLOWED_ORIGINS` als geheime bzw. normale Environment Variables im Hosting-Dashboard. `ALLOWED_ORIGINS` muss `https://xneuropunk-debug.github.io` enthalten. Danach die öffentliche Backend-URL in NEUROS unter Einstellungen > NEUROS Backend-Adresse speichern und Verbindung testen.

## Stimme und Datenschutz
Die Browser-Spracherkennung wird erst nach Tippen auf „Sprechen“ gestartet. Je nach iOS-Version und Browser kann die Spracherkennung einen externen Dienst verwenden. Die Antwort wird mit `speechSynthesis` gesprochen. Die App wählt bevorzugt eine deutschsprachige Stimme; iOS kann keine universelle Garantie für eine weibliche Stimme geben.

## API
- `GET /api/health`
- `POST /api/chat` mit JSON `{ "message": "Hallo NEUROS" }`

Der Server ruft die OpenAI Responses API auf. Der Schlüssel verbleibt serverseitig.


## NEUROS MOBILE 0.7 – ChatGPT-Schnellzugriff
- Neuer Launcher-Eintrag und Button öffnen https://chatgpt.com/.
- Anmeldung erfolgt in ChatGPT mit deinem bestehenden Konto.
- Dies ist keine direkte Konto-/API-Verbindung zwischen PWA und ChatGPT; dein ChatGPT-Abo stellt keinen allgemeinen API-Schlüssel für Render bereit.
- Der bisherige Launcher und die iOS-Shortcuts bleiben erhalten.
