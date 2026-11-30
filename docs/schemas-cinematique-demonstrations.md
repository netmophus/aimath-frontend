# Schémas de la rubrique « Démonstrations » : Physique Tle D, Mécanique, chapitre 1 « Cinématique »

Champ concerné : `demonstrations` de la leçon (base de données, édité via l'administration). Seule cette rubrique est visée.

## Rendu

Mécanisme existant, inchangé : `components/RenduMarkdown.tsx` rend `![texte alternatif](url "légende")` (image centrée, responsive, `max-w-full`, `h-auto`, hauteur limitée à 70 vh, chargement différé, légende sous l'image). Aucun composant d'agrandissement au clic n'existe dans le projet : il n'a pas été ajouté (voir « Limites »).

## Fichiers (dossier `public/images/physique/terminale-d/cinematique/demonstrations/`)

| N° | Fichier | Emplacement prévu | Ancre (fin de la phrase après laquelle insérer) |
|---|---|---|---|
| 1 | `abscisse-curviligne.svg` | Démonstration 2 | après l'étape 3 « Identifier le vecteur tangent », avant la conclusion |
| 2 | `repere-frenet.svg` | Démonstration 4 | juste après la formule générale $\vec a=a_T\vec T+a_N\vec N$ |
| 3 | `acceleration-retardation.svg` | Démonstration 8 | après les conclusions, avant l'encadré « À retenir » |
| 4 | `loi-galilee.svg` | Démonstration 9 | application « mobile partant du repos », après la suite des nombres impairs |
| 5 | `mouvement-circulaire.svg` | Démonstration 11 | après l'établissement du vecteur accélération centripète |
| 6 | `variation-vitesse.svg` | Démonstration 13, partie B | juste après la définition de la variation du vecteur vitesse |

Les six SVG sont régénérables : `node scripts/schemas-cinematique/build.mjs` (voir le README du dossier).

## Marqueurs prêts à insérer (une ligne vide avant et après)

```
![Abscisse curviligne : arc Δs entre M et M′, vecteur déplacement MM′, tangente en M et vecteur unitaire tangent ; les sécantes tendent vers la tangente quand M′ se rapproche de M.](/images/physique/terminale-d/cinematique/demonstrations/abscisse-curviligne.svg "Figure 1 : abscisse curviligne, arc Δs, vecteur déplacement MM′ et vecteur unitaire tangent.")
```

```
![Décomposition du vecteur accélération dans le repère de Frenet : cercle de courbure, vecteurs unitaires T et N, composantes tangentielle et normale, parallélogramme de construction.](/images/physique/terminale-d/cinematique/demonstrations/repere-frenet.svg "Figure 2 : décomposition du vecteur accélération dans le repère de Frenet.")
```

```
![Quatre situations de mouvement rectiligne : vitesse et accélération de mêmes signes (accéléré) ou de signes contraires (retardé).](/images/physique/terminale-d/cinematique/demonstrations/acceleration-retardation.svg "Figure 3 : mouvement accéléré (a_x v_x > 0) et mouvement retardé (a_x v_x < 0).")
```

```
![Positions 0, 1, 4, 9, 16 et 25 m à intervalles de 1 s, distances successives 1, 3, 5, 7 et 9 m, écart constant de 2 m.](/images/physique/terminale-d/cinematique/demonstrations/loi-galilee.svg "Figure 4 : loi des nombres impairs de Galilée (a = 2 m/s², τ = 1 s).")
```

```
![Mouvement circulaire uniforme : angle θ, vecteur position OM, projections cartésiennes, vitesse tangente et accélération dirigée vers le centre, en une puis quatre positions.](/images/physique/terminale-d/cinematique/demonstrations/mouvement-circulaire.svg "Figure 5 : mouvement circulaire uniforme, vitesse tangente et accélération centripète.")
```

```
![Construction du vecteur variation de vitesse en trois étapes : positions enregistrées, vecteurs vitesse à origine commune, variation de vitesse puis accélération au point étudié.](/images/physique/terminale-d/cinematique/demonstrations/variation-vitesse.svg "Figure 6 : construction du vecteur variation de vitesse et de l'accélération.")
```

## Cohérence scientifique (vérifiée par le calcul dans le générateur)

- Figure 1 : arc Δs tracé le long de la trajectoire, plus long que la corde MM′ ; la tangente en M est la direction exacte de la dérivée de la courbe ; sécantes M M′₁, M M′₂, M M′₃ convergeant vers elle.
- Figure 2 : trajectoire elliptique ; centre et rayon de courbure calculés par la formule de la courbure de l'ellipse ; T et N perpendiculaires (marque d'angle droit) ; N dirigé vers le centre de courbure ; a = a_T T + a_N N construit par parallélogramme.
- Figure 3 : produit a_x v_x > 0 pour les cas 1 et 2 (accéléré), < 0 pour les cas 3 et 4 (retardé).
- Figure 4 : x(t) = ½·a·t² avec a = 2 m/s² ; positions 0, 1, 4, 9, 16, 25 m à l'échelle réelle (32 px/m) ; distances 1, 3, 5, 7, 9 m ; D_{n+1} − D_n = aτ² = 2 m.
- Figure 5 : v perpendiculaire au rayon (marque d'angle droit) ; a antiparallèle à OM ; normes de v et de a identiques aux quatre positions.
- Figure 6 : mouvement uniformément accéléré échantillonné à pas égaux ; v_{i−1} = M_{i−2}M_i/2τ et v_{i+1} = M_iM_{i+2}/2τ ; Δv = v_{i+1} − v_{i−1} ; a_i = Δv/2τ vérifié numériquement égal à l'accélération du mouvement simulé ; échelle commune pour v et Δv, échelle propre pour a.

## Limites

- Pas d'agrandissement au clic (aucun composant existant). Sur smartphone, les figures à deux ou trois panneaux (2, 5, 6) restent lisibles mais les notations y sont petites.
- Couleurs : bleu = position, vert = vitesse, rouge = accélération (trois nuances pour distinguer a_T, a_N et a), orange = angles, violet = variations, gris = axes et trajectoires. Chaque grandeur porte aussi un nom ou un symbole.
- Fond blanc intégré (arrondi) : lisible en thème clair comme sombre.

## Ordre de mise en ligne (rien n'est fait à ce jour)

1. Valider, committer et déployer le frontend (les SVG sont servis par `public/`).
2. Seulement ensuite, insérer les marqueurs dans le champ `demonstrations` de la leçon via l'administration (sauvegarde préalable). Insérer avant le déploiement produirait des liens cassés.
