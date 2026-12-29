import { describe, expect, it } from "vitest";

import * as M from "@/lib/hclNaoh/moteur";
import { creerRng } from "@/lib/solutionsChimie/rng";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));

describe("moteur HCl/NaOH : pH du programme", () => {
  it("HCl : pH = −log C ; NaOH : pH = pKe + log C", () => {
    proche(M.phProgramme("HCl", 1e-3), 3);
    proche(M.phProgramme("HCl", 1e-1), 1);
    proche(M.phProgramme("HCl", 6.7e-3), 2.1739, 1e-4);
    proche(M.phProgramme("NaOH", 1e-3), 11);
    proche(M.phProgramme("NaOH", 8.7e-2), 12.9395, 1e-4);
    proche(M.phProgramme("NaOH", 1e-3, 0), 12);
    proche(M.phProgramme("NaOH", 1e-3, 60), 10);
  });
  it("calculs inverses cohérents", () => {
    for (const s of M.SOLUTES) for (const T of [0, 25, 60]) for (const C of [1e-6, 3.3e-5, 2.2e-3, 1e-1]) {
      proche(M.concentrationDepuisPH(s, M.phProgramme(s, C, T), T) / C, 1, 1e-9);
    }
    proche(M.concentrationDepuisPH("HCl", 3.06), 8.7096e-4, 1e-3);
    proche(M.concentrationDepuisPH("NaOH", 12.79), 6.166e-2, 1e-3);
  });
  it("températures du programme seulement", () => {
    expect(() => M.phProgramme("NaOH", 1e-3, 37)).toThrow(/Température non prise en charge/);
    expect([M.pKe(0), M.pKe(25), M.pKe(60)]).toEqual([15, 14, 13]);
    expect([M.pHNeutre(0), M.pHNeutre(25), M.pHNeutre(60)]).toEqual([7.5, 7, 6.5]);
  });
  it("domaine et avertissements", () => {
    expect(M.positionDomaine(1e-6)).toBe("dans");
    expect(M.positionDomaine(1e-1)).toBe("dans");
    expect(M.positionDomaine(1e-7)).toBe("trop-diluee");
    expect(M.positionDomaine(0.5)).toBe("trop-concentree");
    expect(M.avertissementDomaine(1e-3)).toBeNull();
    expect(M.avertissementDomaine(1e-8)).toMatch(/inférieure/);
    expect(M.avertissementDomaine(1e-3, 60)).toMatch(/K_e/);
    expect(() => M.exigerDansDomaine(1e-8)).toThrow(/domaine/);
  });
  it("entrées invalides : erreur claire, jamais NaN ni Infinity", () => {
    for (const x of [-1, 0, NaN, Infinity, -Infinity]) {
      expect(() => M.phProgramme("HCl", x)).toThrow(M.ErreurLabo);
      expect(() => M.massePesee("NaOH", x, 0.1)).toThrow(M.ErreurLabo);
      expect(() => M.dilution(0.1, x, 0.1)).toThrow(M.ErreurLabo);
    }
    expect(() => M.concentrationDepuisPH("HCl", NaN)).toThrow(M.ErreurLabo);
    expect(() => M.concentrationDepuisPH("HCl", 1e6)).toThrow(M.ErreurLabo);
    expect(() => M.volumeAPrelever(0.5, 100)).toThrow(/supérieur/);
    expect(() => M.dilution(0.1, 50, 10)).toThrow(/inférieur/);
    expect(() => M.facteurDepuisConcentrations(0.01, 0.1)).toThrow(/augmenter/);
  });
});

describe("moteur HCl/NaOH : modèle de référence", () => {
  it("bilan de charge exact et produit ionique", () => {
    for (const s of M.SOLUTES) for (const T of [0, 25, 60]) for (const C of [1e-8, 1e-6, 1e-3, 1e-1]) {
      const c = M.compositionReference(s, C, T);
      proche((c.h3o * c.oh) / M.Ke(T), 1, 1e-9);
      expect(M.bilanChargesComposition(c).equilibre).toBe(true);
      expect(c.rapport).toBeGreaterThanOrEqual(1);
    }
  });
  it("accord avec le modèle du programme dans le domaine, écart hors domaine", () => {
    for (const s of M.SOLUTES) for (const C of [1e-6, 1e-4, 1e-2, 1e-1]) {
      expect(Math.abs(M.phReference(s, C) - M.phProgramme(s, C))).toBeLessThan(0.005);
    }
    expect(Math.abs(M.phReference("HCl", 1e-8) - M.phProgramme("HCl", 1e-8))).toBeGreaterThan(0.9);
    expect(M.phReference("HCl", 1e-8)).toBeLessThan(7);
    expect(M.phReference("NaOH", 1e-8)).toBeGreaterThan(7);
  });
  it("l'ion minoritaire est de l'ordre de Ke/C, jamais nul", () => {
    const h = M.compositionReference("HCl", 1e-3);
    expect(h.minoritaire).toBe("OH");
    proche(h.oh, 1e-11, 1e-3);
    const n = M.compositionReference("NaOH", 1e-3);
    expect(n.minoritaire).toBe("H3O");
    proche(n.h3o, 1e-11, 1e-3);
    expect(h.oh).toBeGreaterThan(0);
  });
});

