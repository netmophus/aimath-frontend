import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```multiples en <figure data-multiples-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-multiples.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkMultiples() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "multiples" || index === undefined || !parent) return;
      const remplacement = {
        type: "multiplesBloc",
        data: { hName: "figure", hProperties: { "data-multiples-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
