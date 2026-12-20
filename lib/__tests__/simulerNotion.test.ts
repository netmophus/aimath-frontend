import { describe, expect, it } from "vitest";

import { consommerDemandeSimulation, demanderSimulation, enregistrerOuvreurSimulation, parserSimulerNotion, SimulerNotionSyntaxeError } from "@/lib/lecon/simulerNotion";

describe("bouton Simuler cette notion", () => {
  it("lit l'identifiant d'une expérience", () => {
    expect(parserSimulerNotion("exp: affine")).toBe("affine");
    expect(parserSimulerNotion("  EXP:  Chinois \n")).toBe("chinois");
  });
  it("refuse les syntaxes invalides", () => {
    expect(() => parserSimulerNotion("")).toThrow(SimulerNotionSyntaxeError);
    expect(() => parserSimulerNotion("exp: inconnu")).toThrow(/inconnue/);
    expect(() => parserSimulerNotion("autre: euclide")).toThrow(/inconnue/);
    expect(() => parserSimulerNotion("exp: euclide\nexp: bezout")).toThrow(/répétée/);
  });
  it("transmet la demande à la page puis la consomme une fois", () => {
    expect(demanderSimulation("euclide")).toBe(false);
    let vu: string | null = null;
    const off = enregistrerOuvreurSimulation((id) => {
      vu = id;
      return true;
    });
    expect(demanderSimulation("affine")).toBe(true);
    expect(vu).toBe("affine");
    expect(consommerDemandeSimulation()).toBe("affine");
    expect(consommerDemandeSimulation()).toBeNull();
    off();
    expect(demanderSimulation("euclide")).toBe(false);
  });
});
