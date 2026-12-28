import { describe, expect, it } from "vitest";

import def, { ligne7, type E7 } from "@/components/labo-solutions-chimie/exp/Exp07";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { defisTires, nb, saisieFr, verifierDefisCommuns, verifierStructure } from "./solutionsChimieFamille2Outils";

// Stœchiométrie recopiée à la main (équations de dissolution du cours).
const STO: Record<string, Record<string, number>> = {
  "\\mathrm{NaCl}": { Na: 1, Cl: 1 },
  "\\mathrm{KCl}": { K: 1, Cl: 1 },
  "\\mathrm{CaCl_2}": { Ca: 1, Cl: 2 },
  "\\mathrm{MgCl_2}": { Mg: 1, Cl: 2 },
  "\\mathrm{Na_2SO_4}": { Na: 2, SO4: 1 },
  "\\mathrm{Mg(NO_3)_2}": { Mg: 1, NO3: 2 },
  "\\mathrm{NaNO_3}": { Na: 1, NO3: 1 },
};
const ION_TEX: Record<string, string> = {
  "\\mathrm{Na^{+}}": "Na", "\\mathrm{K^{+}}": "K", "\\mathrm{Ca^{2+}}": "Ca", "\\mathrm{Mg^{2+}}": "Mg",
  "\\mathrm{Cl^{-}}": "Cl", "\\mathrm{NO_3^{-}}": "NO3", "\\mathrm{SO_4^{2-}}": "SO4",
};
const premierTex = (s: string) => /(\\mathrm\{[^$]+?\})(?=\$)/.exec(s)![1];
const lireC = (s: string) => nb(/C=([0-9{},]+)/.exec(s)![1]);

describe("Exp07 concentrations effectives", () => {
  it("structure, guidées, étapes, textes", () => {
    verifierStructure(def, 7);
    for (const et of def.etapes) {
      const e = { ...def.defaut, ...et.etat } as E7;
      for (const id of e.ids) expect(Number.isFinite(ligne7(id, e.c).total)).toBe(true);
    }
  });
  it("concentrations effectives et électroneutralité par composé", () => {
    const r = ligne7("CaCl2", 0.1);
    expect(r.cat.valeur).toBeCloseTo(0.1, 12);
    expect(r.an.valeur).toBeCloseTo(0.2, 12);
    expect(r.total).toBeCloseTo(0.3, 12);
    for (const id of ["NaCl", "KCl", "CaCl2", "MgCl2", "Na2SO4", "MgNO32", "NaNO3"] as const) expect(ligne7(id, 0.37).equilibre).toBe(true);
  });
  it("guidées : manipulations atteignables et prédictions", () => {
    const [g1, g2, g3] = def.guidees;
    expect(g1.manipulee!({ ids: ["CaCl2"], c: 0.2 })).toBe(true);
    expect(2 * 0.2).toBeCloseTo(0.4, 12);
    expect(g1.prediction.choix[g1.prediction.bonne]).toContain("0{,}40");
    expect(g2.manipulee!({ ids: ["NaCl", "Na2SO4"], c: 0.1 })).toBe(true);
    expect(ligne7("Na2SO4", 0.1).cat.valeur).toBeGreaterThan(ligne7("NaCl", 0.1).cat.valeur);
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("Na_2SO_4");
    expect(g3.manipulee!({ ids: ["MgNO32"], c: 0.3 })).toBe(true);
    expect(ligne7("MgNO32", 0.3).total).toBeCloseTo(0.9, 12);
    expect(g3.prediction.choix[g3.prediction.bonne]).toContain("0{,}90");
  });
  it("défis : textes, niveaux, indices, correction (200 graines)", () => verifierDefisCommuns(def));
  it("défi 1 (réglage) : seuls les composés à anion double, un seul sélectionné, avec la bonne C", () => {
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e07-d1") continue;
      const cible = lireC(d.consigne);
      const e = (ids: E7["ids"], c: number) => ({ ids, c }) as E7;
      for (const id of ["CaCl2", "MgCl2", "MgNO32"] as const) expect(verifierEtat(d, e([id], cible)).etat).toBe("juste");
      for (const id of ["NaCl", "KCl", "Na2SO4", "NaNO3"] as const) expect(verifierEtat(d, e([id], cible)).etat).toBe("faux");
      expect(verifierEtat(d, e(["CaCl2", "MgCl2"], cible)).etat).toBe("faux");
      expect(verifierEtat(d, e(["CaCl2"], cible + 0.05)).etat).toBe("faux");
      expect(d.etat!.depart).toBeTruthy();
    }
  });
  it("défi 2 : attendu = ν × C recalculé depuis la stœchiométrie du cours", () => {
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e07-d2") continue;
      const sto = STO[premierTex(d.donnees[0])];
      const ion = ION_TEX[premierTex(d.consigne.replace("[", "$").replace("]", "$"))];
      expect(sto[ion]).toBeGreaterThan(0);
      const attendu = sto[ion] * lireC(d.donnees[1]);
      expect(verifierNombre(d, saisieFr(attendu)).etat).toBe("juste");
      expect(verifierNombre(d, saisieFr(attendu * 1.3)).etat).toBe("faux");
      if (sto[ion] > 1) expect(verifierNombre(d, saisieFr(lireC(d.donnees[1]))).message).toMatch(/unité de formule/);
    }
  });
  it("défi 3 : rapport des coefficients", () => {
    const vus = new Set<number>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e07-d3") continue;
      const a = STO[premierTex(d.donnees[0])], b = STO[premierTex(d.donnees[1])];
      const ion = ION_TEX[/\[(.+?)\]_B/.exec(d.consigne)![1]];
      const r = b[ion] / a[ion];
      vus.add(r);
      const idx = r === 0.5 ? 0 : r === 1 ? 1 : 2;
      expect(verifierChoix(d, idx).etat).toBe("juste");
      expect(verifierChoix(d, (idx + 1) % 3).etat).toBe("faux");
      expect(d.choix!.options[idx]).toBe(r === 0.5 ? "$\\dfrac{1}{2}$" : `$${r}$`);
    }
    expect(vus.size).toBeGreaterThanOrEqual(2);
  });
});
