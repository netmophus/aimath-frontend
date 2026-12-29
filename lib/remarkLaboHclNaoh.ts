import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-hcl-naoh et les transforme en
 * <figure data-labohclnaoh-source=…>, rendus par RenduMarkdown via `components.figure` — même principe que
 * lib/remarkLaboSolutionsChimie.ts. La directive brute n'est jamais exposée au lecteur.
 */
export function remarkLaboHclNaoh() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-hcl-naoh" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboHclNaohBloc",
        data: { hName: "figure", hProperties: { "data-labohclnaoh-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
