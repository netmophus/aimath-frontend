import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```tables en <figure data-tables-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-tables.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkTables() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "tables" || index === undefined || !parent) return;
      const remplacement = {
        type: "tablesBloc",
        data: { hName: "figure", hProperties: { "data-tables-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
