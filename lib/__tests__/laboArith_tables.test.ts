import { describe, expect, it } from "vitest";

import {
  bilanLigne,
  diviseursDeZero,
  expliquerCase,
  genererDefiTables,
  inversibles,
  observation,
  opposes,
  tableComplete,
  verifierDefiTables,
} from "@/lib/laboArith/tables";

describe("tables de Z/nZ", () => {
  it("table de multiplication modulo 6", () => {
    const t = tableComplete("multiplication", 6);
    expect(t[2]).toEqual([0, 2, 4, 0, 2, 4]);
    expect(t[5][5]).toBe(1);
  });
  it("inversibles et diviseurs de zéro modulo 6 et modulo 5", () => {
    expect(inversibles(6)).toEqual([{ x: 1, inv: 1 }, { x: 5, inv: 5 }]);
    expect(diviseursDeZero(6).map((d) => d.x)).toEqual([2, 3, 4]);
    expect(diviseursDeZero(5)).toEqual([]);
    expect(inversibles(5)).toHaveLength(4);
  });
  it("chaque élément est inversible, diviseur de zéro ou nul (n de 2 à 12)", () => {
    for (let n = 2; n <= 12; n++) {
      const inv = new Set(inversibles(n).map((v) => v.x));
      const dz = new Set(diviseursDeZero(n).map((v) => v.x));
      for (let x = 1; x < n; x++) expect(inv.has(x) !== dz.has(x)).toBe(true);
    }
  });
  it("opposés", () => {
    expect(opposes(6)[2]).toEqual({ x: 2, opp: 4 });
    expect(opposes(6)[0]).toEqual({ x: 0, opp: 0 });
  });
  it("multiplier par x est une bijection ssi x est inversible", () => {
    for (let n = 2; n <= 12; n++) {
      const inv = new Set(inversibles(n).map((v) => v.x));
      for (let x = 0; x < n; x++) expect(bilanLigne("multiplication", n, x).bijection).toBe(inv.has(x));
      for (let x = 0; x < n; x++) expect(bilanLigne("addition", n, x).bijection).toBe(true);
    }
  });
  it("explication d'une case", () => {
    const e = expliquerCase("multiplication", 7, 4, 5);
    expect(e.k).toBe(6);
    expect(e.tex).toContain("\\overline{20}");
    expect(e.texte).toContain("20 = 7 × 2 + 6");
  });
  it("observation sans théorème", () => {
    expect(observation(7)).toContain("premier");
    expect(observation(6)).toContain("n'est pas un nombre premier");
  });
  it("défis calculés, 4 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiTables(g);
      genres.add(d.genre);
      expect(verifierDefiTables(d, d.attendu).ok).toBe(true);
      if (d.type === "nombre") expect(verifierDefiTables(d, "99").ok).toBe(false);
    }
    expect(genres.size).toBe(4);
  });
});
