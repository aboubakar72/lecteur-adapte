# Lecteur illustré : architecture des images

**Mission :** permettre à chaque enfant d'apprendre selon ses capacités, son rythme et son profil cognitif grâce à une plateforme inclusive, personnalisée et assistée par l'IA.
**Slogan :** « Apprendre autrement, réussir autrement... mais comme tout le monde. »

État au 31 décembre 2026.

## 1. En ligne aujourd'hui

- **Modèle unique :** `gpt-image-2.5-flare`, déployé dans Microsoft Foundry (Sweden Central, Global Standard). Le service gratuit Pollinations a été retiré, car il ne respectait pas le style demandé.
- **Style :** dessin animé uniquement, imposé côté serveur.
- **Fonction :** `api/src/functions/bookImage.js`, à l'adresse `/api/book-image`. La clé reste dans Azure.
- **Accès :** rôle `enseignant`, donné par invitation dans la Static Web App, vérifié par la route et par la fonction.

### Préparation d'un livre
1. **Fiche des personnages :** une image de référence avec les personnages et les objets, sans scène ni décor.
2. **Validation de la fiche** par l'enseignant.
3. **Pages :** la fiche, la consigne commune et la scène de la page sont envoyées ensemble. On repart toujours de la fiche, jamais de la page précédente, pour éviter que les écarts s'accumulent.
4. **Validation de chaque image :** l'élève voit un pictogramme tant qu'une image n'est pas validée.

### Règles ajoutées par le serveur à chaque demande
- Dessin animé, doux et adapté aux jeunes enfants, sans texte dans l'image.
- Une seule scène par page, sans cases.
- Un personnage qui lit, écrit ou dessine est montré par-dessus l'épaule, pour que la page soit à l'endroit pour lui et pour nous.

Le modèle peut s'écarter de ces règles : la validation par l'enseignant reste indispensable.

### Mes livres
Les livres (texte, fiche, scènes, images) sont enregistrés automatiquement dans le navigateur de l'appareil. Un fichier `.livre` permet de les copier ou de les ouvrir ailleurs.

### Assistant de l'enseignant
- **Modèle :** `gpt-6-luna` (Sweden Central, Data Zone Standard : traitement dans l'Union européenne), dans la même ressource Foundry que Flare.
- **Où le trouver :** bouton « Espace enseignant » en haut du Lecteur illustré. La fenêtre se déplace, se dimensionne, se réduit, s'agrandit et se ferme. Elle est fermée à chaque ouverture de la page et se referme après 10 minutes sans activité de l'enseignant. Fermer ne déconnecte pas : sur un ordinateur partagé, utiliser « Se déconnecter ».
- **Fonction :** `api/src/functions/assistant.js`, à l'adresse `/api/assistant`, réservée au rôle `enseignant`.
- **Il propose** un texte, une fiche, une consigne ou des scènes. L'enseignant voit avant / après, puis accepte ou refuse. Il peut annuler.
- **Il ne crée et ne valide aucune image**, et ne peut pas changer les règles ajoutées par le serveur.
- Il ne voit pas les images. Ses textes peuvent contenir des erreurs : les relire, surtout les faits historiques.

## 2. Réglages de la Static Web App

| Variable | Rôle |
| :--- | :--- |
| `IMAGE_ENDPOINT` | Adresse OpenAI de la ressource Foundry (obligatoire) |
| `IMAGE_KEY` | Clé de cette même ressource (obligatoire, secrète) |
| `IMAGE_DEPLOYMENT` | Nom du déploiement, ex. `gpt-image-2.5-flare` (obligatoire) |
| `IMAGE_QUALITY` | `low`, `medium` ou `high` ; `medium` par défaut |
| `IMAGE_DAILY_LIMIT` | Images par jour ; 60 par défaut |
| `IMAGE_API_VERSION` | Facultatif |
| `ASSISTANT_DEPLOYMENT` | Nom du déploiement de l'assistant, ex. `gpt-6-luna` (obligatoire pour l'assistant) |
| `ASSISTANT_DAILY_LIMIT` | Demandes par jour ; 200 par défaut |

## 3. Coût estimé

Ordre de grandeur par image en paysage : 0,005 $ en `low`, 0,010 $ en `medium`, hors fiche jointe à chaque page. À vérifier sur la facture Azure : ces chiffres sont des estimations.

## 4. Limites connues

- Les livres restent sur l'appareil qui les a créés, sauf export en fichier `.livre`.
- La limite quotidienne est gardée en mémoire et peut se remettre à zéro : créer aussi une alerte de budget Azure.
- Static Web Apps coupe les appels à 45 secondes.
- Le traitement (Global Standard) peut avoir lieu hors d'Europe. Ne pas envoyer de vrais noms ni d'informations personnelles d'élèves.
- « Refaire l'image » redessine toute l'image.

## 5. Prochaines étapes (non réalisées)

1. **Livres en ligne :** enregistrer les livres dans Azure Blob Storage, pour que l'enseignant prépare une fois et que tous les élèves lisent sur leur appareil.
2. **Correction ciblée :** envoyer l'image existante avec une consigne courte (« mets le seau en jaune ») au lieu de tout redessiner.
3. **Rôles enseignant et élève complets**, puis plusieurs écoles sur la même plateforme (SaaS multi-tenant).
