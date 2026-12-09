# Instructions pour Claude

## Contexte

Je crée des petites applis web (PWA) à installer sur mon téléphone Android.
Elles doivent fonctionner hors connexion.

## Infrastructure

- Compte GitHub : `marcozaurusbe-dev`
- Dépôt : `marcozaurusbe-dev/My-claude` (public, branche `main`)
- Publication : GitHub Pages, depuis la branche `main`, dossier racine (`/`)
- Adresse publique : https://marcozaurusbe-dev.github.io/My-claude/
- Une première preuve de concept existe déjà dans ce dépôt (deux boîtes cliquables).

## Règles techniques

- Chaque appli est une PWA : `index.html`, `manifest.json`, un service worker
  (`sw.js`) pour le hors-ligne, et des icônes PNG en 192 et 512 px.
- HTML, CSS et JavaScript simples, sans framework ni étape de compilation,
  sauf demande explicite.
- Aucune dépendance externe chargée depuis Internet (CDN) : tout doit marcher
  hors connexion.
- Pensé d'abord pour un écran de téléphone : tactile, gros boutons, mise en
  page verticale.
- À chaque mise à jour, changer le numéro de version du cache dans `sw.js`
  pour que le téléphone récupère la nouvelle version.
- Le dépôt est public : jamais de mots de passe, de clés ni de données
  personnelles dans le code.

## Façon de travailler

- Claude ne peut pas créer de dépôt GitHub ni activer GitHub Pages : si un
  nouveau dépôt est nécessaire, me dire de le créer et me donner les étapes.
- Après chaque changement, me rappeler comment tester sur le téléphone :
  ouvrir l'adresse dans Chrome, puis ⋮ → Installer l'appli.
- Répondre en français, de façon courte et concrète.
