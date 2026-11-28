# Syntaxe du bloc ```similitudes

Insère le **Laboratoire des similitudes planes directes** (Terminale C et D) : quatre simulations interactives dans un grand
repère orthonormé direct à zoom automatique. Calculs locaux (aucune IA, aucun réseau), formules KaTeX actualisées, points
déplaçables à la souris, au doigt ou au clavier (flèches). Chaque simulation a trois zones : **Découvrir** (manipuler),
**Comprendre** (explication pas à pas) et **Vérifier** (mode défi : indices progressifs, correction complète, nouveau défi).
Il complète le laboratoire des nombres complexes (bloc ```complexes), qu'il ne remplace pas.

## Exemple

````
```similitudes
onglet: explorer
onglets: explorer, transformations, determiner
```
````

Le bouton **« + Insérer le labo Similitudes »** de l'éditeur (rubrique 10 « Simuler pour comprendre ») insère ce gabarit en fin de
champ. Il refuse d'insérer un second bloc ```similitudes dans le même champ et ne modifie pas le reste du contenu ; la sauvegarde
reste celle du bouton « Enregistrer » existant. L'aperçu à droite de l'éditeur affiche le laboratoire.

## Directives (toutes facultatives)

| Directive | Valeurs | Défaut |
|---|---|---|
| `onglet:` | `explorer`, `transformations`, `determiner`, `composition` | premier onglet de `onglets:` ou, à défaut, `explorer` |
| `onglets:` | liste ordonnée, séparée par des virgules | `explorer, transformations, determiner` |
| `exemple:` | identifiant d'exemple prédéfini (liste fermée ci-dessous) | état initial habituel |

- `onglets:` limite et ordonne les simulations proposées. Avec un seul onglet, la barre d'onglets disparaît.
- `onglet:` choisit la simulation affichée à l'ouverture ; elle doit figurer dans `onglets:`.
- `exemple:` prérègle la simulation affichée à l'ouverture. Les identifiants sont uniques : si `onglet:` est absent, l'onglet se
  déduit de l'exemple. Le bouton « Réinitialiser » revient à cet exemple.
- **Composition** : cet onglet n'est pas cité dans le programme de Terminale D (similitudes planes directes : application affine
  associée à z ↦ az + b, éléments caractéristiques, forme complexe, images de figures simples). Il n'est donc **pas proposé par
  défaut** : il faut l'ajouter dans `onglets:` (ou le demander par `onglet: composition`, qui l'ajoute alors à la liste par défaut).
- Un bloc vide ouvre « Explorer » avec les trois onglets du cœur du programme.
- Une directive répétée ou inconnue, une valeur inconnue ou incohérente (exemple d'un autre onglet, ouverture hors liste…) : un
  encadré d'erreur en français remplace le laboratoire ; le reste de la leçon s'affiche normalement. Si le rendu d'un onglet
  échouait, un repli lisible s'affiche sans emporter la leçon.

### Exemples prédéfinis (`exemple:`)

| Onglet | Identifiants |
|---|---|
| `explorer` | `rotation`, `agrandissement`, `reduction`, `homothetie-negative`, `identite` |
| `transformations` | `translation`, `quart-de-tour`, `homothetie-de-rapport-2`, `similitude-quelconque`, `symetrie-centrale` |
| `determiner` | `determiner-rotation`, `determiner-translation`, `determiner-homothetie`, `determiner-quelconque`, `points-confondus` |
| `composition` | `deux-rotations`, `rotations-opposees`, `homothetie-puis-rotation`, `reciproque` |

## Ce que fait chaque onglet

- **Explorer** : triangle ABC et son image A′B′C′ par la similitude de centre Ω, de rapport k > 0 et d'angle θ (curseurs et champs
  numériques synchronisés, A, B, C et Ω déplaçables). Segments Ω → sommets, angle orienté (ΩM ; ΩM′), longueurs ΩM, ΩM′, rapports,
  écriture z′ = ω + ke^{iθ}(z − ω) puis z′ = az + b. Animation de la transformation. Exemples : rotation, agrandissement, réduction,
  homothétie négative (θ = π), identité.
- **Transformations** : coefficients a et b de z′ = az + b (a ≠ 0 exigé). Reconnaît identité, translation, rotation, homothétie
  (dont la symétrie centrale) ou similitude directe quelconque ; affiche rapport |a|, angle arg a, centre ω = b/(1 − a) ou le vecteur
  d'une translation.
- **Déterminer** : A, B, A′, B′ déplaçables ou saisis par leurs affixes (de −20 à 20). a = (z_B′ − z_A′)/(z_B − z_A), b = z_A′ − a z_A,
  rapport, angle, centre ω = b/(1 − a) si a ≠ 1, vérification A ↦ A′ et B ↦ B′, explication progressive. Cas A = B, A′ = B′ ou
  les deux : message d'impossibilité ou d'indétermination, jamais de division par zéro.
- **Composition** (option) : deux similitudes S₁ puis S₂ appliquées au triangle (trois triangles de couleurs différentes). Les rapports
  se multiplient (k = k₁k₂), les angles s'additionnent modulo 2π ; écriture complexe a = a₂a₁, b = a₂b₁ + b₂, et nature de la composée
  (deux rotations d'angles opposés et de centres différents donnent une translation).

## Plein écran, accessibilité

- Un bouton « Plein écran » apparaît quand le navigateur le permet (API Fullscreen) ; il est masqué sinon (par exemple sur iPhone),
  sans message d'erreur.
- Les points se déplacent aussi au clavier (Tab puis flèches). Les animations sont remplacées par l'affichage direct du résultat
  quand le système demande de réduire les animations.
- L'échelle du repère suit sa largeur réelle : le texte reste lisible (≥ 10 px) sur smartphone.

## Conventions mathématiques

- Similitude directe z′ = az + b, a ≠ 0 ; rapport k = |a| ; angle θ = arg a ; centre ω = b/(1 − a) quand a ≠ 1 (unique point invariant).
- Angles en radians dans les formules (l'interface affiche aussi les degrés). Argument principal dans ]−π, π] ; angle de l'Explorer
  saisi de −360° à 360° et réduit modulo 2π pour l'arc.
- Tolérance **relative 10⁻⁹** (`lib/complexes.ts`) pour reconnaître a = 1, a réel, |a| = 1, des points confondus ; jamais de test
  sur une valeur arrondie.
- Zoom automatique par paliers (±6, 8, 10, 12, 16, 20, 30, 50, 100…) : le repère s'élargit quand un point ou une image sort du cadre,
  jamais de façon continue pendant un déplacement. Repère toujours **orthonormé**.

## Code

- Moteur : `lib/similitudes.ts` (similitude, nature, détermination, composition, zoom), `lib/similitudesAffichage.ts` (TeX et messages).
- Intégration : `lib/laboSimilitudes.ts` (analyse du bloc), `lib/remarkLaboSimilitudes.ts` (plugin remark), `components/RenduMarkdown.tsx`.
- Composants : `components/labo-similitudes/` (`LaboSimilitudes`, `LaboSimilitudesBloc`, quatre `Sim*.tsx`, `commun.tsx`). Le repère,
  les curseurs, les défis et la saisie d'affixes réutilisent `components/labo-complexes/` (`PlanSvg`, `Curseur`, `DefiBloc`,
  `SaisiePoint`), le plein écran `lib/usePleinEcran.ts`.
- Tests : `lib/__tests__/similitudes.test.ts` (moteur) et `lib/__tests__/laboSimilitudes.test.ts` (directives, rendu, pont Markdown).
