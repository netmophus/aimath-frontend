# Syntaxe du bloc ```logarithme

Insère le **Laboratoire du logarithme népérien** (Terminale D) : cinq simulations interactives (calculs locaux, aucune IA, aucun réseau,
formules KaTeX). Chaque simulation a trois zones : **Découvrir**, **Comprendre** (pas à pas ou mode guidé) et **Vérifier** (mode défi avec
indices et correction). Boutons Réinitialiser et Plein écran (masqué si le navigateur ne le permet pas). Il réutilise les composants des
laboratoires de complexes, similitudes, récurrence et convergence.

## Exemple

````
```logarithme
onglet: explorer
onglets: explorer, proprietes, limites, derivation, equations
```
````

Le bouton **« + Insérer le labo Logarithme »** de l'éditeur (rubrique « Simuler pour comprendre ») insère ce gabarit en fin de champ, sans
doublon.

## Directives (toutes facultatives)

| Directive | Valeurs | Défaut |
|---|---|---|
| `onglet:` | `explorer`, `proprietes`, `limites`, `derivation`, `equations` | premier onglet de `onglets:` ou `explorer` |
| `onglets:` | liste ordonnée, séparée par des virgules | les cinq onglets |
| `exemple:` | identifiant prédéfini (ci-dessous) | état initial habituel |

Une directive répétée ou inconnue, ou une valeur incohérente, affiche un encadré d'erreur en français ; le reste de la leçon s'affiche.

| Onglet | Exemples |
|---|---|
| `explorer` | `x-egal-1`, `x-egal-e`, `tangente` |
| `proprietes` | `produit`, `quotient`, `inverse`, `puissance`, `racine`, `erreur-somme` |
| `limites` | `ln-zero`, `ln-infini`, `asymptote`, `ln-sur-x`, `x-ln-x`, `croissances-comparees` |
| `derivation` | `deriv-ln`, `deriv-ln-2x-plus-1`, `deriv-ln-x2-plus-1`, `deriv-x-ln-x`, `deriv-ln-sur-x` |
| `equations` | `ln-egal-k`, `ln-superieur-k`, `ln-inferieur-k`, `produit-ln`, `inegalite-ln` |

## Contenu

- **Explorer** : courbe de ln x, point mobile M(x ; ln x) (curseur, glissement sur le graphique, valeurs remarquables 1/e, 1, e), domaine
  ]0 ; +∞[, coordonnées, signe, points (1 ; 0) et (e ; 1), projections sur les axes, tangente de coefficient directeur 1/x, tableaux de signe
  et de variations.
- **Propriétés** : ln(ab), ln(a/b), ln(1/a), ln(aⁿ), ln(√a) ; a, b > 0 et n entier imposés par les curseurs ; les deux membres et les calculs
  détaillés ; « erreurs classiques » (ln(a+b) ≠ ln a + ln b, ln a × ln b, ln(a−b), ln a / ln b, (ln a)ⁿ) avec détection des coïncidences.
- **Limites** : ln x en 0⁺ et en +∞, asymptote x = 0, ln x / x, x ln x, ln x / √x ; graphique et tableau simultanés, zoom automatique ou vue
  d'ensemble ; panneaux « Ce qu'on observe » et « Ce qui est démontré » toujours séparés (preuves par ln t ≤ t − 1 et changement de variable).
- **Dérivation** : ln x, ln(2x+1), ln(x²+1), x ln x, (ln x)/x ; domaine, calcul de la dérivée par étapes, signe, tableau de variations,
  courbe, tangente mobile, extremums et asymptotes ; **mode guidé** (domaine → dérivée → signe → variations → tableau → courbe).
- **Équations** : ln x = k, ln x > k, ln x < k (k entier), ln(x−1) + ln(x+1) = ln c, ln(2x−1) ≥ ln(x+m) ; toujours domaine d'abord,
  vérification en dernier, intersections et intervalle solution sur le graphique.

## Progression officielle

Les activités avec la notation eᵏ sont isolées dans un groupe « Avec la notation eᵏ » : k y est un **entier**, eᵏ est une puissance entière du
réel e (ln e = 1) et ln(eᵏ) = k découle de ln(aⁿ) = n ln a. Aucune connaissance de la fonction exponentielle n'est utilisée.

## Code

`lib/logarithme.ts` (moteur : propriétés, limites, équations, fonctions étudiées), `lib/laboLogarithme.ts` (directives),
`lib/remarkLaboLogarithme.ts`, `components/labo-logarithme/` (`commun.tsx` : `Courbe` = repère de fonctions à l'échelle réelle,
`TableauVariations`, `ObsDemo`), tests `lib/__tests__/logarithme.test.ts` (solutions confrontées à un balayage de contrôle) et
`laboLogarithme.test.ts`.
