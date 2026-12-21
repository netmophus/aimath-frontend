# Blocs repliés ```correction et ```indice

Pour laisser l'élève chercher avant de voir la réponse, écrire dans n'importe quelle rubrique :

````markdown
```correction
On calcule $2\times3=6\equiv1\pmod5$.

$$
\overline3^{-1}=\overline2
$$
```
````

- `correction` affiche le bouton « Voir la correction » ; `indice` affiche « Voir l'indice ».
- Le contenu est du Markdown ordinaire (formules, listes, tableaux, liens de glossaire). **Pas de bloc fenced à l'intérieur.**
- Le contenu n'est rendu (formules KaTeX comprises) qu'au clic : on peut en mettre beaucoup sans ralentir la page.
- Le bouton est accessible au clavier (`aria-expanded`). Dans l'aperçu admin, il fonctionne de la même façon.
- Ce bloc ne change aucun droit d'accès : il masque visuellement, il ne protège pas un contenu Premium.

Code : `lib/remarkCorrection.ts`, `components/CorrectionBloc.tsx`, branchement dans `components/RenduMarkdown.tsx`.
