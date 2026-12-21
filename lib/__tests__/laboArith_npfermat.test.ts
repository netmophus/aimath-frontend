import { describe, expect, it } from "vitest";

import {
  EXEMPLES_FERMAT,
  NB_TYPES_FERMAT,
  analyseFermat,
  bilanBases,
  cycleDe,
  etapesFermat,
  genererDefiFermat,
  lireBaseFermat,
  lireExposantFermat,
  lireModuleFermat,
  ordreMod,
  pseudoPremiers,
  puissanceMod,
  puissancesSuccessives,
  testFermat,
  traceExponentiation,
  verifierDefiFermat,
} from "@/lib/laboArith/npfermat";

const naif = (a: number, e: number, n: number) => {
  let r = 1 % n;
  for (let i = 0; i < e; i++) r = (r * (a % n)) % n;
  return r;
};

describe("npfermat : petit théorème de Fermat", () => {
  it("références", () => {
    expect(3 ** 6).toBe(729);
    expect(puissanceMod(3, 6, 7)).toBe(1);
    expect(2 ** 10).toBe(1024);
    expect(puissanceMod(2, 10, 11)).toBe(1);
    expect(ordreMod(2, 7)).toBe(3);
    expect(puissanceMod(5, 5, 6)).toBe(5);
  });
  it("exponentiation rapide = calcul naïf ; grands exposants sans blocage", () => {
    for (let n = 1; n <= 40; n++) for (let a = 0; a <= 45; a += 3) for (let e = 0; e <= 30; e += 3) expect(puissanceMod(a, e, n)).toBe(naif(a, e, n));
    expect(puissanceMod(999, 1_000_000, 997)).toBe(puissanceMod(999, 1_000_000 % 996, 997));
    expect(traceExponentiation(7, 1_000_000, 997).lignes.length).toBeLessThanOrEqual(20);
    expect(traceExponentiation(7, 1_000_000, 997).resultat).toBe(puissanceMod(7, 1_000_000, 997));
    expect(traceExponentiation(3, 0, 7).resultat).toBe(1);
  });
  it("les deux formulations pour tous les premiers p ≤ 97 et a ≤ 300", () => {
    for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97])
      for (let a = 0; a <= 300; a++) {
        const A = analyseFermat(a, p);
        expect(A.f2Vrai).toBe(true);
        if (a % p !== 0) {
          expect(A.f1Applicable && A.f1Vrai).toBe(true);
          expect(A.ordreDivise).toBe(true);
        } else {
          expect(A.f1Applicable).toBe(false);
          expect(A.ap1).toBe(0);
        }
      }
  });
  it("cycle et ordre", () => {
    expect(cycleDe(2, 7).cycle).toEqual([1, 2, 4]);
    expect(cycleDe(2, 7).queue).toEqual([]);
    expect(cycleDe(2, 6).queue).toEqual([1]);
    expect(cycleDe(2, 6).cycle).toEqual([2, 4]);
    expect(ordreMod(2, 6)).toBeNull();
    expect(puissancesSuccessives(3, 7, 6).map((x) => x.reste)).toEqual([1, 3, 2, 6, 4, 5, 1]);
  });
  it("réciproque fausse : 341 pseudo-premier base 2, 3^340 ≢ 1, 561 Carmichael", () => {
    expect(puissanceMod(2, 340, 341)).toBe(1);
    expect(341).toBe(11 * 31);
    expect(puissanceMod(3, 340, 341)).not.toBe(1);
    expect(testFermat(3, 341)).toBe(false);
    expect(bilanBases(341).premierEchec).toBe(3);
    expect(bilanBases(341).carmichael).toBe(false);
    const b = bilanBases(561);
    expect(b.carmichael).toBe(true);
    expect(b.passent).toBe(b.premiersAvec);
    expect(bilanBases(7).carmichael).toBe(false);
    expect(pseudoPremiers(2, 999)).toEqual([341, 561, 645]);
    expect(analyseFermat(2, 341).premier).toBe(false);
  });
  it("étapes et saisies", () => {
    for (const p of EXEMPLES_FERMAT) expect(etapesFermat(p.a, p.m).length).toBeGreaterThanOrEqual(6);
    expect(etapesFermat(14, 7).some((e) => e.explication.includes("non applicable"))).toBe(true);
    expect(lireModuleFermat("1000").ok).toBe(false);
    expect(lireBaseFermat("1000").ok).toBe(false);
    expect(lireExposantFermat("1000000").ok).toBe(true);
    expect(lireExposantFermat("1000001").ok).toBe(false);
  });
  it("défis : 4 types, bonne réponse acceptée, fausse refusée (40 graines)", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiFermat(g);
      genres.add(d.genre);
      expect(genererDefiFermat(g)).toEqual(d);
      expect(verifierDefiFermat(d, d.attendu).ok).toBe(true);
      const faux = d.type === "choix" ? (d.choix as string[]).find((c) => c !== d.attendu) as string : String(Number(d.attendu) + 1);
      expect(verifierDefiFermat(d, faux).ok).toBe(false);
      if (d.genre === "reste") expect(Number(d.attendu)).toBe(puissanceMod(d.a, d.k as number, d.m));
    }
    expect(genres.size).toBe(NB_TYPES_FERMAT);
  });
});
