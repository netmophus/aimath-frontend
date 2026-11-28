import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```logarithme et les transforme en <figure data-logarithme-source=…>, rendus par
 * RenduMarkdown via `components.figure` — même principe que lib/remarkLaboSimilitudes.ts.
 */
export function remarkLaboLogarithme() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "logarithme" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboLogarithmeBloc",
        data: { hName: "figure", hProperties: { "data-logarithme-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
