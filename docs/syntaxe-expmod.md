# Syntaxe du bloc ```expmod

Exponentiation modulaire `a^N mod n` par carrés successifs (BigInt) : écriture binaire de N, tableau « carré mod n » et
multiplication par `a` quand le bit vaut 1, résultat dans [0, n − 1] (base négative ramenée à son reste). Pré-période et
période de la suite `a^k mod n` pour n ⩽ 100 000 (détection exacte). Si n = 10^k, le reste donne les k derniers chiffres.
On ne calcule jamais `a^N` ; pour N ⩽ 30 et |a^N| < 10^30 la valeur exacte est affichée en comparaison. Les trois
valeurs sont modifiables par l'élève.

## Exemple

````
```expmod
base: 7
exposant: 2026
modulo: 100
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `base:` | entier relatif, \|a\| ⩽ 10^6 | 7 |
| `exposant:` | entier naturel jusqu'à 10^18 | 2026 |
| `modulo:` | entier de 2 à 10^9 | 100 |

Clé inconnue ou valeur invalide : encadré d'erreur en français.
