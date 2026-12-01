# Blocs du Laboratoire de dynamique

Laboratoire de dynamique (Physique, Terminale C) : six simulations du **théorème du centre d'inertie**, avec trois modes
pédagogiques (Observer, Comprendre, S'exercer). Calculs locaux (aucune IA, aucun réseau), formules KaTeX, animations SVG.

Le moteur physique est dans `lib/dynamique.ts` (fonctions pures, testées, **unités SI**). Les composants n'y ajoutent aucune formule.

## Blocs disponibles

| Bloc | Simulation | Directives (toutes facultatives) |
|---|---|---|
| `machine-atwood` | Machine d'Atwood | `masse1`, `masse2` (kg), `gravite` (m/s²), `course` (0,2 à 5, m) |
| `pendule-conique` | Pendule conique | `masse` (kg), `longueur` (0,1 à 5, m), `gravite`, puis **soit** `angle` (1 à 85, °) **soit** `omega` (rad/s) |
| `monte-charge` | Monte-charge | `masse` (kg), `gravite`, `acceleration` (m/s², algébrique, > −g), `vitesse` (m/s, algébrique), `hauteur` (5 à 200, m) |
| `vehicule-virage` | Véhicule dans un virage | `masse` (kg), `vitesse` (m/s), `rayon` (1 à 1000, m), `gravite`, `mu` (coefficient d'adhérence, active le mode adhérence) |
| `solide-sphere` | Solide glissant sur une sphère | `masse` (kg), `rayon` (0,2 à 50, m), `gravite`, `angleInitial` (0,1 à 60, °), `vitesse` (0 à 30, m/s) |
| `labo-dynamique` | Les six simulations en onglets | `onglet` : `plan`, `atwood`, `pendule`, `monte-charge`, `virage`, `sphere` (défaut `plan`) |

Chaque bloc reçoit ses valeurs par défaut s'il est vide.

````
```machine-atwood
masse1: 0.5
masse2: 0.3
gravite: 9.8
```

```pendule-conique
masse: 0.1
longueur: 0.5
angle: 30
gravite: 10
```

```monte-charge
masse: 500
gravite: 10
acceleration: 1
```

```vehicule-virage
masse: 1000
vitesse: 15
rayon: 50
gravite: 10
```

```solide-sphere
masse: 1
rayon: 2
gravite: 10
angleInitial: 1
```
````

## Règles de validation

- Une directive par ligne `clé: valeur` ; lignes vides et lignes commençant par `#` ignorées ; casse des clés libre ; virgule ou point décimal.
- **Unités SI uniquement, sans unité écrite** : `masse: 500 g` est refusé avec un message qui le dit. Aucune conversion implicite.
- Valeur hors bornes, directive inconnue ou répétée, ligne mal formée : encadré d'erreur en français ; le reste de la leçon s'affiche.
- `pendule-conique` : `angle` et `omega` sont liés par cos θ = g / (ℓω²), ils ne peuvent pas être fixés ensemble.
- `monte-charge` : `acceleration` ≤ −g est refusée (câble détendu, T ≤ 0).
- L'élève peut sortir de ces bornes avec les curseurs : l'interface signale alors la configuration non valide (pendule : ℓω² ≤ g ; monte-charge :
  câble détendu ; virage : adhérence insuffisante).

## Bloc `plan-incline` et emplacement du laboratoire

Le bloc `plan-incline` n'est **pas** géré ici : il reste rendu par l'ancienne simulation (`lib/planIncline.ts`, `components/SimulationPlanIncline*.tsx`,
`lib/remarkPlanIncline.ts`, voir `docs/syntaxe-plan-incline.md`), strictement inchangée.

Le laboratoire complet (six onglets) s'affiche uniquement là où un bloc ```` ```labo-dynamique ```` est écrit. Il est destiné à la rubrique « Simulation »
de la leçon « Théorème du centre d'inertie » : le contenu des leçons étant stocké en base, le bloc doit être inséré dans le contenu de cette rubrique
via l'éditeur d'administration (pas dans le cours). Les blocs `mouvement`, `circulaire`, `courbe` et `labo-cinematique` ne sont pas concernés.

## Modèles et situations limites

- **Plan incliné** : P = mg, Pₓ = mg sin α, P_y = −mg cos α, N = mg cos α, a = g sin α (indépendante de m) ; v = v₀ + at, d = v₀t + ½at² ; arrêt à
  l'extrémité du plan ; α = 0 : a = 0.
- **Atwood** : a = (m₁ − m₂) g / (m₁ + m₂) algébrique (positive quand S₁ descend), T = 2m₁m₂g / (m₁ + m₂) ; masses égales : immobile ; poulie : φ = s / R.
- **Pendule conique** : r = ℓ sin θ, T = mg / cos θ, ω = √(g / (ℓ cos θ)), v = rω, a = rω² ; configuration refusée si ℓω² ≤ g ou θ ∉ ]0°, 90°[.
- **Monte-charge** : T = m(g + a) ; câble détendu si a ≤ −g ; situations : immobile, vitesse constante, montée/descente accélérée/ralentie.
- **Virage** : a = v²/R, F = mv²/R, N = mg ; adhérence : v ≤ √(μₛgR) ; vitesse trop élevée : virage non animé et signalé (aucun dérapage simulé).
- **Sphère** : N = mg cos θ − mv²/R, v² = v₀² + 2gR(cos θ₀ − cos θ) ; détachement cos θd = (2cos θ₀ + v₀²/(gR)) / 3 ; 48,2° n'est que le cas limite idéal
  (θ₀ → 0, v₀ = 0). Intégration de θ'' = (g/R) sin θ par Runge-Kutta d'ordre 4 (pas 2 ms), puis projectile continu en position et en vitesse.

## Exercices (mode S'exercer)

Au moins trois questions par simulation, générées à partir des paramètres courants (jamais figées) et vérifiées par le moteur. Valeurs numériques :
tolérance relative de **2 %** (ou 0,005 en valeur absolue près de zéro) ; l'unité est vérifiée si elle est écrite. Retour pédagogique et nouvelle tentative.

## Expériences du solide (Terminale D) : bloc `labo-dynamique`

Quatre expériences s'ajoutent aux six onglets d'origine. Le moteur est `lib/dynamiqueSolide.ts` (fonctions pures, **unités SI**, indépendant de React) ;
les activités guidées sont dans `lib/dynamiqueSolideActivites.ts`. Une seule expérience est montée à la fois.

```labo-dynamique
onglet: force-masse
masse: 2
```

### Identifiants (`onglet:`)

| Identifiant | Libellé de la tuile | Titre dans le simulateur |
|---|---|---|
| `force-masse` | Force & masse | Force, masse et accélération |
| `plan-frottement` | Plan incliné | Plan incliné avec et sans frottement |
| `quantite-mouvement` | Collisions | Conservation de la quantité de mouvement |
| `solide-rigide` | Solide rigide | Translation et rotation d'un solide (deux modèles : trois points, lancer d'une règle) |

Les identifiants d'origine (`plan`, `atwood`, `pendule`, `monte-charge`, `virage`, `sphere`) sont inchangés ; `plan` désigne toujours le plan sans frottement
(`plan-incline`, bloc distinct, n'est pas modifié). Sans `onglet:`, le défaut est `plan`. Les directives (hors `onglet`) ne sont acceptées que pour les
quatre identifiants ci-dessus ; avec un identifiant d'origine, elles sont refusées (« Directive inconnue »).

### `force-masse`

| Directive | Unité | Bornes | Défaut |
|---|---|---|---|
| `masse` | kg | > 0 à 1000 | 2 |
| `force` | N, **algébrique** (> 0 vers la droite) | −10 000 à 10 000 | 6 |
| `duree` (application de la force) | s | 0,5 à 10 | 4 |
| `adherence` (frottement statique μs) | sans unité | 0 à 2 | 0 |
| `glissement` (frottement cinétique μc) | sans unité | 0 à 2 | 0 |
| `frottement` (**ancienne écriture, conservée**) | sans unité | 0 à 2 | : |
| `gravite` | m/s² | 1 à 20 | 10 |
| `vitesse` (vitesse initiale, **algébrique**) | m/s | −20 à 20 | 0 |

Cohérence : 0 ≤ μc ≤ μs. `frottement: x` équivaut à `adherence: x` + `glissement: x` ; il ne peut pas être combiné avec `adherence`/`glissement`.
Si seul `adherence` est écrit, μc = μs ; si seul `glissement` est écrit, μs = μc. Lois : au repos, immobile si |F| ≤ μs m g, avec f = −F ; en
glissement, f = −μc m g sgn(v) et a = (F + f)/m.

### `plan-frottement`

| Directive | Unité | Bornes | Défaut |
|---|---|---|---|
| `masse` | kg | > 0 à 1000 | 2 |
| `angle` | degrés | 0 à 80 | 30 |
| `gravite` | m/s² | 1 à 20 | 10 |
| `adherence` (μs), `glissement` (μc) | sans unité | 0 à 2 | 0 ; 0 |
| `vitesse` (algébrique, **positive vers le bas** du plan) | m/s | −20 à 20 | 0 |
| `longueur` | m | 2 à 50 | 6 |
| `position` (depuis le sommet) | m | 0 à `longueur` | 0,5 (ou `longueur` − 0,5 si `vitesse` < 0) |

Cohérence : μc ≤ μs ; `position` ≤ `longueur`. Immobile si tan α ≤ μs ; glissement : a = g (sin α − μc cos α sgn v) ; angle critique arctan μs.
**Préréglage du cours** (bouton « Cours : 4 kg, 30° ») : m = 4 kg, α = 30°, g = 9,81 m/s², frottements nuls, vitesse nulle, plan de 15 m ; P = 39,24 N,
N ≈ 33,98 N, a = 4,905 m/s², v(2) = 9,81 m/s, x(2) − x(0) = 9,81 m. L'animation s'arrête aux extrémités du plan.

### `quantite-mouvement`

| Directive | Unité | Bornes | Défaut |
|---|---|---|---|
| `masse1` (mobile de gauche), `masse2` (mobile de droite) | kg | > 0 à 1000 | 2 ; 4 |
| `vitesse1`, `vitesse2` (algébriques) | m/s | −20 à 20 | 3 ; 0 |
| `restitution` e | sans unité | 0 à 1 | 1 |
| `ecart` (distance initiale) | m | 0,5 à 10 | 2 |
| `energie` (**active la séparation par ressort**) | J | > 0 à 1000 | : |

Cohérence : avec `energie`, les directives `vitesse2`, `restitution` et `ecart` sont refusées (les deux chariots partent d'une même vitesse `vitesse1`).
Configurations : séparation par ressort, collision élastique (e = 1), partiellement inélastique (0 < e < 1), parfaitement inélastique avec accrochage (e = 0).
En séparation, les chariots sont nommés B (gauche) et A (droite). **Préréglage de la démonstration 6** (« Ressort (démo 6) ») : B 4 kg à gauche, A 2 kg à droite,
repos, 13,5 J : v_A = 3 m/s, v_B = −1,5 m/s, p_A = 6, p_B = −6, p = 0.

### `solide-rigide`

Modèle « trois points » (défaut) :

| Directive | Unité | Bornes | Défaut |
|---|---|---|---|
| `forme` | `triangle` ou `barre` | : | `triangle` |
| `vitesseX`, `vitesseY` (vitesse de G) | m/s | −20 à 20 | 3 ; 0 |
| `accelerationX`, `accelerationY` (de G) | m/s² | −20 à 20 | 0 ; 0 |
| `omega` | rad/s | −20 à 20 | 2 |
| `angle` (initial) | degrés | 0 à 360 | 0 |

Modèle « lancer d'une règle » (`mode: regle`) :

| Directive | Unité | Bornes | Défaut |
|---|---|---|---|
| `mode` | `regle` ou `points` | : | `points` |
| `longueur` L | m | > 0 à 3 | 0,70 |
| `masse` | kg | > 0 à 10 | 0,2 |
| `hauteur` (de G au départ) | m | 0 à 50 | 0,5 |
| `vitesse` v₀ | m/s | 0 à 30 | 8,6 |
| `angleLancement` β | degrés | −90 à 90 | 35,5 |
| `angleRegle` θ₀ | degrés | 0 à 360 | 20 |
| `omega` | rad/s | −30 à 30 | 6,28 |
| `gravite` | m/s² | 1 à 20 | 10 |

Cohérence : la règle ne doit pas toucher le sol au départ : `hauteur` > (L/2) |sin θ₀|. `forme` est refusée avec `mode: regle`.
Modèle : x_G = v₀ cos β t, y_G = y₀ + v₀ sin β t − g t²/2, θ = θ₀ + ω t, extrémités x = x_G ∓ (L/2) cos θ, y = y_G ∓ (L/2) sin θ ; l'animation s'arrête au
premier contact d'une extrémité avec le sol (aucun modèle de choc). Les valeurs par défaut proviennent du script qui a généré l'illustration `trajectoire-centre-inertie.svg` (`scripts/schemas-newton/n3.mjs`) : L = 0,70 m, v₀ₓ = 7 m/s, v₀ᵧ = 5 m/s, ω = 2π rad/s (un tour par seconde), θ₀ = 0,35 rad (≈ 20°), g = 10 m/s², intervalle 0,125 s sur 1 s. Adaptation explicite : la hauteur initiale de G est 0,5 m ici (0 m dans le script, où le sol n'est qu'un repère traversé par la règle) pour que le choc avec le sol reste défini ; la reproduction n'est donc pas exacte à l'identique. Le bouton « Comparer trois vitesses angulaires » trace trois règles de même G (ω = 0, ω et 2ω).

### Messages d'erreur (exemples)

- `"glissement:" (μc = 0.5) ne peut pas dépasser "adherence:" (μs = 0.2) : on a 0 ≤ μc ≤ μs.`
- `"frottement:" (un seul coefficient, ancienne écriture) ne se combine pas avec "adherence:" / "glissement:" : choisis l'une ou l'autre.`
- `"energie:" active la séparation par ressort : "vitesse2:" n'a alors pas de sens (…).`
- `La règle touche le sol dès le départ : "hauteur:" (0.1 m) doit dépasser (longueur / 2) × |sin(angleRegle)| = 0.35 m.`
- `Onglet inconnu : « bille » (attendu : plan, atwood, pendule, monte-charge, virage, sphere, force-masse, plan-frottement, quantite-mouvement, solide-rigide).`

### Exemples

````
```labo-dynamique
onglet: plan-frottement
masse: 4
angle: 30
gravite: 9.81
longueur: 15
position: 0
```

```labo-dynamique
onglet: quantite-mouvement
masse1: 4
masse2: 2
vitesse1: 0
energie: 13.5
```

```labo-dynamique
onglet: solide-rigide
mode: regle
omega: 6.28
```
````

### Commandes et relevés (toutes les expériences du solide)

Lecture / Pause / Reprendre, Pas de 0,1 s (0,05 s pour la règle), Recommencer, Réinitialiser (valeurs initiales de l'expérience), vitesse de lecture ×0,25 à ×2
(sans effet sur le modèle) et curseur du temps. Changer un paramètre remet l'expérience à t = 0. Relevé : 12 mesures au plus, valeurs figées au moment du
relevé, suppression d'une ligne, « Vider le tableau », « Copier » (texte tabulé). Chaque activité guidée a un objectif, des réglages de départ
(« Charger l'expérience »), une manipulation, une observation, des questions vérifiées par le moteur et une conclusion masquée jusqu'à ce que l'élève la demande.

## Code

- Moteurs : `lib/dynamique.ts` (Terminale C), `lib/dynamiqueSolide.ts` (solide, Terminale D) ; exercices : `lib/dynamiqueExercices.ts` ; blocs : `lib/laboDynamique.ts`, `lib/remarkLaboDynamique.ts`.
- Composants : `components/labo-dynamique/` (`LaboDynamique`, `LaboDynamiqueBloc`, six simulations d'origine, `ForceMasse`, `PlanFrottement`, `QuantiteMouvement`, `TranslationRotation`, `RegleLancee`, `experience.tsx`, `ui.tsx`).
- Tests : `lib/__tests__/dynamique.test.ts` (physique Tle C), `lib/__tests__/dynamiqueSolide*.test.ts` et `laboDynamiqueSolide.test.ts` (solide), `lib/__tests__/laboDynamique.test.ts` (blocs, plugin, rendu).

## Inventaire des expériences (consolidation phase 1)

| Libellé affiché | id technique | Composant | Moteur | État |
| --- | --- | --- | --- | --- |
| Force & masse | `force-masse` | `ForceMasse` | `dynamiqueSolide` | nouveau, complet |
| Plan incliné | `plan-frottement` (alias `plan`) | `PlanFrottement` | `dynamiqueSolide` | nouveau, complet (l'ancien « plan » sans frottement reste disponible via `PlanIncline` dans les onglets Terminale C) |
| Collisions | `quantite-mouvement` | `QuantiteMouvement` | `dynamiqueSolide` | nouveau, complet |
| Solide rigide | `solide-rigide` | `TranslationRotation`, `RegleLancee` (`mode: regle`) | `dynamiqueSolide` | nouveau, complet |
| Ascenseur | `monte-charge` | `MonteCharge` | `dynamique` | ancien, inchangé |
| Poulies | `atwood` | `MachineAtwood` | `dynamique` | ancien, inchangé |
| Virage | `virage` | `VehiculeVirage` | `dynamique` | ancien, inchangé |
| Pendule | `pendule` | `PenduleConique` | `dynamique` | ancien, inchangé |
| Sphère | `sphere` | `SolideSphere` | `dynamique` | ancien, inchangé |

Les **six anciens onglets** (Terminale C : plan, atwood, pendule, monte-charge, virage, sphere) sont inchangés. La **navigation Terminale D** compte 9 tuiles : 4 nouvelles + 5 anciennes réutilisées (le « plan » ancien partage la tuile « Plan incliné »).
Non développés à ce jour : chariot et masse suspendue, travail et énergie cinétique, contact sur une sphère (existe : tuile « Sphère »), pendule conique (existe : tuile « Pendule »).

## Statut par rapport au programme

Le programme officiel de Terminale D n'a **pas** été consulté : aucune conformité n'est déclarée. Classement indicatif à valider :
- liées au cours « Mouvement du centre d'inertie d'un solide » : Force & masse, Plan incliné, Collisions, Solide rigide (lancer d'une règle) ;
- applications complémentaires : Ascenseur, Poulies, Virage ;
- approfondissements : Pendule, Sphère.

## Graphiques (échelle 1:1)

Les graphiques des quatre nouvelles expériences sont composés à la largeur réellement disponible (`adaptatif`) : graduations de 13 px sur tous les écrans, y compris 360 px.

## Expériences d'application enrichies (phase 2)

Directive explicite `version: enrichie` dans un bloc `labo-dynamique` (onglets `monte-charge`, `atwood`, `virage`, `pendule`, `sphere`). Sans elle, les simulations historiques (Terminale C, blocs `machine-atwood`, `pendule-conique`, `monte-charge`, `vehicule-virage`) gardent exactement leur comportement. Un bloc enrichi ouvre la navigation étendue (9 tuiles) sur la tuile demandée ; dans la navigation étendue de la leçon 70, les quatre tuiles sont enrichies. Les clés propres à la phase 2 (`version`, `configuration`, `sens`) sont refusées sans `version: enrichie`.

| Onglet | Directives (unité SI sauf mention) | Bornes | Défaut |
|---|---|---|---|
| `monte-charge` (Ascenseur) | `sens: montee\|descente`, `masse`, `acceleration` (intensité, ≤ `gravite`), `vitesseMax`, `dureeAcceleration`, `dureeUniforme`, `dureeFreinage`, `gravite` | m > 0 ; a ≤ g | voir `ASCENSEUR_DEFAUT` |
| `atwood` (Poulies) | `configuration: atwood\|chariot` ; Atwood : `masse1`, `masse2`, `course`, `gravite` ; chariot : `masse1`, `masse2`, `adherence` (μs), `glissement` (μc ≤ μs), `vitesse` (algébrique, + vers la poulie), `longueur`, `hauteur`, `gravite` | μ ∈ [0 ; 1] | `ATWOOD_APP_DEFAUT`, `CHARIOT_DEFAUT` |
| `virage` | `masse`, `vitesse` (m/s) OU `vitesseKmh`, `rayon`, `adherence`, `gravite` | R ∈ [1 ; 1000] | `VIRAGE_APP_DEFAUT` |
| `pendule` | `masse`, `longueur`, `angle` (degrés) OU `omega` (rad/s), `gravite` | α ∈ [1° ; 85°] (0° et 90° exclus) | `PENDULE_APP_DEFAUT` |

Modèles : ascenseur R_N = m(g + a_y), balance = R_N/g, R_N ≥ 0 (accélération limitée à g) ; Atwood a = (m₂ − m₁)g/(m₁ + m₂), T = 2m₁m₂g/(m₁ + m₂) ; chariot sans frottement a = m₂g/(m₁ + m₂), T = m₁m₂g/(m₁ + m₂), maintenu si m₂ ≤ μs m₁ (a = 0, T = m₂g), sinon a = (m₂ − μc m₁)g/(m₁ + m₂), T = m₁a + μc m₁g ; virage a_N = v²/R, F = mv²/R, F_max = μs m g, v_lim = √(μs g R), au-delà de la limite l'expérience est arrêtée (aucun dérapage modélisé) ; pendule conique R = L sin α, T = mg/cos α, v = √(gR tan α), ω = √(g/(L cos α)), T_p = 2π√(L cos α/g).

Hypothèses : fil inextensible et de masse négligeable, poulie idéale, route horizontale, adhérence constante, référentiel terrestre galiléen. La vitesse limite du virage est un résultat théorique, pas un conseil de conduite. Le chariot dispose d'une marge de recul fixe de 1,5 m derrière sa position initiale (`RECUL_TABLE`). Conformité au programme officiel de Terminale D non vérifiée.

Exemples :

```labo-dynamique
onglet: atwood
version: enrichie
configuration: chariot
masse1: 0.5
masse2: 0.2
adherence: 0.5
glissement: 0.4
```

```labo-dynamique
onglet: pendule
version: enrichie
longueur: 0.5
omega: 6
```

## Phase 3 : sphère enrichie et simulateur « Travail et énergie cinétique »

Le laboratoire étendu comporte **dix tuiles** : Force et masse, Plan incliné, Collisions, Solide rigide, Ascenseur, Poulies, Virage, Pendule, Sphère, Énergie cinétique.

### Sphère enrichie (`onglet: sphere` + `version: enrichie`)

Approfondissement : sa présence dans le programme officiel de Terminale D n'est pas confirmée. Sans `version: enrichie`, la sphère historique (bloc `solide-sphere`, onglet `sphere` de Terminale C) garde son comportement et ses directives d'origine.

| Directive | Unité | Bornes | Défaut |
|---|---|---|---|
| `masse` | kg | > 0, ≤ 1000 | 1 |
| `rayon` | m | 0,2 à 50 | 2 |
| `angleInitial` | degrés, depuis la verticale ascendante | 0 à 89 | 0,5 |
| `vitesse` | m/s, tangentielle, vers le bas de la sphère | 0 à 20 | 0 |
| `gravite` | m/s² | 1 à 20 | 10 |

Domaine pris en charge : solide sur la partie supérieure de la sphère, lancé vers le bas (θ croissant, v₀ ≥ 0). Un départ exactement immobile au sommet (`angleInitial: 0` et `vitesse: 0`) est refusé : c'est un équilibre instable, il faut une perturbation (le préréglage « Départ du sommet » utilise θ₀ = 0,5°).

Modèle (sphère fixe, sans frottement, sans résistance de l'air, g uniforme, référentiel galiléen) :
R_N = m g cos θ − m v²/R ; a_T = g sin θ ; v² = v₀² + 2 g R (cos θ₀ − cos θ) ; θ'' = (g/R) sin θ intégré par Runge-Kutta d'ordre 4 (pas 2 ms), arrêté à R_N = 0.

**Angle de séparation** : cos θ_d = 2 cos θ₀ / 3 **+** v₀² / (3 g R). Le signe de v₀² est positif (une vitesse initiale plus grande fait quitter la sphère plus tôt) ; le cas limite θ₀ → 0, v₀ → 0 donne cos θ_d = 2/3, θ_d ≈ 48,19°. Cette valeur n'est pas universelle : l'interface affiche l'angle calculé pour les paramètres de l'expérience et rappelle la limite théorique à part.

Si R_N(θ₀) < 0 (par exemple θ₀ = 10°, v₀ = 8 m/s pour R = 2 m), le contact est impossible dès le départ : le solide part en mouvement libre immédiatement, un message l'indique et la réaction normale affichée est nulle (jamais négative). Après la séparation, le modèle est balistique (x = x_d + v_x,d τ, y = y_d + v_y,d τ − ½ g τ²), continu en position et en vitesse, et s'arrête au sol (plan tangent au bas de la sphère, y = −R) sans rebond. Contrôle numérique : l'énergie mécanique reste constante à mieux que 10⁻⁶ en valeur relative.

### Énergie cinétique (`onglet: energie-cinetique`)

Nouvel identifiant, sans ancienne directive. `configuration: horizontal | incline | circulaire` (défaut : `horizontal`). Aucune directive `version:`.

Le mouvement vient des moteurs existants (mouvement rectiligne avec frottement statique/cinétique exact par segments pour les deux premières configurations, cinématique du cercle pour la troisième). Le bilan est construit séparément : E_c = ½ m v² à partir de la vitesse du moteur, chaque travail W_F(t) = ∫ F·v dt intégré à partir des vecteurs force et vitesse (produit scalaire). L'écart ε = ΔE_c − ΣW est affiché ; il reste inférieur à 10⁻⁹ J. Le travail du frottement s'intègre sur la distance réellement parcourue (arrêts et changements de sens inclus).

**`configuration: horizontal`** : `masse` (kg), `vitesse` (m/s, + vers la droite, −20 à 20), `force` (N algébrique, −1000 à 1000), `angleForce` (° avec l'horizontale, vers le haut, −80 à 80), `adherence` (μs, 0 à 1), `glissement` (μc ≤ μs), `distance` (m, 0,5 à 50, de part et d'autre de la position initiale : l'expérience s'arrête aux butées), `gravite`. R_N = m g − F sin β (contact maintenu, a_y = 0). Si R_N < 0 la configuration est refusée avec un message ; à R_N = 0 le contact est marginal (frottement nul), sans représentation d'une réaction négative.

**`configuration: incline`** : `masse`, `angle` (0 à 80°), `adherence`, `glissement`, `vitesse` (m/s, négative vers le haut), `longueur` (0,5 à 50 m), `position` (m depuis le sommet), `forcePlan` (N, parallèle au plan, positive vers le bas), `gravite`. W(P) = m g d sin α, W(R_N) = 0, W(f) = −f d_parcourue. Le préréglage « Exemple du cours » (4 kg, 30°, g = 9,81 m/s², lâché sans vitesse, d = 9,81 m, sans frottement) donne v = 9,81 m/s, E_c = W(P) = 192,4722 J.

**`configuration: circulaire`** : `masse`, `rayon` (0,2 à 100 m), `vitesse` (m/s, > 0, constante en norme), `gravite`. La résultante est centripète, de norme m v²/R, non nulle ; F·v = 0 à chaque instant donc W = 0 et ΔE_c = 0 (la corde entre deux positions n'est jamais utilisée pour le travail de la résultante).

Préréglages : travail moteur, travail résistant, travail nul d'une résultante non nulle, descente sans frottement, descente avec frottement, freinage jusqu'à l'arrêt. Diagramme en cascade : barre d'E_c initiale, barres de travail (montantes pleines pour un travail moteur, descendantes hachurées pour un travail résistant, valeurs signées), barre d'E_c finale.

Exemples :

```labo-dynamique
onglet: sphere
version: enrichie
angleInitial: 5
vitesse: 3
```

```labo-dynamique
onglet: energie-cinetique
configuration: incline
masse: 4
angle: 30
gravite: 9.81
longueur: 9.81
```

### Couleurs scientifiques (laboratoire enrichi seulement)

Défini dans `components/labo-dynamique/couleurs.ts` (`CS`) : forces rouge #DC2626 (les forces d'un même graphique se distinguent aussi par le trait : plein ou pointillé, et par le symbole), vitesse vert (#15803D, nuance plus foncée que #16A34A pour le contraste du texte), accélération violet #7C3AED, trajectoire et centre d'inertie bleu #2563EB, angles et rotation orange (#C2410C, nuance plus foncée que #EA580C), axes et constructions gris #64748B, quantité de mouvement #0E7490 (convention des illustrations du cours). Les simulations historiques gardent leur palette (`CD`).
