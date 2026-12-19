import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs de code fenced ```classes en <figure data-classes-source=…> (même principe que remarkHorloge ;
 * syntaxe dans docs/syntaxe-classes.md). Le texte du bloc est transporté tel quel, le parsing se fait côté composant.
 */
export function remarkClasses() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "classes" || index === undefined || !parent) return;
      const remplacement = {
        type: "classesBloc",
        data: { hName: "figure", hProperties: { "data-classes-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
