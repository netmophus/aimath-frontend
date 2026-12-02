import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-solutions-aqueuses et les transforme en
 * <figure data-labosolutionsaqueuses-source=…>, rendus par RenduMarkdown via `components.figure` (même principe que
 * lib/remarkLaboPesanteur.ts). La directive brute n'est jamais exposée au lecteur.
 */
export function remarkLaboSolutionsAqueuses() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-solutions-aqueuses" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboSolutionsAqueusesBloc",
        data: { hName: "figure", hProperties: { "data-labosolutionsaqueuses-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