describe("moteur HCl/NaOH : préparation et dilution", () => {
  it("masse de soude m = C·M·V (M = 40,0 g·mol⁻¹)", () => {
    expect(M.M_NAOH).toBe(40);
    expect(M.M_HCL).toBe(36.5);
    const p = M.massePesee("NaOH", 6.2e-2, 0.25);
    proche(p.n, 0.0155);
    proche(p.m, 0.62);
    proche(M.concentrationDepuisMasse("NaOH", 0.62, 0.25), 6.2e-2);
    proche(M.massePesee("NaOH", 0.1, 0.5).m, 2);
  });
  it("dilution : C1V1 = C2V2 et F = V2/V1", () => {
    const d = M.dilution(9.5e-2, 10, 250);
    proche(d.F, 25);
    proche(d.C2, 3.8e-3);
    proche(d.vEauAjoutee, 240);
    proche(M.volumeAPrelever(25, 250), 10);
    proche(M.facteurDepuisConcentrations(9.5e-2, 3.8e-3), 25);
  });
  it("variation du pH par dilution", () => {
    proche(M.variationPHDilution("HCl", 10), 1);
    proche(M.variationPHDilution("NaOH", 10), -1);
    const r = M.phApresDilution("HCl", 9.5e-2, 25);
    proche(r.pH1, 1.0223, 1e-4);
    proche(r.pH2, 2.4202, 1e-4);
    proche(r.delta, Math.log10(25));
    expect(r.horsDomaine).toBe(false);
    expect(M.phApresDilution("HCl", 1e-5, 100).horsDomaine).toBe(true);
    // la dilution par l'eau ne rend jamais une solution de HCl basique ni NaOH acide (modèle de référence)
    expect(M.phReference("HCl", 1e-12)).toBeLessThan(7);
    expect(M.phReference("NaOH", 1e-12)).toBeGreaterThan(7);
  });
  it("chaîne de dilutions : F_total = produit des F", () => {
    const l = M.chaineDilutions("HCl", 6.4e-2, [{ V1: 5, V2: 200 }, { V1: 20, V2: 200 }, { V1: 10, V2: 100 }]);
    expect(l.map((x) => x.F)).toEqual([40, 10, 10]);
    proche(l[2].Ftotal, 4000);
    proche(l[0].Cfin, 1.6e-3);
    proche(l[2].Cfin, 1.6e-5);
    expect(l.map((x) => Number(x.pH.toFixed(2)))).toEqual([2.8, 3.8, 4.8]);
    expect(() => M.chaineDilutions("HCl", 0.1, [])).toThrow(/au moins/);
  });
});

describe("moteur HCl/NaOH : incertitudes", () => {
  it("ΔpH = 0,1 : ≈ 23 % ; bornes exactes −20,6 % / +25,9 %", () => {
    const b = M.bornesConcentrationDepuisPH("HCl", 3, 0.1);
    proche(b.approx, 0.2303, 1e-3);
    proche(b.relMin, -0.2057, 1e-3);
    proche(b.relMax, 0.2589, 1e-3);
    proche(b.nominale, 1e-3);
    const n = M.bornesConcentrationDepuisPH("NaOH", 11, 0.1);
    proche(n.relMin, -0.2057, 1e-3);
    proche(n.relMax, 0.2589, 1e-3);
    expect(n.min).toBeLessThan(n.nominale);
  });
});

describe("moteur HCl/NaOH : mesures simulées", () => {
  it("reproductibilité et effet de l'étalonnage", () => {
    const a = M.lecturePH(3, M.etalonnage("correct"), creerRng(5));
    const b = M.lecturePH(3, M.etalonnage("correct"), creerRng(5));
    expect(a).toBe(b);
    expect(Math.abs(a - 3)).toBeLessThan(0.15);
    const d = M.lecturePH(3, M.etalonnage("decale"), creerRng(5), 0);
    proche(d, 3.3, 1e-9);
    const p = M.lecturePH(11, M.etalonnage("pente"), creerRng(5), 0);
    proche(p, 7 + 0.92 * 4, 1e-9);
    for (let g = 1; g < 300; g++) expect(Number.isFinite(M.lecturePH(2 + (g % 10), M.etalonnage("ancien"), creerRng(g)))).toBe(true);
  });
  it("gamme et régression", () => {
    const g = M.gammeLogarithmique(1e-5, 1e-1, 5);
    expect(g).toEqual([1e-5, 1e-4, 1e-3, 1e-2, 1e-1]);
    const x = g.map((c) => Math.log10(c));
    const r = M.regressionLineaire(x, g.map((c) => M.phProgramme("HCl", c)));
    proche(r.pente, -1);
    proche(r.ordonnee, 0, 1e-9);
    const rn = M.regressionLineaire(x, g.map((c) => M.phProgramme("NaOH", c)));
    proche(rn.pente, 1);
    proche(rn.ordonnee, 14);
    expect(() => M.gammeLogarithmique(1e-1, 1e-5, 5)).toThrow();
    expect(() => M.regressionLineaire([1], [1])).toThrow();
  });
});

describe("moteur HCl/NaOH : équations", () => {
  it("équations de référence", () => {
    expect(M.EQ_HCL).toContain("H_3O^+");
    expect(M.EQ_NAOH).toContain("NaOH_{(s)}");
  });
});
