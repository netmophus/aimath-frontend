import { describe, expect, it } from "vitest";

import {
  EXEMPLES_RECT,
  NB_TYPES_RECT,
  ajusterDimensions,
  analyseRect,
  categorie,
  couplesDiviseurs,
  dispositionInitiale,
  dispositionsExactes,
  diviseursDe,
  essaisLignes,
  genererDefiRect,
  lireNprect,
  phraseRect,
  verdictRect,
  verifierDefiRect,
} from "@/lib/laboArith/nprect";

describe("nprect : rectangles et diviseurs", () => {
  it("lecture : bornes et signes", () => {
    expect(lireNprect("12")).toEqual({ ok: true, valeur: 12 });
    expect(lireNprect("−13")).toEqual({ ok: true, valeur: -13 });
    expect(lireNprect(" 1 000 ")).toEqual({ ok: true, valeur: 1000 });
    expect(lireNprect("10001").ok).toBe(false);
    expect(lireNprect("abc").ok).toBe(false);
    expect(lireNprect("3,5").ok).toBe(false);
  });
  it("diviseurs et couples de référence", () => {
    expect(diviseursDe(12)).toEqual([1, 2, 3, 4, 6, 12]);
    expect(couplesDiviseurs(12)).toEqual([[1, 12], [2, 6], [3, 4]]);
    expect(couplesDiviseurs(17)).toEqual([[1, 17]]);
    expect(couplesDiviseurs(24).length).toBe(4);
    expect(couplesDiviseurs(29)).toEqual([[1, 29]]);
    expect(couplesDiviseurs(36)).toContainEqual([6, 6]);
    expect(dispositionsExactes(12).length).toBe(6);
  });
  it("classification : 0, 1, premiers, composés, négatifs", () => {
    expect(categorie(0)).toBe("zero");
    expect(categorie(1)).toBe("unite");
    expect(categorie(-1)).toBe("unite");
    expect(categorie(17)).toBe("premier");
    expect(categorie(-17)).toBe("premier");
    expect(categorie(24)).toBe("compose");
    expect(verdictRect(0).titre).toContain("ni premier ni composé");
    expect(verdictRect(-13).texte).toContain("quatre diviseurs");
    expect(verdictRect(29).categorie).toBe("premier");
  });
  it("un nombre est premier ssi un seul couple (balayage 2..400)", () => {
    for (let n = 2; n <= 400; n++) expect(couplesDiviseurs(n).length === 1).toBe(categorie(n) === "premier");
  });
  it("rectangle : exact, reste, manque", () => {
    expect(analyseRect(24, 4, 6).exacte).toBe(true);
    const a = analyseRect(24, 5, 4);
    expect(a.exacte).toBe(false);
    expect(a.reste).toBe(4);
    expect(a.q).toBe(4);
    expect(a.r).toBe(4);
    expect(analyseRect(24, 5, 5).vides).toBe(1);
    expect(phraseRect(analyseRect(24, 5, 4))).toContain("reste 4");
    expect(phraseRect(analyseRect(24, 5, 5))).toContain("manque 1");
  });
  it("dimensions bornées à 800 cases", () => {
    expect(ajusterDimensions(400, 20, 20, "l", 400)).toEqual({ lignes: 400, colonnes: 2 });
    expect(ajusterDimensions(12, 3, 4, "c", 99)).toEqual({ lignes: 3, colonnes: 12 });
    expect(ajusterDimensions(12, 3, 4, "l", 0)).toEqual({ lignes: 1, colonnes: 4 });
    expect(dispositionInitiale(12)).toEqual({ lignes: 3, colonnes: 4 });
    expect(dispositionInitiale(17)).toEqual({ lignes: 1, colonnes: 17 });
  });
  it("essais de lignes : exact ssi le reste est nul", () => {
    expect(essaisLignes(17).filter((e) => e.exact).map((e) => e.lignes)).toEqual([1]);
    expect(essaisLignes(24).filter((e) => e.exact).map((e) => e.lignes)).toEqual([1, 2, 3, 4]);
  });
  it("exemples initiaux", () => {
    expect(EXEMPLES_RECT.map((e) => e.n).slice(0, 4)).toEqual([12, 17, 24, 29]);
  });
  it("défis : 40 graines, bonne réponse acceptée, mauvaise refusée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiRect(g);
      genres.add(d.genre);
      expect(genererDefiRect(g)).toEqual(d);
      expect(d.explication.length).toBeGreaterThan(10);
      let bonne: string;
      let fausse: string;
      if (d.genre === "compterDispositions") {
        bonne = String(diviseursDe(d.n).length);
        fausse = String(diviseursDe(d.n).length + 1);
      } else if (d.genre === "resteLignes") {
        bonne = String(d.n % (d.p as number));
        fausse = String((d.n % (d.p as number)) + 1);
      } else if (d.genre === "trouverPremier") {
        bonne = String(Array.from({ length: (d.q as number) - (d.p as number) + 1 }, (_, i) => (d.p as number) + i).find((x) => categorie(x) === "premier"));
        fausse = "4";
      } else if (d.genre === "estPremier") {
        bonne = categorie(d.n) === "premier" ? "Non" : "Oui";
        fausse = bonne === "Oui" ? "Non" : "Oui";
      } else {
        bonne = categorie(d.n) === "premier" ? "Premier" : categorie(d.n) === "compose" ? "Composé" : "Ni premier ni composé";
        fausse = bonne === "Premier" ? "Composé" : "Premier";
      }
      expect(verifierDefiRect(d, bonne).ok).toBe(true);
      expect(verifierDefiRect(d, fausse).ok).toBe(false);
    }
    expect(genres.size).toBe(NB_TYPES_RECT);
    expect(verifierDefiRect(genererDefiRect(1), "abc").saisieInvalide).toBe(true);
    expect(verifierDefiRect(genererDefiRect(1), " − 1 ").ok).toBe(false);
  });
});
