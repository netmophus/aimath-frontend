import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp12";
import { etat12 } from "@/components/labo-solutions-chimie/exp/12/donnees";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { controlesCommuns } from "./solutionsChimieFam3Verif";

// Valeurs du programme recopiées à la main (source indépendante du moteur).
const PKE: Record<number, number> = { 0: 15, 25: 14, 60: 13 };
const PHN: Record<number, number> = { 0: 7.5, 25: 7, 60: 6.5 };
const nature = (pH: number, T: number) => (Math.abs(pH - PHN[T]) < 1e-9 ? "neutre" : pH < PHN[T] ? "acide" : "basique");
const nombreFr = (s: string) => Number(s.replace("{,}", ".").replace(",", "."));

describe("Exp 12 — influence de la température", () => {
  it("structure, textes, KaTeX et 200 graines par défi", () => {
    controlesCommuns(def, 12);
  }, 60000);

  it("état : valeurs du programme, jamais NaN", () => {
    for (const T of [0, 25, 60] as const) {
      const s = etat12({ T, pHtest: 7 });
      expect(s.pKe).toBe(PKE[T]);
      expect(s.phN).toBe(PHN[T]);
      expect(Math.abs(s.c - 10 ** (-PKE[T] / 2)) / s.c).toBeLessThan(1e-9);
      expect(Math.abs(s.Ke - 10 ** -PKE[T]) / s.Ke).toBeLessThan(1e-9);
      for (const v of Object.values(s)) if (typeof v === "number") expect(Number.isFinite(v)).toBe(true);
    }
    expect(etat12({ T: 60, pHtest: 7 }).nature).toBe("basique");
    expect(etat12({ T: 25, pHtest: 7 }).nature).toBe("neutre");
    expect(etat12({ T: 0, pHtest: 7 }).nature).toBe("acide");
    expect(etat12({ T: 60, pHtest: 7 }).rapport25).toBeCloseTo(Math.sqrt(10), 9);
  });

  it("prédictions et manipulations", () => {
    const [g1, g2, g3] = def.guidees;
    expect(g1.prediction.choix[g1.prediction.bonne]).toBe("$10^{-7}$ mol·L⁻¹");
    expect(Math.sqrt(1e-14)).toBeCloseTo(1e-7, 20);
    expect(g2.prediction.choix[g2.prediction.bonne]).toMatch(/augmente/);
    expect(Math.sqrt(1e-13)).toBeGreaterThan(Math.sqrt(1e-14));
    expect(g3.prediction.choix[g3.prediction.bonne]).toBe("basique");
    expect(nature(7, 60)).toBe("basique");
    expect(g1.manipulee!({ T: 25, pHtest: 7 })).toBe(true);
    expect(g1.manipulee!({ T: 0, pHtest: 7 })).toBe(false);
    expect(g2.manipulee!({ T: 60, pHtest: 7 })).toBe(true);
    expect(g2.manipulee!({ T: 25, pHtest: 7 })).toBe(false);
    expect(g3.manipulee!({ T: 60, pHtest: 7 })).toBe(true);
    expect(g3.manipulee!({ T: 60, pHtest: 6.5 })).toBe(false);
    expect(g2.observation({ T: 60, pHtest: 7 })).toMatch(/3,16? fois|3,2 fois/);
  });

  it("défi 1 : bonne option vérifiée indépendamment", () => {
    const g = def.defis[0];
    const types = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRng(s));
      const T = Number(/(\d+) °C/.exec(d.donnees[0])![1]);
      const o = d.choix!.options;
      expect(new Set(o).size).toBe(4);
      const texte = o[d.choix!.bonne];
      if (d.titre.includes("pH de l'eau pure")) {
        types.add("pH");
        expect(nombreFr(texte.replace(/\$/g, ""))).toBe(PHN[T]);
      } else {
        types.add("Ke");
        expect(texte).toBe(`$10^{-${PKE[T]}}$`);
      }
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      expect(verifierChoix(d, (d.choix!.bonne + 1) % 4).etat).toBe("faux");
    }
    expect([...types].sort()).toEqual(["Ke", "pH"]);
  });

  it("défi 2 : attendu recalculé à la main", () => {
    const g = def.defis[1];
    const types = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRng(s));
      const T = Number(/(\d+) °C/.exec(d.donnees[0])![1]);
      const ke = 10 ** -Number(/10\^\{-(\d+)\}/.exec(d.donnees[1])![1]);
      expect(ke).toBeCloseTo(10 ** -PKE[T], 30);
      const attendu = d.titre.includes("Concentration") ? Math.sqrt(10 ** -PKE[T]) : PKE[T] / 2;
      types.add(d.titre.includes("Concentration") ? "c" : "pH");
      expect(Math.abs(d.nombre!.attendu - attendu) / attendu).toBeLessThan(1e-9);
      expect(verifierNombre(d, attendu.toExponential(3).replace(".", ",")).etat).toBe("juste");
      expect(verifierNombre(d, String(attendu * 2)).etat).toBe("faux");
      expect(verifierNombre(d, "x").etat).toBe("invalide");
      // erreur typique : donner Ke (ou pKe)
      const e = verifierNombre(d, String(d.titre.includes("Concentration") ? 10 ** -PKE[T] : PKE[T]));
      expect(e.etat).toBe("faux");
      expect(e.message).toMatch(/Tu as donné/);
    }
    expect([...types].sort()).toEqual(["c", "pH"]);
  });

  it("défi 3 : classement à deux températures", () => {
    const g = def.defis[2];
    const vus = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRng(s));
      const pH = nombreFr(/pH = ([\d,]+)/.exec(d.donnees[0])![1]);
      const m = /(\d+) °C et (\d+) °C/.exec(d.donnees[1])!;
      const T1 = Number(m[1]), T2 = Number(m[2]);
      const attendu = `À ${T1} °C : ${nature(pH, T1)} ; à ${T2} °C : ${nature(pH, T2)}`;
      const o = d.choix!.options;
      expect(new Set(o).size).toBe(4);
      expect(o[d.choix!.bonne]).toBe(attendu);
      expect(o.filter((x) => x === attendu)).toHaveLength(1);
      vus.add(attendu.replace(/\d+ °C/g, "T"));
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
    }
    expect(vus.size).toBeGreaterThan(2);
  });
});
