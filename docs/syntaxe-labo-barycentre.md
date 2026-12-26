# Bloc `labo-barycentre` (Barycentre de n points, Terminale C)

Le bloc affiche le laboratoire interactif « Barycentre de n points » (18 expériences, 4 modes) dans la rubrique « Simuler pour comprendre » de la leçon 29. Il s'écrit dans le champ Markdown de la rubrique, comme un bloc de code :

````
```labo-barycentre
experience: planche
```
````

## Directives

| Directive | Rôle | Valeur par défaut |
|---|---|---|
| `experience` | expérience ouverte au chargement | `planche` |
| `exemple` | numéro (à partir de 0) de l'exemple de départ | `0` |

Les lignes vides et les lignes commençant par `#` sont ignorées. Toute autre directive, un identifiant d'expérience inconnu, une directive répétée ou une ligne sans « clé: valeur » provoque une erreur de syntaxe lisible (le bloc affiche le message au lieu de planter la page).

## Identifiants d'expériences

Famille 1 : `planche`, `deux-points`, `position-signes`.
Famille 2 : `construction-thales`, `trois-points`, `centre-gravite`.
Famille 3 : `n-points`, `somme-nulle`, `existence-unicite`.
Famille 4 : `homogeneite`, `associativite`, `regroupement-valide`, `coordonnees`, `plan-complexe`, `relation-fondamentale`.
Famille 5 : `alignement`, `concours`, `quadrilatere`.

Le menu intégré permet de passer d'une expérience à l'autre : un seul bloc suffit par rubrique (l'éditeur d'administration refuse l'insertion d'un second bloc).

## Architecture

- `lib/laboBarycentre.ts` : analyse du bloc ; `lib/remarkLaboBarycentre.ts` : plugin remark ; `components/RenduMarkdown.tsx` : rendu.
- `lib/barycentre29/` : moteur mathématique exact (`rationnel.ts` fractions en `bigint`, `moteur.ts` géométrie barycentrique, `registre.ts` familles, expériences, matrice de couverture, `reponses.ts` validation des défis).
- `components/labo-barycentre/` : `Labo29.tsx` (menu, une expérience montée à la fois, chargement dynamique), `commun/` (plan, flèches, champs, cadre à quatre modes), `exp/E01…E18.tsx`.

## Politique numérique

Tous les calculs mathématiques sont exacts (fractions). Les flottants ne servent qu'au dessin. Les déplacements à la souris, au doigt ou au clavier sont accrochés à une grille : les points ont toujours des coordonnées rationnelles exactes. Aucun test d'égalité ne repose sur une tolérance. Les cas où le barycentre n'existe pas (somme nulle) n'affichent jamais de point fictif.

## Tests

`lib/__tests__/lab29Specs.test.ts` (structure commune des 18 expériences), `barycentre29_moteur.test.ts`, `laboBarycentre.test.ts`, `b29_E01…E18.test.ts`.
