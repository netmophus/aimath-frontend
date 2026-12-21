import { describe, expect, it } from "vitest";

import {
  COMPOSES_SUGGERES,
  EXEMPLES_EUCLIDE,
  LISTE_CHASSE_MAX,
  analyseEuclide,
  chasseContreExemples,
  etapesEuclide,
  explicationPartage,
  texFacteurs,
  facteursDe,
  genererDefiEuclide,
  lienLemme,
  lireFacteur,
  lireP,
  partageFacteurs,
  presetEuclide,
  tableauDivisibilite,
  verifierDefiEuclide,
} from "@/lib/laboArith/npeuclide";
import { estPremier } from "@/lib/premiers";

describe("npeuclide : lecture", () => {
  it("p interdit à 1, borné ; facteurs bornés", () => {
    expect(lireP("1").ok).toBe(false);
    expect(lireP("0").ok).toBe(false);
    expect(lireP("-7").ok).toBe(false);
    expect(lireP("10000").ok).toBe(false);
    expect(lireP("abc").ok).toBe(false);
    expect(lireP("9999")).toEqual({ ok: true, valeur: 9999 });
    expect(lireP(" 12 ")).toEqual({ ok: true, valeur: 12 });
    expect(lireFacteur("-9999")).toEqual({ ok: true, valeur: -9999 });
    expect(lireFacteur("0")).toEqual({ ok: true, valeur: 0 });
    expect(lireFacteur("10000").ok).toBe(false);
  });
});

describe("npeuclide : analyse", () => {
  it("références", () => {
    const a = analyseEuclide(7, 6, 14);
    expect([a.produit, a.pDivProduit, a.pDivA, a.pDivB, a.lemmeApplicable]).toEqual([84, true, false, true, true]);
    const b = analyseEuclide(6, 3, 4);
    expect([b.produit, b.pDivProduit, b.pDivA, b.pDivB, b.contreExemple, b.lemmeApplicable]).toEqual([12, true, false, false, true, false]);
    const c = analyseEuclide(5, 12, 35);
    expect([c.pDivProduit, c.pDivA, c.pDivB]).toEqual([true, false, true]);
  });
  it("le lemme d'Euclide se vérifie pour tout p premier ≤ 50 et |a|, |b| ≤ 60", () => {
    let violations = 0;
    for (let p = 2; p <= 50; p++) {
      if (!estPremier(p)) continue;
      for (let a = -60; a <= 60; a++)
        for (let b = -60; b <= 60; b++) {
          const an = analyseEuclide(p, a, b);
          if ((an.lemmeApplicable && !an.conclusion) || an.contreExemple) violations++;
        }
    }
    expect(violations).toBe(0);
  });
  it("facteur nul : tout p divise 0", () => {
    const an = analyseEuclide(7, 0, 5);
    expect([an.facteurNul, an.pDivProduit, an.pDivA, an.pDivB]).toEqual([true, true, true, false]);
    expect(facteursDe(0)).toBeNull();
    expect(facteursDe(-12)).toEqual([{ p: 2, e: 2 }, { p: 3, e: 1 }]);
    expect(facteursDe(1)).toEqual([]);
    expect(lienLemme(7, 0, 5)).toContain("divise 0");
    expect(lienLemme(6, 3, 4)).toContain("contre-exemple");
    expect(lienLemme(7, 6, 14)).toContain("garantit");
  });
  it("tableau 3 lignes avec ✓/✗", () => {
    const t = tableauDivisibilite(6, 3, 4);
    expect(t.map((x) => x.vrai)).toEqual([true, false, false]);
    expect(t[0].tex).toContain("\\mid");
    expect(t[1].tex).toContain("\\nmid");
    expect(tableauDivisibilite(7, 6, 14).map((x) => x.vrai)).toEqual([true, false, true]);
  });
  it("partage des facteurs : p | ab ⇔ toutes les lignes couvertes", () => {
    for (const p of [4, 6, 9, 12, 15, 18, 30]) {
      for (let a = -20; a <= 20; a++)
        for (let b = -20; b <= 20; b++) {
          const L = partageFacteurs(p, a, b);
          const an = analyseEuclide(p, a, b);
          if (L.every((l) => l.couvertProduit) !== an.pDivProduit || L.every((l) => l.couvertA) !== an.pDivA) throw new Error(`partage ${p} ${a} ${b}`);
        }
    }
    expect(explicationPartage(6, 3, 4)).toContain("partagés");
  });
});

