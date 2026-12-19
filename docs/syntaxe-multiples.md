# Syntaxe du bloc ```multiples

Droite graduée interactive des multiples d'un entier relatif `n` (ensemble `nℤ`). `n` et `−n` donnent le même ensemble.
Avec plusieurs modules (`compare:`), une ligne par module et une ligne pour l'intersection (entiers multiples de chaque
module). L'élève peut changer le ou les modules (négatifs inclus) et cliquer sur un entier, ou le saisir, pour savoir s'il
est multiple (avec l'égalité `k = n × q`, ou la division euclidienne sinon).

## Exemples

````
```multiples
n: 4
```

```multiples
compare: 3, 4, 6
min: -24
max: 24
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `n:` | module (entier non nul, \|n\| ≤ 1000) | 4 |
| `compare:` | 1 à 4 modules séparés par des virgules ; remplace `n:` | — |
| `min:` / `max:` | bornes de la droite (`min < max`, étendue ≤ 400) | −20 / 20 |

Clé inconnue, ligne sans `:`, valeur non entière, `n: 0` ou intervalle trop grand : encadré d'erreur en français.
