import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Transforme les blocs ```labo-oscillateurs en <figure data-laboosc-source=…>, rendus par RenduMarkdown
 * (même principe que remarkLaboPesanteur). La directive brute n'est jamais exposée au lecteur.
 */
export function remarkLaboOscillateurs() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "labo-oscillateurs" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboOscillateursBloc",
        data: { hName: "figure", hProperties: { "data-laboosc-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
