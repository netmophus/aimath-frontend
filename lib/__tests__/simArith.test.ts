import { describe, expect, it } from "vitest";

import { diviser, parserBlocDivision } from "../division";
import { classeDe, elementsDeClasse, parserBlocClasses } from "../classesCongruence";
import { parserBlocCycles } from "../cycles";
import { estMultiple, lireModules, multiplesCommuns, parserBlocMultiples } from "../multiples";
import {
  SimSyntaxeError,
  analyserCycle,
  diviseursDeZero,
  divisionEuclidienneExacte,
  exposantReduit,
  inversibles,
  lireEntierBorne,
  multipleCommunMin,
  puissanceModulaire,
  resteEuclidien,
} from "../simArith";
import { parserBlocTables } from "../tables";

describe("division euclidienne dans ℤ : 0 ⩽ r < |b|, y compris a < 0 et b < 0", () => {
  it.each([
    [-157, 12, -14, 11],
    [157, 12, 13, 1],
    [-157, -12, 14, 11],
    [157, -12, -13, 1],
    [-7, 5, -2, 3],
    [-7, -5, 2, 3],
    [7, -5, -1, 2],
    [0, 7, 0, 0],
    [36, -12, -3, 0],
    [-36, 12, -3, 0],
    [5, 9, 0, 5],
    [-5, 9, -1, 4],
  ])("%i par %i : q=%i, r=%i", (a, b, q, r) => {
    const d = diviser(a, b);
    expect(d.q).toBe(q);
    expect(d.r).toBe(r);
    expect(d.r).toBeGreaterThanOrEqual(0);
    expect(d.r).toBeLessThan(Math.abs(b));
    expect(b * d.q + d.r).toBe(a);
    expect(d.droite - d.gauche).toBe(Math.abs(b));
    expect(d.gauche).toBeLessThanOrEqual(a);
    expect(a).toBeLessThan(d.droite);
  });

  it("refuse b = 0", () => {
    expect(() => divisionEuclidienneExacte(BigInt(5), BigInt(0))).toThrow(SimSyntaxeError);
    expect(() => parserBlocDivision("b: 0")).toThrow(/non nul/);
  });

  it("exact sur de très grands entiers (10^12)", () => {
    const a = -999_999_999_999;
    const d = diviser(a, 7);
    expect(7 * d.q + d.r).toBe(a);
    expect(d.r).toBeGreaterThanOrEqual(0);
    expect(d.r).toBeLessThan(7);
  });

  it("valeurs par défaut : -157 = 12 x (-14) + 11", () => {
    expect(parserBlocDivision("")).toEqual({ a: -157, b: 12 });
  });
});

describe("reste euclidien et puissances modulaires avec bases négatives", () => {
  it("-7 mod 5 = 3 ; -1 mod 12 = 11 ; reste indépendant du signe du module", () => {
    expect(resteEuclidien(BigInt(-7), BigInt(5))).toBe(BigInt(3));
    expect(resteEuclidien(BigInt(-1), BigInt(12))).toBe(BigInt(11));
    expect(resteEuclidien(BigInt(-7), BigInt(-5))).toBe(BigInt(3));
  });

  it("7^2025 mod 10 = 7 ; 2^50 mod 7 = 4", () => {
    expect(puissanceModulaire(BigInt(7), BigInt(2025), BigInt(10))).toBe(BigInt(7));
    expect(puissanceModulaire(BigInt(2), BigInt(50), BigInt(7))).toBe(BigInt(4));
  });

  it("(-3)^2025 mod 10 : -3 ≡ 7 donc 7", () => {
    expect(puissanceModulaire(BigInt(-3), BigInt(2025), BigInt(10))).toBe(BigInt(7));
    expect(puissanceModulaire(BigInt(-3), BigInt(2024), BigInt(10))).toBe(BigInt(1));
  });

  it("(-2)^3 mod 5 = 2 (car -8 ≡ 2) ; 0^0 = 1 par convention, 0^5 = 0", () => {
    expect(puissanceModulaire(BigInt(-2), BigInt(3), BigInt(5))).toBe(BigInt(2));
    expect(puissanceModulaire(BigInt(0), BigInt(5), BigInt(7))).toBe(BigInt(0));
  });

  it("accord avec le calcul direct pour de petits exposants", () => {
    for (const base of [-7, -3, -1, 0, 2, 5, 12]) {
      for (const n of [2, 3, 7, 10, 12]) {
        let v = BigInt(1);
        for (let k = 0; k <= 15; k++) {
          expect(puissanceModulaire(BigInt(base), BigInt(k), BigInt(n))).toBe(resteEuclidien(v, BigInt(n)));
          v *= BigInt(base);
        }
      }
    }
  });
});

