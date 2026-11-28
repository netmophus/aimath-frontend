import { describe, expect, it } from "vitest";

import {
  NB_DOMINOS,
  RANG_MAX,
  chuteDomino,
  ecartA2,
  lireNombre,
  nbTombesPossibles,
  scenarioDominos,
  suivant,
  terme,
  termeForme,
  testCroissance,
  testMajoration,
  texFraction,
  valeur,
  EXEMPLES_DOMINOS,
} from "@/lib/recurrence";

describe("suite u0 = 1, u(n+1) = u(n)/2 + 1", () => {
  it("premiers termes exacts", () => {
    expect(terme(0)).toEqual({ num: 1, den: 1 });
    expect(terme(1)).toEqual({ num: 3, den: 2 });
    expect(terme(2)).toEqual({ num: 7, den: 4 });
    expect(terme(3)).toEqual({ num: 15, den: 8 });
    expect(terme(4)).toEqual({ num: 31, den: 16 });
  });
  it("coïncide avec la forme close 2 − 1/2^n et avec la relation (n ≤ 40)", () => {
    for (let n = 0; n <= RANG_MAX; n++) {
      const u = terme(n);
      expect(valeur(u)).toBeCloseTo(termeForme(n), 12);
      expect(valeur(suivant(u))).toBeCloseTo(valeur(u) / 2 + 1, 12);
    }
  });
  it("majorée par 2 et strictement croissante (vérification numérique, pas une preuve)", () => {
    for (let n = 0; n < RANG_MAX; n++) {
      expect(valeur(terme(n))).toBeLessThan(2);
      expect(valeur(terme(n + 1))).toBeGreaterThan(valeur(terme(n)));
    }
  });
  it("écart à 2 = 1/2^n, et u_n + écart = 2", () => {
    for (let n = 0; n <= 20; n++) {
      const e = ecartA2(n);
      expect(e.num / e.den + valeur(terme(n))).toBeCloseTo(2, 12);
    }
  });
  it("rang invalide refusé", () => {
    expect(() => terme(-1)).toThrow(RangeError);
    expect(() => terme(RANG_MAX + 1)).toThrow(RangeError);
    expect(() => terme(1.5)).toThrow(RangeError);
  });
  it("texFraction", () => {
    expect(texFraction({ num: 7, den: 4 })).toBe("\\dfrac{7}{4}");
    expect(texFraction({ num: 1, den: 1 })).toBe("1");
  });
});

describe("hérédité des deux propriétés", () => {
  it("majoration : u_n ≤ 2 ⟹ u_{n+1} ≤ 2 pour toute valeur t ≤ 2", () => {
    for (let t = -50; t <= 2; t += 0.25) {
      const r = testMajoration(t);
      expect(r.hypothese).toBe(true);
      expect(r.conclusion).toBe(true);
    }
  });
  it("majoration : sans l'hypothèse (t > 2), la conclusion échoue ou est sans objet", () => {
    expect(testMajoration(2).conclusion).toBe(true);
    const r = testMajoration(3);
    expect(r.hypothese).toBe(false);
    expect(r.implication).toBe(true);
  });
  it("croissance : q ≥ p ⟹ f(q) ≥ f(p), différence divisée par 2", () => {
    for (let p = -3; p <= 3; p += 0.5) {
      for (let q = p; q <= 4; q += 0.5) {
        const r = testCroissance(p, q);
        expect(r.conclusion).toBe(true);
        expect(r.difference).toBeCloseTo((q - p) / 2, 12);
      }
    }
  });
  it("croissance : q < p, hypothèse fausse", () => {
    expect(testCroissance(2, 1).hypothese).toBe(false);
  });
});

describe("dominos", () => {
  it("les quatre scénarios", () => {
    expect(scenarioDominos(EXEMPLES_DOMINOS["initialisation-et-heredite"])).toBe("complet");
    expect(scenarioDominos(EXEMPLES_DOMINOS["initialisation-seule"])).toBe("initialisation-seule");
    expect(scenarioDominos(EXEMPLES_DOMINOS["heredite-seule"])).toBe("heredite-seule");
    expect(scenarioDominos(EXEMPLES_DOMINOS["aucune-condition"])).toBe("aucun");
  });
  it("nombre de dominos qui tombent", () => {
    expect(nbTombesPossibles({ initialisation: true, heredite: true })).toBe(NB_DOMINOS);
    expect(nbTombesPossibles({ initialisation: true, heredite: false })).toBe(1);
    expect(nbTombesPossibles({ initialisation: false, heredite: true })).toBe(0);
    expect(nbTombesPossibles({ initialisation: false, heredite: false })).toBe(0);
  });
  it("chute : séquentielle avec les deux conditions", () => {
    const c = { initialisation: true, heredite: true };
    expect(chuteDomino(0, 0.5, c)).toBeCloseTo(0.5);
    expect(chuteDomino(1, 0.5, c)).toBe(0);
    expect(chuteDomino(1, 1.5, c)).toBeCloseTo(0.5);
    expect(chuteDomino(3, 99, c)).toBe(1);
  });
  it("chute : initialisation seule, seul le domino 0 ; hérédité seule, aucun", () => {
    expect(chuteDomino(0, 5, { initialisation: true, heredite: false })).toBe(1);
    expect(chuteDomino(1, 5, { initialisation: true, heredite: false })).toBe(0);
    for (let i = 0; i < NB_DOMINOS; i++) expect(chuteDomino(i, 99, { initialisation: false, heredite: true })).toBe(0);
  });
});

describe("lecture des réponses", () => {
  it("fractions, décimaux, virgule, \\frac", () => {
    expect(lireNombre("15/8")).toBeCloseTo(1.875);
    expect(lireNombre("1,875")).toBeCloseTo(1.875);
    expect(lireNombre(" 1.875 ")).toBeCloseTo(1.875);
    expect(lireNombre("\\frac{15}{8}")).toBeCloseTo(1.875);
    expect(lireNombre("2")).toBe(2);
  });
  it("illisible ou division par zéro : null", () => {
    expect(lireNombre("")).toBeNull();
    expect(lireNombre("abc")).toBeNull();
    expect(lireNombre("1/0")).toBeNull();
  });
});
