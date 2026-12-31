# Bloc Markdown `labo-couples-acide-base`

Laboratoire virtuel « Couples acide-base » (Chimie, Terminales C et D) : 18 expériences, 6 familles, 4 modes.

````markdown
```labo-couples-acide-base
experience: 1
mode: explorer
```
````

| Clé | Valeurs | Défaut |
|---|---|---|
| `experience` | 1 à 18 | 1 |
| `mode` | `explorer`, `comprendre`, `guidee`, `defis` | `explorer` |

La syntaxe exacte acceptée est celle de `lib/laboCouplesAcideBase.ts` (testée dans `lib/__tests__/couplesAcideBase.test.ts`).

## Organisation du code

- `lib/couplesAcideBase/` : constantes et données (`donnees.ts`), moteur de calcul indépendant de l'interface (`moteur.ts`), formatage, types.
- `components/labo-couples-acide-base/` : registre, chargement différé (`chargeurs.ts`), modes (`Modes.tsx`), une expérience par fichier dans `exp/`.

## Ajouter ou modifier une expérience

1. Modifier `exp/ExpNN.tsx` (atelier, étapes, 4 activités guidées, 6 défis).
2. Tenir `registre.ts` d'accord avec le numéro et les objectifs.
3. Lancer `npx vitest run couplesAcideBase`.

Les constantes des espèces réelles ne sont jamais tirées au hasard.
