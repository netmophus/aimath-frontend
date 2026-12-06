import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

import { estLangageReproConforme } from "@/lib/laboReproConforme";

/** Transforme les blocs ```labo-reproduction-conforme en <figure data-laboreproconforme-source=…>, rendus par RenduMarkdown. */
export function remarkLaboReproConforme() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (!estLangageReproConforme(node.lang) || index === undefined || !parent) return;
      const remplacement = {
        type: "laboReproConformeBloc",
        data: { hName: "figure", hProperties: { "data-laboreproconforme-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
