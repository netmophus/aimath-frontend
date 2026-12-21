import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Blocs repliés « chercher avant de regarder » :
 *   ```correction  … Markdown de la correction …  ```
 *   ```indice      … Markdown de l'indice …       ```
 * Le bloc devient <figure data-correction-source=… data-correction-genre=…> ; le composant CorrectionBloc affiche un
 * bouton et ne rend le contenu (formules comprises) qu'au clic. Le contenu est du Markdown ordinaire (pas de bloc fenced).
 */
export const GENRES_CORRECTION = ["correction", "indice"] as const;

export function remarkCorrection() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (!node.lang || !(GENRES_CORRECTION as readonly string[]).includes(node.lang) || index === undefined || !parent) return;
      const remplacement = {
        type: "correctionBloc",
        data: { hName: "figure", hProperties: { "data-correction-source": node.value, "data-correction-genre": node.lang } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
