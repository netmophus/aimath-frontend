import { describe, expect, it } from "vitest";

import {
  EXEMPLES_SYS,
  analyser,
  construireEtapes,
  determinant,
  enumerer,
  genererDefiSys,
  lireP,
  reduire,
  verifierDefiSys,
} from "@/lib/laboArith/systemesmod";
import { estPremier, mod } from "@/lib/laboArith/entiersC";

describe("systèmes dans ℤ/pℤ", () => {
  it("réduction des coefficients relatifs", () => {
    expect(reduire(5, [-1, 7, 12, 0, -5, 4])).toEqual({ p: 5, a: 4, b: 2, c: 2, d: 0, e: 0, f: 4 });
  });
  it("exemple du cours : 2x + y ≡ 3, x + 2y ≡ 1 (mod 5) a pour solution (0 ; 3)", () => {
    const s = reduire(5, [2, 1, 3, 1, 2, 1]);
    expect(determinant(s)).toBe(3);
    expect(analyser(s).cramer).toEqual({ x: 0, y: 3 });
    expect(enumerer(s).solutions).toEqual([[0, 3]]);
  });
  it("Cramer coïncide avec l'énumération dès que Δ est inversible ; sinon 0, p ou p² solutions (p premier)", () => {
    for (const p of [2, 3, 4, 5, 6, 7, 8, 9]) {
      for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) for (let d = 0; d < p; d++) for (let e = 0; e < p; e++) {
        const s = { p, a, b, c: (a + 2 * b) % p, d, e, f: (d * 3 + e) % p };
        const A = analyser(s);
        const en = enumerer(s);
        if (A.cramer) {
          expect(en.solutions).toEqual([[A.cramer.x, A.cramer.y]]);
          expect(mod(A.delta * A.deltaInv!, p)).toBe(p === 1 ? 0 : 1);
        } else if (estPremier(p)) expect([0, p, p * p]).toContain(en.solutions.length);
      }
    }
  });
  it("étapes : nombre et dernière étape de vérification", () => {
    const s = reduire(5, [2, 1, 3, 1, 2, 1]);
    expect(construireEtapes(s, "cramer")).toHaveLength(6);
    expect(construireEtapes(s, "elimination")).toHaveLength(8);
    expect(construireEtapes(s, "cramer").at(-1)!.explication).toContain("(0 ; 3)");
    const impossible = reduire(5, [2, 1, 3, 4, 2, 2]);
    expect(enumerer(impossible).solutions).toHaveLength(0);
    expect(construireEtapes(impossible, "cramer")).toHaveLength(4);
    expect(enumerer(reduire(5, [2, 1, 3, 4, 2, 1])).solutions).toHaveLength(5);
    const six = reduire(6, [3, 2, 1, 1, 4, 5]);
    expect(analyser(six).deltaInv).toBeNull();
    expect(construireEtapes(six, "cramer")[2].explication).toContain("PGCD");
  });
  it("exemples prédéfinis valides et lecture de p", () => {
    expect(EXEMPLES_SYS.length).toBeGreaterThanOrEqual(3);
    expect(lireP("1").ok).toBe(false);
    expect(lireP("101").ok).toBe(false);
    expect(lireP("13")).toEqual({ ok: true, valeur: 13 });
  });
  it("défis : reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 80; g++) {
      const d = genererDefiSys(g);
      genres.add(d.genre);
      expect(genererDefiSys(g)).toEqual(d);
      if (d.genre === "determinant") {
        expect(d.attendu).toBe(determinant(d.s));
        expect(verifierDefiSys(d, String(d.attendu)).ok).toBe(true);
        expect(verifierDefiSys(d, String(d.attendu! + 1)).ok).toBe(false);
      } else if (d.genre === "solution") {
        const c = analyser(d.s).cramer!;
        expect(verifierDefiSys(d, `${c.x} ; ${c.y}`).ok).toBe(true);
        expect(verifierDefiSys(d, `${(c.x + 1) % d.s.p} ; ${c.y}`).ok).toBe(false);
      } else if (d.genre === "nombre") {
        expect(d.attendu).toBe(enumerer(d.s).solutions.length);
        expect(verifierDefiSys(d, String(d.attendu)).ok).toBe(true);
      } else {
        for (let f = 0; f < d.s.p; f++) expect(verifierDefiSys(d, String(f)).ok).toBe(enumerer({ ...d.s, f }).solutions.length === 0);
        expect(verifierDefiSys(d, "z").saisieInvalide).toBe(true);
      }
    }
    expect(genres.size).toBe(4);
  });
});
