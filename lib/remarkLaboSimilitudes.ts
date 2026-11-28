import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```similitudes et les transforme en <figure data-similitudes-source=…>, rendus par
 * RenduMarkdown via `components.figure` — même principe que lib/remarkLaboComplexes.ts.
 */
export function remarkLaboSimilitudes() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "similitudes" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboSimilitudesBloc",
        data: { hName: "figure", hProperties: { "data-similitudes-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
