import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

import { estLangageGenetique } from "@/lib/laboGenetique";

/** Transforme les blocs ```labo-genetique en <figure data-labogenetique-source=…>, rendus par RenduMarkdown. */
export function remarkLaboGenetique() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (!estLangageGenetique(node.lang) || index === undefined || !parent) return;
      const remplacement = {
        type: "laboGenetiqueBloc",
        data: { hName: "figure", hProperties: { "data-labogenetique-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
