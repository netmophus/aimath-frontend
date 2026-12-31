import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```labo-couples-acide-base et les transforme en
 * <figure data-labocouples-source=…>, rendus par RenduMarkdown via `components.figure` — même principe que
 * lib/remarkLaboHclNaoh.ts. La directive brute n'est jamais exposée au lecteur.
 */
export function remarkLaboCouplesAcideBase() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-couples-acide-base" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboCouplesBloc",
        data: { hName: "figure", hProperties: { "data-labocouples-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
