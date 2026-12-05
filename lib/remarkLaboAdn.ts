import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

import { estLangageAdn } from "@/lib/laboAdn";

/** Transforme les blocs ```labo-adn en <figure data-laboadn-source=…>, rendus par RenduMarkdown. */
export function remarkLaboAdn() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (!estLangageAdn(node.lang) || index === undefined || !parent) return;
      const remplacement = {
        type: "laboAdnBloc",
        data: { hName: "figure", hProperties: { "data-laboadn-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
