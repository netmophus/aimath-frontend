import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-arith et les transforme en <figure data-laboarith-source=…>, rendus par
 * RenduMarkdown via `components.figure` — même principe que lib/remarkLaboSimilitudes.ts.
 */
export function remarkLaboArith() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-arith" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboArithBloc",
        data: { hName: "figure", hProperties: { "data-laboarith-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
