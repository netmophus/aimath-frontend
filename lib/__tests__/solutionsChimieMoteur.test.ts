import { describe, expect, it } from "vitest";
import { COMPOSES, COMPOSES_IDS, IONS, IONS_ORDRE, KE, PKE, TEMPERATURES } from "@/lib/solutionsChimie/donnees";
import {
  ErreurLabo, bilan, bilanCharges, bornesH3O, concentration, concentrationComplement, concentrationEauPure, concentrationMassique,
  concentrationsEffectives, equationAutoprotolyse, equationDissolution, equationIonisationHCl, etatDepuisH3O, etatDepuisOH, etatDepuisPH,
  fr, h3oDepuisOH, h3oDepuisPH, Ke, masseMolaire, nature, natureAvecIncertitude, natureConcentrations, ohDepuisH3O, ohDepuisPH,
  pH, pHNeutre, phDepuisOH, pKe, quantite, rapportH3O, sci, texEquation, texSci, verifieKe,
} from "@/lib/solutionsChimie/chimie";
import { borner, lireNombre } from "@/lib/solutionsChimie/saisie";
import { creerRng, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import type { Defi } from "@/lib/solutionsChimie/types";

describe("données : source unique", () => {
  it("Ke et pKe du programme, cohérents entre eux", () => {
    expect(PKE).toEqual({ 0: 15, 25: 14, 60: 13 });
    for (const T of TEMPERATURES) expect(-Math.log10(KE[T])).toBeCloseTo(PKE[T], 12);
  });
  it("sept composés, neutres, avec des atomes cohérents avec les ions", () => {
    expect(COMPOSES_IDS).toHaveLength(7);
    for (const id of COMPOSES_IDS) {
      const c = COMPOSES[id];
      expect(c.cation.nu * IONS[c.cation.ion].z + c.anion.nu * IONS[c.anion.ion].z).toBe(0);
      const somme: Record<string, number> = {};
      for (const [ion, nu] of [[c.cation.ion, c.cation.nu], [c.anion.ion, c.anion.nu]] as const)
        for (const [a, n] of Object.entries(IONS[ion].atomes)) somme[a] = (somme[a] ?? 0) + (n as number) * nu;
      expect(somme).toEqual(c.atomes);
    }
  });
  it("neuf ions, charges attendues", () => {
    expect(IONS_ORDRE).toHaveLength(9);
    expect(IONS.Ca.z).toBe(2);
    expect(IONS.SO4.z).toBe(-2);
    expect(IONS.OH.z).toBe(-1);
  });
});

describe("masses molaires, quantités, concentrations", () => {
  it("masses molaires avec les masses atomiques du programme", () => {
    expect(masseMolaire("NaCl")).toBeCloseTo(58.5, 10);
    expect(masseMolaire("KCl")).toBeCloseTo(74.6, 10);
    expect(masseMolaire("CaCl2")).toBeCloseTo(111.1, 10);
    expect(masseMolaire("MgCl2")).toBeCloseTo(95.3, 10);
    expect(masseMolaire("Na2SO4")).toBeCloseTo(142.1, 10);
    expect(masseMolaire("MgNO32")).toBeCloseTo(148.3, 10);
    expect(masseMolaire("NaNO3")).toBeCloseTo(85.0, 10);
  });
  it("n = m/M, C = n/V, Cm = m/V", () => {
    const n = quantite(5.85, 58.5);
    expect(n).toBeCloseTo(0.1, 12);
    expect(concentration(n, 0.25)).toBeCloseTo(0.4, 12);
    expect(concentrationMassique(5.85, 0.25)).toBeCloseTo(23.4, 12);
  });
  it("refuse volume nul, masse négative, valeurs non finies", () => {
    expect(() => concentration(0.1, 0)).toThrow(ErreurLabo);
    expect(() => quantite(-1, 58.5)).toThrow(ErreurLabo);
    expect(() => quantite(Number.NaN, 58.5)).toThrow(ErreurLabo);
    expect(() => concentration(1, Number.POSITIVE_INFINITY * 0 + Number.POSITIVE_INFINITY)).not.toThrow(RangeError);
  });
  it("concentrations effectives : [Ca²⁺]=C, [Cl⁻]=2C, [Na⁺]=2C pour Na₂SO₄", () => {
    const ca = concentrationsEffectives("CaCl2", 0.01);
    expect(ca.find((x) => x.ion === "Ca")?.valeur).toBeCloseTo(0.01, 15);
    expect(ca.find((x) => x.ion === "Cl")?.valeur).toBeCloseTo(0.02, 15);
    const na = concentrationsEffectives("Na2SO4", 0.05);
    expect(na.find((x) => x.ion === "Na")?.valeur).toBeCloseTo(0.1, 15);
    expect(na.find((x) => x.ion === "SO4")?.valeur).toBeCloseTo(0.05, 15);
    expect(() => concentrationsEffectives("NaCl", -1)).toThrow(ErreurLabo);
  });
});

describe("équations et conservation", () => {
  it("dissolution : éléments et charge conservés pour les 7 composés", () => {
    for (const id of COMPOSES_IDS) {
      const b = bilan(equationDissolution(id));
      expect(b.elementsOk, id).toBe(true);
      expect(b.chargeOk, id).toBe(true);
    }
  });
  it("ionisation de HCl et autoprotolyse équilibrées", () => {
    expect(bilan(equationIonisationHCl()).ok).toBe(true);
    expect(bilan(equationAutoprotolyse()).ok).toBe(true);
  });
  it("détecte une équation fausse", () => {
    const e = equationDissolution("CaCl2");
    e.droite[1] = { ...e.droite[1], coef: 1 };
    const b = bilan(e);
    expect(b.elementsOk).toBe(false);
    expect(b.chargeOk).toBe(false);
  });
  it("écriture TeX", () => {
    expect(texEquation(equationDissolution("NaCl"))).toContain("\\longrightarrow");
    expect(texEquation(equationAutoprotolyse(), "<=>")).toContain("\\rightleftharpoons");
    expect(texEquation(equationDissolution("CaCl2"))).toContain("2\\mathrm{Cl^{-}}");
  });
});

describe("électroneutralité", () => {
  it("bilan équilibré, déséquilibré, vide", () => {
    expect(bilanCharges({ Ca: 0.01, Cl: 0.02 }).equilibre).toBe(true);
    const b = bilanCharges({ Na: 0.1, Cl: 0.05 });
    expect(b.equilibre).toBe(false);
    expect(b.ecart).toBeCloseTo(0.05, 12);
    expect(bilanCharges({}).equilibre).toBe(true);
  });
  it("Σ z_i [A_i] = 0 avec ions multichargés", () => {
    const b = bilanCharges({ Na: 0.02, Mg: 0.01, Cl: 0.01, SO4: 0.015, NO3: 0.01 });
    expect(b.positives).toBeCloseTo(0.04, 12);
    expect(b.negatives).toBeCloseTo(0.05, 12);
    expect(b.equilibre).toBe(false);
  });
  it("complément : concentration de l'ion manquant", () => {
    expect(concentrationComplement({ Na: 0.1, Ca: 0.02 }, "Cl")).toBeCloseTo(0.14, 12);
    expect(concentrationComplement({ Cl: 0.05 }, "SO4")).toBeNull();
    expect(concentrationComplement({ Na: 0.1 }, "Ca")).toBeNull();
    expect(concentrationComplement({ Cl: 0.04 }, "Ca")).toBeCloseTo(0.02, 12);
    expect(concentrationComplement({ Na: 0.1, Cl: 0.04 }, "SO4")).toBeCloseTo(0.03, 12);
  });
  it("refuse une concentration négative", () => {
    expect(() => bilanCharges({ Na: -1 })).toThrow(ErreurLabo);
  });
});

describe("Ke, pKe, pH et températures", () => {
  it("valeurs du programme et pH neutre", () => {
    expect(Ke(25)).toBe(1e-14);
    expect(pKe(0)).toBe(15);
    expect(pKe(60)).toBe(13);
    expect([0, 25, 60].map(pHNeutre)).toEqual([7.5, 7, 6.5]);
    expect(concentrationEauPure(25)).toBeCloseTo(1e-7, 20);
    expect(concentrationEauPure(0)).toBeCloseTo(Math.sqrt(1e-15), 20);
  });
  it("température non prise en charge : erreur claire, jamais NaN", () => {
    for (const T of [10, 37, -5, Number.NaN]) expect(() => Ke(T)).toThrow(ErreurLabo);
  });
  it("pH ↔ concentrations, aller-retour", () => {
    for (const T of TEMPERATURES) for (const v of [0.5, 3, 6.5, 7, 9.27, 12.8]) {
      const h = h3oDepuisPH(v), oh = ohDepuisPH(v, T);
      expect(verifieKe(h, oh, T)).toBe(true);
      expect(pH(h)).toBeCloseTo(v, 10);
      expect(phDepuisOH(oh, T)).toBeCloseTo(v, 10);
      expect(ohDepuisH3O(h, T) / oh).toBeCloseTo(1, 10);
      expect(h3oDepuisOH(oh, T) / h).toBeCloseTo(1, 10);
    }
  });
  it("pH négatif ou > 14 accepté (0–14 n'est pas une limite)", () => {
    expect(h3oDepuisPH(-0.3)).toBeCloseTo(1.995, 3);
    expect(etatDepuisPH(14.5, 25).nature).toBe("basique");
  });
  it("logarithme : concentration nulle ou négative refusée", () => {
    for (const x of [0, -1e-7, Number.NaN]) expect(() => pH(x)).toThrow(ErreurLabo);
    expect(() => phDepuisOH(0, 25)).toThrow(ErreurLabo);
    expect(() => ohDepuisH3O(0, 25)).toThrow(ErreurLabo);
  });
  it("nature : même pH, classification différente selon T", () => {
    expect(nature(6.8, 25)).toBe("acide");
    expect(nature(6.8, 60)).toBe("basique");
    expect(nature(7, 25)).toBe("neutre");
    expect(nature(7.5, 0)).toBe("neutre");
    expect(nature(6.5, 60)).toBe("neutre");
    expect(nature(7, 0)).toBe("acide");
  });
  it("natureConcentrations cohérente avec le pH", () => {
    expect(natureConcentrations(1e-7, 1e-7)).toBe("neutre");
    expect(natureConcentrations(1e-5, 1e-9)).toBe("acide");
    expect(natureConcentrations(1e-9, 1e-5)).toBe("basique");
  });
  it("rapports de concentrations (jamais « deux fois plus acide »)", () => {
    expect(rapportH3O(3, 5)).toBeCloseTo(100, 8);
    expect(rapportH3O(5, 3)).toBeCloseTo(0.01, 12);
  });
  it("états complets depuis pH, H3O+, OH-", () => {
    const e = etatDepuisH3O(1e-3, 25);
    expect(e.pH).toBeCloseTo(3, 12);
    expect(e.oh).toBeCloseTo(1e-11, 20);
    expect(e.nature).toBe("acide");
    expect(etatDepuisOH(1e-3, 25).pH).toBeCloseTo(11, 12);
    expect(etatDepuisPH(6.5, 60).nature).toBe("neutre");
  });
});

describe("incertitudes", () => {
  it("ΔpH = 0,1 : −20,6 %, +25,9 %, ≈ 23 %", () => {
    const b = bornesH3O(6.8, 0.1);
    expect(b.relMin * 100).toBeCloseTo(-20.567, 2);
    expect(b.relMax * 100).toBeCloseTo(25.893, 2);
    expect(b.approx * 100).toBeCloseTo(23.03, 2);
    expect(b.min).toBeLessThan(b.nominal);
    expect(b.max).toBeGreaterThan(b.nominal);
    expect(b.max / b.nominal - 1).toBeCloseTo(b.relMax, 12);
  });
  it("asymétrie : |relMax| > |relMin| pour ΔpH > 0, nul pour ΔpH = 0", () => {
    const b = bornesH3O(5, 0.3);
    expect(b.relMax).toBeGreaterThan(-b.relMin);
    const z = bornesH3O(5, 0);
    expect(z.relMin).toBe(0);
    expect(z.relMax).toBe(0);
    expect(() => bornesH3O(5, -0.1)).toThrow(ErreurLabo);
  });
  it("classification sûre ou incertaine", () => {
    expect(natureAvecIncertitude(6.8, 0.1, 25)).toBe("acide");
    expect(natureAvecIncertitude(6.95, 0.1, 25)).toBe("incertaine");
    expect(natureAvecIncertitude(6.8, 0.1, 60)).toBe("basique");
    expect(natureAvecIncertitude(7.5, 0.05, 0)).toBe("incertaine");
  });
});

describe("mise en forme", () => {
  it("virgule décimale, notation scientifique", () => {
    expect(fr(0.1234, 2)).toBe("0,12");
    expect(fr(Number.NaN)).toBe("—");
    expect(sci(4.2e-3)).toBe("4,2×10⁻³");
    expect(sci(1e-7, 1)).toBe("1×10⁻⁷");
    expect(sci(0)).toBe("0");
    expect(texSci(3.16e-8)).toBe("3{,}2\\times10^{-8}");
    expect(sci(Number.POSITIVE_INFINITY)).toBe("—");
  });
});

describe("saisies", () => {
  it("virgule, point, notation scientifique, espaces", () => {
    expect(lireNombre("0,25")).toEqual({ ok: true, valeur: 0.25 });
    expect(lireNombre(" 2,5e-3 ")).toEqual({ ok: true, valeur: 0.0025 });
    expect(lireNombre("1,5×10^-3")).toEqual({ ok: true, valeur: 0.0015 });
    expect(lireNombre("1,5 x 10-3")).toEqual({ ok: true, valeur: 0.0015 });
    expect(lireNombre("−3,2")).toEqual({ ok: true, valeur: -3.2 });
  });
  it("chaînes incorrectes, vides, trop grandes", () => {
    for (const s of ["", "abc", "1,2,3", "1e999", "--1", "NaN", "Infinity", "12 mol"]) expect(lireNombre(s).ok, s).toBe(false);
  });
  it("domaines", () => {
    expect(lireNombre("0", { strictementPositif: true }).ok).toBe(false);
    expect(lireNombre("-1", { min: 0 }).ok).toBe(false);
    expect(lireNombre("10", { max: 5 }).ok).toBe(false);
    expect(lireNombre("3", { min: 0, max: 5 }).ok).toBe(true);
  });
  it("borner n'émet jamais NaN", () => {
    expect(borner(Number.NaN, 0, 1, 0.5)).toBe(0.5);
    expect(borner(9, 0, 1)).toBe(1);
    expect(borner(-9, 0, 1)).toBe(0);
  });
});

describe("tirage reproductible et vérification des défis", () => {
  it("même graine ⇒ même suite ; valeurs dans [0 ; 1[", () => {
    const a = creerRng(42), b = creerRng(42);
    for (let i = 0; i < 50; i++) { const x = a(); expect(x).toBe(b()); expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1); }
    const r = creerRng(7);
    for (let i = 0; i < 200; i++) { const k = entier(r, 3, 6); expect(k).toBeGreaterThanOrEqual(3); expect(k).toBeLessThanOrEqual(6); }
    const g = creerRng(9);
    for (let i = 0; i < 200; i++) { const v = surGrille(g, 2, 12, 0.5); expect(v).toBeGreaterThanOrEqual(2); expect(v).toBeLessThanOrEqual(12); expect((v * 2) % 1).toBe(0); }
  });
  const defi: Defi<{ x: number }> = {
    id: "t", niveau: "application", titre: "t", consigne: "c", donnees: [], saisie: "nombre",
    nombre: { attendu: 1e-3, tolRel: 0.02 }, indices: [], correction: "", erreursTypiques: [{ valeur: 1e-11, message: "Tu as donné [OH⁻]." }],
  };
  it("nombre : juste dans la tolérance, faux, invalide, erreur typique", () => {
    expect(verifierNombre(defi, "1,01e-3").etat).toBe("juste");
    expect(verifierNombre(defi, "0,001").etat).toBe("juste");
    expect(verifierNombre(defi, "0,0011").etat).toBe("faux");
    expect(verifierNombre(defi, "abc").etat).toBe("invalide");
    expect(verifierNombre(defi, "").etat).toBe("invalide");
    expect(verifierNombre(defi, "1e-11").message).toContain("[OH⁻]");
  });
  it("choix et état", () => {
    const c: Defi<{ x: number }> = { ...defi, saisie: "choix", choix: { options: ["a", "b", "c"], bonne: 1 } };
    expect(verifierChoix(c, 1).etat).toBe("juste");
    expect(verifierChoix(c, 0).etat).toBe("faux");
    expect(verifierChoix(c, null).etat).toBe("invalide");
    expect(verifierChoix(c, 9).etat).toBe("invalide");
    const e: Defi<{ x: number }> = { ...defi, saisie: "etat", etat: { cible: (s) => Math.abs(s.x - 3) < 0.1 } };
    expect(verifierEtat(e, { x: 3.05 }).etat).toBe("juste");
    expect(verifierEtat(e, { x: 4 }).etat).toBe("faux");
  });
});
