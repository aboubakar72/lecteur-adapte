# Mettre le Lecteur adapté en ligne sur Azure (gratuit)

Résultat : une adresse publique du type `https://xxxx.azurestaticapps.net`, ouverte à tous, sans compte Claude.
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
   - Emplacement de l'API : laisser vide.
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
- Les textes collés et les réglages restent sur l'appareil de l'élève (rien n'est envoyé au serveur).
- La voix vient du navigateur : meilleure dans Edge sous Windows.
- La page charge ses polices depuis Google Fonts et jsDelivr : il faut Internet.
