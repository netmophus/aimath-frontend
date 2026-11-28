import { describe, expect, it } from "vitest";

import { EPSILONS, SUITES, SUITES_LIMITE, dansBande, ecart, palier, pasGraduation, premiereEntree, rangAffiche, type IdSuite } from "@/lib/convergence";

const CONVERGENTES: IdSuite[] = ["inverse", "geometrique", "alternee-inverse", "entree-precoce"];

describe("valeurs des suites (n ≥ 1)", () => {
  it("termes exacts", () => {
    expect(SUITES.inverse.valeur(4)).toBe(0.25);
    expect(SUITES.geometrique.valeur(1)).toBe(0.5);
    expect(SUITES.geometrique.valeur(3)).toBe(0.875);
    expect(SUITES["alternee-inverse"].valeur(1)).toBe(-1);
    expect(SUITES["alternee-inverse"].valeur(2)).toBe(0.5);
    expect(SUITES.alternee.valeur(7)).toBe(-1);
    expect(SUITES.alternee.valeur(8)).toBe(1);
    expect(SUITES.identite.valeur(9)).toBe(9);
    expect(SUITES["entree-precoce"].valeur(1)).toBe(0);
    expect(SUITES["entree-precoce"].valeur(4)).toBe(0.5);
  });
  it("variation annoncée conforme au calcul sur 50 termes", () => {
    for (const s of Object.values(SUITES)) {
      let croit = true;
      let decroit = true;
      let monte = false;
      let descend = false;
      for (let n = 1; n < 50; n++) {
        const d = s.valeur(n + 1) - s.valeur(n);
        if (s.stricte ? d <= 0 : d < 0) croit = false;
        if (s.stricte ? d >= 0 : d > 0) decroit = false;
        if (d > 0) monte = true;
        if (d < 0) descend = true;
      }
      if (s.variation === "croissante") expect(croit, s.id).toBe(true);
      else if (s.variation === "decroissante") expect(decroit, s.id).toBe(true);
      else expect(monte && descend, s.id).toBe(true);
    }
  });
  it("limites et natures", () => {
    expect(SUITES.inverse.limite).toBe(0);
    expect(SUITES.geometrique.limite).toBe(1);
    expect(SUITES.alternee.limite).toBeNull();
    expect(SUITES.alternee.nature).toBe("sans-limite");
    expect(SUITES.identite.nature).toBe("infini");
    expect(SUITES.alternee.rang(0.1)).toBeNull();
    expect(SUITES.identite.rang(0.1)).toBeNull();
  });
});

describe("rang N de précision : formule démontrée confrontée au balayage", () => {
  const epsilons = [...EPSILONS, 0.03, 0.07, 0.2, 0.25, 0.3, 0.05, 0.02, 1, 0.9];
  for (const id of CONVERGENTES) {
    it(`${id} : N est le plus petit rang tel que tous les suivants sont dans la bande`, () => {
      const s = SUITES[id];
      for (const eps of epsilons) {
        const N = s.rang(eps) as number;
        expect(N).toBeGreaterThanOrEqual(1);
        for (let n = N; n <= N + 3000; n++) expect(dansBande(s, n, eps), `${id} eps=${eps} n=${n}`).toBe(true);
        if (N > 1) expect(dansBande(s, N - 1, eps), `${id} eps=${eps} N-1`).toBe(false);
      }
    });
  }
  it("valeurs de référence", () => {
    expect(SUITES.inverse.rang(0.5)).toBe(3);
    expect(SUITES.inverse.rang(0.1)).toBe(11);
    expect(SUITES.inverse.rang(0.01)).toBe(101);
    expect(SUITES.geometrique.rang(0.5)).toBe(2);
    expect(SUITES.geometrique.rang(0.1)).toBe(4);
    expect(SUITES.geometrique.rang(0.01)).toBe(7);
    expect(SUITES["entree-precoce"].rang(0.5)).toBe(5);
    expect(SUITES["entree-precoce"].rang(0.1)).toBe(21);
  });
  it("entrer une fois ne suffit pas : la première entrée peut précéder N", () => {
    expect(premiereEntree(SUITES["entree-precoce"], 0.1)).toBe(1);
    expect(SUITES["entree-precoce"].rang(0.1)).toBe(21);
    expect(premiereEntree(SUITES.inverse, 0.1)).toBe(SUITES.inverse.rang(0.1));
  });
  it("l'écart est |u_n − ℓ| ; NaN sans limite", () => {
    expect(ecart(SUITES.geometrique, 3)).toBeCloseTo(0.125);
    expect(ecart(SUITES.alternee, 3)).toBeNaN();
    expect(dansBande(SUITES.alternee, 1, 5)).toBe(false);
  });
  it("suites proposées pour l'onglet Limite : toutes convergentes", () => {
    for (const id of SUITES_LIMITE) expect(SUITES[id].limite).not.toBeNull();
  });
});

describe("zoom et graduations", () => {
  it("rangAffiche s'adapte et reste borné", () => {
    expect(rangAffiche(3)).toBe(12);
    expect(rangAffiche(101)).toBe(152);
    expect(rangAffiche(100000)).toBe(400);
    expect(rangAffiche(null)).toBe(20);
  });
  it("palier", () => {
    expect(palier(11, [10, 20, 40])).toBe(20);
    expect(palier(99, [10, 20, 40])).toBe(40);
  });
  it("pasGraduation donne 1, 2 ou 5 × 10^k", () => {
    for (const e of [0.06, 0.6, 1, 2.6, 13, 101, 400]) expect(String(pasGraduation(e)).replace(/[0.]/g, "")).toMatch(/^[125]$/);
    expect(pasGraduation(0)).toBe(1);
  });
});
