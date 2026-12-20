import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import ExpCoprimes from "@/components/labo-arith/ExpCoprimes";
import {
  EXEMPLES_COPRIMES,
  analyseCouple,
  categorieCase,
  compterLigne,
  comptage,
  construireGrille,
  contreExemples,
  diviseurs,
  estPremier,
  genererDefiCoprimes,
  lireEntierGuide,
  lireN0,
  pgcd,
  plusPetitCompose,
  presetCoprimes,
  teinteDuPgcd,
  verifierDefiCoprimes,
} from "@/lib/laboArith/coprimes";

const brute = (a: number, b: number) => {
  let g = 1;
  for (let d = 1; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) g = d;
  return g;
};

describe("premiers entre eux", () => {
  it("lecture de n0", () => {
    expect(lireN0("100")).toEqual({ ok: true, valeur: 100 });
    expect(lireN0("0").ok).toBe(false);
    expect(lireN0("501").ok).toBe(false);
    expect(lireN0("abc").ok).toBe(false);
    expect(lireN0("").ok).toBe(false);
  });
  it("PGCD, premiers, diviseurs : accord avec la force brute", () => {
    for (let a = 1; a <= 80; a++) {
      expect(diviseurs(a).length).toBe(Array.from({ length: a }, (_, k) => k + 1).filter((d) => a % d === 0).length);
      expect(estPremier(a)).toBe(a >= 2 && diviseurs(a).length === 2);
      for (let b = 1; b <= 80; b++) expect(pgcd(a, b)).toBe(brute(a, b));
    }
  });
  it("grille : cases, diagonale, symétrie", () => {
    const g = construireGrille(100, 12);
    expect(g.taille).toBe(12);
    for (let i = 0; i < 12; i++) {
      expect(g.pgcd[i][i]).toBe(100 + i);
      for (let j = 0; j < 12; j++) expect(g.pgcd[i][j]).toBe(g.pgcd[j][i]);
    }
    expect(construireGrille(1, 3).taille).toBe(6);
    expect(construireGrille(1, 99).taille).toBe(24);
    expect(categorieCase(4, 4)).toBe("diagonale");
    expect(categorieCase(1, 1)).toBe("diagonale");
    expect(categorieCase(8, 15)).toBe("premiers");
    expect(categorieCase(6, 9)).toBe("non-premiers");
    expect(teinteDuPgcd(1)).toBe(0);
    expect(teinteDuPgcd(9)).toBe(4);
  });
  it("comptage et valeurs de référence", () => {
    const c = comptage(construireGrille(1, 12));
    let n = 0;
    for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) if (brute(a, b) === 1) n++;
    expect(c.premiersEntreEux).toBe(n);
    expect(c.total).toBe(144);
    expect(compterLigne(12, 24)).toBe(8);
    expect(compterLigne(12, 12)).toBe(4);
  });
  it("environ 61 % sur une grande plage (6/π² ≈ 0,6079)", () => {
    const N = 1500;
    let n = 0;
    for (let a = 1; a <= N; a++) for (let b = 1; b <= N; b++) if (pgcd(a, b) === 1) n++;
    expect(Math.abs(n / (N * N) - 6 / Math.PI ** 2)).toBeLessThan(0.005);
    expect(Math.round((n / (N * N)) * 100)).toBe(61);
  });
  it("analyse : justification et cas contre-intuitifs", () => {
    const a = analyseCouple(8, 15);
    expect(a.premiersEntreEux).toBe(true);
    expect(a.premierA || a.premierB).toBe(false);
    expect(a.justification).toContain("1 est le seul diviseur commun");
    const b = analyseCouple(7, 21);
    expect(b.pgcd).toBe(7);
    expect(b.premierA).toBe(true);
    expect(b.justification).toContain("7 divise à la fois 7 et 21");
    expect(analyseCouple(12, 18).justification).toContain("6 divise à la fois 12 et 18");
    expect(analyseCouple(12, 18).communs).toEqual([1, 2, 3, 6]);
    expect(analyseCouple(1, 1).pgcd).toBe(1);
    expect(analyseCouple(1, 1).premierA).toBe(false);
    expect(analyseCouple(13, 13).remarque).toContain("premiers");
    expect(analyseCouple(13, 17).premiersEntreEux).toBe(true);
    const ce = contreExemples(construireGrille(1, 24));
    expect(ce.aucunPremier).toEqual([4, 9]);
    expect(ce.premierMaisPgcd).toEqual([2, 4]);
  });
  it("exemples prédéfinis cohérents", () => {
    expect(EXEMPLES_COPRIMES.length).toBeGreaterThanOrEqual(6);
    for (const e of EXEMPLES_COPRIMES) {
      expect(e.a).toBeGreaterThanOrEqual(e.n0);
      expect(e.a).toBeLessThan(e.n0 + e.taille);
      expect(e.b).toBeGreaterThanOrEqual(e.n0);
      expect(e.b).toBeLessThan(e.n0 + e.taille);
      expect(presetCoprimes(e.id)).toBe(e);
    }
  });
  it("défis : 3 niveaux, reproductibles, correction calculée", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiCoprimes(g);
      expect(genererDefiCoprimes(g)).toEqual(d);
      expect(d.niveau).toBe(((g - 1) % 3) + 1);
      expect(d.enonce.startsWith(`Niveau ${d.niveau}`)).toBe(true);
      if (d.niveau === 1) {
        const oui = brute(d.a, d.b) === 1;
        expect(verifierDefiCoprimes(d, oui ? "Oui" : "Non").ok).toBe(true);
        expect(verifierDefiCoprimes(d, oui ? "Non" : "Oui").ok).toBe(false);
        expect(verifierDefiCoprimes(d, "").saisieInvalide).toBe(true);
      } else if (d.niveau === 2) {
        let n = 0;
        for (let b = 1; b <= d.K; b++) if (brute(d.a, b) === 1) n++;
        expect(verifierDefiCoprimes(d, String(n)).ok).toBe(true);
        expect(verifierDefiCoprimes(d, String(n + 1)).ok).toBe(false);
        expect(verifierDefiCoprimes(d, "abc").saisieInvalide).toBe(true);
      } else {
        const m = plusPetitCompose(d.liste) as number;
        expect(m).toBeGreaterThanOrEqual(4);
        expect(estPremier(m)).toBe(false);
        for (const v of d.liste) expect(brute(m, v)).toBe(1);
        expect(verifierDefiCoprimes(d, String(m)).ok).toBe(true);
        expect(verifierDefiCoprimes(d, "1").ok).toBe(false);
        expect(verifierDefiCoprimes(d, String(d.liste[0])).ok).toBe(false);
      }
    }
  });
  it("saisie des guides", () => {
    expect(lireEntierGuide(" 4 ")).toBe(4);
    expect(lireEntierGuide("4,0")).toBe(4);
    expect(lireEntierGuide("x")).toBeNull();
    expect(lireEntierGuide("")).toBeNull();
  });
  it("rendu statique sans exception", () => {
    expect(renderToStaticMarkup(createElement(ExpCoprimes))).toContain("Premiers entre eux");
    for (const e of EXEMPLES_COPRIMES) expect(renderToStaticMarkup(createElement(ExpCoprimes, { exemple: e.id }))).toContain("PGCD");
    expect(renderToStaticMarkup(createElement(ExpCoprimes, { exemple: "inconnu" }))).toContain("Grille");
  });
});
