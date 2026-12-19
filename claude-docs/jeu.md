# Structure de l'appli

Site statique, ouvert tel quel (`index.html`) ou via GitHub Pages.
Marche aussi en `file://` : pas de modules ES, chaque fichier ajoute ce qu'il
définit dans l'objet global `CTF`.

| Fichier | Rôle |
|---|---|
| `index.html` | Coquille de la page, charge les scripts dans l'ordre. |
| `css/style.css` | Tout le style (thème sombre, console, cartes). |
| `js/catalogue.js` | Catégories → jeux → questions. **Le seul fichier à toucher pour ajouter du contenu.** |
| `js/terminal.js` | Console texte réutilisable (`CTF.Terminal`) : invite, saisie masquée pour les mots de passe, historique ↑/↓, Ctrl+L. |
| `js/labos/<id>.js` | Un labo simulé par fichier (`CTF.labos['<id>']`). |
| `js/app.js` | Navigation par adresse (`#/`, `#/categorie/<id>`, `#/jeu/<id>`), progression, validation. |

## Questions

- Elles se débloquent dans l'ordre : une seule ouverte à la fois.
- Validation par **événement** du labo (`{ type: 'evenement', nom }`) ou par
  **réponse tapée** (`{ type: 'reponse', reponses: [...] }`, majuscules et
  espaces ignorés).
- `enonce` et `indice` acceptent du HTML (on les écrit nous-mêmes).
- La progression est gardée dans le navigateur (`localStorage`, clé
  `ctf-progression`). Pas de serveur, pas de comptes : chacun a son score local.
- Après un rechargement, le labo repart de zéro (déconnecté), mais les
  questions déjà réussies restent validées.

## Écrire un labo

Un labo est une fonction `({ emettre }) => gestionnaire` avec :
`invite()`, `masque()` (true = saisie cachée), `traiter(ligne)` et
`demarrer(terminal)`. Il écrit avec `terminal.ecrire(texte, classe)`
(classes : `term-erreur`, `term-info`) et appelle `emettre('nom')` quand le
joueur atteint un objectif. Ajouter son `<script>` dans `index.html`.

### Labo `ssh-routeur`

Poste Linux (`stagiaire@poste-labo`) + routeur simulé façon Cisco IOS.
- Poste : `help`, `ssh` (`user@hôte`, `-l user`, `-p` ignoré), `ping`,
  `whoami`, `hostname`, `clear`. 3 mauvais mots de passe → retour au poste.
- Routeur : arbre de commandes dans `ARBRE_USER` / `ARBRE_ENABLE`.
  Abréviations IOS acceptées (`sh ip int br`, `en`), `?` affiche l'aide,
  messages d'erreur IOS (`% Invalid input…` avec `^`, `% Ambiguous…`).
- Commandes : `enable`, `disable`, `exit`/`logout`, `ping`, `show version`,
  `show clock`, `show ip interface brief`, `show running-config` (enable),
  `configure terminal` (répond « pas encore disponible »).
- Événements : `ssh-connecte`, `mode-enable`.
- Données (interfaces, adresses, mots de passe) en haut du fichier, objet `ROUTEUR`.