describe("npeuclide : étapes", () => {
  it("cinq étapes, tous cas", () => {
    for (const e of EXEMPLES_EUCLIDE) expect(etapesEuclide(e.p, e.a, e.b).length).toBe(5);
    expect(etapesEuclide(6, 0, 0).length).toBe(5);
    expect(texFacteurs(-12)).toBe("-12=-2^{2}\\times 3");
    expect(texFacteurs(0)).toContain("pas de décomposition");
  });
});

describe("npeuclide : chasse au contre-exemple", () => {
  it("vide pour p premier, non vide pour p composé, plafonnée", () => {
    for (const p of [2, 3, 5, 7, 11, 13]) expect(chasseContreExemples(p, 60).total).toBe(0);
    for (const p of COMPOSES_SUGGERES) expect(chasseContreExemples(p, 60).total).toBeGreaterThan(0);
    expect(chasseContreExemples(6, 4).couples).toEqual([{ a: 2, b: 3 }, { a: 3, b: 4 }]);
    expect(chasseContreExemples(6, 5000).borne).toBe(60);
    expect(chasseContreExemples(4, 60).couples.length).toBeLessThanOrEqual(LISTE_CHASSE_MAX);
    for (const c of chasseContreExemples(12, 60).couples) expect(analyseEuclide(12, c.a, c.b).contreExemple).toBe(true);
  });
});

describe("npeuclide : exemples et défis", () => {
  it("exemples valides", () => {
    expect(EXEMPLES_EUCLIDE.length).toBeGreaterThanOrEqual(3);
    for (const e of EXEMPLES_EUCLIDE) expect(lireP(String(e.p)).ok).toBe(true);
    expect(presetEuclide("e6-3-4")).toMatchObject({ p: 6, a: 3, b: 4 });
  });
  it("40 graines : bonne réponse acceptée, mauvaise refusée, 4 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiEuclide(g);
      genres.add(d.genre);
      expect(genererDefiEuclide(g)).toEqual(d);
      expect(d.explication.length).toBeGreaterThan(10);
      if (d.type === "choix") {
        expect(verifierDefiEuclide(d, d.bonne as string).ok).toBe(true);
        const autre = (d.choix ?? []).find((c) => c !== d.bonne) as string;
        expect(verifierDefiEuclide(d, autre).ok).toBe(false);
        expect(verifierDefiEuclide(d, "").saisieInvalide).toBe(true);
      } else if (d.genre === "contreExemple") {
        const b = Number(d.bonne);
        expect(verifierDefiEuclide(d, ` ${b} `).ok).toBe(true);
        expect(verifierDefiEuclide(d, "0").ok).toBe(false);
        expect(verifierDefiEuclide(d, String(d.p)).ok).toBe(false);
        expect(verifierDefiEuclide(d, "x").saisieInvalide).toBe(true);
        const an = analyseEuclide(d.p, d.a, b);
        expect(an.pDivProduit && !an.pDivB && !an.pPremier).toBe(true);
      } else {
        expect(verifierDefiEuclide(d, String(d.bonne)).ok).toBe(true);
        expect(verifierDefiEuclide(d, String(Number(d.bonne) + 1)).ok).toBe(false);
        const b = Number(d.bonne);
        expect((d.a * b) % d.p).toBe(0);
        for (let j = 1; j < b; j++) expect((d.a * j) % d.p).not.toBe(0);
      }
      if (d.genre === "lequel") expect(estPremier(d.p)).toBe(true);
    }
    expect(genres.size).toBe(4);
  });
  it("conclure : Oui exactement pour p premier", () => {
    for (let g = 2; g <= 80; g += 4) {
      const d = genererDefiEuclide(g);
      expect(d.genre).toBe("conclure");
      expect(analyseEuclide(d.p, d.a, d.b as number).pDivProduit).toBe(true);
      expect(d.bonne).toBe(estPremier(d.p) ? "Oui" : "Non");
    }
  });
});
