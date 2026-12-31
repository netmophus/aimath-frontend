import { describe, expect, it } from "vitest";
import { courbe, DonneesInvalides, etat, KE_25, pH, pente, tangentes, volumeDemiEquivalent, volumeEquivalent, type Dosage } from "../reactionAcideBase/moteur";

const base = { cTitre: 1e-2, vTitre: 20, cTitrant: 1e-2 };
const FF: Dosage = { config: "fort-fort", ...base };
const AF: Dosage = { config: "faible-forte", pKa: 4.76, ...base };
const BF: Dosage = { config: "faible-fort", pKa: 9.25, ...base };

describe("dosages : valeurs de référence (10⁻² mol/L, 20 mL, 25 °C)", () => {
  const V = [0, 10, 19.9, 20, 20.1, 30];
  it.each([
    [FF, [2.0, 2.48, 4.6, 7.0, 9.4, 11.3]],
    [AF, [3.39, 4.76, 7.06, 8.23, 9.4, 11.3]],
    [BF, [10.62, 9.25, 6.95, 5.77, 4.6, 2.7]],
  ])("%o", (d, attendu) => {
    V.forEach((v, i) => expect(pH(d, v)).toBeCloseTo(attendu[i], 1));
  });
  it("volumes équivalent et de demi-équivalence", () => {
    expect(volumeEquivalent(FF)).toBeCloseTo(20, 10);
    expect(volumeDemiEquivalent(FF)).toBeNull();
    expect(volumeDemiEquivalent(AF)).toBeCloseTo(10, 10);
    expect(volumeEquivalent({ ...AF, cTitrant: 2.5e-2 })).toBeCloseTo(8, 10);
  });
});

describe("relations toujours vérifiées", () => {
  const dosages: Dosage[] = [FF, AF, BF, { config: "fort-fort", cTitre: 1e-6, vTitre: 10, cTitrant: 1e-6 }, { config: "faible-forte", pKa: 3.75, cTitre: 0.1, vTitre: 10, cTitrant: 0.05 }];
  it.each(dosages)("électroneutralité, matière, Ke, Ka : %o", (d) => {
    const VE = volumeEquivalent(d);
    for (const v of [0, VE / 2, VE * 0.999, VE, VE * 1.001, 1.5 * VE]) {
      const e = etat(d, v);
      const plus = e.h + e.cation + e.BH;
      const moins = e.oh + e.anion + e.A;
      expect(Math.abs(plus - moins) / plus).toBeLessThan(1e-8);
      expect(e.h * e.oh).toBeCloseTo(KE_25, 22);
      if (d.config !== "fort-fort") {
        const [acide, conj] = d.config === "faible-forte" ? [e.AH, e.A] : [e.BH, e.B];
        expect((acide + conj) / ((d.cTitre * d.vTitre) / e.vTotal)).toBeCloseTo(1, 10);
        expect((e.h * conj) / acide / 10 ** -(d.pKa as number)).toBeCloseTo(1, 8);
      }
      expect(e.bilan.produit + e.bilan.resteTitre).toBeCloseTo(e.nTitre, 14);
    }
  });
  it("une solution très diluée reste du bon côté de la neutralité", () => {
    const d: Dosage = { config: "fort-fort", cTitre: 1e-7, vTitre: 10, cTitrant: 1e-7 };
    expect(pH(d, 0)).toBeLessThan(7);
    expect(pH(d, 0)).toBeGreaterThan(6.7);
  });
  it("courbe continue et monotone", () => {
    for (const [d, s] of [[FF, 1], [AF, 1], [BF, -1]] as const) {
      const c = courbe(d);
      expect(c[0].v).toBe(0);
      for (let i = 1; i < c.length; i++) expect(s * (c[i].pH - c[i - 1].pH)).toBeGreaterThan(0);
    }
  });
});

describe("pente et méthode des tangentes", () => {
  it.each([FF, AF, BF])("retrouve l'équivalence à mieux que 0,3 mL : %o", (d) => {
    const t = tangentes(d);
    expect(Math.abs(t.equivalence.v - 20)).toBeLessThan(0.3);
    expect(t.t1.v).toBeLessThan(20);
    expect(t.t2.v).toBeGreaterThan(20);
    expect(pente(d, t.t1.v) / t.m).toBeCloseTo(1, 2);
    expect(pente(d, t.t2.v) / t.m).toBeCloseTo(1, 2);
  });
});

describe("données refusées", () => {
  it("volume négatif, pKa manquant, concentration nulle", () => {
    expect(() => etat(FF, -1)).toThrow(DonneesInvalides);
    expect(() => etat({ ...AF, pKa: undefined }, 1)).toThrow(DonneesInvalides);
    expect(() => etat({ ...FF, cTitre: 0 }, 1)).toThrow(DonneesInvalides);
  });
});
