# Syntaxe du bloc ```tables

Tables d'addition et de multiplication de ℤ/nℤ, classes notées avec une barre (0̄, 1̄, …). Mise en évidence des éléments
neutres (contour orange), des opposés / inverses (cases vertes), des diviseurs de zéro (cases rouges). Sous les tables :
liste des inversibles (avec leur inverse), des diviseurs de zéro et des opposés. L'élève change `n` et clique une case
pour lire le calcul `\overline{a} × \overline{b} = \overline{r}`.

## Exemple

````
```tables
modulo: 6
operation: les deux
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `modulo:` | module `n`, de 2 à 12 | 6 |
| `operation:` | `addition`, `multiplication` ou `les deux` | `les deux` |

Clé inconnue ou valeur invalide : encadré d'erreur en français.
