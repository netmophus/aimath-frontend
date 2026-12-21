import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import type { Root } from "mdast";

import { remarkCorrection } from "@/lib/remarkCorrection";

type Noeud = { type: string; value?: string; data?: { hName?: string; hProperties?: Record<string, string> }; children?: Noeud[] };

function transformer(markdown: string): Noeud {
  const proc = unified().use(remarkParse).use(remarkMath).use(remarkCorrection) as unknown as ReturnType<typeof unified>;
  return proc.runSync(proc.parse(markdown) as Root) as unknown as Noeud;
}

describe("remarkCorrection", () => {
  it("transforme ```correction et ```indice en <figure> avec la source brute", () => {
    const arbre = transformer("Avant\n\n```correction\nOn a $x=2$.\n\n$$\ny=3\n$$\n```\n\n```indice\nPense à Bézout.\n```\n");
    const figures = (arbre.children ?? []).filter((n) => n.data?.hName === "figure");
    expect(figures).toHaveLength(2);
    expect(figures[0].data?.hProperties?.["data-correction-genre"]).toBe("correction");
    expect(figures[0].data?.hProperties?.["data-correction-source"]).toBe("On a $x=2$.\n\n$$\ny=3\n$$");
    expect(figures[1].data?.hProperties?.["data-correction-genre"]).toBe("indice");
  });

  it("laisse intacts les autres blocs de code", () => {
    const arbre = transformer("```python\nprint(1)\n```\n");
    expect(arbre.children?.[0].type).toBe("code");
  });
});
