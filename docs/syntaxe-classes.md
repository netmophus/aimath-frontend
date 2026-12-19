# Syntaxe du bloc ```classes

Classes de congruence modulo `n` : chaque entier de `[min, max]` est coloré selon son reste canonique dans `{0, …, n−1}`
(`−1 ≡ n−1`), sur une droite graduée et/ou sur un cercle de `n` positions. L'élève change `n`, choisit une classe pour la
surligner et lit `\overline{r} = {…, r−n, r, r+n, …}`, ou saisit un entier `a` pour trouver sa classe.

## Exemple

````
```classes
modulo: 5
min: -12
max: 12
vue: les deux
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `modulo:` | module `n`, de 2 à 36 | 5 |
| `min:` / `max:` | bornes de la droite (`min < max`, étendue ≤ 200) | −12 / 12 |
| `vue:` | `droite`, `cercle` ou `les deux` | `les deux` |

Clé inconnue, valeur invalide ou hors bornes : encadré d'erreur en français.
