# Lecteur adapté

Lecteur pour élèves dyslexiques (syllabes colorées, polices lisibles, lecture à voix haute). Site statique dans `src/`, hébergé sur Azure Static Web Apps.

Voir [GUIDE-AZURE.md](GUIDE-AZURE.md) pour la mise en ligne.

## MaLecture

Deuxième lecteur du projet éducation, à l'adresse `/malecture.html` : coller un texte, importer un PDF / Word / texte, ou charger un lien web ; lecture à voix haute avec surlignage mot à mot, plein écran et réglage de la vitesse. Installable comme application (PWA).

- `src/malecture.html`, `src/malecture.webmanifest`, `src/malecture-sw.js`, `src/malecture-icon-*.png`
- `api/src/functions/readUrl.js` : fonction `/api/read?url=…` qui récupère une page web et la renvoie en texte simple
- `src/vendor/pdf.min.js`, `pdf.worker.min.js` (pdf.js 3.11.174, Apache-2.0) et `mammoth.browser.min.js` (1.6.0, BSD-2) pour lire les PDF et les fichiers Word
