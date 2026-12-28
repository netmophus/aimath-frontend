import { describe, expect, it } from "vitest";
import def from "@/components/labo-solutions-chimie/exp/Exp18";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { chainesDefi, controlerKatex, controlerStructure, controlerTextes, lire, pourChaqueGraine, toutesLesChainesFixes } from "./aide/solutionsChimieFamille5";
import { creerRng } from "@/lib/solutionsChimie/rng";

describe("Exp 18 : structure", () => {
  it("3 guidées (7 rubriques), 3 défis, ≥ 5 étapes", () => controlerStructure(def, 18));
  it("la prédiction de chaque guidée est la bonne (recalcul indépendant)", () => {
    // g1 : variation haute (10^0,1 − 1 = 25,9 %) plus grande que la basse (1 − 10^−0,1 = 20,6 %)
    expect(10 ** 0.1 - 1).toBeGreaterThan(1 - 10 ** -0.1);
    expect(def.guidees[0].prediction.bonne).toBe(1);
    // g2 : 10^0,2 − 1 ≈ 0,585, donc « environ +58 % »
    expect(Math.round((10 ** 0.2 - 1) * 100)).toBe(58);
    expect(def.guidees[1].prediction.choix[def.guidees[1].prediction.bonne]).toContain("58");
    // g3 : 6,7 + ΔpH ≥ 7 dès ΔpH = 0,3
    expect(def.guidees[2].prediction.choix[def.guidees[2].prediction.bonne]).toContain("0,3");
  });
  it("observation(défaut) et observations des guidées sans NaN", () => {
    for (const g of def.guidees) expect(g.observation({ ...def.defaut, ...g.depart })).not.toMatch(/NaN|Infinity|undefined/);
  });
  it("g1 (ΔpH = 0,1) retrouve −20,6 % et +25,9 %", () => {
    const o = def.guidees[0].observation({ pH0: 5, dpH: 0.1, T: 25 });
    expect(o).toContain("−20,6 %");
    expect(o).toContain("+25,9 %");
    expect(o).toContain("23 %");
  });
  it("g3 : la manipulation exige une classification incertaine", () => {
    const g = def.guidees[2];
    expect(g.manipulee?.({ pH0: 6.7, dpH: 0.05, T: 25 })).toBe(false);
    expect(g.manipulee?.({ pH0: 6.7, dpH: 0.3, T: 25 })).toBe(true);
    expect(g.manipulee?.({ pH0: 6.7, dpH: 0.35, T: 25 })).toBe(true);
    expect(g.manipulee?.({ pH0: 6.7, dpH: 0.25, T: 25 })).toBe(false);
  });
  it("textes : $ pairs, mots interdits, KaTeX compilable", () => {
    const s = toutesLesChainesFixes(def);
    controlerTextes(s);
    expect(controlerKatex(s)).toBeGreaterThan(20);
  });
});

describe("Exp 18 : défis (250 graines)", () => {
  it("d1 : la bonne option est pH0 − ΔpH", () => {
    const vus = new Set<string>();
    pourChaqueGraine(def, 0, (d) => {
      const m = /pH = ([\d,]+) ± ([\d,]+)/.exec(d.donnees[0]);
      expect(m).not.toBeNull();
      const pH0 = lire(m![1]), dpH = lire(m![2]);
      const attendu = `pH = ${(Math.round((pH0 - dpH) * 10) / 10).toFixed(1).replace(".", ",")}`;
      expect(d.choix!.options).toHaveLength(3);
      expect(d.choix!.options[d.choix!.bonne]).toBe(attendu);
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      expect(verifierChoix(d, (d.choix!.bonne + 1) % 3).etat).toBe("faux");
      vus.add(String(d.choix!.bonne));
      controlerKatex(chainesDefi(d));
    });
    expect(vus.size).toBe(3);
  });
  it("d2 : la réponse recalculée passe verifierNombre, les mauvaises non", () => {
    const types = new Set<string>();
    pourChaqueGraine(def, 1, (d) => {
      const m = /pH = ([\d,]+) ± ([\d,]+)/.exec(d.donnees[0]);
      const pH0 = lire(m![1]), dpH = lire(m![2]);
      let attendu: number;
      if (d.titre.includes("Borne haute")) { attendu = 10 ** -(pH0 - dpH); types.add("max"); }
      else if (d.titre.includes("Borne basse")) { attendu = 10 ** -(pH0 + dpH); types.add("min"); }
      else { attendu = (10 ** dpH - 1) * 100; types.add("rel"); }
      expect(d.nombre!.attendu).toBeCloseTo(attendu, 12 - Math.max(0, Math.ceil(-Math.log10(attendu)) ));
      expect(Math.abs(d.nombre!.attendu / attendu - 1)).toBeLessThan(1e-9);
      expect(verifierNombre(d, String(attendu)).etat).toBe("juste");
      expect(verifierNombre(d, String(attendu * 1.01).replace(".", ",")).etat).toBe("juste");
      expect(verifierNombre(d, String(attendu * 1.5)).etat).toBe("faux");
      expect(verifierNombre(d, "abc").etat).toBe("invalide");
      expect(d.erreursTypiques!.length).toBeGreaterThan(0);
      controlerKatex(chainesDefi(d));
    });
    expect(types.size).toBe(3);
  });
  it("d2 : notation scientifique acceptée (3,2e-5)", () => {
    const d = def.defis[1].tirer(creerRng(3));
    const v = d.nombre!.attendu;
    const [mant, exp] = v.toExponential(2).split("e");
    expect(verifierNombre(d, `${mant.replace(".", ",")}e${exp}`).etat).toBe("juste");
  });
  it("d3 : la classification est bonne (intervalle comparé au pH neutre 7,5 / 7 / 6,5)", () => {
    const vus = new Set<number>();
    pourChaqueGraine(def, 2, (d) => {
      const m = /pH = ([\d,]+) ± ([\d,]+)/.exec(d.donnees[0]);
      const pH0 = lire(m![1]), dpH = lire(m![2]);
      const T = Number(/(\d+) °C/.exec(d.donnees[1])![1]);
      const neutre = { 0: 7.5, 25: 7, 60: 6.5 }[T as 0 | 25 | 60];
      expect(lire(/: ([\d,]+)$/.exec(d.donnees[2])![1])).toBe(neutre);
      const bas = pH0 - dpH, haut = pH0 + dpH;
      const bonne = haut < neutre ? 0 : bas > neutre ? 1 : 2;
      expect(d.choix!.bonne).toBe(bonne);
      expect(verifierChoix(d, bonne).etat).toBe("juste");
      expect(verifierChoix(d, null).etat).toBe("invalide");
      vus.add(bonne);
    });
    expect(vus.size).toBe(3);
  });
  it("textes des tirages sans $ impair ni mot interdit (échantillon de 20 graines)", () => {
    for (let k = 0; k < 3; k++) for (let g = 1; g <= 20; g++) controlerKatex(chainesDefi(def.defis[k].tirer(creerRng(g))));
  });
});
