import { describe, expect, it } from "vitest";

import {
  CONTRE_EXEMPLES_CLASSIQUES,
  EXEMPLES_GAUSS,
  analyseGauss,
  chasseContreExemples,
  etapesGauss,
  exposant,
  facteurs,
  genererDefiGauss,
  lireGauss,
  partageFacteurs,
  verifierDefiGauss,
} from "@/lib/laboArith/gauss";
import { pgcdNb } from "@/lib/laboArith/bezout";

describe("Gauss", () => {
  it("lecture : a, b non nuls, bornes", () => {
    expect(lireGauss("-7", "a")).toEqual({ ok: true, valeur: -7 });
    expect(lireGauss("0", "a").ok).toBe(false);
    expect(lireGauss("0", "c").ok).toBe(true);
    expect(lireGauss("1000", "b").ok).toBe(false);
  });
  it("le théorème est vrai : a | bc et PGCD = 1 entraînent a | c (balayage)", () => {
    for (let a = -30; a <= 30; a++)
      for (let b = -30; b <= 30; b++)
        for (let c = -30; c <= 30; c++) {
          if (a === 0 || b === 0) continue;
          const A = analyseGauss(a, b, c);
          if (A.applicable) expect(A.conclusion).toBe(true);
        }
  });
  it("contre-exemples classiques", () => {
    for (const { a, b, c } of CONTRE_EXEMPLES_CLASSIQUES) {
      const A = analyseGauss(a, b, c);
      expect(A.h1).toBe(true);
      expect(A.conclusion).toBe(false);
      expect(A.h2).toBe(false);
    }
  });
  it("la chasse trouve des contre-exemples ssi PGCD ≠ 1 (N ≥ |a|)", () => {
    for (let a = 2; a <= 40; a++)
      for (let b = 1; b <= 40; b++) {
        const l = chasseContreExemples(a, b, a);
        expect(l.length > 0).toBe(pgcdNb(a, b) !== 1);
        for (const c of l) expect(c % (a / pgcdNb(a, b))).toBe(0);
      }
  });
  it("facteurs et partage des exposants", () => {
    expect(facteurs(360)).toEqual([{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }]);
    expect(exposant(0, 2)).toBeNull();
    for (const p of EXEMPLES_GAUSS) {
      const A = analyseGauss(p.a, p.b, p.c);
      const L = partageFacteurs(p.a, p.b, p.c);
      expect(L.every((l) => l.couvert)).toBe(A.h1);
      expect(L.every((l) => l.conclu)).toBe(A.conclusion);
    }
  });
  it("étapes pour chaque exemple et cas", () => {
    for (const p of EXEMPLES_GAUSS) expect(etapesGauss(p.a, p.b, p.c).length).toBeGreaterThanOrEqual(3);
    expect(etapesGauss(7, -5, 14).length).toBe(5);
  });
  it("défis : 4 genres, reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiGauss(g);
      genres.add(d.genre);
      expect(genererDefiGauss(g)).toEqual(d);
      if (d.genre === "applicable") {
        const oui = analyseGauss(d.a, d.b, d.c as number).applicable;
        expect(verifierDefiGauss(d, oui ? "Oui" : "Non").ok).toBe(true);
        expect(verifierDefiGauss(d, oui ? "Non" : "Oui").ok).toBe(false);
      }
      if (d.genre === "trouverC") {
        expect(verifierDefiGauss(d, String(d.a)).ok).toBe(true);
        expect(verifierDefiGauss(d, String(d.a + 1)).ok).toBe(false);
      }
      if (d.genre === "contreExemple") {
        const c = chasseContreExemples(d.a, d.b, d.a - 1)[0];
        expect(verifierDefiGauss(d, String(c)).ok).toBe(true);
        expect(verifierDefiGauss(d, "0").ok).toBe(false);
      }
      if (d.genre === "hypothese") {
        expect(verifierDefiGauss(d, "PGCD différent de 1").ok).toBe(true);
        expect(verifierDefiGauss(d, "PGCD égal à 1").ok).toBe(false);
      }
    }
    expect(genres.size).toBe(4);
  });
});
