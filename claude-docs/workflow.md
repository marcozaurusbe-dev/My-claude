# Façon de travailler

- Répondre en français, de façon courte et concrète.
- En début de travail, lire `a-faire.md`. À la fin, retirer ce qui est fait
  et ajouter ce qui reste.
- Phase d'expérimentation : commit et push **directement sur `main`**, sans
  branche ni PR. GitHub Pages publie `main`, la page se met à jour seule.
- Tester avant de livrer : Chrome headless + Playwright sont installés dans
  l'environnement de Claude (`/opt/node22/lib/node_modules/playwright`,
  `executablePath: '/usr/bin/google-chrome'`). Ouvrir `index.html` en
  `file://`, jouer le jeu en tapant dans `.term-saisie`, et faire des
  captures en largeur bureau (1280) et téléphone (390).
