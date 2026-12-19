# Syntaxe du bloc ```bases

Conversion d'un entier naturel entre les bases 2, 10 et 16 (hexadécimal en majuscules A–F), binaire groupé par 4 bits
relié aux chiffres hexadécimaux, plage représentable sur 8, 16 ou 32 bits (0 à 2^bits − 1) et dépassement de capacité
(valeur modulo 2^bits). Entiers naturels uniquement, jusqu'à 64 bits (20 chiffres décimaux).

## Exemple

````
```bases
valeur: 45
base: 10
bits: 8
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `valeur:` | texte écrit dans la base source (chiffres validés) | `45` |
| `base:` | base de la valeur : `2`, `10` ou `16` | 10 |
| `bits:` | largeur de représentation : `8`, `16` ou `32` | 8 |

Clé inconnue, chiffre interdit dans la base ou valeur supérieure à 2^64 − 1 : encadré d'erreur en français.
