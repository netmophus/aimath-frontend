# Laboratoire de champ électrique — syntaxe Markdown

Rubrique visée : « Simuler pour comprendre » (`simuler_pour_comprendre`) des leçons « Mouvement de particules chargées dans un
champ électrique uniforme » (Physique Terminale C leçon 98, Terminale D leçon 97). Un seul laboratoire, une seule directive.

````markdown
```labo-champ-electrique
onglet: champ
```
````

| Clé          | Valeurs                                                                  | Défaut    |
| ------------ | ------------------------------------------------------------------------ | --------- |
| `onglet`     | `champ`, `force`, `acceleration`, `deviation`, `ecran`, `oscillographe`   | `champ`   |
| `constantes` | `exactes` (CODATA), `ecole` (valeurs arrondies de cours)                  | `exactes` |

Une valeur inconnue affiche un message d'erreur en français ; le reste de la page n'est pas affecté.

## Architecture

- `lib/champElectrique.ts` : moteur physique pur (SI), événements analytiques, oscillographe. Sans React.
- `lib/laboChampElectrique.ts` : analyse de la directive. `lib/remarkLaboChampElectrique.ts` : plugin remark.
- `components/labo-champ-electrique/` : un module par fichier (`Champ`, `Force`, `Acceleration`, `Deviation`, `Ecran`,
  `Oscillographe`), `Transverse.tsx` (scène et graphiques partagés par Déviation et Écran), `experiences.ts` (18 scénarios),
  `questions.ts` (24 questions), `commun.tsx` (charte, constantes, formats). Chargement différé (`next/dynamic`).
- Tests : `lib/__tests__/champElectrique.test.ts` (moteur), `lib/__tests__/laboChampElectriqueComposants.test.ts` (directive,
  banques, rendu serveur de chaque scénario).

## Aperçu local (développement uniquement)

`/apercu-labo-champ-electrique` lit `commun/simuler.md` ; 404 hors mode `development` ; ne doit pas être commitée.
