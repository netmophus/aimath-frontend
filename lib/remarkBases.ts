import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```bases en <figure data-bases-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-bases.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkBases() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "bases" || index === undefined || !parent) return;
      const remplacement = {
        type: "basesBloc",
        data: { hName: "figure", hProperties: { "data-bases-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
