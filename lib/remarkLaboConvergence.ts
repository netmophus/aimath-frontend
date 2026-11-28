import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```convergence et les transforme en <figure data-convergence-source=…>, rendus par
 * RenduMarkdown via `components.figure` — même principe que lib/remarkLaboSimilitudes.ts.
 */
export function remarkLaboConvergence() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "convergence" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboConvergenceBloc",
        data: { hName: "figure", hProperties: { "data-convergence-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
