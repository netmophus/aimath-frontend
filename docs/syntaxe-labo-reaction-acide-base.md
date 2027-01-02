# Bloc Markdown `labo-reaction-acide-base`

Laboratoire virtuel « Réaction acide-base » (Chimie, Terminales C et D) : 18 expériences, 6 familles, 4 modes.

````markdown
```labo-reaction-acide-base
experience: 1
mode: explorer
```
````

| Clé | Valeurs | Défaut |
|---|---|---|
| `experience` | 1 à 18 | 1 |
| `mode` | `explorer`, `comprendre`, `guidee`, `defis` | `explorer` |

La syntaxe exacte acceptée est celle de `lib/laboReactionAcideBase.ts`.

## Organisation du code

- `lib/reactionAcideBase/moteur.ts` : moteur commun du chapitre (cours, exercices, sujets, laboratoire). Ne pas en créer un autre.
- `lib/reactionAcideBase/labo.ts` : systèmes, indicateurs, virages, contrôle de la méthode des tangentes, points construits.
- `components/labo-reaction-acide-base/` : registre, chargement différé, coque, défis, scènes communes, une expérience par fichier.
- Les modes « Comprendre » et « Expérience guidée » sont ceux du laboratoire « Couples acide-base ».

## Conventions

- Virages (cours de la leçon 105) : hélianthine 3,1–4,4 ; rouge de méthyle 4,4–6,2 ; bleu de bromothymol 6,0–7,6 ;
  phénolphtaléine 8,2–10,0. L'animation de la page d'accueil (`components/accueil/TitrageDemo.tsx`) utilise 6,2–7,8 pour le
  bleu de bromothymol : écart connu, non corrigé ici.
- Un indicateur « convient » si l'entrée et le milieu de sa zone de virage sont à moins de 1 % de Ve de l'équivalence
  (précision réglable).

## Tests

`npx vitest run reactionAcideBase` (`LAB_EXPS="7,8"` limite aux expériences citées).
