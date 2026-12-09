# Règles techniques des applis (PWA)

## Fichiers obligatoires

- `index.html`
- `manifest.json`
- `sw.js` : service worker pour le hors-ligne
- Icônes PNG en 192 et 512 px

## Code

- HTML, CSS et JavaScript simples, sans framework ni étape de compilation,
  sauf demande explicite.
- Aucune dépendance externe chargée depuis Internet (CDN).
- À chaque mise à jour, changer le numéro de version du cache dans `sw.js`
  pour que le téléphone récupère la nouvelle version.

## Conception

- Pensé d'abord pour un écran de téléphone : tactile, gros boutons,
  mise en page verticale.
