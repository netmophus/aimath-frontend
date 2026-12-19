# Syntaxe du bloc ```division

Division euclidienne dans ℤ : `a = bq + r` avec `0 ⩽ r < |b|`, exacte pour `a < 0` et pour `b < 0` (calcul en BigInt, jamais
de reste négatif). Affiche `q`, `r`, l'égalité, la vérification et une droite graduée montrant `a` entre deux multiples
consécutifs de `b`. L'élève modifie `a` et `b` ; `b = 0` est refusé avec un message.

## Exemple

````
```division
a: -157
b: 12
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `a:` | dividende (entier relatif, \|a\| ≤ 10¹²) | −157 |
| `b:` | diviseur (entier relatif non nul, \|b\| ≤ 10¹²) | 12 |

Clé inconnue, valeur non entière ou `b: 0` : encadré d'erreur en français.
