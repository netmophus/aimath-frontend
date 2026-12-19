import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```cycles en <figure data-cycles-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-cycles.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkCycles() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "cycles" || index === undefined || !parent) return;
      const remplacement = {
        type: "cyclesBloc",
        data: { hName: "figure", hProperties: { "data-cycles-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
