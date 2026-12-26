import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-barycentre et les transforme en <figure data-labobarycentre-source=…>,
 * rendus par RenduMarkdown via `components.figure` — même principe que lib/remarkLaboEquations.ts. La directive brute n'est
 * jamais exposée au lecteur.
 */
export function remarkLaboBarycentre() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-barycentre" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboBarycentreBloc",
        data: { hName: "figure", hProperties: { "data-labobarycentre-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
