# Syntaxe du bloc ```cle

Calcul et vérification d'une clé de contrôle, avec tableau étape par étape, somme, reste, clé et badge visible :
« Algorithme normalisé » (`ean13`, `luhn`) ou « Exemple pédagogique, non normalisé » (`pedagogique`).

- `ean13` : 12 chiffres, poids 1 et 3 alternés depuis la gauche, clé = (10 − S mod 10) mod 10.
- `luhn` : longueur quelconque ≥ 1 (sans clé) ; depuis la droite du nombre sans clé, on double un chiffre sur deux en
  commençant par le premier chiffre de droite (moins 9 si le double dépasse 9) ; clé = (10 − S mod 10) mod 10.
- `pedagogique` : clé = (Σ i·dᵢ) mod 11, i = 1, 2, … depuis la gauche ; 10 s'écrit `X`. Règle d'enseignement, non normalisée.

Valeurs de référence : EAN-13 `4006381333931` valide (clé 1) ; Luhn `79927398713` valide (clé 3 pour 7992739871).

## Exemple

````
```cle
type: ean13
nombre: 400638133393
verifier: 4006381333931
```
````

## Directives (toutes facultatives)

| Directive | Rôle | Défaut |
|---|---|---|
| `type:` | `ean13`, `luhn` ou `pedagogique` | `ean13` |
| `nombre:` | chiffres SANS la clé (30 au plus) | `400638133393` (ean13), `7992739871` (luhn), `12345678` (pedagogique) |
| `verifier:` | nombre complet, clé en dernière position | aucun |

Clé inconnue, nombre mal formé (par exemple pas 12 chiffres en EAN-13) : encadré d'erreur en français.
