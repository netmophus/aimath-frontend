# Laboratoire HCl et NaOH — syntaxe Markdown

Rubrique visée : « Simuler pour comprendre » (`simuler_pour_comprendre`) de la leçon « Solutions aqueuses d'acide chlorhydrique et
d'hydroxyde de sodium » (Chimie Terminale C leçon 102, future leçon cible Terminale D leçon 101). Un seul bloc interactif pour
le laboratoire complet : dix-huit expériences en cinq familles, quatre modes.

````markdown
```labo-hcl-naoh
experience: 1
mode: explorer
```
````

| Clé          | Valeurs                                             | Défaut     |
| ------------ | --------------------------------------------------- | ---------- |
| `experience` | entier de 1 à 18                                    | `1`        |
| `mode`       | `explorer`, `comprendre`, `guidee`, `defis`         | `explorer` |

Les lignes vides et les lignes commençant par `#` sont ignorées. Une valeur inconnue affiche un message d'erreur en français ;
le reste de la page n'est pas affecté. Le bloc n'est inséré qu'une seule fois par rubrique (le bouton « + Insérer le labo HCl et NaOH »
de l'éditeur refuse un doublon).

## Familles et expériences

| Famille                                  | Expériences |
| ---------------------------------------- | ----------- |
| A — Acides, bases et transformations     | 1 à 4       |
| B — Composition ionique                  | 5 à 7       |
| C — pH et concentrations                 | 8 à 11      |
| D — Préparation et dilution              | 12 à 16     |
| E — Mesures et validation expérimentale  | 17 et 18    |

## Architecture

- `lib/hclNaoh/moteur.ts` : moteur scientifique pur (pH du programme, modèle de référence avec autoprotolyse, pesée, dilutions,
  incertitudes, mesures simulées). Il réutilise les constantes de `lib/solutionsChimie/donnees.ts` (Ke, pKe, masses atomiques).
- `lib/laboHclNaoh.ts` : analyse de la directive. `lib/remarkLaboHclNaoh.ts` : plugin remark (déclaré dans `components/RenduMarkdown.tsx`).
- `components/labo-hcl-naoh/` : coque (`LaboHclNaoh.tsx`), registre (`registre.ts`), chargeurs dynamiques (`chargeurs.ts`),
  composants graphiques communs (`commun/`), une expérience par module (`exp/ExpNN.tsx` + `exp/NN/`). Une seule expérience est
  montée à la fois ; les modes Comprendre, Guidée et Défis sont ceux de `components/labo-solutions-chimie/`.
- Tests : `lib/__tests__/hclNaohMoteur.test.ts` (moteur), `lib/__tests__/laboHclNaohCoque.test.ts` (directive, registre, chargeurs),
  `lib/__tests__/hclNaohExpNN.test.ts` (une expérience chacun), `lib/__tests__/hclNaohCommun.ts` (contrôles communs).
