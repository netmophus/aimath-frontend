import { describe, expect, it } from "vitest";

import def, { calc6, type E6 } from "@/components/labo-solutions-chimie/exp/Exp06";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { C_MAX } from "@/lib/solutionsChimie/donnees";
import { defisTires, nb, saisieFr, verifierDefisCommuns, verifierStructure } from "./solutionsChimieFamille2Outils";

// Masses molaires recalculées à la main (g·mol⁻¹), indépendamment du moteur.
const M_TEX: Record<string, number> = {
  "\\mathrm{NaCl}": 23 + 35.5,
  "\\mathrm{KCl}": 39.1 + 35.5,
  "\\mathrm{CaCl_2}": 40.1 + 71,
  "\\mathrm{MgCl_2}": 24.3 + 71,
  "\\mathrm{Na_2SO_4}": 46 + 32.1 + 64,
  "\\mathrm{Mg(NO_3)_2}": 24.3 + 28 + 96,
  "\\mathrm{NaNO_3}": 23 + 14 + 48,
};
const lireMasse = (s: string) => { const r = /m=([0-9{},]+)\\ \\mathrm\{(mg|g)\}/.exec(s)!; return nb(r[1]) / (r[2] === "mg" ? 1000 : 1); };
const lireVolumeL = (s: string) => nb(/V=([0-9{},]+)\\ \\mathrm\{mL\}/.exec(s)![1]) / 1000;
const lireTex = (s: string) => /(\\mathrm\{[^$]+?\})(?=\$)/.exec(s)![1];

describe("Exp06 quantité de matière et concentration", () => {
  it("structure, guidées, étapes, textes", () => {
    verifierStructure(def, 6);
    for (const et of def.etapes) {
      const e = { ...def.defaut, ...et.etat } as E6;
      const r = calc6(e);
      for (const v of Object.values(r)) expect(Number.isFinite(v)).toBe(true);
    }
  });
  it("calcul : n = m/M, C = n/V, Cm = m/V", () => {
    const r = calc6({ ...def.defaut, compose: "NaCl", m: 5.85, V: 0.25 });
    expect(r.n).toBeCloseTo(5.85 / 58.5, 12);
    expect(r.C).toBeCloseTo(0.4, 12);
    expect(r.Cm).toBeCloseTo(23.4, 12);
    expect(r.Cm).toBeCloseTo(r.C * r.M, 9);
    expect(r.C).toBeLessThan(C_MAX);
  });
  it("manipulations des guidées atteignables et conséquences de la prédiction", () => {
    const [g1, g2, g3] = def.guidees;
    const d1 = { ...def.defaut, ...g1.depart } as E6, f1 = { ...d1, m: 11.7 };
    expect(g1.manipulee!(f1)).toBe(true);
    expect(calc6(f1).C / calc6(d1).C).toBeCloseTo(2, 9);
    const d2 = { ...def.defaut, ...g2.depart } as E6, f2 = { ...d2, V: 0.5 };
    expect(g2.manipulee!(f2)).toBe(true);
    expect(calc6(f2).C / calc6(d2).C).toBeCloseTo(0.5, 9);
    const d3 = { ...def.defaut, ...g3.depart } as E6, f3 = { ...d3, compose: "KCl" as const };
    expect(g3.manipulee!(f3)).toBe(true);
    expect(calc6(f3).C).toBeLessThan(calc6(d3).C);
    expect(calc6(f3).Cm).toBeCloseTo(calc6(d3).Cm, 12);
    expect(g1.prediction.choix[g1.prediction.bonne]).toBe("double");
    expect(g2.prediction.choix[g2.prediction.bonne]).toMatch(/divisée par 2/);
    expect(g3.prediction.choix[g3.prediction.bonne]).toBe("plus petite");
  });
  it("défis : textes, niveaux, indices, correction (200 graines)", () => verifierDefisCommuns(def));
  it("défi 1 : la bonne option est la bonne conversion ou la bonne relation", () => {
    const vus = new Set<string>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e06-d1") continue;
      vus.add(d.titre);
      const bonne = d.choix!.options[d.choix!.bonne];
      if (d.titre === "Convertir un volume") {
        const mL = nb(/V=([0-9{},]+)\\ \\mathrm\{mL\}/.exec(d.donnees[0])![1]);
        expect(nb(/\$([0-9{},]+)\\ /.exec(bonne)![1])).toBeCloseTo(mL / 1000, 9);
        expect(bonne).toMatch(/L\}\$$/);
      } else if (d.titre === "Convertir une masse") {
        const mg = nb(/m=([0-9{},]+)\\ \\mathrm\{mg\}/.exec(d.donnees[0])![1]);
        expect(nb(/\$([0-9{},]+)\\ /.exec(bonne)![1])).toBeCloseTo(mg / 1000, 9);
      } else expect(bonne).toBe("$C=\\dfrac{m}{M\\times V}$");
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      expect(verifierChoix(d, (d.choix!.bonne + 1) % d.choix!.options.length).etat).toBe("faux");
    }
    expect(vus.size).toBe(3);
  });
  it("défi 2 : attendu recalculé à la main depuis les données affichées", () => {
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e06-d2") continue;
      const M = M_TEX[lireTex(d.donnees[0])];
      expect(M).toBeGreaterThan(0);
      expect(Math.abs(nb(/M=([0-9{},]+)/.exec(d.donnees[3])![1]) - M)).toBeLessThan(0.051);
      const C = lireMasse(d.donnees[1]) / M / lireVolumeL(d.donnees[2]);
      expect(verifierNombre(d, saisieFr(C)).etat).toBe("juste");
      expect(verifierNombre(d, saisieFr(C * 1.2)).etat).toBe("faux");
      expect(verifierNombre(d, saisieFr(C * 1000)).message).toMatch(/volume/);
      expect(verifierNombre(d, saisieFr(C * 1000)).message).toMatch(/1000 fois trop grand/);
      expect(verifierNombre(d, saisieFr(C / 1000)).message).toMatch(/gardé le volume en mL/);
      expect(verifierNombre(d, "abc").etat).toBe("invalide");
    }
  });
  it("défi 3 : la bonne option correspond à la comparaison recalculée", () => {
    const titres = new Set<string>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e06-d3") continue;
      titres.add(d.titre);
      let Ca: number, Cb: number;
      if (d.titre.startsWith("Même masse")) {
        const [a, b] = [lireTex(d.donnees[0].replace(/^.*de (\$\\mathrm)/, "$1")), lireTex(d.donnees[1].replace(/^.*de (\$\\mathrm)/, "$1"))];
        Ca = lireMasse(d.donnees[0]) / M_TEX[a] / lireVolumeL(d.donnees[0]);
        Cb = lireMasse(d.donnees[1]) / M_TEX[b] / lireVolumeL(d.donnees[1]);
      } else {
        const M = M_TEX[lireTex(d.consigne)];
        Ca = lireMasse(d.donnees[0]) / M / lireVolumeL(d.donnees[0]);
        Cb = lireMasse(d.donnees[1]) / M / lireVolumeL(d.donnees[1]);
      }
      expect(Math.abs(Ca - Cb) / Math.max(Ca, Cb)).toBeGreaterThan(0.01);
      expect(verifierChoix(d, Ca > Cb ? 0 : 1).etat).toBe("juste");
      expect(verifierChoix(d, Ca > Cb ? 1 : 0).etat).toBe("faux");
      expect(verifierChoix(d, 2).etat).toBe("faux");
    }
    expect(titres.size).toBe(2);
  });
});
