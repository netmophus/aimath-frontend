import { describe, expect, it } from "vitest";

import {
  EXEMPLES_DIVISEURS,
  construireEtapes,
  couplesDe,
  diviseursDe,
  estCarreParfait,
  genererDefiDiviseurs,
  lireN,
  racineEntiere,
  verifierDefiDiviseurs,
} from "@/lib/laboArith/diviseurs";

describe("couples de diviseurs", () => {
  it("racine entière exacte", () => {
    for (let n = 1; n <= 200; n++) {
      const s = racineEntiere(n);
      expect(s * s).toBeLessThanOrEqual(n);
      expect((s + 1) * (s + 1)).toBeGreaterThan(n);
    }
  });
  it("diviseurs et couples", () => {
    expect(diviseursDe(36)).toEqual([1, 2, 3, 4, 6, 9, 12, 18, 36]);
    expect(couplesDe(36).map((c) => [c.d, c.e])).toEqual([[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]);
    expect(couplesDe(36).filter((c) => c.carre)).toHaveLength(1);
    expect(diviseursDe(1)).toEqual([1]);
    expect(diviseursDe(17)).toEqual([1, 17]);
  });
  it("les couples reconstituent tous les diviseurs (1..200) ; carré ⇔ nombre impair de diviseurs", () => {
    for (let n = 1; n <= 200; n++) {
      const viaCouples = [...new Set(couplesDe(n).flatMap((c) => [c.d, c.e]))].sort((x, y) => x - y);
      expect(viaCouples).toEqual(diviseursDe(n));
      expect(estCarreParfait(n)).toBe(diviseursDe(n).length % 2 === 1);
    }
  });
  it("étapes : intro, un test par d ≤ √n, arrêt, synthèse", () => {
    const e = construireEtapes(36);
    expect(e).toHaveLength(1 + 6 + 2);
    expect(e[6].explication).toContain("carré parfait");
    expect(e[e.length - 2].explication).toContain("On s'arrête");
    expect(e[e.length - 1].explication).toContain("9 diviseurs");
    expect(construireEtapes(17)[construireEtapes(17).length - 1].explication).toContain("n'a que deux diviseurs");
    expect(construireEtapes(1)).toHaveLength(1 + 1 + 2);
  });
  it("lecture de n", () => {
    expect(lireN(" 36 ")).toEqual({ ok: true, valeur: 36 });
    expect(lireN("0").ok).toBe(false);
    expect(lireN("201").ok).toBe(false);
    expect(lireN("x").ok).toBe(false);
  });
  it("exemples valides", () => {
    for (const p of EXEMPLES_DIVISEURS) expect(lireN(String(p.n)).ok).toBe(true);
  });
  it("défis : 4 genres, reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiDiviseurs(g);
      genres.add(d.genre);
      expect(genererDefiDiviseurs(g)).toEqual(d);
      expect(verifierDefiDiviseurs(d, d.attendu).ok).toBe(true);
      expect(verifierDefiDiviseurs(d, d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : String(Number(d.attendu) + 1)).ok).toBe(false);
    }
    expect(genres.size).toBe(4);
  });
});
