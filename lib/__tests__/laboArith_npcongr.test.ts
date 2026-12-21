import { describe, expect, it } from "vitest";

import {
  EXEMPLES_CONGR,
  NB_TYPES_CONGR,
  analyseCongr,
  bilanModule,
  etapesCongr,
  genererDefiCongr,
  lireCoefCongr,
  lireModuleCongr,
  lireNombreOuAucune,
  moduleDeComparaison,
  nbSolutionsFormule,
  presetCongr,
  solutionsBalayage,
  verifierDefiCongr,
  verifierSolutions,
} from "@/lib/laboArith/npcongr";
import { analyseInverse } from "@/lib/laboArith/inverses";

describe("npcongr : ax ≡ b (mod n)", () => {
  it("références du cahier des charges", () => {
    expect(analyseCongr(3, 4, 7).classes).toEqual([6]);
    const c = analyseCongr(6, 9, 15);
    expect(c.d).toBe(3);
    expect(c.classes).toEqual([4, 9, 14]);
    expect(analyseCongr(4, 3, 8).classes).toEqual([]);
    expect(analyseCongr(4, 3, 8).nbSolutions).toBe(0);
    expect(analyseCongr(0, 0, 5).classes).toEqual([0, 1, 2, 3, 4]);
    expect(analyseCongr(0, 0, 5).nbSolutions).toBe(5);
    expect(analyseInverse(7, 26).inverse).toBe(15);
    expect(analyseCongr(7, 1, 26).classes).toEqual([15]);
    expect(analyseCongr(7, 1, 26).inverseA).toBe(15);
  });
  it("a ≡ 0 : n solutions si b ≡ 0, aucune sinon (a multiple de n, négatif)", () => {
    expect(analyseCongr(0, 3, 5).classes).toEqual([]);
    expect(analyseCongr(10, 5, 5).classes).toEqual([0, 1, 2, 3, 4]);
    expect(analyseCongr(-15, 0, 5).nbSolutions).toBe(5);
    expect(analyseCongr(-15, 3, 5).nbSolutions).toBe(0);
    expect(analyseCongr(5, 2, 5).nbSolutions).toBe(0);
  });
  it("accord avec le balayage et la formule (n ≤ 24, a et b relatifs)", () => {
    for (let n = 2; n <= 24; n++)
      for (let a = -n; a <= n + 3; a++)
        for (let b = -3; b <= n; b++) {
          const r = analyseCongr(a, b, n);
          expect(r.classes).toEqual(solutionsBalayage(a, b, n));
          expect(r.nbSolutions).toBe(nbSolutionsFormule(a, b, n));
        }
  });
  it("vérification de chaque solution par substitution", () => {
    const r = analyseCongr(6, 9, 15);
    const v = verifierSolutions(6, 9, 15, r.classes);
    expect(v.map((s) => [s.x, s.produit, s.reste])).toEqual([[4, 24, 9], [9, 54, 9], [14, 84, 9]]);
    expect(v.every((s) => s.ok)).toBe(true);
  });
  it("étapes : non vides, contiennent l'inverse de Bézout", () => {
    for (const p of EXEMPLES_CONGR) expect(etapesCongr(p.a, p.b, p.n).length).toBeGreaterThanOrEqual(3);
    expect(etapesCongr(7, 1, 26).some((e) => e.tex.includes("15"))).toBe(true);
    expect(etapesCongr(4, 3, 8).some((e) => e.explication.includes("aucune solution"))).toBe(true);
  });
  it("saisies et limites", () => {
    expect(lireModuleCongr("1").ok).toBe(false);
    expect(lireModuleCongr("1000").ok).toBe(false);
    expect(lireModuleCongr("999").ok).toBe(true);
    expect(lireCoefCongr("−7", "a")).toEqual({ ok: true, valeur: -7 });
    expect(lireCoefCongr("10000", "b").ok).toBe(false);
    expect(lireNombreOuAucune("aucune")).toEqual({ ok: true, valeur: 0 });
    expect(presetCongr("c6-9-15").n).toBe(15);
  });
  it("comparaison module premier / composé", () => {
    const p = bilanModule(1, 7);
    expect(p).toMatchObject({ unique: 6, aucune: 0, plusieurs: 0, premier: true, premierNonInversible: null });
    const c = bilanModule(1, 8);
    expect(c.premier).toBe(false);
    expect(c.unique).toBe(4);
    expect(c.premierNonInversible).toBe(2);
    expect(moduleDeComparaison(7)).toBe(8);
    expect(moduleDeComparaison(8)).toBe(7);
    expect(moduleDeComparaison(2)).toBe(4);
  });
  it("défis : 4 types, reproductibles, bonne réponse acceptée, fausse refusée (40 graines)", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiCongr(g);
      genres.add(d.genre);
      expect(genererDefiCongr(g)).toEqual(d);
      expect(verifierDefiCongr(d, String(d.attendu)).ok).toBe(true);
      expect(verifierDefiCongr(d, String(d.attendu).replace("-", "−")).ok).toBe(true);
      expect(verifierDefiCongr(d, d.genre === "inverse" ? "0" : String(d.attendu + 1)).ok).toBe(false);
      expect(verifierDefiCongr(d, "abc").saisieInvalide).toBe(true);
      expect(d.explication.length).toBeGreaterThan(10);
    }
    expect(genres.size).toBe(NB_TYPES_CONGR);
  });
});
