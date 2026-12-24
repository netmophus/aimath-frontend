import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-resolution-complexes et les transforme en <figure data-laboresolution-source=…>,
 * rendus par RenduMarkdown via `components.figure` — même principe que lib/remarkLaboEquations.ts. La directive brute n'est
 * jamais exposée au lecteur.
 */
export function remarkLaboResolution() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-resolution-complexes" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboResolutionBloc",
        data: { hName: "figure", hProperties: { "data-laboresolution-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
