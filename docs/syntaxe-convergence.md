# Syntaxe du bloc ```convergence

Insère le **Laboratoire de convergence des suites numériques** (Terminale D) : quatre simulations interactives (calculs locaux, aucune IA,
aucun réseau, formules KaTeX). Chaque simulation a trois zones : **Découvrir**, **Comprendre** (pas à pas) et **Vérifier** (mode défi
avec indices et correction). Boutons Réinitialiser et Plein écran (masqué si le navigateur ne le permet pas). Il réutilise les
composants des laboratoires de récurrence et de similitudes.

## Exemple

````
```convergence
onglet: explorer
onglets: explorer, limite, oscillations, monotone
```
````

Le bouton **« + Insérer le labo Convergence »** de l'éditeur (rubrique « Simuler pour comprendre ») insère ce gabarit en fin de champ,
sans doublon.

## Directives (toutes facultatives)

| Directive | Valeurs | Défaut |
|---|---|---|
| `onglet:` | `explorer`, `limite`, `oscillations`, `monotone` | premier onglet de `onglets:` ou `explorer` |
| `onglets:` | liste ordonnée, séparée par des virgules | les quatre onglets |
| `exemple:` | identifiant prédéfini (ci-dessous) | état initial habituel |

Une directive répétée ou inconnue, ou une valeur incohérente, affiche un encadré d'erreur en français ; le reste de la leçon s'affiche.

| Onglet | Exemples |
|---|---|
| `explorer` | `inverse`, `geometrique`, `alternee-inverse`, `alternee`, `identite` |
| `limite` | `epsilon-0-5`, `epsilon-0-1`, `epsilon-0-01`, `entree-precoce` |
| `oscillations` | `comparaison` |
| `monotone` | `convergence-monotone` |

## Contenu

- **Explorer** : suites 1/n, 1 − 1/2ⁿ, (−1)ⁿ/n, (−1)ⁿ, n (n ≥ 1). Tableau, points (n ; uₙ) non reliés, droite de la limite si elle existe,
  variation et comportement (observé puis démontré). Lecture/Pause, Étape suivante, Vitesse, Réinitialiser.
- **Limite et précision** : bande ]ℓ − ε ; ℓ + ε[, ε réglable (0,5 ; 0,1 ; 0,01 ou curseur), termes dans/hors de la bande, distance |uₙ − ℓ|,
  rang N **démontré** (formule justifiée, jamais déduit d'un nombre fini de termes), vue automatique ou zoom sur la bande. La suite
  « entrée précoce » (1 + (−1)ⁿ)/n montre qu'entrer une fois dans la bande ne suffit pas.
- **Oscillations** : uₙ = (−1)ⁿ (carrés) et vₙ = (−1)ⁿ/n (cercles) avec leurs enveloppes ±1 et ±1/n ; non monotones ; l'une ne converge pas,
  l'autre tend vers 0.
- **Convergence monotone** : u₀ = 1, u_{n+1} = ½uₙ + 1, tableau, calculs détaillés, droite y = 2 ; théorème (hypothèses, démonstration,
  conclusion) ; un majorant n'est pas nécessairement la limite.

## Code

`lib/convergence.ts` (moteur, rangs N), `lib/laboConvergence.ts` (directives), `lib/remarkLaboConvergence.ts`,
`components/labo-convergence/` (`Nuage` = repère (n ; uₙ) à échelle réelle), tests `lib/__tests__/convergence.test.ts` (rangs N confrontés à un
balayage de contrôle) et `laboConvergence.test.ts`.
