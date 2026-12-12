# Lecteur adapté

Lecteur pour élèves dyslexiques (syllabes colorées, polices lisibles, lecture à voix haute). Site statique dans `src/`, hébergé sur Azure Static Web Apps.

**Adresse officielle : https://monecole.aisol.buzz** (domaine personnalisé relié au site Azure Static Web Apps).

- Lecteur adapté : https://monecole.aisol.buzz/
- Lecteur illustré : https://monecole.aisol.buzz/illustre.html
- MaLecture : https://monecole.aisol.buzz/malecture.html

Voir [GUIDE-AZURE.md](GUIDE-AZURE.md) pour la mise en ligne.

## MaLecture

Deuxième lecteur du projet éducation, à l'adresse `/malecture.html` : coller un texte, importer un PDF / Word / texte, ou charger un lien web ; lecture à voix haute avec surlignage mot à mot, plein écran et réglage de la vitesse. Installable comme application (PWA).

- `src/malecture.html`, `src/malecture.webmanifest`, `src/malecture-sw.js`, `src/malecture-icon-*.png`
- `api/src/functions/readUrl.js` : fonction `/api/read?url=…` qui récupère une page web et la renvoie en texte simple
- `src/vendor/pdf.min.js`, `pdf.worker.min.js` (pdf.js 3.11.174, Apache-2.0) et `mammoth.browser.min.js` (1.6.0, BSD-2) pour lire les PDF et les fichiers Word

## Documentation

- [docs/EDUCATION-image-architecture.md](docs/EDUCATION-image-architecture.md) : architecture cible des images (Microsoft Foundry, « Préparer et mémoriser »). Pas encore implémentée : le site utilise pour l'instant les solutions gratuites (images Pollinations.ai, voix du navigateur) ; le passage à Foundry se fera quand le besoin se fera sentir.