describe("cycles des restes", () => {
  it("7^k mod 10 : 1,7,9,3 puis retour, période 4, sans pré-période", () => {
    const a = analyserCycle(7, 10);
    expect(a.orbite).toEqual([1, 7, 9, 3]);
    expect(a.prePeriode).toBe(0);
    expect(a.periode).toBe(4);
  });

  it("2^k mod 7 : période 3 ; 2^k mod 6 : pré-période 2 (1,2,4 puis 2,4), période 2", () => {
    expect(analyserCycle(2, 7)).toEqual({ orbite: [1, 2, 4], prePeriode: 0, periode: 3 });
    const b = analyserCycle(2, 6);
    expect(b.orbite).toEqual([1, 2, 4]);
    expect(b.prePeriode).toBe(1);
    expect(b.periode).toBe(2);
  });

  it("base négative : (-3)^k mod 10 coïncide avec 7^k mod 10", () => {
    expect(analyserCycle(-3, 10).orbite).toEqual(analyserCycle(7, 10).orbite);
  });

  it("l'exposant réduit redonne le bon reste pour tout N", () => {
    for (const [base, n] of [[7, 10], [2, 6], [-3, 10], [3, 7], [0, 5], [10, 12]]) {
      const a = analyserCycle(base, n);
      for (let N = 0; N <= 80; N++) {
        expect(a.orbite[exposantReduit(N, a)]).toBe(Number(puissanceModulaire(BigInt(base), BigInt(N), BigInt(n))));
      }
    }
  });
});

describe("classes de congruence", () => {
  it("-1 ≡ n-1 ; -7 ≡ 3 (mod 5) ; -12 ≡ 0 (mod 12)", () => {
    expect(classeDe(-1, 5)).toBe(4);
    expect(classeDe(-7, 5)).toBe(3);
    expect(classeDe(-12, 12)).toBe(0);
  });
  it("éléments de la classe de 3 modulo 5 dans [-12, 12]", () => {
    expect(elementsDeClasse(3, 5, -12, 12)).toEqual([-12, -7, -2, 3, 8]);
  });
  it("syntaxe : défauts et erreurs", () => {
    expect(parserBlocClasses("")).toEqual({ modulo: 5, min: -12, max: 12, vue: "les deux" });
    expect(() => parserBlocClasses("modulo: 1")).toThrow(SimSyntaxeError);
    expect(() => parserBlocClasses("vue: carre")).toThrow(/vue/);
    expect(() => parserBlocClasses("min: 5\nmax: 5")).toThrow(/strictement/);
  });
});

describe("multiples", () => {
  it("n et -n donnent les mêmes multiples ; 0 est multiple de tout entier non nul", () => {
    for (let k = -30; k <= 30; k++) expect(estMultiple(k, 4)).toBe(estMultiple(k, -4));
    expect(estMultiple(0, 7)).toBe(true);
    expect(estMultiple(-21, 7)).toBe(true);
    expect(estMultiple(30, 7)).toBe(false);
  });
  it("3ℤ ∩ 4ℤ ∩ 6ℤ = 12ℤ dans [-24, 24]", () => {
    expect(multiplesCommuns([3, 4, 6], -24, 24)).toEqual([-24, -12, 0, 12, 24]);
    expect(multipleCommunMin([3, 4, 6])).toBe(12);
    expect(multipleCommunMin([-4, 6])).toBe(12);
  });
  it("syntaxe", () => {
    expect(parserBlocMultiples("")).toEqual({ modules: [4], min: -20, max: 20 });
    expect(parserBlocMultiples("compare: 3, 4, 6\nmin: -24\nmax: 24").modules).toEqual([3, 4, 6]);
    expect(() => parserBlocMultiples("n: 0")).toThrow(/non nul/);
    expect(() => parserBlocMultiples("compare: 3, 0")).toThrow(SimSyntaxeError);
    expect(lireModules("-4")).toEqual([-4]);
    expect(lireModules("1,2,3,4,5")).toBeNull();
  });
});

describe("ℤ/nℤ", () => {
  it("ℤ/6ℤ : inversibles {1, 5}, diviseurs de zéro {2, 3, 4}", () => {
    expect([...inversibles(6).keys()]).toEqual([1, 5]);
    expect(inversibles(6).get(5)).toBe(5);
    expect(diviseursDeZero(6)).toEqual([2, 3, 4]);
  });
  it("ℤ/5ℤ : tous les non nuls sont inversibles, aucun diviseur de zéro", () => {
    expect([...inversibles(5).keys()]).toEqual([1, 2, 3, 4]);
    expect(inversibles(5).get(2)).toBe(3);
    expect(diviseursDeZero(5)).toEqual([]);
  });
  it("ℤ/4ℤ : inversibles {1, 3}, diviseur de zéro {2}", () => {
    expect([...inversibles(4).keys()]).toEqual([1, 3]);
    expect(diviseursDeZero(4)).toEqual([2]);
  });
  it("syntaxe", () => {
    expect(parserBlocTables("")).toEqual({ modulo: 6, operation: "les deux" });
    expect(() => parserBlocTables("modulo: 13")).toThrow(SimSyntaxeError);
    expect(() => parserBlocTables("operation: soustraction")).toThrow(/operation/);
  });
});

describe("entrées et syntaxe communes", () => {
  it("lireEntierBorne", () => {
    expect(lireEntierBorne("-157")).toBe(-157);
    expect(lireEntierBorne("−7")).toBe(-7);
    expect(lireEntierBorne("1 000")).toBe(1000);
    expect(lireEntierBorne("1e3")).toBeNull();
    expect(lireEntierBorne("2,5")).toBeNull();
    expect(lireEntierBorne("")).toBeNull();
    expect(lireEntierBorne("10000000000000")).toBeNull();
  });
  it("cycles : défauts et bornes", () => {
    expect(parserBlocCycles("")).toEqual({ base: 7, modulo: 10, max: 12 });
    expect(() => parserBlocCycles("modulo: 1")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCycles("foo: 1")).toThrow(/inconnue/);
    expect(() => parserBlocCycles("base 7")).toThrow(/invalide/);
  });
});
