import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```division en <figure data-division-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-division.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkDivision() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "division" || index === undefined || !parent) return;
      const remplacement = {
        type: "divisionBloc",
        data: { hName: "figure", hProperties: { "data-division-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
