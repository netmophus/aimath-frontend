import { describe, expect, it } from "vitest";

import def, { AFFIRMATIONS9, LAMPE, niveau9, type E9 } from "@/components/labo-solutions-chimie/exp/Exp09";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { defisTires, nb, saisieFr, verifierDefisCommuns, verifierStructure } from "./solutionsChimieFamille2Outils";

// Nombre d'ions libérés par unité de formule, recopié à la main.
const NU_TOTAL: Record<string, number> = {
  "\\mathrm{NaCl}": 2, "\\mathrm{KCl}": 2, "\\mathrm{CaCl_2}": 3, "\\mathrm{MgCl_2}": 3, "\\mathrm{Na_2SO_4}": 3, "\\mathrm{Mg(NO_3)_2}": 3, "\\mathrm{NaNO_3}": 2,
};
const VRAI: Record<string, boolean> = {
  "rigoureusement nulle": false,
  "porteurs de charge sont des ions mobiles": true,
  "contient des ions provenant du sucre": false,
  "la plus riche en ions mobiles conduit le mieux": true,
  "courant du secteur": false,
  "ne contient aucun ion": false,
  "conduisent forcément de la même façon": false,
};

describe("Exp09 conductivité qualitative", () => {
  it("structure, guidées, étapes, textes", () => {
    verifierStructure(def, 9);
    for (const et of def.etapes) {
      const e = { ...def.defaut, ...et.etat } as E9;
      expect(LAMPE[niveau9(e)]).toBeTruthy();
    }
  });
  it("niveaux qualitatifs : circuit ouvert, eau pure, eau sucrée, croissance avec C", () => {
    const base: E9 = { sol: "ionique", compose: "NaCl", c: 0.1, circuit: true };
    expect(niveau9({ ...base, circuit: false })).toBe(0);
    expect(niveau9({ ...base, sol: "pure" })).toBe(0);
    expect(niveau9({ ...base, sol: "sucre" })).toBe(0);
    const n = [0.01, 0.05, 0.2, 0.8].map((c) => niveau9({ ...base, c }));
    expect(n).toEqual([1, 2, 3, 4]);
  });
  it("guidées : manipulations atteignables et prédictions", () => {
    const [g1, g2, g3] = def.guidees;
    expect(g1.manipulee!({ sol: "ionique", compose: "NaCl", c: 0.1, circuit: true })).toBe(true);
    expect(g1.prediction.choix[g1.prediction.bonne]).toMatch(/nettement/);
    expect(g2.manipulee!({ sol: "sucre", compose: "NaCl", c: 0.1, circuit: true })).toBe(true);
    expect(niveau9({ sol: "sucre", compose: "NaCl", c: 0.1, circuit: true })).toBe(0);
    expect(g2.prediction.choix[g2.prediction.bonne]).toMatch(/éteinte/);
    const f3: E9 = { sol: "ionique", compose: "NaCl", c: 0.5, circuit: true };
    expect(g3.manipulee!(f3)).toBe(true);
    expect(niveau9(f3)).toBeGreaterThan(niveau9({ ...f3, c: 0.01 }));
  });
  it("défis : textes, niveaux, indices, correction (200 graines)", () => verifierDefisCommuns(def));
  it("défi 1 : lampe nettement allumée seulement pour une solution ionique", () => {
    const vus = new Set<number>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e09-d1") continue;
      const l = d.donnees[0];
      const allume = !/eau distillée|eau sucrée/.test(l);
      vus.add(allume ? 1 : 0);
      expect(d.choix!.options[allume ? 0 : 1]).toMatch(allume ? /nettement/ : /éteinte/);
      expect(verifierChoix(d, allume ? 0 : 1).etat).toBe("juste");
      expect(verifierChoix(d, allume ? 1 : 0).etat).toBe("faux");
    }
    expect(vus.size).toBe(2);
  });
  it("défi 2 : concentration totale des ions = (ν₊ + ν₋) × C", () => {
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e09-d2") continue;
      const tex = /(\\mathrm\{[^$]+?\})(?=\$)/.exec(d.donnees[0])![1];
      const C = nb(/C=([0-9{},]+)/.exec(d.donnees[1])![1]);
      const attendu = NU_TOTAL[tex] * C;
      expect(verifierNombre(d, saisieFr(attendu)).etat).toBe("juste");
      expect(verifierNombre(d, saisieFr(C)).message).toMatch(/Tu as donné/);
      expect(verifierNombre(d, saisieFr(attendu * 1.4)).etat).toBe("faux");
    }
  });
  it("défi 3 : vérité de chaque affirmation (table indépendante)", () => {
    const vus = new Set<string>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e09-d3") continue;
      const cle = Object.keys(VRAI).find((k) => d.donnees[0].includes(k));
      expect(cle, d.donnees[0]).toBeTruthy();
      vus.add(cle!);
      const vrai = VRAI[cle!];
      expect(verifierChoix(d, vrai ? 0 : 1).etat).toBe("juste");
      expect(verifierChoix(d, vrai ? 1 : 0).etat).toBe("faux");
    }
    expect(vus.size).toBe(AFFIRMATIONS9.length);
  });
});
