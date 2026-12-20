import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/** Détecte les blocs fenced ```simuler-notion et les transforme en <figure data-simulernotion-source=…> (bouton « Simuler cette notion »). */
export function remarkSimulerNotion() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "simuler-notion" || index === undefined || !parent) return;
      const remplacement = {
        type: "simulerNotionBloc",
        data: { hName: "figure", hProperties: { "data-simulernotion-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
