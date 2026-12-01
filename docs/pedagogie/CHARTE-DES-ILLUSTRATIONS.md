# Charte des illustrations

## Concevoir avant de produire

Pour chaque figure proposer : objectif pédagogique ; contenu et maquette ; emplacement exact (rubrique, section, après quelle phrase) ; nom de fichier ; texte alternatif ; légende ; question d'observation ou activité ; réponse attendue. Faire valider l'ensemble. Une figure explique une idée précise et n'est pas un simple ornement.

Privilégier SVG pour les schémas scientifiques, axes, vecteurs, graphiques, géométrie. Utiliser des images WebP optimisées pour les situations réalistes quand elles apportent une information complémentaire. Distinguer photo réelle, illustration et image générée. Ne pas donner une image générée pour une preuve historique ou documentaire. Pas de marques, de filigranes ou de texte illisible.

## Exactitude visuelle

Les positions, directions, sens, proportions utiles, axes, unités, légendes et valeurs doivent être compatibles avec les équations. Déclarer « schéma non à l'échelle » lorsque nécessaire. Éviter les flèches qui se superposent, les couleurs ambiguës, les textes trop petits, les traits de repère trompeurs. Prévoir des conventions communes : force rouge, vitesse verte, accélération violette, centre d'inertie ou trajectoire bleue, angle orange, axes gris (palette de dynamique existante ; conserver les conventions d'un composant réutilisé si différentes et les expliquer). Ne jamais coder une distinction uniquement par la couleur.

## Intégration

Inventorier les figures du dépôt avant de créer un doublon. Utiliser les dossiers de matière, série, chapitre et rubrique conformes à l'existant. Vérifier le chemin servi par le frontend. Exemple de convention à adapter : public/images/physique/terminale-d/<chapitre>/pourquoi/<nom>.svg, référencé par /images/physique/terminale-d/<chapitre>/pourquoi/<nom>.svg. Vérifier la prise en charge effective des légendes par le moteur Markdown, ne pas supposer une syntaxe non implémentée.

Présenter les maquettes à l'utilisateur avant intégration. Tester les images au rendu sur ordinateur, tablette et téléphone (360 et 390 px notamment), sur les thèmes pris en charge ; vérifier contrastes, débordements, lisibilité et absence d'erreurs de chargement.

## Exemple pour la leçon 71

Deux trajectoires, mêmes instants : placer les paires de points à la même hauteur, avec des espacements verticaux croissants selon t² et des espacements horizontaux constants. Demander à l'élève ce qu'il constate sur la hauteur des deux balles à chaque instant. Pour la mise en orbite, distinguer par des vecteurs la vitesse tangentielle et l'accélération centrale. Pour Galilée, comparer chute dans l'air et dans le vide ; ne pas suggérer que la résistance de l'air dépend uniquement de la masse. Pour Kepler, respecter la géométrie des foyers et les aires égales balayées pendant des temps égaux.
