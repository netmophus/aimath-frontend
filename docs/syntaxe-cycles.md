# Syntaxe du bloc ```cycles

Restes de `a^k` modulo `n` pour `k = 0, …, max` : tableau, diagramme circulaire de l'orbite (pré-période en orange, cycle en
bleu, limité à 24 restes distincts), détection exacte de la pré-période et de la période, et reste de `a^N` pour un
exposant `N` saisi par l'élève (jusqu'à 10⁹, exponentiation modulaire BigInt, base négative acceptée).

## Exemple

````
```cycles
base: 7
modulo: 10
max: 12
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `base:` | base `a` (entier relatif, \|a\| ≤ 10⁶) | 7 |
| `modulo:` | module `n`, de 2 à 1000 | 10 |
| `max:` | dernier exposant affiché, de 1 à 60 | 12 |

Clé inconnue ou valeur invalide : encadré d'erreur en français.
