import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```expmod en <figure data-expmod-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-expmod.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkExpmod() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "expmod" || index === undefined || !parent) return;
      const remplacement = {
        type: "expmodBloc",
        data: { hName: "figure", hProperties: { "data-expmod-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
