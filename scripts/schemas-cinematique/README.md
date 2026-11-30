# Schémas SVG de la cinématique (Physique Tle D)

Générateur des six figures de `public/images/physique/terminale-d/cinematique/demonstrations/`.
Les constructions géométriques sont calculées (cercle de courbure d'une ellipse, tangentes, normales,
échelles réelles), pas dessinées à la main : modifier un paramètre puis relancer.

    node scripts/schemas-cinematique/build.mjs        # les six figures
    node scripts/schemas-cinematique/build.mjs s4     # une seule (s1 … s6)

`lib.mjs` : flèches (marqueurs SVG), texte mathématique (vecteurs, indices), marques d'angle droit.
