import { describe, expect, it } from "vitest";

import {
  EXEMPLES_EQ,
  construireEtapesReduction,
  etapeBalayage,
  genererDefiEq,
  ligneProduits,
  lireCoefA,
  lireModule,
  resoudreCongruence,
  simplification,
  solutionsParBalayage,
  verifierDefiEq,
} from "@/lib/laboArith/equationsmod";
import { inverseMod, mod, pgcd } from "@/lib/laboArith/entiersC";

describe("congruence ax ≡ b (mod n)", () => {
  it("la résolution théorique coïncide avec le balayage (a, b relatifs, n de 2 à 18)", () => {
    for (let n = 2; n <= 18; n++) for (let a = -n - 3; a <= n + 3; a += 1) for (let b = -n; b <= n; b += 1) {
      const r = resoudreCongruence(a, b, n);
      const brut = solutionsParBalayage(a, b, n);
      expect(r.classes).toEqual(brut);
      expect(r.d).toBe(pgcd(a, n));
      expect(brut.length).toBe(r.solvable ? r.d : 0);
      for (const x of r.classes) expect(mod(a * x, n)).toBe(mod(b, n));
    }
  });
  it("exemples du programme", () => {
    expect(resoudreCongruence(3, 5, 7).classes).toEqual([4]);
    expect(resoudreCongruence(4, 3, 10).solvable).toBe(false);
    expect(resoudreCongruence(6, 9, 15).classes).toEqual([4, 9, 14]);
    expect(resoudreCongruence(6, 12, 9).classes).toEqual([2, 5, 8]);
    expect(resoudreCongruence(5, 1, 12).classes).toEqual([5]);
    expect(resoudreCongruence(0, 0, 5).classes).toEqual([0, 1, 2, 3, 4]);
    expect(resoudreCongruence(0, 1, 5).solvable).toBe(false);
  });
  it("inverse modulaire et ligne de produits", () => {
    expect(inverseMod(7, 26)).toBe(15);
    expect(inverseMod(4, 10)).toBeNull();
    expect(inverseMod(5, 1)).toBe(0);
    expect(ligneProduits(3, 7)).toEqual([0, 3, 6, 2, 5, 1, 4]);
  });
  it("étapes : bornes et contenu cohérents", () => {
    expect(construireEtapesReduction(resoudreCongruence(4, 3, 10))).toHaveLength(3);
    const e = construireEtapesReduction(resoudreCongruence(6, 9, 15));
    expect(e.length).toBeGreaterThanOrEqual(6);
    expect(e.at(-1)!.explication).toContain("Vérification");
    expect(etapeBalayage(resoudreCongruence(3, 5, 7), 4).explication).toContain("solution");
    expect(etapeBalayage(resoudreCongruence(3, 5, 7), 3).explication).toContain("pas une solution");
  });
  it("simplification : 6x ≡ 12 (mod 9) devient x ≡ 2 (mod 3) ; la version fautive perd des solutions", () => {
    const s = simplification(6, 12, 9)!;
    expect([s.g, s.h, s.aS, s.bS, s.nS]).toEqual([6, 3, 1, 2, 3]);
    expect(s.vraies).toBe(3);
    expect(s.simplifiees).toBe(3);
    expect(s.fautives).toBe(1);
    expect(simplification(3, 5, 7)).toBeNull();
    for (let n = 2; n <= 20; n++) for (let a = 0; a <= 20; a++) for (let b = 0; b <= 20; b++) {
      const t = simplification(a, b, n);
      if (t) expect(t.simplifiees).toBe(t.vraies);
    }
  });
  it("saisie et exemples", () => {
    expect(lireCoefA("−7")).toEqual({ ok: true, valeur: -7 });
    expect(lireCoefA("12345").ok).toBe(false);
    expect(lireModule("1").ok).toBe(false);
    expect(lireModule("121").ok).toBe(false);
    expect(lireModule("12")).toEqual({ ok: true, valeur: 12 });
    expect(EXEMPLES_EQ.length).toBeGreaterThanOrEqual(3);
  });
  it("défis : reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 80; g++) {
      const d = genererDefiEq(g);
      genres.add(d.genre);
      expect(genererDefiEq(g)).toEqual(d);
      expect(verifierDefiEq(d, d.attendu).ok).toBe(true);
      if (d.type === "nombre" && d.genre !== "trouverB") expect(verifierDefiEq(d, String(Number(d.attendu) + 1)).ok).toBe(false);
      if (d.genre === "resoudre") expect(mod(d.a * Number(d.attendu), d.n)).toBe(mod(d.b, d.n));
      if (d.genre === "nombre") expect(String(solutionsParBalayage(d.a, d.b, d.n).length)).toBe(d.attendu);
      if (d.genre === "trouverB") {
        const dd = pgcd(d.a, d.n);
        for (let b = 1; b < d.n; b++) expect(verifierDefiEq(d, String(b)).ok).toBe(solutionsParBalayage(d.a, b, d.n).length > 0);
        expect(dd).toBeGreaterThan(1);
      }
    }
    expect(genres.size).toBe(4);
    expect(verifierDefiEq(genererDefiEq(2), "x").saisieInvalide ?? true).toBeTruthy();
  });
});
