import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp11";
import { etat11, bornesX } from "@/components/labo-solutions-chimie/exp/11/donnees";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { controlesCommuns } from "./solutionsChimieFam3Verif";

// Valeurs du programme recopiées à la main (source indépendante du moteur).
const PKE: Record<number, number> = { 0: 15, 25: 14, 60: 13 };
const KE: Record<number, number> = { 0: 1e-15, 25: 1e-14, 60: 1e-13 };
const mantisse = (t: string) => Number(t.replace("{,}", ".").replace(",", "."));
const lireValeur = (ligne: string) => {
  const m = /= ([\d{},]+)\\times10\^\{-(\d+)\}/.exec(ligne)!;
  return mantisse(m[1]) * 10 ** -Number(m[2]);
};
const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe("Exp 11 — produit ionique de l'eau", () => {
  it("structure, textes, KaTeX et 200 graines par défi", () => {
    controlesCommuns(def, 11);
  }, 60000);

  it("état : produit constant, jamais NaN, bornes respectées", () => {
    for (const T of [0, 25, 60] as const) {
      const b = bornesX(T);
      for (const cible of ["H", "OH"] as const) {
        for (let x = b.min - 3; x <= b.max + 3; x += 0.37) {
          const s = etat11({ T, cible, x, brut: "" });
          for (const v of [s.h, s.oh, s.ph, s.produit]) expect(Number.isFinite(v)).toBe(true);
          expect(rel(s.produit, KE[T])).toBeLessThan(1e-9);
          expect(s.h).toBeGreaterThan(0);
          expect(s.oh).toBeGreaterThan(0);
          expect(s.h).toBeLessThanOrEqual(5 * (1 + 1e-9));
          expect(s.oh).toBeLessThanOrEqual(5 * (1 + 1e-9));
        }
      }
    }
    const neutre = etat11({ T: 25, cible: "H", x: -7, brut: "" });
    expect(neutre.nature).toBe("neutre");
    expect(etat11({ T: 60, cible: "H", x: -7, brut: "" }).nature).toBe("basique");
  });

  it("prédictions et manipulations", () => {
    const [g1, g2, g3] = def.guidees;
    expect(g1.prediction.choix[g1.prediction.bonne]).toBe("Elle diminue");
    expect(1e-13 / 1e-7).toBeCloseTo(1e-6, 12);
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("10^{-6}");
    expect(g3.prediction.choix[g3.prediction.bonne]).toBe("basique");
    expect(etat11({ T: 25, cible: "OH", x: -3, brut: "" }).nature).toBe("basique");
    expect(g1.manipulee!({ T: 25, cible: "H", x: -4, brut: "" })).toBe(true);
    expect(g1.manipulee!({ ...def.defaut })).toBe(false);
    expect(g2.manipulee!({ T: 60, cible: "H", x: -7, brut: "" })).toBe(true);
    expect(g2.manipulee!({ ...def.defaut })).toBe(false);
    expect(g3.manipulee!({ T: 25, cible: "OH", x: -3, brut: "" })).toBe(true);
    expect(g3.manipulee!({ T: 25, cible: "OH", x: -7, brut: "" })).toBe(false);
  });

  it("défi 1 : un réglage correct est accepté, les autres refusés", () => {
    const g = def.defis[0];
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRng(s));
      const T = Number(/(\d+) °C/.exec(d.donnees[0])![1]);
      const b = Number(/10\^\{-(\d+)\}/.exec(d.donnees[1])![1]);
      const base = { ...def.defaut, ...d.etat!.depart };
      expect(verifierEtat(d, base as never).etat).toBe("faux");
      expect(verifierEtat(d, { ...base, T, cible: "H", x: -PKE[T] + b } as never).etat).toBe("juste");
      expect(verifierEtat(d, { ...base, T, cible: "OH", x: -b } as never).etat).toBe("juste");
      expect(verifierEtat(d, { ...base, T, cible: "OH", x: -b + 1 } as never).etat).toBe("faux");
      const autreT = T === 25 ? 60 : 25;
      expect(verifierEtat(d, { ...base, T: autreT, cible: "OH", x: -b } as never).etat).toBe("faux");
    }
  });

  it("défi 2 : attendu recalculé à partir des données affichées", () => {
    const g = def.defis[1];
    const types = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRng(s));
      const T = Number(/À (\d+) °C/.exec(d.donnees[0])![1]);
      const donnee = lireValeur(d.donnees[1]);
      const attendu = KE[T] / donnee;
      types.add(d.donnees[1].includes("H_3O^+") ? "H" : "OH");
      expect(rel(d.nombre!.attendu, attendu)).toBeLessThan(1e-9);
      expect(verifierNombre(d, attendu.toExponential(3).replace(".", ",")).etat).toBe("juste");
      expect(verifierNombre(d, String(attendu * 1.5)).etat).toBe("faux");
      expect(verifierNombre(d, "").etat).toBe("invalide");
      // erreur typique : multiplication par Ke
      const mult = verifierNombre(d, String(KE[T] * donnee));
      expect(mult.etat).toBe("faux");
      expect(mult.message).toMatch(/multiplié/);
    }
    expect([...types].sort()).toEqual(["H", "OH"]);
  });

  it("défi 3 : bonne option vérifiée indépendamment", () => {
    const g = def.defis[2];
    const types = new Set<string>();
    for (let s = 1; s <= 200; s++) {
      const d = g.tirer(creerRng(s));
      const o = d.choix!.options;
      expect(new Set(o).size).toBe(o.length);
      if (d.titre.includes("Effet")) {
        types.add("facteur");
        const k = Number(/par \$(\d+)\$ ?\./.exec(d.consigne)?.[1] ?? /par \$(\d+)\$/.exec(d.consigne)![1]);
        expect(o[d.choix!.bonne]).toBe(`divisée par $${k}$`);
        expect(o.filter((x) => x.startsWith("divisée"))).toHaveLength(1);
      } else {
        types.add("couple");
        const T = Number(/À (\d+) °C/.exec(d.donnees[0])![1]);
        const h = lireValeur(d.donnees[1]);
        const oh = lireValeur(d.donnees[2]);
        const produit = h * oh;
        const attendu = Math.abs(produit / KE[T] - 1) < 1e-6 ? "égal" : produit > KE[T] ? "sup" : "inf";
        const texte = o[d.choix!.bonne];
        if (attendu === "égal") expect(texte).toContain("vaut $K_e$");
        else if (attendu === "sup") expect(texte).toContain("supérieur");
        else expect(texte).toContain("inférieur");
      }
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      expect(verifierChoix(d, null).etat).toBe("invalide");
    }
    expect([...types].sort()).toEqual(["couple", "facteur"]);
  });
});
