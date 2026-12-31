# Mettre le Lecteur adapté en ligne sur Azure (gratuit)

Résultat : une adresse publique du type `https://xxxx.azurestaticapps.net`, ouverte à tous, sans compte Claude.
Adresse actuelle du projet : **https://monecole.aisol.buzz** (domaine personnalisé ajouté dans Azure › Static Web App › *Custom domains*).
Durée : environ 15 minutes. Coût : 0 (offre **Free** d'Azure Static Web Apps).

## Ce qu'il faut
- Un compte **GitHub** (gratuit) : vous avez déjà `aboubakar72`.
- Un compte **Azure** avec un abonnement (essai gratuit ou "Azure for Students" suffit) : https://portal.azure.com
- Le dossier `lecteur-adapte.zip` (décompressé) : il contient `src/index.html` et `src/staticwebapp.config.json`.

## Étape 1 : mettre les fichiers sur GitHub (navigateur, sans logiciel)
1. Allez sur https://github.com/new
2. Nom du dépôt : `lecteur-adapte` · Public ou Privé (les deux marchent) · cochez **Add a README file** · **Create repository**.
3. Dans le dépôt : **Add file › Upload files**.
4. Glissez le **dossier `src`** entier (pas seulement son contenu) · **Commit changes**.
5. Vérifiez : le dépôt montre bien un dossier `src` avec les 2 fichiers dedans.

## Étape 2 : créer le site sur Azure
1. https://portal.azure.com › **Créer une ressource** › cherchez **Static Web App** › **Créer**.
2. Onglet *De base* :
   - Abonnement : le vôtre.
   - Groupe de ressources : **Créer nouveau** › `rg-education`.
   - Nom : `lecteur-adapte`.
   - Type de plan : **Gratuit (Free)**.
   - Source : **GitHub** › **Se connecter avec GitHub** › autorisez.
   - Organisation : `aboubakar72` · Dépôt : `lecteur-adapte` · Branche : `main`.
3. *Détails de build* :
   - Présélection : **Custom** (Personnalisé).
   - Emplacement de l'application : `/src`
   - Emplacement de l'API : `/api`
   - Emplacement de sortie : laisser vide.
4. **Vérifier + créer** › **Créer**.

Azure ajoute tout seul un fichier de déploiement dans votre dépôt GitHub et publie le site (2 à 5 minutes).

## Étape 3 : ouvrir le site
1. Dans Azure, ouvrez la ressource `lecteur-adapte` › **Vue d'ensemble** › cliquez sur l'**URL**.
2. Testez dans **Edge** : voix « Denise » ou « Vivienne » (Natural), plein écran, ligne par ligne.
3. Partagez l'URL aux écoles (ou faites-en un QR code).

## Mettre à jour plus tard
- Remplacez `src/index.html` sur GitHub (**Add file › Upload files**) : le site se met à jour tout seul en quelques minutes.

## En cas de problème
- **Le dépôt n'apparaît pas dans Azure** : GitHub › Settings › Applications › Authorized OAuth Apps › *Azure Static Web Apps* › **Grant**.
- **Page « Congratulations » au lieu du lecteur** : le déploiement n'est pas fini, ou `index.html` n'est pas dans `src`. Dans GitHub, onglet **Actions**, regardez si le dernier passage est vert.
- **Erreur rouge dans Actions** : vérifiez que l'emplacement de l'application est bien `/src`.

## Option : un nom plus simple (ex. lecteur.monecole.mu)
- Azure › ressource › **Domaines personnalisés** › Ajouter. Gratuit (certificat HTTPS inclus), il faut juste posséder le nom de domaine.

## Bon à savoir
- Lecteur adapté et MaLecture : les textes et les réglages restent sur l'appareil. Avec les voix Azure, le texte lu est envoyé à Azure Speech ; les liens web de MaLecture passent par le serveur du site.
- Lecteur illustré : le texte utilisé pour créer une image et la fiche des personnages sont envoyés à Azure. N'y mettez pas de vrais noms d'élèves.
- La voix vient du navigateur : meilleure dans Edge sous Windows.
- La page charge ses polices depuis Google Fonts et jsDelivr : il faut Internet.

## Voix Azure (naturelles, gratuites jusqu'à 500 000 caractères par mois)
La page sait déjà les utiliser. Il suffit de créer la ressource vocale et de donner sa clé au site. La clé reste sur le serveur : elle n'apparaît jamais dans la page.

### 1. Créer la ressource Speech (gratuite)
1. Ouvrez https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices
2. Groupe de ressources : `rg-education` · Région : **France Central** · Nom : `speech-lecteur` · Niveau tarifaire : **Free F0**.
3. **Vérifier + créer** › **Créer** › **Accéder à la ressource**.
4. Menu **Clés et point de terminaison** : notez la **Clé 1** (sans la partager) et l'**Emplacement/Région** (ex. `francecentral`).

### 2. Donner la clé au site
1. Ouvrez la Static Web App `lecteur-adapte` › **Paramètres** › **Variables d'environnement** › onglet **Production**.
2. **Ajouter** : nom `SPEECH_KEY`, valeur = la Clé 1.
3. **Ajouter** : nom `SPEECH_REGION`, valeur = la région (ex. `francecentral`).
4. **Appliquer** / **Enregistrer**.

### 3. Vérifier
- Rechargez le site : la liste « Voix française » commence par **Voix Azure** (Denise, Henri, Éloïse…).
- Si le quota gratuit est atteint ou qu'Internet coupe, la page reprend automatiquement la voix de l'appareil.
- Le niveau F0 s'arrête au quota : il ne facture jamais.

## Images Flare (Lecteur illustré, payantes)
1. Dans Microsoft Foundry, déployez `gpt-image-2.5-flare` (Sweden Central, Global Standard).
2. Dans la Static Web App › **Variables d'environnement** › **Production**, ajoutez `IMAGE_ENDPOINT`, `IMAGE_KEY`, `IMAGE_DEPLOYMENT` et `IMAGE_QUALITY`. Voir [docs/images-flare.md](docs/images-flare.md).
3. **Paramètres** › **Role management** › **Invite** : invitez chaque enseignant avec le rôle `enseignant` et le domaine du site.
4. Créez une alerte dans **Cost Management** › **Budgets**.
