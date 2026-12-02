import { describe, expect, it } from "vitest";
import {
  SolutionsAqueusesErreur, bilanConcentrations, bilanSymbolique, bilansEgaux, concentrationEauPure, concentrationH3O, concentrationInconnue, concentrationOH,
  courbeH3O, courbeOH, croisement, depuisCoefficientExposant, dilution, dissolution, etatDepuisPH, facteurDilution, geometrieEau, HCL_EAU, ionsPourMilliard, Ke,
  nature, notationScientifique, orientationCorrecte, orientationIdeale, orientationPreferentielle, particulesSymboliques, pH, pHNeutre, phApproche, pKe, texNombre, texteNombre,
} from "@/lib/solutionsAqueuses";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.abs(b));

describe("dissolution", () => {
  it("NaCl 0,02", () => {
    const r = dissolution("NaCl", 0.02);
    proche(r.ions[0].concentration, 0.02);
    proche(r.ions[1].concentration, 0.02);
  });
  it("CaCl2 0,02 : 0,02 / 0,04 / total 0,06", () => {
    const r = dissolution("CaCl2", 0.02);
    proche(r.ions.find((i) => i.ion === "Ca")!.concentration, 0.02);
    proche(r.ions.find((i) => i.ion === "Cl")!.concentration, 0.04);
    proche(r.totalIons, 0.06);
    expect(r.chargesPositives).toBeCloseTo(r.chargesNegatives, 12);
  });
  it("Na2SO4 0,02 : 0,04 / 0,02", () => {
    const r = dissolution("Na2SO4", 0.02);
    proche(r.ions.find((i) => i.ion === "Na")!.concentration, 0.04);
    proche(r.ions.find((i) => i.ion === "SO4")!.concentration, 0.02);
  });
  it("saccharose : aucun ion apporté, molécules = C", () => {
    const r = dissolution("saccharose", 0.02);
    expect(r.ions).toEqual([]);
    expect(r.totalIons).toBe(0);
    expect(r.moleculesNeutres).toBe(0.02);
  });
  it("défi CaCl2 0,025", () => proche(dissolution("CaCl2", 0.025).totalIons, 0.075));
  it("proportions symboliques", () => {
    expect(particulesSymboliques("CaCl2", 3)).toEqual([{ ion: "Ca", nombre: 3 }, { ion: "Cl", nombre: 6 }]);
    expect(particulesSymboliques("saccharose", 4)).toEqual([{ ion: "molecule", nombre: 4 }]);
  });
  it("entrées invalides", () => {
    expect(() => dissolution("NaCl", -1)).toThrow(SolutionsAqueusesErreur);
    expect(() => dissolution("NaCl", 0)).toThrow();
    expect(() => dissolution("NaCl", NaN)).toThrow();
    expect(() => particulesSymboliques("NaCl", 0)).toThrow();
  });
});

describe("hydratation", () => {
  it("orientations préférentielles", () => {
    expect(orientationPreferentielle("Na")).toBe("oxygene");
    expect(orientationPreferentielle("Ca")).toBe("oxygene");
    expect(orientationPreferentielle("Cl")).toBe("hydrogene");
    expect(orientationPreferentielle("SO4")).toBe("hydrogene");
  });
  it("géométrie 104,5°", () => {
    const g = geometrieEau(30);
    expect(g.angleMesure).toBeCloseTo(104.5, 6);
    expect(Math.hypot(g.H1.x, g.H1.y)).toBeCloseTo(1, 9);
  });
  it("validation de l'orientation", () => {
    expect(orientationCorrecte("Na", 0, 180)).toBe(true);
    expect(orientationCorrecte("Na", 0, 0)).toBe(false);
    expect(orientationCorrecte("Cl", 90, 90)).toBe(true);
    expect(orientationCorrecte("Cl", 90, 270)).toBe(false);
    expect(orientationIdeale("Na", 270)).toBe(90);
  });
});

describe("ionisation", () => {
  it("HCl + H2O → H3O+ + Cl- conserve atomes et charge", () => {
    expect(bilansEgaux(HCL_EAU.avant, HCL_EAU.apres)).toBe(true);
    expect(bilansEgaux(HCL_EAU.avant, { atomes: { H: 2, O: 1, Cl: 1 }, charge: 0 })).toBe(false);
  });
});

