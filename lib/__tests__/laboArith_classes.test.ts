import { describe, expect, it } from "vitest";
import {
  EXEMPLES_CLASSES,
  classeDe,
  couleurClasse,
  genererDefiClasses,
  grouperParClasse,
  lireListe,
  membres,
  planAddition,
  planMultiplication,
  verifierDefiClasses,
} from "@/lib/laboArith/classes";

describe("classes modulo n", () => {
  it("classeDe gère les négatifs", () => {
    expect(classeDe(-1, 5)).toBe(4);
    expect(classeDe(-5, 5)).toBe(0);
    expect(classeDe(13, 5)).toBe(3);
  });
  it("membres de la classe dans [-3n, 3n]", () => {
    expect(membres(3, 5, -15, 15)).toEqual([-12, -7, -2, 3, 8, 13]);
    expect(membres(0, 4, -12, 12)).toEqual([-12, -8, -4, 0, 4, 8, 12]);
    for (const v of membres(2, 7, -21, 21)) expect(classeDe(v, 7)).toBe(2);
  });
  it("couleurs distinctes pour chaque classe", () => {
    const cs = new Set(Array.from({ length: 24 }, (_, r) => couleurClasse(r, 24)));
    expect(cs.size).toBe(24);
  });
  it("addition : rotation, résultat réduit", () => {
    const p = planAddition(5, 4, 7);
    expect(p.resultat).toBe(2);
    expect(p.etapes.map((e) => e.pos)).toEqual([5, 9, 2]);
    expect(p.etapes[1].arc).toEqual({ de: 5, delta: 4 });
  });
  it("multiplication : y ajouts de x, 2 × 3 = 0 modulo 6", () => {
    const p = planMultiplication(2, 3, 6);
    expect(p.resultat).toBe(0);
    expect(p.etapes.map((e) => e.pos)).toEqual([0, 2, 4, 6, 0]);
    for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) expect(planMultiplication(x, y, 9).resultat).toBe((x * y) % 9);
  });
  it("lecture d'une liste d'entiers", () => {
    expect(lireListe("−5, 3  7;10 -1")).toEqual({ ok: true, valeurs: [-5, 3, 7, 10, -1] });
    expect(lireListe("").ok).toBe(false);
    expect(lireListe("3, x").ok).toBe(false);
    expect(lireListe("1 2 3 4 5 6 7 8 9 10 11 12 13").ok).toBe(false);
    expect(lireListe("5000").ok).toBe(false);
  });
  it("regroupement par classe", () => {
    const g = grouperParClasse([-5, 3, 7, 10, -1, 12], 4);
    expect(g[3]).toEqual([-5, 3, 7, -1]);
    expect(g[1]).toEqual([]);
    expect(g[2]).toEqual([10]);
    expect(g[0]).toEqual([12]);
  });
  it("exemples valides", () => {
    for (const e of EXEMPLES_CLASSES) {
      expect(e.n).toBeGreaterThanOrEqual(2);
      expect(e.x).toBeLessThan(e.n);
      expect(e.y).toBeLessThan(e.n);
      expect(e.sel).toBeLessThan(e.n);
      expect(lireListe(e.liste).ok).toBe(true);
    }
  });
  it("défis : reproductibles, variés, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 50; g++) {
      const d = genererDefiClasses(g);
      expect(genererDefiClasses(g)).toEqual(d);
      genres.add(d.genre);
      expect(verifierDefiClasses(d, d.attendu).ok).toBe(true);
      if (d.type === "nombre") expect(verifierDefiClasses(d, String(Number(d.attendu) + 1)).ok).toBe(false);
    }
    expect(genres.size).toBe(5);
  });
});
