# Syntaxe du bloc ```recurrence

Insère le **Laboratoire du raisonnement par récurrence** : trois simulations interactives (calculs locaux, aucune IA, aucun réseau,
formules KaTeX). Chaque simulation a trois zones : **Découvrir**, **Comprendre** (pas à pas) et **Vérifier** (mode défi avec indices
et correction). Boutons Réinitialiser et Plein écran (masqué si le navigateur ne le permet pas).

## Exemple

````
```recurrence
onglet: dominos
onglets: dominos, suites, demontrer
```
````

Le bouton **« + Insérer le labo Récurrence »** de l'éditeur (rubrique « Simuler pour comprendre ») insère ce gabarit en fin de champ,
sans doublon.

## Directives (toutes facultatives)

| Directive | Valeurs | Défaut |
|---|---|---|
| `onglet:` | `dominos`, `suites`, `demontrer` | premier onglet de `onglets:` ou `dominos` |
| `onglets:` | liste ordonnée, séparée par des virgules | `dominos, suites, demontrer` |
| `exemple:` | identifiant prédéfini (ci-dessous) | état initial habituel |

Une directive répétée ou inconnue, ou une valeur incohérente, affiche un encadré d'erreur en français ; le reste de la leçon s'affiche.

| Onglet | Exemples |
|---|---|
| `dominos` | `initialisation-et-heredite`, `initialisation-seule`, `heredite-seule`, `aucune-condition` |
| `suites` | `majoration`, `croissance` |
| `demontrer` | `demonstration-majoration`, `demonstration-croissance` |

## Contenu

- **Dominos** : 8 dominos P(0)…P(7), deux interrupteurs indépendants (Initialisation, Hérédité), quatre configurations avec explication,
  Lecture/Pause, Étape suivante, Vitesse, Réinitialiser. L'animation finie illustre la récurrence sans la démontrer.
- **Suites** : u₀ = 1, u_{n+1} = ½u_n + 1 (termes exacts en fractions, rang ≤ 12 affiché) : tableau, points (n ; u_n), droite y = 2, calcul
  détaillé, écart 2 − u_n = 1/2ⁿ, prévisions avant calcul, progression manuelle ou automatique, exploration de l'hérédité de la
  majoration et de la croissance.
- **Démontrer** : atelier en cinq étapes (énoncé, initialisation, hypothèse, hérédité, conclusion) pour « u_n ≤ 2 » et « u_{n+1} > u_n » ;
  indices, vérification, correction complète ; distinction observation / démonstration.

## Code

`lib/recurrence.ts` (moteur), `lib/laboRecurrence.ts` (directives), `lib/remarkLaboRecurrence.ts`, `components/labo-recurrence/`
(réutilise `components/labo-complexes/ui` et `components/labo-similitudes/commun`), tests `lib/__tests__/recurrence.test.ts` et
`laboRecurrence.test.ts`.
