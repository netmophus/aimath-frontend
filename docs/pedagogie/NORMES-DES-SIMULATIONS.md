# Normes des simulations et laboratoires

## Objectif

Un laboratoire doit permettre à l'élève de comprendre par l'expérience, et non se limiter à une animation décorative. Concevoir des expériences progressives : Observer, Comprendre, S'exercer (ou libellés réellement utilisés dans l'interface). Prévoir des consignes courtes, prédictions, manipulations, données mesurables, courbes utiles, interprétation, défis et corrections. Les valeurs par défaut doivent produire un scénario compréhensible immédiatement.

## Réutilisation et architecture

- Inspecter les blocs Markdown, parseurs, composants, moteurs scientifiques et documents de syntaxe réellement présents dans le dépôt et leur version. Vérifier leur usage dans les leçons de Terminale C et D.
- Ne pas développer un deuxième moteur s'il est possible d'étendre ou réutiliser le moteur existant sans régression. Ne pas modifier un laboratoire déjà publié dans une autre leçon sans validation spécifique.
- Séparer les calculs scientifiques purs (unités SI) des composants visuels. Les graphes et animations utilisent les mêmes résultats que les indicateurs ; ne pas dupliquer les formules dans l'interface.
- Prévoir des paramètres bornés et explicites, unités, valeurs initiales, scénarios, pause/reprise, pas à pas, réinitialisation, lorsque pertinents. Expliquer les conditions de validité et limites physiques. Ne pas masquer les singularités numériques.
- Concevoir une interface moderne, compacte et lisible, avec des commandes accessibles, des libellés courts et une navigation adaptée au mobile sans défilement horizontal de la page. Respecter les thèmes existants et les conventions de couleurs.

## Vérification

Tester des résultats analytiques connus, cas limites, invariants physiques, valeurs non valides, changements de paramètres et compatibilité des anciennes directives. Exécuter les tests ciblés puis la suite appropriée, typecheck, lint et build. Contrôler les rendus et interactions sur 1440, 768, 390 et 360 px ; signaler clairement les scénarios non testés et les éventuels tests préexistants en échec. Ne pas qualifier de fonctionnel un bouton testé seulement visuellement.

## Pour la leçon 71

Inventorier les composants de dynamique et cinématique existants (notamment RegleLancee, SphereExp, AscenseurExp et les supports de chronophotographie/mouvement circulaire, s'ils sont toujours présents). Envisager un laboratoire dédié seulement après l'inventaire : chute libre, lancers vertical/horizontal/oblique, variations de la portée et de la flèche, comparaison de deux masses, champ central et orbites dans la limite du programme. Le lancer de règle est un approfondissement pertinent après le projectile simple. Toute proposition doit être validée avant développement et intégration. Vérifier en particulier les événements d'impact, les repères, la durée de vol et les conditions d'orbite circulaire.
