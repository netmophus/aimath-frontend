import { describe, expect, it } from "vitest";
import { decouperApercu, decouperParties, doitEtreDecoupee, recomposer, recomposerPourEdition } from "../markdownParties";

const TEXTE = "Intro\n\n## Un\nA\n\n```\n## faux titre\n```\n\n## Deux\nB\r\nC\n\n### Sous\nD\n## Trois\n";

describe("decouperParties", () => {
  it("est sans perte, caractère pour caractère", () => {
    for (const t of [TEXTE, "", "sans titre", "## Seul", "\n\n## A\n\n\n## B", "a\n```\n## x\n", "## A\r\nb\r\n## B\r\n"]) {
      expect(recomposer(decouperParties(t))).toBe(t);
    }
  });
  it("ignore les « ## » dans un bloc de code et les titres de niveau 3", () => {
    const p = decouperParties(TEXTE);
    expect(p.map((x) => x.titre)).toEqual(["Introduction", "Un", "Deux", "Trois"]);
    expect(p[1].texte).toContain("## faux titre");
    expect(p[2].texte).toContain("### Sous");
  });
  it("texte vide : une partie vide", () => {
    expect(decouperParties("")).toEqual([{ titre: "Introduction", texte: "" }]);
  });
  it("modifier une partie ne touche pas les autres", () => {
    const p = decouperParties(TEXTE);
    p[2] = { ...p[2], texte: "## Deux\nMODIFIÉ\n\n" };
    const r = recomposer(p);
    expect(r).toContain("MODIFIÉ");
    expect(r.startsWith("Intro\n\n## Un\nA")).toBe(true);
    expect(r.endsWith("## Trois\n")).toBe(true);
  });
  it("recomposerPourEdition : identique si intact ; une section sans retour final ne fusionne pas avec la suivante", () => {
    const p = decouperParties(TEXTE);
    expect(recomposerPourEdition(p)).toBe(TEXTE);
    p[1] = { ...p[1], texte: p[1].texte.replace(/\n+$/, "") };
    const r = recomposerPourEdition(p);
    expect(decouperParties(r).map((x) => x.titre)).toEqual(["Introduction", "Un", "Deux", "Trois"]);
  });
  it("doitEtreDecoupee : démonstrations dès 2 sections, autres rubriques seulement si volumineuses", () => {
    expect(doitEtreDecoupee("demonstrations", "## A\nx\n## B\ny")).toBe(true);
    expect(doitEtreDecoupee("a_retenir", "## A\nx\n## B\ny")).toBe(false);
    const gros = Array.from({ length: 6 }, (_, i) => `## S${i}\n${"x".repeat(5000)}\n`).join("");
    expect(doitEtreDecoupee("cours_redige", gros)).toBe(true);
  });
});

describe("decouperApercu", () => {
  it("est sans perte et ne coupe ni code ni maths", () => {
    const t = Array.from({ length: 30 }, (_, i) => `# Titre ${i}\n\n${"mot ".repeat(200)}\n\n$$\n\n x \n\n$$\n\n\`\`\`\n\n# faux\n\n\`\`\`\n\n`).join("");
    const blocs = decouperApercu(t, 500, 1500);
    expect(blocs.join("")).toBe(t);
    expect(blocs.length).toBeGreaterThan(5);
    for (const b of blocs) {
      expect((b.match(/^\$\$$/gm) ?? []).length % 2).toBe(0);
      expect((b.match(/^```/gm) ?? []).length % 2).toBe(0);
    }
  });
  it("petit texte : un seul bloc ; vide : un bloc vide", () => {
    expect(decouperApercu("a\n\nb")).toEqual(["a\n\nb"]);
    expect(decouperApercu("")).toEqual([""]);
  });
});
