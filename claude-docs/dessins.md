# Dessins et sprites

Les dessins sont rangés dans le dossier partagé du projet (`dessins/`), pas
dans le dépôt.

## Ce qui marche le mieux : le pixel art généré par script

Le dessin vectoriel « à la main » (SVG, Gontran le guerrier) n'a pas convaincu.
Le pixel art rend bien mieux. Méthode utilisée pour **Torgrim Pied-d'Enclume**
(nain, hache à double tranchant), script `dessins/torgrim.py` :

- Python + Pillow, aucune autre dépendance.
- Petite toile (72×54 pixels), agrandie ×8 en `Image.NEAREST` (pixels nets).
- Le corps est une grille de lettres (une lettre = une couleur de la palette),
  facile à retoucher pixel par pixel.
- Les bras et la hache sont tracés par calcul (angle du manche) : on change
  la pose image par image avec une ligne de chiffres dans `FRAMES`.
- Contour sombre de 1 pixel ajouté automatiquement autour du personnage.
- Effets : traînée de mouvement (smear) pendant l'élan, étincelles,
  poussière, fissure et petit tremblement à l'impact.
- Sorties : sprite sheet PNG (images côte à côte), GIF animé, image fixe.
- Lancer : `python3 torgrim.py DOSSIER_SORTIE`.

Astuces d'animation : une pause sur la pose armée, des images très courtes
(50 ms) pendant la frappe, une image d'impact plus longue.

## Personnages

| Nom | Style | Fichiers (`dessins/`) |
|---|---|---|
| Gontran (guerrier) | Vectoriel SVG, abandonné | `guerrier-gontran.*`, `gontran-*` |
| Torgrim Pied-d'Enclume (nain) | Pixel art (+ version cartoon SVG) | `torgrim-*` |

Version cartoon de Torgrim (2026-12-19) : `torgrim-cartoon.svg/.png`, faite
à la demande dans le style de Gontran (même fond, contour brun #2b1d14 de 5 px,
cartouche titre + réplique en bas). Identité gardée : casque rond acier à bord
cuivre, barbe orange tressée avec perles dorées, tunique verte, hache à double
tranchant. Rendu SVG → PNG : `pip install cairosvg` (ImageMagick n'a pas de
moteur SVG ici).

Les personnages doivent être originaux (pas de copie de personnages existants).
