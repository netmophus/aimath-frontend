import { describe, expect, it } from "vitest";

import { LaboBarycentreSyntaxeError, SQUELETTE_LABO_BARYCENTRE, contientLaboBarycentre, parserBlocLaboBarycentre } from "@/lib/laboBarycentre";
import { IDS_B29 } from "@/lib/barycentre29/registre";

describe("bloc ```labo-barycentre", () => {
  it("valeurs par défaut, directives, casse et commentaires", () => {
    expect(parserBlocLaboBarycentre("")).toEqual({ experience: "planche", exemple: 0 });
    expect(parserBlocLaboBarycentre("experience: concours\nexemple: 2")).toEqual({ experience: "concours", exemple: 2 });
    expect(parserBlocLaboBarycentre("# commentaire\n\nExperience: Quadrilatere")).toEqual({ experience: "quadrilatere", exemple: 0 });
  });
  it("chacun des 18 identifiants est accepté", () => {
    for (const id of IDS_B29) expect(parserBlocLaboBarycentre(`experience: ${id}`).experience).toBe(id);
    expect(IDS_B29).toHaveLength(18);
  });
  it("erreurs de syntaxe explicites", () => {
    for (const s of ["experience: inconnue", "foo: 1", "exemple: x", "experience planche", "experience: planche\nexperience: concours"]) {
      expect(() => parserBlocLaboBarycentre(s), s).toThrow(LaboBarycentreSyntaxeError);
    }
  });
  it("squelette d'insertion valide, détection de doublon", () => {
    expect(contientLaboBarycentre(SQUELETTE_LABO_BARYCENTRE)).toBe(true);
    expect(contientLaboBarycentre("texte sans bloc")).toBe(false);
    const code = SQUELETTE_LABO_BARYCENTRE.trim().split("\n").filter((l) => !l.startsWith("```")).join("\n");
    expect(() => parserBlocLaboBarycentre(code)).not.toThrow();
  });
});
