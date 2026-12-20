import { describe, expect, it } from "vitest";

import {
  EXEMPLES_INVERSES,
  analyseInverse,
  etapesInverse,
  genererDefiInverse,
  indicatriceEuler,
  kBalaye,
  lireA,
  lireModule,
  ligneMultiples,
  nbPasBalayage,
  structureZn,
  verifierDefiInverse,
} from "@/lib/laboArith/inverses";

describe("inverses modulo n", () => {
  it("lecture", () => {
    expect(lireModule("26")).toEqual({ ok: true, valeur: 26 });
    expect(lireModule("1").ok).toBe(false);
    expect(lireModule("1000").ok).toBe(false);
    expect(lireA("−7")).toEqual({ ok: true, valeur: -7 });
    expect(lireA("10000").ok).toBe(false);
  });
  it("a·a⁻¹ ≡ 1 pour tout a inversible, n de 2 à 120, a relatif", () => {
    for (let n = 2; n <= 120; n++)
      for (let a = -n - 3; a <= 2 * n; a++) {
        const A = analyseInverse(a, n);
        if (A.inversible) {
          expect(A.inverse).toBeGreaterThanOrEqual(1);
          expect(A.inverse as number).toBeLessThanOrEqual(n - 1 > 0 ? Math.max(1, n - 1) : 1);
          expect((((a % n) + n) % n * (A.inverse as number)) % n).toBe(1 % n);
        } else expect(A.inverse).toBeNull();
      }
  });
  it("exemples connus", () => {
    expect(analyseInverse(7, 26).inverse).toBe(15);
    expect(analyseInverse(3, 7).inverse).toBe(5);
    expect(analyseInverse(4, 10).inversible).toBe(false);
    expect(analyseInverse(5, 12).inverse).toBe(5);
    expect(analyseInverse(-7, 26).inverse).toBe(analyseInverse(19, 26).inverse);
  });
  it("ligne des multiples : permutation ssi inversible, sinon multiples de d", () => {
    for (let n = 2; n <= 60; n++)
      for (let a = 0; a < n; a++) {
        const { compte } = ligneMultiples(a, n);
        const A = analyseInverse(a, n);
        if (A.inversible) expect(compte.every((c) => c === 1)).toBe(true);
        else {
          expect(compte[1 % n]).toBe(n === 1 ? 1 : 0);
          for (let r = 0; r < n; r++) expect(compte[r] > 0).toBe(r % A.d === 0);
        }
      }
  });
  it("structure de Z/nZ", () => {
    for (let n = 2; n <= 100; n++) {
      const s = structureZn(n);
      expect(s.inversibles.length).toBe(indicatriceEuler(n));
      expect(s.inversibles.length + s.diviseursZero.length).toBe(n - 1);
      for (const z of s.diviseursZero) expect((z.a * z.partenaire) % n).toBe(0);
    }
    expect(structureZn(13).premier).toBe(true);
    expect(structureZn(12).premier).toBe(false);
    expect(indicatriceEuler(12)).toBe(4);
  });
  it("balayage animé", () => {
    expect(nbPasBalayage(5)).toBe(5);
    expect(nbPasBalayage(500)).toBe(24);
    expect(kBalaye(0, 500)).toBe(0);
    expect(kBalaye(24, 500)).toBe(500);
  });
  it("étapes pour chaque exemple", () => {
    for (const p of EXEMPLES_INVERSES) expect(etapesInverse(p.a, p.n).length).toBeGreaterThanOrEqual(3);
    expect(etapesInverse(0, 7)).toHaveLength(2);
    expect(etapesInverse(1, 7).length).toBeGreaterThan(2);
    expect(etapesInverse(-40, 26).length).toBeGreaterThan(2);
  });
  it("défis : 4 genres, reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiInverse(g);
      genres.add(d.genre);
      expect(genererDefiInverse(g)).toEqual(d);
      if (d.genre === "inversible") {
        const oui = analyseInverse(d.a, d.n).inversible;
        expect(verifierDefiInverse(d, oui ? "Oui" : "Non").ok).toBe(true);
        expect(verifierDefiInverse(d, oui ? "Non" : "Oui").ok).toBe(false);
      }
      if (d.genre === "inverse") {
        const x = analyseInverse(d.a, d.n).inverse as number;
        expect(verifierDefiInverse(d, String(x)).ok).toBe(true);
        expect(verifierDefiInverse(d, String(x + 1)).ok).toBe(false);
      }
      if (d.genre === "compter") {
        expect(verifierDefiInverse(d, String(indicatriceEuler(d.n))).ok).toBe(true);
        expect(verifierDefiInverse(d, String(indicatriceEuler(d.n) + 1)).ok).toBe(false);
      }
      if (d.genre === "diviseurZero") {
        const z = structureZn(d.n).diviseursZero.find((x) => x.a === d.a)!;
        expect(verifierDefiInverse(d, String(z.partenaire)).ok).toBe(true);
        expect(verifierDefiInverse(d, "0").ok).toBe(false);
      }
    }
    expect(genres.size).toBe(4);
  });
});
