import { visit } from "unist-util-visit";
import type { Root, RootContent } from "mdast";

/**
 * Détecte les blocs de code fenced ```recurrence et les transforme en <figure data-recurrence-source=…>, rendus par
 * RenduMarkdown via `components.figure` — même principe que lib/remarkLaboSimilitudes.ts.
 */
export function remarkLaboRecurrence() {
  return (tree: Root) => {
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "recurrence" || index === undefined || !parent) return;
      const remplacement = {
        type: "laboRecurrenceBloc",
        data: { hName: "figure", hProperties: { "data-recurrence-source": node.value } },
      } as unknown as RootContent;
      (parent.children as RootContent[]).splice(index, 1, remplacement);
    });
  };
}
