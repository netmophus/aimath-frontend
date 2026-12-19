import { describe, expect, it } from "vitest";
import {
  EXEMPLES_CONG,
  analyseCongruence,
  fenetreCong,
  genererDefiCong,
  membresClasse,
  planGlissement,
  verifierDefiCong,
} from "@/lib/laboArith/congruences";

describe("congruences", () => {
  it("analyse : restes dans [0, n-1], verdict et facteur k", () => {
    const x = analyseCongruence(-7, 3, 5);
    expect(x).toMatchObject({ qa: -2, ra: 3, qb: 0, rb: 3, congrus: true, diff: -10, k: -2 });
    const y = analyseCongruence(17, 8, 5);
    expect(y).toMatchObject({ ra: 2, rb: 3, congrus: false, diff: 9, k: null });
    expect(y.rd).toBe(4);
  });
  it("congruent exactement quand n divise a-b", () => {
    for (let a = -30; a <= 30; a += 3)
      for (let b = -30; b <= 30; b += 7)
        for (const n of [2, 3, 5, 7, 12]) {
          const an = analyseCongruence(a, b, n);
          expect(an.congrus).toBe((a - b) % n === 0);
          expect(an.k !== null).toBe(an.congrus);
        }
  });
  it("membres d'une classe dans un intervalle", () => {
    expect(membresClasse(2, 5, -8, 12)).toEqual([-8, -3, 2, 7, 12]);
    expect(membresClasse(-3, 5, 0, 10)).toEqual([2, 7]);
    expect(membresClasse(0, 4, 1, 3)).toEqual([]);
  });
  it("fenêtre contient a, b, 0 et n-1", () => {
    const w = fenetreCong(-7, 23, 5);
    expect(w.lo).toBeLessThanOrEqual(-7);
    expect(w.hi).toBeGreaterThanOrEqual(23);
    expect(fenetreCong(2, 3, 24).hi).toBeGreaterThanOrEqual(23);
  });
  it("glissement : positions par pas de n, arrivée sur les restes", () => {
    const p = planGlissement(23, -7, 5);
    expect(p.etapes[0]).toMatchObject({ phase: "depart", posA: 23, posB: -7 });
    expect(p.etapes[1]).toMatchObject({ posA: 18, posB: -2, faitsA: 1, faitsB: 1 });
    const dernier = p.etapes.at(-1)!;
    expect(dernier).toMatchObject({ phase: "verdict", posA: 3, posB: 3 });
    for (const e of p.etapes) {
      expect(((e.posA - 23) % 5 + 5) % 5).toBe(0);
      expect(((e.posB + 7) % 5 + 5) % 5).toBe(0);
    }
    const pb = planGlissement(-60, 60, 2);
    expect(pb.etapes.length).toBeLessThanOrEqual(10);
    expect(pb.etapes.at(-1)).toMatchObject({ posA: 0, posB: 0 });
  });
  it("sans mouvement quand a et b sont déjà des restes", () => {
    const p = planGlissement(2, 3, 5);
    expect(p.etapes.map((e) => e.phase)).toEqual(["depart", "verdict"]);
  });
  it("exemples : les quatre cas demandés", () => {
    const par = Object.fromEntries(EXEMPLES_CONG.map((e) => [e.id, analyseCongruence(e.a, e.b, e.n)]));
    expect(par.positif.congrus).toBe(true);
    expect(par.negatif.congrus).toBe(true);
    expect(par.negatif.a).toBeLessThan(0);
    expect(par.nul.ra).toBe(0);
    expect(par.noncongrus.congrus).toBe(false);
  });
  it("défis : reproductibles, variés, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 50; g++) {
      const d = genererDefiCong(g);
      expect(genererDefiCong(g)).toEqual(d);
      genres.add(d.genre);
      expect(verifierDefiCong(d, d.attendu).ok).toBe(true);
      if (d.type === "choix") expect(verifierDefiCong(d, d.attendu === "Oui" ? "Non" : "Oui").ok).toBe(false);
    }
    expect(genres.size).toBe(5);
  });
  it("défi « trouver b » : toute valeur congrue de l'intervalle est acceptée", () => {
    let vu = false;
    for (let g = 1; g <= 60 && !vu; g++) {
      const d = genererDefiCong(g);
      if (d.genre !== "trouverB" || !d.intervalle) continue;
      vu = true;
      const { a, n, lo, hi } = d.intervalle;
      const bons = membresClasse(a, n, lo, hi);
      expect(bons.length).toBeGreaterThan(0);
      for (const v of bons) expect(verifierDefiCong(d, String(v)).ok).toBe(true);
      expect(verifierDefiCong(d, String(bons[0] + 1)).ok).toBe(false);
      expect(verifierDefiCong(d, String(bons[0] + n * 1000)).ok).toBe(false);
    }
    expect(vu).toBe(true);
  });
});