describe("électroneutralité", () => {
  it("Ca + 2 Cl", () => expect(bilanSymbolique({ Ca: 1, Cl: 2 }).neutre).toBe(true));
  it("3 Ca + 6 Cl", () => {
    const b = bilanSymbolique({ Ca: 3, Cl: 6 });
    expect([b.zPlus, b.zMoins, b.total]).toEqual([6, 6, 0]);
  });
  it("Al + 3 Cl", () => expect(bilanSymbolique({ Al: 1, Cl: 3 }).neutre).toBe(true));
  it("2 Na + 1 SO4", () => expect(bilanSymbolique({ Na: 2, SO4: 1 }).neutre).toBe(true));
  it("plus d'anions que de cations mais neutre", () => {
    const b = bilanSymbolique({ Ca: 1, Cl: 2 });
    expect(b.anions).toBeGreaterThan(b.cations);
    expect(b.neutre).toBe(true);
  });
  it("déséquilibres", () => {
    expect(bilanSymbolique({ Na: 1 }).total).toBe(1);
    expect(bilanSymbolique({ Ca: 1, Cl: 1 }).total).toBe(1);
    expect(bilanSymbolique({ Na: 1, SO4: 1 }).total).toBe(-1);
    expect(bilanSymbolique({ Al: 1, Cl: 2 }).neutre).toBe(false);
  });
  it("entiers uniquement", () => expect(() => bilanSymbolique({ Na: -1 })).toThrow());
  it("concentration inconnue : exemple 0,025", () => proche(concentrationInconnue({ Na: 0.02, Ca: 0.01, NO3: 0.015 }, "Cl"), 0.025));
  it("concentration inconnue négative refusée", () => expect(() => concentrationInconnue({ Na: 0.01, Cl: 0.05 }, "NO3")).toThrow(SolutionsAqueusesErreur));
  it("bilan des concentrations", () => {
    const b = bilanConcentrations({ Na: 0.02, Ca: 0.01, NO3: 0.015, Cl: 0.025 });
    expect(b.neutre).toBe(true);
    proche(b.positif, 0.04);
  });
  it("concentration négative refusée", () => expect(() => bilanConcentrations({ Na: -1 })).toThrow());
});

describe("eau, pH, température", () => {
  it("25 °C", () => {
    proche(concentrationEauPure(25), 1e-7);
    expect(pH(concentrationEauPure(25))).toBeCloseTo(7, 12);
  });
  it("pH 3, 7, 11", () => {
    proche(concentrationH3O(3), 1e-3);
    proche(concentrationOH(3), 1e-11);
    proche(concentrationH3O(7), 1e-7);
    proche(concentrationOH(7), 1e-7);
    proche(concentrationH3O(11), 1e-11);
    proche(concentrationOH(11), 1e-3);
  });
  it("pH décimaux, relation inverse et produit ionique", () => {
    for (const p of [1.3, 4.7, 6.8, 9.25, 12.9]) {
      const e = etatDepuisPH(p);
      expect(pH(e.h3o)).toBeCloseTo(p, 10);
      proche(e.produit, 1e-14, 1e-9);
      expect(e.pOH + e.pH).toBeCloseTo(14, 12);
    }
  });
  it("pH neutre 7,5 / 7 / 6,5", () => {
    expect([pHNeutre(0), pHNeutre(25), pHNeutre(60)]).toEqual([7.5, 7, 6.5]);
    expect([pKe(0), pKe(60)]).toEqual([15, 13]);
  });
  it("eau pure : [H3O+] = [OH-] à chaque température", () => {
    for (const T of [0, 25, 60] as const) {
      const c = concentrationEauPure(T);
      proche(c * c, Ke(T), 1e-12);
      expect(nature(pH(c), T)).toBe("neutre");
    }
  });
  it("60 °C : 3,16×10⁻⁷", () => proche(concentrationEauPure(60), 3.16227766e-7, 1e-8));
  it("classement du pH 6,8", () => {
    expect(nature(6.8, 0)).toBe("acide");
    expect(nature(6.8, 25)).toBe("acide");
    expect(nature(6.8, 60)).toBe("basique");
  });
  it("courbes et croisement en (7 ; −7)", () => {
    expect(courbeH3O(7)).toBe(-7);
    expect(courbeOH(7)).toBe(-7);
    expect(croisement(25)).toEqual({ pH: 7, y: -7 });
    expect(courbeOH(3)).toBe(-11);
  });
  it("rapport ions/eau ≈ 1,8×10⁻⁹", () => {
    expect(ionsPourMilliard(25)).toBeGreaterThan(1.7);
    expect(ionsPourMilliard(25)).toBeLessThan(1.9);
  });
  it("cas invalides", () => {
    expect(() => pKe(37)).toThrow(SolutionsAqueusesErreur);
    expect(() => pH(0)).toThrow();
    expect(() => pH(-1)).toThrow();
    expect(() => pH(NaN)).toThrow();
    expect(() => concentrationH3O(NaN)).toThrow();
    expect(() => nature(Infinity)).toThrow();
  });
});

