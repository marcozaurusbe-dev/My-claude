# Instructions pour Claude

Projet : **Capture the Flag**, une appli web pour apprendre à des collègues
leur environnement de travail (réseau d'abord) avec des énigmes à résoudre
dans des labos simulés (console, données à filtrer…).

## Règles qui valent toujours

- Répondre en français, de façon courte et concrète.
- HTML, CSS et JavaScript simples : pas de framework, pas de compilation,
  aucune dépendance chargée depuis Internet (CDN).
- Le dépôt est public : jamais de vrais mots de passe, clés, noms de machines
  ou données de l'entreprise. Les identifiants des labos (ex. `admin`/`admin`)
  sont fictifs et n'existent que dans la simulation.
- Pour l'instant (expérimentation) : commit et push directement sur `main`,
  pas de branche ni de PR.
- Tenir `CLAUDE.md` et `claude-docs/` à jour pendant le travail : dès qu'une
  info utile apparaît, l'ajouter au bon endroit.

## Où trouver le reste (`claude-docs/`)

Ces fichiers ne sont pas chargés automatiquement : les lire quand c'est utile.

| Fichier | Quand le lire |
|---|---|
| `claude-docs/a-faire.md` | En début de travail. Le mettre à jour à la fin. |
| `claude-docs/jeu.md` | Avant de toucher au code : structure, ajout d'un jeu, d'une question ou d'un labo. |
| `claude-docs/jeux.md` | Liste des catégories, jeux et questions existants. La tenir à jour. |
| `claude-docs/workflow.md` | Avant de livrer un changement (tests, PR). |
| `claude-docs/infrastructure.md` | Pour le dépôt, GitHub Pages ou l'adresse publique. |
| `claude-docs/decisions.md` | Avant de remettre en cause un choix. Y ajouter une ligne pour chaque choix important. |
