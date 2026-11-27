# Syntaxe du bloc ```complexes

Insère le **Laboratoire des nombres complexes** (Terminale C) : six simulations interactives (Plan complexe, Calculs,
Trois formes, Rotations, Racines, Géométrie). Calculs locaux (aucune IA, aucun réseau), rendu KaTeX, points déplaçables
à la souris, au doigt ou au clavier (flèches). Chaque simulation a trois niveaux : **Découvrir** (manipuler), **Comprendre**
(explications qui suivent les valeurs) et **Vérifier** (mode défi : indices progressifs, correction complète, nouveau défi).

## Exemple

````
```complexes
onglet: plan
```
````

Le bouton **« + Insérer le labo Nombres complexes »** de l'éditeur (rubrique 10 « Simuler pour comprendre » uniquement)
insère cet exemple en fin de champ. Il refuse d'insérer un second bloc ```complexes dans le même champ et ne modifie pas
le reste du contenu ; la sauvegarde reste celle du bouton « Enregistrer » existant.

## Directives (toutes facultatives)

| Directive | Valeurs | Défaut |
|---|---|---|
| `onglet:` | `plan`, `calculs`, `formes`, `rotations`, `racines`, `geometrie` | premier onglet de `onglets:` ou, à défaut, `plan` |
| `onglets:` | liste ordonnée, séparée par des virgules, parmi les six identifiants | les six, dans l'ordre ci-dessus |
| `exemple:` | identifiant d'exemple prédéfini (liste fermée ci-dessous) | état initial habituel |

- **Rétrocompatibilité** : un bloc qui ne contient que `onglet:` (ou qui est vide) se comporte exactement comme avant.
- `onglets:` limite et ordonne les simulations proposées. Avec un seul onglet, la barre d'onglets disparaît.
- `onglet:` choisit la simulation affichée à l'ouverture ; elle doit figurer dans `onglets:`.
- `exemple:` prérègle la simulation affichée à l'ouverture. Les identifiants sont uniques : si `onglet:` est absent, l'onglet se déduit de l'exemple. Le bouton « Réinitialiser » revient à cet exemple.
- Une directive répétée, inconnue, une valeur inconnue ou incohérente (exemple d'un autre onglet, ouverture hors liste…) : un encadré
  d'erreur en français remplace le laboratoire, sans erreur de rendu pour le reste de la leçon.

### Exemples prédéfinis (`exemple:`)

| Onglet | Identifiants |
|---|---|
| `plan` | `3+2i`, `1+i`, `-2+3i`, `-3-2i`, `4`, `3i`, `0` |
| `calculs` | `addition`, `soustraction`, `multiplication`, `division`, `conjugue`, `puissances-de-i` |
| `formes` | `theta-0`, `theta-pi/6`, `theta-pi/4`, `theta-pi/3`, `theta-pi/2`, `theta-2pi/3`, `theta-pi`, `theta-3pi/2`, `theta-2pi` |
| `rotations` | `produit`, `quotient`, `moivre-i`, `moivre-1+i`, `rotation-pi/3`, `rotation-pi/4`, `spirale-convergente`, `spirale-divergente`, `rotation-de-centre` |
| `racines` | `racines-unite`, `racines-w`, `second-degre` |
| `geometrie` | `distances`, `angles`, `alignement`, `orthogonalite`, `triangle-equilateral`, `triangle-rectangle-isocele`, `cocyclicite` |

## Plein écran

Un bouton « Plein écran » apparaît en haut du laboratoire quand le navigateur le permet (API Fullscreen standard). Il est
masqué sinon (par exemple sur iPhone) : aucun message d'erreur.

## Conventions mathématiques (code : `lib/complexes.ts`)

- Angles en **radians** dans les formules ; l'interface affiche aussi les degrés. Argument principal dans **]−π, π]**,
  défini modulo 2π ; l'argument de **0 est indéfini** (jamais affiché, aucune forme trigonométrique ni exponentielle).
- Politique numérique : tolérance **relative 10⁻⁹** (`presqueEgal`) ; les tests d'alignement, d'orthogonalité et de
  cocyclicité portent sur des grandeurs sans dimension (sinus/cosinus de l'angle, partie imaginaire relative d'un quotient).
  cos et sin des angles de cadran sont corrigés exactement. On ne décide jamais d'une propriété sur une valeur arrondie.
- Division par zéro : refusée (`div` renvoie `null`), message « Division impossible : le dénominateur est nul. »
- Second degré : a ≠ 0 exigé, coefficients finis et au plus 10⁶ en valeur absolue.
- Géométrie : les points A, B, C, D se placent sur une grille de pas 0,5 (tests exacts) ; les triangles prédéfinis
  (équilatéral) utilisent des valeurs flottantes, décidées par la tolérance relative.
- Valeurs exactes affichées uniquement quand elles sont reconnues (entiers, √m simples, angles multiples de π/12
  remarquables) ; sinon valeur approchée, indiquée comme telle.

## Code

- Moteur : `lib/complexes.ts` (calculs), `lib/complexesTex.ts` (TeX, valeurs exactes, lecture des réponses),
  `lib/complexesAffichage.ts`, analyse du bloc `lib/laboComplexes.ts`, plugin remark `lib/remarkLaboComplexes.ts`.
- Composants : `components/labo-complexes/` (`LaboComplexes`, `LaboComplexesBloc`, six `Sim*.tsx`, `ui.tsx` avec le plan SVG
  interactif et le mode défi). Tests : `lib/__tests__/complexes.test.ts` et `lib/__tests__/laboComplexes.test.ts`.
