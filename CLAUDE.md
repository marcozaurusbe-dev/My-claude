# Instructions pour Claude

Je crée des petites applis web (PWA) à installer sur mon téléphone Android.
Elles doivent fonctionner hors connexion.

## Règles qui valent toujours

- Répondre en français, de façon courte et concrète.
- Aucune dépendance chargée depuis Internet (CDN) : tout doit marcher hors connexion.
- Le dépôt est public : jamais de mots de passe, de clés ni de données
  personnelles, ni dans le code ni dans `claude-docs/`.
- À chaque mise à jour d'une appli, changer le numéro de version du cache
  dans son `sw.js`.

## Où trouver le reste (`claude-docs/`)

Ces fichiers ne sont pas chargés automatiquement : les lire quand c'est utile.

| Fichier | Quand le lire |
|---|---|
| `claude-docs/a-faire.md` | En début de travail. Le mettre à jour à la fin. |
| `claude-docs/pwa.md` | Avant de créer ou de modifier une appli. |
| `claude-docs/workflow.md` | Avant de livrer un changement (test sur téléphone). |
| `claude-docs/infrastructure.md` | Pour tout ce qui touche au dépôt, à GitHub Pages ou à l'adresse publique. |
| `claude-docs/applis.md` | Pour savoir quelles applis existent. Le mettre à jour quand une appli est créée ou change d'état. |
| `claude-docs/decisions.md` | Avant de remettre en cause un choix. Y ajouter une ligne pour chaque choix important. |
| `claude-docs/dessins.md` | Pour dessiner ou animer un personnage (méthode pixel art, personnages existants). |
