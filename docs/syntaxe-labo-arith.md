# Bloc `labo-arith` : laboratoire d'arithmétique (leçon 16)

Un seul laboratoire interactif remplace les calculateurs isolés de la rubrique « Simuler pour comprendre ». Une seule expérience est affichée à la fois ; le menu est une liste groupée à gauche (écran de 768 px et plus) ou un bouton déroulant « Expérience : … » (smartphone).

## Syntaxe

````
```labo-arith
onglet: droite
onglets: droite, multiples, congruences
exemple: produit
```
````

Toutes les clés sont facultatives.

| Clé | Rôle | Défaut |
|---|---|---|
| `onglet` | expérience affichée à l'ouverture | `droite` (ou le premier de `onglets`) |
| `onglets` | liste ordonnée, séparée par des virgules, qui restreint le menu | les douze |
| `exemple` | exemple prédéfini de l'expérience d'ouverture (identifiants propres à chaque expérience ; un identifiant inconnu est ignoré) | état initial |

Une clé inconnue, une clé répétée, un identifiant d'expérience invalide, une liste contenant un doublon ou un nom vide, ou un `onglet` absent de `onglets` affichent un encadré d'erreur en français à la place du laboratoire.

## Expériences

| Identifiant | Libellé | Groupe |
|---|---|---|
| `droite` | Droite graduée | Nombres et multiples |
| `multiples` | Multiples et intersections | Nombres et multiples |
| `diviseurs` | Couples de diviseurs | Nombres et multiples |
| `sousgroupes` | Sous-groupes de ℤ | Nombres et multiples |
| `division` | Division euclidienne | Division |
| `binaire` | Interrupteurs binaires | Numération |
| `addbin` | Addition binaire | Numération |
| `horloge` | Horloge modulaire | Congruences |
| `congruences` | Congruences : a, b et n | Congruences |
| `classes` | Classes sur le cercle | Congruences |
| `cycles` | Cycles des puissances | Congruences |
| `tables` | Tables de ℤ/nℤ | Structures |

Exemples de l'expérience `droite` : `somme`, `difference`, `produit`, `comparer`, `oppose`, `absolue`.

## Écrire une expérience

Fichiers : logique pure dans `lib/laboArith/<id>.ts` (tests dans `lib/__tests__/laboArith_<id>.test.ts`), interface dans `components/labo-arith/Exp<Nom>.tsx` (export par défaut `({ exemple }: { exemple?: string })`), enregistrée dans `components/labo-arith/panneaux.ts`. `ExpDroite.tsx` sert de modèle.

Briques de `components/labo-arith/commun.tsx` : `PanneauExperience` (assemble en-tête, exemples, outils, zone interactive, résultats, guidées, défis), `BarreOutils`, `useLecture`, `useMouvementReduit`, `useValeurAnimee`, `ExemplesPredefinis`, `ExperiencesGuidees`, `Defis`, `ZoneEtapes`, `Resultats`, `Palette`, `LegendePalette`, `TexteMath`, `CercleClasses`, `VerdictCongruence`, `restePositif`, `lireEntierTolerant`.

Règles : pas de `setState` dans un effet (valeurs dérivées par calcul, remise à zéro par des setters), entiers exacts, restes dans [0, n−1], aucun débordement horizontal à 390 px, correction des défis calculée à partir de la graine (`creerAlea`).

## Laboratoire de la leçon 21 (rubrique « Simuler pour comprendre »)

Dix-sept expériences en quatre catégories (menu latéral sur ordinateur, tiroir sur smartphone) :
- Notions fondamentales : `divcommuns`, `euclide`, `facteurs`, `lots`, `synchro`, `coprimes`.
- Théorèmes : `bezout`, `gauss`.
- Équations et congruences : `diophante`, `optim`, `inverses`, `equationsmod`, `systemesmod`.
- Applications et approfondissements : `irrigation`, `affine`, `chinois`, `comparateur`.

Chaque expérience a quatre modes (Découvrir, Manipuler, Expérience guidée, Défis) fournis par `PanneauExperience` (components/labo-arith/commun.tsx) à partir de `exemples`, `outils`, `guidees` et `defis`. Un guide peut valider la réponse de l'élève avec `GuideDef.verifier`. Les panneaux sont chargés à la demande (`components/labo-arith/panneaux.ts`, registre unique `CHARGEURS`).

Une autre rubrique renvoie vers une expérience avec un bloc :

```simuler-notion
exp: affine
```

Il s'affiche en bouton « Simuler cette notion » ; au clic la page ouvre « Simuler pour comprendre » sur l'expérience demandée et propose un retour à la rubrique d'origine (`lib/lecon/simulerNotion.ts`). Hors d'une leçon, le bouton est masqué.
