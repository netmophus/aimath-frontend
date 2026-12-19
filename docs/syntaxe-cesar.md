# Syntaxe du bloc ```cesar

Chiffrement de César : table lettre ↔ nombre (A = 0, …, Z = 25), formule `C ≡ M + k (mod 26)` avec le décalage courant,
détail des dix premières lettres (lettre, nombre, nombre décalé modulo 26, lettre obtenue), déchiffrement par le décalage
`26 − k` et bouton « Tester les 26 décalages ». Les lettres A–Z et a–z sont décalées en gardant la casse ; les lettres
accentuées sont d'abord ramenées à leur lettre de base (é devient e) ; tout autre caractère est conservé.

## Exemple

````
```cesar
message: BONJOUR NIGER
decalage: 3
mode: chiffrer
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `message:` | texte libre, 200 caractères au plus | `BONJOUR NIGER` |
| `decalage:` | entier de 0 à 25 | 3 |
| `mode:` | `chiffrer` ou `dechiffrer` | `chiffrer` |

Clé inconnue ou valeur invalide : encadré d'erreur en français.
