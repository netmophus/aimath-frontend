# Syntaxe du bloc ```labo-resolution-complexes

Insère le laboratoire **Résoudre dans ℂ** (Terminales C et D, leçon « Résolution dans ℂ d'équations du second degré ») : un seul
bloc charge un laboratoire de **16 expériences** réparties en **4 familles**, chacune avec **4 modes**. Calculs locaux (aucune IA,
aucun réseau), rendu KaTeX, plans complexes orthonormés interactifs (points déplaçables à la souris, au doigt ou au clavier). Il
complète — sans le remplacer — le bloc ```labo-equations-complexes (cinq onglets, leçon 22), qui reste disponible.

## Exemple

````
```labo-resolution-complexes
experience: carre-complexe
```
````

Le bouton **« + Insérer le labo Résoudre dans ℂ »** de l'éditeur (rubrique 10 « Simuler pour comprendre » uniquement) insère cet
exemple en fin de champ. Il refuse d'insérer un second bloc dans le même champ et ne modifie pas le reste du contenu.

## Directives (facultatives)

| Directive | Valeurs | Défaut |
|---|---|---|
| `experience:` | identifiant d'une des 16 expériences (tableau ci-dessous) | `carre-complexe` |
| `exemple:` | rang de l'exemple prêt à l'emploi à ouvrir en mode Manipuler (0, 1, 2…) | `0` |

Une valeur ou une directive inconnue : un encadré d'erreur en français remplace le laboratoire. Si le rendu échouait, un repli
lisible s'affiche sans emporter le reste de la leçon. Le menu interne (liste à gauche sur ordinateur, menu déroulant compact sur
smartphone) permet de passer d'une expérience à l'autre ; une seule expérience est montée et téléchargée à la fois.

## Les 16 expériences

| N° | Identifiant | Famille | Objectif officiel |
|---|---|---|---|
| 1 | `carre-complexe` | A · Racines carrées dans ℂ | O1 |
| 2 | `racines-opposees` | A | O1 |
| 3 | `racines-identification` | A | O1 |
| 4 | `racines-trigonometrique` | A | O1 |
| 5 | `discriminant-reel` | B · Équations du second degré | O1 |
| 6 | `discriminant-complexe` | B | O1 |
| 7 | `construction-solutions` | B | O1 |
| 8 | `racine-double` | B | O1 |
| 9 | `somme-produit` | B | O1 |
| 10 | `verification-factorisation` | B | O1 |
| 11 | `racine-connue` | C · Équations du troisième degré | O2 |
| 12 | `identification-quotient` | C | O2 |
| 13 | `division-polynomiale` | C | O2 |
| 14 | `resolution-troisieme` | C | O2 |
| 15 | `conjuguees-multiplicites` | D · Géométrie et synthèse | O1 et O2 |
| 16 | `synthese` | D | O1 et O2 |

O1 : « Résoudre des équations du second degré dans ℂ. » O2 : « Résoudre une équation du 3ème degré connaissant une racine. »

## Les quatre modes de chaque expérience

1. **Découvrir** : notion, situation de départ, points à observer, animation pas à pas (lecture, pause, étape suivante/précédente,
   recommencer, tout afficher) et courte conclusion.
2. **Manipuler** : curseurs, champs numériques, points déplaçables, exemples prêts à l'emploi, réinitialisation ; résultats et figures
   mis à jour immédiatement.
3. **Expérience guidée** : question initiale, manipulation, observation, question de compréhension, vérification, explication et
   propriété ; la réponse n'est jamais révélée automatiquement.
4. **Défis** : au moins trois défis par expérience, de niveau croissant, valeurs renouvelées à chaque « Nouveau défi », indices
   progressifs, correction détaillée après une première tentative. Les réponses équivalentes sont acceptées (ordre des racines libre,
   écritures `a+bi`, fractions, `√`, virgule ou point décimal ; plusieurs nombres séparés par `;`).

## Conventions graphiques

Plans orthonormés (même échelle sur les deux axes) ; bleu : complexe ou données ; orange : première racine ; violet : deuxième racine ;
turquoise : troisième racine ; vert : résultat vérifié ; rouge : erreur. La couleur n'est jamais seule : chaque objet porte un libellé
(z₁, z₂, z₃…) et les verdicts un symbole (✓, ✗). Les animations respectent `prefers-reduced-motion` et s'arrêtent à la demande.

## Pour les développeurs

Registre : `lib/resolution16/registre.ts` · réponses : `lib/resolution16/reponses16.ts` · cadre à quatre modes :
`components/labo-resolution/Cadre16.tsx` · sélecteur : `components/labo-resolution/Labo16.tsx` · expériences :
`components/labo-resolution/exp/E01…E16.tsx` (chargées à la demande) · pont Markdown : `lib/laboResolution.ts`,
`lib/remarkLaboResolution.ts`, `components/labo-resolution/LaboResolutionBloc.tsx`. Le moteur mathématique réutilise
`lib/equationsComplexes.ts`, `lib/complexes.ts` et `lib/complexesTex.ts`. Le composant est réutilisable tel quel dans la leçon 67
(Terminale D) par simple mutualisation du champ.
