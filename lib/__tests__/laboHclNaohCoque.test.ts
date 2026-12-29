import { describe, expect, it } from "vitest";

import { LaboHclNaohSyntaxeError, SQUELETTE_LABO_HCL_NAOH, contientLaboHclNaoh, parserBlocLaboHclNaoh } from "@/lib/laboHclNaoh";
import { CHARGEURS } from "@/components/labo-hcl-naoh/chargeurs";
import { EXPERIENCES, FAMILLES, NUMEROS, experiencesDe, familleDe, meta } from "@/components/labo-hcl-naoh/registre";

describe("parseur labo-hcl-naoh", () => {
  it("valeurs par défaut et valides", () => {
    expect(parserBlocLaboHclNaoh("")).toEqual({ experience: 1, mode: "explorer" });
    expect(parserBlocLaboHclNaoh("# commentaire\n\nexperience: 18\nmode: defis")).toEqual({ experience: 18, mode: "defis" });
    expect(parserBlocLaboHclNaoh("  Mode : Guidee \r\nexperience: 7")).toEqual({ experience: 7, mode: "guidee" });
  });
  it("erreurs en français", () => {
    for (const s of ["experience: 0", "experience: 19", "experience: abc", "experience: 2,5", "mode: lent", "hello", "autre: 1"]) {
      expect(() => parserBlocLaboHclNaoh(s)).toThrow(LaboHclNaohSyntaxeError);
    }
    expect(() => parserBlocLaboHclNaoh("experience: 19")).toThrow(/1 à 18/);
  });
  it("détection du bloc et gabarit", () => {
    expect(contientLaboHclNaoh("a\n```labo-hcl-naoh\n```")).toBe(true);
    expect(contientLaboHclNaoh("```labo-solutions-chimie")).toBe(false);
    expect(SQUELETTE_LABO_HCL_NAOH).toContain("```labo-hcl-naoh");
    expect(parserBlocLaboHclNaoh(SQUELETTE_LABO_HCL_NAOH.replace(/`/g, "").replace("labo-hcl-naoh", ""))).toEqual({ experience: 1, mode: "explorer" });
  });
});

describe("registre du laboratoire HCl/NaOH", () => {
  it("5 familles, 18 expériences, répartition 4-3-4-5-2", () => {
    expect(FAMILLES.length).toBe(5);
    expect(NUMEROS).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(FAMILLES.map((f) => experiencesDe(f.id).length)).toEqual([4, 3, 4, 5, 2]);
    expect(FAMILLES.map((f) => f.lettre)).toEqual(["A", "B", "C", "D", "E"]);
    for (const x of EXPERIENCES) {
      expect(familleDe(x.num).id).toBe(x.famille);
      expect(x.titre.length).toBeLessThanOrEqual(24);
      expect(x.objectifs.length).toBeGreaterThan(0);
      expect(x.objectifs.every((o) => o >= 1 && o <= 6)).toBe(true);
    }
    expect(meta(99).num).toBe(1);
  });
  it("chaque objectif officiel est couvert par au moins une expérience", () => {
    for (const o of [1, 2, 3, 4, 5, 6]) expect(EXPERIENCES.some((x) => x.objectifs.includes(o))).toBe(true);
  });
  it("un chargeur par expérience, chargé à la demande", async () => {
    expect(Object.keys(CHARGEURS).length).toBe(18);
    for (const n of NUMEROS) expect(typeof CHARGEURS[n]).toBe("function");
    const m = await CHARGEURS[1]();
    expect(m.default.num).toBe(1);
  });
});
