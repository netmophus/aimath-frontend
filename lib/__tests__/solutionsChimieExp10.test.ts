import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp10";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { controlesCommuns } from "./solutionsChimieFam3Verif";

const EQUATION_ATTENDUE = "$2\\,\\mathrm{H_2O}_{(\\ell)} \\rightleftharpoons \\mathrm{H_3O^{+}}_{(\\mathrm{aq})} + \\mathrm{OH^{-}}_{(\\mathrm{aq})}$";
const VRAIES = [
  "À l'équilibre, la formation et la recombinaison des ions continuent toutes les deux : les concentrations restent constantes.",
  "Dans l'eau pure à 25 °C, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
  "L'eau pure contient très peu d'ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$, mais elle n'en est pas dépourvue.",
  "Un schéma de l'autoprotolyse n'est pas à l'échelle : il y a environ $5{,}55\\times10^{8}$ molécules d'eau pour un ion $\\mathrm{H_3O^+}$.",
];

describe("Exp 10 — autoprotolyse de l'eau", () => {
  it("structure, textes, KaTeX et 200 graines par défi", () => {
    controlesCommuns(def, 10);
  }, 60000);
  it("prédictions : la bonne réponse est celle du cours", () => {
    expect(def.guidees[0].prediction.choix[def.guidees[0].prediction.bonne]).toBe("4 avant, 4 après");
    expect(def.guidees[1].prediction.choix[def.guidees[1].prediction.bonne]).toMatch(/redonnent deux molécules d'eau/);
    expect(def.guidees[2].prediction.choix[def.guidees[2].prediction.bonne]).toMatch(/reste en moyenne constant/);
    expect(def.guidees[0].observation({ ...def.defaut, phase: 0.4 })).toMatch(/4 atomes H, 2 atomes O, charge 0/);
  });
  it("manipulations demandées", () => {
    expect(def.guidees[0].manipulee!({ ...def.defaut, lecture: false, phase: 0.4 })).toBe(true);
    expect(def.guidees[0].manipulee!(def.defaut)).toBe(false);
    expect(def.guidees[1].manipulee!({ ...def.defaut, vue: "inverse" })).toBe(true);
    expect(def.guidees[2].manipulee!({ ...def.defaut, vitesse: 2 })).toBe(true);
    expect(def.guidees[2].manipulee!(def.defaut)).toBe(false);
  });
  it("défi 1 : la bonne équation est l'unique équation exacte", () => {
    const g = def.defis[0];
    const textes = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRngLocal(s));
      const o = d.choix!.options;
      expect(o.filter((x) => x === EQUATION_ATTENDUE)).toHaveLength(1);
      expect(o[d.choix!.bonne]).toBe(EQUATION_ATTENDUE);
      expect(new Set(o).size).toBe(o.length);
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      expect(verifierChoix(d, (d.choix!.bonne + 1) % o.length).etat).toBe("faux");
      textes.add(o.join("|"));
    }
    expect(textes.size).toBeGreaterThan(5);
  });
  it("défi 2 : attendu recalculé à la main", () => {
    const g = def.defis[1];
    const vus = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRngLocal(s));
      let attendu: number;
      if (d.titre.includes("bécher")) {
        const V = Number(/V = (\d+)\$ mL/.exec(d.donnees[0])![1]);
        attendu = 1e-7 * (V / 1000);
        vus.add("A");
      } else if (d.titre.includes("récipient")) {
        const V = Number(/V = ([\d{},]+)\$ L/.exec(d.donnees[0])![1].replace("{,}", "."));
        attendu = 55.5 * V;
        vus.add("B");
      } else if (d.titre.includes("volume")) {
        const m = /= (\d(?:\{,\}\d)?)\\times10\^\{(-?\d+)\}/.exec(d.donnees[0])!;
        attendu = Number(m[1].replace("{,}", ".")) * 10 ** Number(m[2]) / 1e-7;
        vus.add("D");
      } else {
        attendu = 55.5 / 1e-7;
        vus.add("C");
      }
      expect(Math.abs(d.nombre!.attendu - attendu) / attendu).toBeLessThan(1e-9);
      const ecrit = String(attendu.toExponential(3)).replace(".", ",");
      expect(verifierNombre(d, ecrit).etat).toBe("juste");
      expect(verifierNombre(d, String(attendu * 3).replace(".", ",")).etat).toBe("faux");
      expect(verifierNombre(d, "abc").etat).toBe("invalide");
    }
    expect([...vus].sort()).toEqual(["A", "B", "C", "D"]);
  });
  it("défi 3 : l'affirmation exacte est dans la liste du cours, les autres non", () => {
    const g = def.defis[2];
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRngLocal(s));
      const o = d.choix!.options;
      expect(o).toHaveLength(4);
      expect(VRAIES).toContain(o[d.choix!.bonne]);
      expect(o.filter((x) => VRAIES.includes(x))).toHaveLength(1);
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
    }
  });
});

import { creerRng as creerRngLocal } from "@/lib/solutionsChimie/rng";
