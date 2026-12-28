import { describe, expect, it } from "vitest";

import def, { bilan8, relation8, type E8 } from "@/components/labo-solutions-chimie/exp/Exp08";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { defisTires, nb, saisieFr, verifierDefisCommuns, verifierStructure } from "./solutionsChimieFamille2Outils";

// Charges des ions, recopiées à la main.
const Z: Record<string, number> = { Na: 1, K: 1, Ca: 2, Mg: 2, Cl: -1, NO3: -1, SO4: -2 };
const NORM = (t: string) => t.replace(/[{}\\]/g, "").replace("mathrm", "");
const ION_TEX_BRUT: Record<string, string> = {
  "\\mathrm{Na^{+}}": "Na", "\\mathrm{K^{+}}": "K", "\\mathrm{Ca^{2+}}": "Ca", "\\mathrm{Mg^{2+}}": "Mg",
  "\\mathrm{Cl^{-}}": "Cl", "\\mathrm{NO_3^{-}}": "NO3", "\\mathrm{SO_4^{2-}}": "SO4",
};
const ION_TEX: Record<string, string> = Object.fromEntries(Object.entries(ION_TEX_BRUT).map(([k, v]) => [NORM(k), v]));
/** Lignes « $[ion]=0{,}06\ \mathrm{mol…}$ » → composition. */
function composition(lignes: string[]): Record<string, number> {
  const c: Record<string, number> = {};
  for (const l of lignes) {
    const m = /^\$\[(.+?)\]=([0-9{},]+)\\ /.exec(l);
    if (m) c[ION_TEX[NORM(m[1])]] = nb(m[2]);
  }
  return c;
}
const ecart = (c: Record<string, number>) => Object.entries(c).reduce((s, [i, v]) => s + Z[i] * v, 0);

describe("Exp08 électroneutralité", () => {
  it("structure, guidées, étapes, textes", () => {
    verifierStructure(def, 8);
    for (const et of def.etapes) {
      const e = { ...def.defaut, ...et.etat } as E8;
      expect(relation8(e.c)).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  it("étapes : l'état annoncé est bien équilibré ou déséquilibré comme le dit le texte", () => {
    const att = [true, true, true, false, true, true, true];
    def.etapes.forEach((et, k) => expect(bilan8({ ...def.defaut, ...et.etat }.c).equilibre, `étape ${k + 1}`).toBe(att[k]));
  });
  it("guidées : manipulations atteignables et prédictions", () => {
    const [g1, g2, g3] = def.guidees;
    expect(g1.manipulee!({ c: { Na: 0.1, Cl: 0.1 }, compl: "Cl" })).toBe(true);
    expect(g1.manipulee!({ c: { Na: 0.1, Cl: 0.09 }, compl: "Cl" })).toBe(false);
    expect(g1.prediction.choix[g1.prediction.bonne]).toContain("0{,}10");
    expect(g2.manipulee!({ c: { Na: 0.1, K: 0.1, Mg: 0.05, SO4: 0.15 }, compl: "SO4" })).toBe(true);
    expect(0.1 + 0.1 + 2 * 0.05).toBeCloseTo(2 * 0.15, 12);
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("0{,}15");
    const f3 = { c: { Na: 0.1, Cl: 0.1, Ca: 0.03 }, compl: "Cl" as const };
    expect(g3.manipulee!(f3)).toBe(true);
    const b = bilan8(f3.c);
    expect(b.ecart).toBeCloseTo(0.06, 12);
    expect(b.equilibre).toBe(false);
    expect(g3.prediction.choix[g3.prediction.bonne]).toMatch(/positives/);
  });
  it("défis : textes, niveaux, indices, correction (200 graines)", () => verifierDefisCommuns(def));
  it("défi 1 (réglage) : électroneutre avec des charges recalculées à la main", () => {
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e08-d1") continue;
      const c = composition(d.donnees);
      const besoin = ecart(c);
      expect(besoin).toBeGreaterThan(0);
      const bon = { c: { ...c, Cl: besoin }, compl: "Cl" } as E8;
      expect(verifierEtat(d, bon).etat).toBe("juste");
      expect(verifierEtat(d, { c: { ...c, Cl: besoin - 0.01 }, compl: "Cl" } as E8).etat).toBe("faux");
      expect(verifierEtat(d, { c: { ...c }, compl: "Cl" } as E8).etat).toBe("faux");
      expect(verifierEtat(d, { c: {}, compl: "Cl" } as E8).etat).toBe("faux");
      expect(verifierEtat(d, { c: { ...c, Cl: besoin + 0.02 }, compl: "Cl" } as E8).etat).toBe("faux");
      expect(bilan8((d.etat!.depart as E8).c).equilibre).toBe(false);
    }
  });
  it("défi 2 : ion manquant recalculé par Σ z[A] = 0", () => {
    const inconnus = new Set<string>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e08-d2") continue;
      const connus = composition(d.donnees);
      const inconnu = ION_TEX[NORM(/Calcule \$\[(.+?)\]\$/.exec(d.consigne)![1])];
      inconnus.add(inconnu);
      expect(connus[inconnu]).toBeUndefined();
      const e = ecart(connus);
      const attendu = Math.abs(e) / Math.abs(Z[inconnu]);
      expect(Math.sign(e)).toBe(-Math.sign(Z[inconnu]));
      expect(verifierNombre(d, saisieFr(attendu)).etat).toBe("juste");
      expect(verifierNombre(d, saisieFr(attendu * 1.25)).etat).toBe("faux");
      // Vérification de l'électroneutralité finale.
      expect(Math.abs(e + Z[inconnu] * attendu)).toBeLessThan(1e-12);
    }
    expect(inconnus.size).toBeGreaterThanOrEqual(5);
  });
  it("défi 3 : bonne conclusion recalculée", () => {
    const issues = new Set<number>();
    for (const { gen, d } of defisTires(def)) {
      if (gen.id !== "e08-d3") continue;
      const e = ecart(composition(d.donnees));
      const idx = Math.abs(e) < 1e-9 ? 0 : e > 0 ? 1 : 2;
      issues.add(idx);
      expect(verifierChoix(d, idx).etat).toBe("juste");
      expect(verifierChoix(d, (idx + 1) % 3).etat).toBe("faux");
    }
    expect(issues.size).toBe(3);
  });
});
