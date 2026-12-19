# Structure de l'appli

Site statique, ouvert tel quel (`index.html`) ou via GitHub Pages.
Marche aussi en `file://` : pas de modules ES, chaque fichier ajoute ce qu'il
définit dans l'objet global `CTF`.

| Fichier | Rôle |
|---|---|
| `index.html` | Coquille de la page, charge les scripts dans l'ordre. |
| `css/style.css` | Tout le style (thème sombre, console, cartes). |
| `js/i18n.js` | Langue (`CTF.langue`, anglais par défaut), `CTF.tr({en, fr})` et textes de l'interface (`CTF.t('cle')`). |
| `js/catalogue.js` | Catégories → jeux → questions, textes en `{ en, fr }`. **Le seul fichier à toucher pour ajouter du contenu.** |
| `js/tuto.js` | Tutoriel guidé par Bit (petit robot SVG animé) : étapes dans `ETAPES`. |
| `js/terminal.js` | Console texte réutilisable (`CTF.Terminal`) : invite, saisie masquée pour les mots de passe, historique ↑/↓, Ctrl+L. |
| `js/labos/<id>.js` | Un labo simulé par fichier (`CTF.labos['<id>']`). |
| `js/app.js` | Navigation par adresse (`#/`, `#/categorie/<id>`, `#/jeu/<id>`), progression, indices, validation, bouton de langue. |

## Questions

- Elles se débloquent dans l'ordre : une seule ouverte à la fois.
- Une question résolue est repliée sur sa ligne de titre (`<details>`) : un
  clic la déplie (énoncé, réponse, indice pris), un autre clic la replie.
- Validation par **événement** du labo (`{ type: 'evenement', nom }`) ou par
  **réponse tapée** (`{ type: 'reponse', reponses: [...] }`, majuscules et
  espaces ignorés).
- `enonce` et `indice` acceptent du HTML (on les écrit nous-mêmes).
- **Indice** : il coûte 50 % des points de la question (arrondi : la question
  rapporte `floor(points / 2)`). Une fenêtre demande confirmation avant.
- La progression est gardée dans le navigateur (`localStorage`, clé
  `ctf-progression-v2`, format `{ jeu: { q: { ok, indice } } }`). Pas de
  serveur, pas de comptes : chacun a son score local.
- Autres clés : `ctf-langue` (`en`/`fr`), `ctf-tuto-vu` (tutoriel déjà vu).
- Après un rechargement, le labo repart de zéro (déconnecté), mais les
  questions déjà réussies restent validées. Changer de langue garde la
  console telle quelle.

## Langues

- Interface en anglais par défaut, bouton EN/FR en haut à droite.
- **Les terminaux et leurs aides restent toujours en anglais**, comme en vrai.
- Exception : les fichiers « à lire » du labo destinés au joueur (ex.
  `~/README.txt`) suivent la langue de l'interface : dans `FICHIERS`,
  les écrire `{ en: [...], fr: [...] }` au lieu d'un simple tableau.

## Tutoriel

- Lancé automatiquement à la première ouverture d'un jeu, puis via le
  bouton « ? Tutorial ». « Skip » le ferme.
- Chaque étape met en avant une zone (sélecteur CSS) : questions, score,
  bouton d'indice, terminal. Sur grand écran Bit se place du côté opposé
  à la zone, sur téléphone il passe en haut si la zone est en bas.
- Bit est un personnage original (pas de copie de Clippy ou autre).

## Écrire un labo

Un labo est une fonction `({ emettre }) => gestionnaire` avec :
`invite()`, `masque()` (true = saisie cachée), `traiter(ligne)` et
`demarrer(terminal)`. Il écrit avec `terminal.ecrire(texte, classe)`
(classes : `term-erreur`, `term-info`) et appelle `emettre('nom')` quand le
joueur atteint un objectif. Ajouter son `<script>` dans `index.html`.

### Labo `ssh-router`

Poste Linux (`trainee@ws01`, 10.0.0.25) + routeur simulé façon Cisco IOS.

**Jeu de piste DNS** : `router1` seul ne se résout pas, car le poste cherche
dans `corp.local` (`/etc/resolv.conf`). `~/README.txt` dit que le matériel
réseau est dans `net.lab` -> `nslookup router1.net.lab` = `10.0.12.1`.
Zone DNS et fichiers dans `DNS` et `FICHIERS` en haut du fichier.

- Poste : `help`, `ls`, `cat`, `nslookup`, `host`, `ping`, `ssh`
  (`user@hôte`, `-l user`, `-p` ignoré), `whoami`, `hostname`, `pwd`,
  `clear`. 3 mauvais mots de passe SSH -> retour au poste.
- Routeur : arbre de commandes dans `ARBRE_USER` / `ARBRE_ENABLE`.
  Abréviations IOS acceptées (`sh ip int br`, `en`), `?` affiche l'aide,
  messages d'erreur IOS (`% Invalid input…` avec `^`, `% Ambiguous…`).
- Commandes : `enable`, `disable`, `exit`/`logout`, `ping`, `show version`,
  `show clock`, `show ip interface brief`, `show running-config` (enable),
  `configure terminal` (répond « not available »).
- Événements : `dns-trouve`, `ssh-connecte`, `mode-enable`.
