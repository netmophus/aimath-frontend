import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-solutions-chimie et les transforme en
 * <figure data-labosolutionschimie-source=…>, rendus par RenduMarkdown via `components.figure` — même principe que
 * lib/remarkLaboChampElectrique.ts. La directive brute n'est jamais exposée au lecteur.
 */
export function remarkLaboSolutionsChimie() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-solutions-chimie" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboSolutionsChimieBloc",
        data: { hName: "figure", hProperties: { "data-labosolutionschimie-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
