import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import type { Root } from "mdast";

import { EXPERIENCES_SOLUTIONS, LaboSolutionsAqueusesSyntaxeError, SQUELETTE_LABO_SOLUTIONS_AQUEUSES, contientLaboSolutionsAqueuses, parserLaboSolutionsAqueuses } from "@/lib/laboSolutionsAqueuses";
import { remarkLaboSolutionsAqueuses } from "@/lib/remarkLaboSolutionsAqueuses";

describe("directive labo-solutions-aqueuses", () => {
  it("défaut et huit expériences", () => {
    expect(parserLaboSolutionsAqueuses("").experience).toBe("dissolution");
    expect(EXPERIENCES_SOLUTIONS).toHaveLength(8);
    for (const e of EXPERIENCES_SOLUTIONS) expect(parserLaboSolutionsAqueuses(`experience: ${e}`).experience).toBe(e);
  });
  it("erreurs explicites", () => {
    expect(() => parserLaboSolutionsAqueuses("experience: xyz")).toThrow(LaboSolutionsAqueusesSyntaxeError);
    expect(() => parserLaboSolutionsAqueuses("foo: 1")).toThrow(LaboSolutionsAqueusesSyntaxeError);
    expect(() => parserLaboSolutionsAqueuses("experience: ph\nexperience: ph")).toThrow(LaboSolutionsAqueusesSyntaxeError);
    expect(() => parserLaboSolutionsAqueuses("abc")).toThrow(LaboSolutionsAqueusesSyntaxeError);
  });
  it("squelette et détection d'un bloc déjà présent", () => {
    expect(parserLaboSolutionsAqueuses(SQUELETTE_LABO_SOLUTIONS_AQUEUSES.replace(/```[a-z-]*/g, "").trim().split("\n").slice(0).join("\n")).experience).toBe("dissolution");
    expect(contientLaboSolutionsAqueuses(SQUELETTE_LABO_SOLUTIONS_AQUEUSES)).toBe(true);
    expect(contientLaboSolutionsAqueuses("texte")).toBe(false);
  });
  it("plugin remark : le bloc devient une figure, la directive brute disparaît", () => {
    const arbre = unified().use(remarkParse).parse("avant\n\n```labo-solutions-aqueuses\nexperience: ph\n```\n\n```js\nx\n```\n") as Root;
    remarkLaboSolutionsAqueuses()(arbre);
    const types = arbre.children.map((n) => n.type as string);
    expect(types).toEqual(["paragraph", "laboSolutionsAqueusesBloc", "code"]);
    const data = (arbre.children[1] as unknown as { data: { hName: string; hProperties: Record<string, string> } }).data;
    expect(data.hName).toBe("figure");
    expect(data.hProperties["data-labosolutionsaqueuses-source"]).toBe("experience: ph");
  });
});