describe("dilution", () => {
  it("pH 2,3 ×10 → 3,3", () => {
    const r = dilution(2.3, 10);
    expect(r.phFinal).toBeCloseTo(3.3, 5);
    expect(r.phApproche).toBeCloseTo(3.3, 12);
    expect(r.autoprotolyseNegligeable).toBe(true);
  });
  it("pH 5 ×1000 → 6,978", () => {
    const r = dilution(5, 1000);
    expect(r.phFinal).toBeCloseTo(6.978, 3);
    expect(r.phApproche).toBeCloseTo(8, 12);
    expect(r.autoprotolyseNegligeable).toBe(false);
  });
  it("F = 1 conserve le pH", () => {
    for (const p of [2.3, 3, 4, 5, 6]) expect(dilution(p, 1).phFinal).toBeCloseTo(p, 9);
  });
  it("pH croissant avec F, jamais ≥ 7, tend vers 7", () => {
    let prec = -1;
    for (const F of [1, 2, 5, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e9]) {
      const r = dilution(3, F);
      expect(r.phFinal).toBeGreaterThan(prec);
      expect(r.phFinal).toBeLessThan(7);
      prec = r.phFinal;
    }
    expect(7 - dilution(3, 1e9).phFinal).toBeLessThan(1e-3);
  });
  it("produit ionique, électroneutralité, positivité", () => {
    for (const p of [2.3, 5, 6])
      for (const F of [1, 10, 1e6]) {
        const r = dilution(p, F);
        proche(r.hFinal * r.ohFinal, 1e-14, 1e-9);
        proche(r.hFinal, r.concentrationFinale + r.ohFinal, 1e-9);
        expect(r.concentrationFinale).toBeGreaterThan(0);
        expect(r.ohFinal).toBeGreaterThan(0);
      }
  });
  it("approximation scolaire pH 2,3 : écart < 1e-6", () => {
    const r = dilution(2.3, 10);
    expect(Math.abs(r.phFinal - r.phApproche)).toBeLessThan(1e-6);
  });
  it("facteur et cas invalides", () => {
    expect(facteurDilution(10, 100)).toBe(10);
    expect(() => facteurDilution(0, 10)).toThrow();
    expect(() => facteurDilution(10, 5)).toThrow();
    expect(() => dilution(3, 0.5)).toThrow();
    expect(() => dilution(3, NaN)).toThrow();
    expect(() => phApproche(3, 0)).toThrow();
    expect(() => dilution(7.5, 10)).toThrow();
  });
});

describe("formatage", () => {
  it("notation scientifique", () => {
    expect(notationScientifique(5.01187e-3)).toEqual({ mantisse: 5.01, exposant: -3 });
    expect(notationScientifique(9.999e-4, 3)).toEqual({ mantisse: 1, exposant: -3 });
    expect(() => notationScientifique(0)).toThrow();
  });
  it("TeX et texte", () => {
    expect(texNombre(1e-7)).toBe("10^{-7}");
    expect(texNombre(3.16e-7)).toBe("3{,}16\\times10^{-7}");
    expect(texteNombre(2e-12, 2)).toBe("2 × 10⁻¹²");
    expect(texNombre(Infinity)).toBe("\\text{—}");
  });
  it("coefficient et exposant", () => {
    proche(depuisCoefficientExposant(2.5, -4), 2.5e-4);
    expect(() => depuisCoefficientExposant(0, 1)).toThrow();
    expect(() => depuisCoefficientExposant(-1, 1)).toThrow();
    expect(() => depuisCoefficientExposant(1, 1.5)).toThrow();
    expect(() => depuisCoefficientExposant(1, 400)).toThrow();
  });
});
