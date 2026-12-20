import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ExpLots from "@/components/labo-arith/ExpLots";
import {
  EXEMPLES_LOTS,
  ETAPES_MAX,
  analyseLots,
  contenuLotMaximal,
  etatDistribution,
  genererDefiLots,
  lireQuantite,
  nbEtapesDistribution,
  nombresDeLotsPossibles,
  pgcdListe,
  planDessin,
  reponseAttendueLots,
  texteEtapeDistribution,
  toursParEtape,
  verifierDefiLots,
  SCENARIOS_LOTS,
} from "@/lib/laboArith/lots";

describe("partage en lots identiques", () => {
  it("lecture des quantités", () => {
    expect(lireQuantite("252")).toEqual({ ok: true, valeur: 252 });
    expect(lireQuantite(" 0 ")).toEqual({ ok: true, valeur: 0 });
    expect(lireQuantite("361").ok).toBe(false);
    expect(lireQuantite("-3").ok).toBe(false);
    expect(lireQuantite("").ok).toBe(false);
    expect(lireQuantite("abc").ok).toBe(false);
    expect(lireQuantite("99999999999").ok).toBe(false);
  });
  it("PGCD et cas particuliers", () => {
    expect(pgcdListe([252, 180])).toBe(36);
    expect(pgcdListe([48, 72, 120])).toBe(24);
    expect(pgcdListe([17, 19])).toBe(1);
    expect(pgcdListe([36, 36])).toBe(36);
    expect(pgcdListe([0, 90])).toBe(90);
    expect(pgcdListe([0, 0])).toBe(0);
    expect(analyseLots([0, 0], 5).maxLots).toBeNull();
    expect(analyseLots([0, 90], 7).restes).toEqual([0, 6]);
    expect(contenuLotMaximal([48, 72, 120])).toEqual([2, 3, 5]);
  });
  it("force brute : sans reste <=> n divise le PGCD ; liste des n possibles", () => {
    for (let a = 0; a <= 24; a++)
      for (let b = 0; b <= 24; b++)
        for (const c of [0, 12, 30]) {
          const q = [a, b, c];
          const poss: number[] = [];
          for (let n = 1; n <= 30; n++) {
            const brut = q.every((x) => x % n === 0);
            const an = analyseLots(q, n);
            expect(an.sansReste).toBe(brut);
            if (an.sansReste) expect(an.parts.map((p) => p * n)).toEqual(q);
            const g = pgcdListe(q);
            if (g > 0) expect(brut).toBe(g % n === 0);
            if (brut && n <= Math.max(g, 0)) poss.push(n);
          }
          const g = pgcdListe(q);
          if (g > 0 && g <= 30) expect(nombresDeLotsPossibles(q)).toEqual(poss);
        }
  }, 60000);
  it("distribution : étapes bornées, cohérentes", () => {
    for (const q of [[252, 180, 60], [360, 360, 360], [0, 0, 0], [17, 19, 3]])
      for (const n of [1, 2, 7, 360]) {
        const T = nbEtapesDistribution(q, n);
        expect(T).toBeLessThanOrEqual(ETAPES_MAX + 1);
        expect(toursParEtape(q, n)).toBeGreaterThanOrEqual(1);
        const f = etatDistribution(q, n, T - 1);
        expect(f.fini).toBe(true);
        expect(f.reserve).toEqual(analyseLots(q, n).restes);
        for (let s = 0; s < T; s++) {
          const e = etatDistribution(q, n, s);
          e.parLot.forEach((p, i) => expect(p * n + e.reserve[i]).toBe(q[i]));
        }
        expect(etatDistribution(q, n, 0).tours).toBe(0);
        expect(etatDistribution(q, n, 9999).fini).toBe(true);
      }
    expect(texteEtapeDistribution([252, 180], 7, 0, SCENARIOS_LOTS[0].categories.slice(0, 2))).toContain("Départ");
  });
  it("plan de dessin : échelle explicite quand c'est trop grand", () => {
    expect(planDessin([6, 4], 2).k).toBe(1);
    const p = planDessin([360, 360, 360], 1);
    expect(p.k).toBeGreaterThanOrEqual(1);
    expect(p.hautLots).toBeLessThanOrEqual(400);
    for (const n of [1, 3, 12, 13, 360]) {
      const pl = planDessin([360, 359, 1], n);
      expect(pl.nbAff).toBe(Math.min(n, 12));
      expect(pl.lotCols).toBeGreaterThanOrEqual(1);
    }
  });
  it("exemples", () => {
    expect(EXEMPLES_LOTS.length).toBeGreaterThanOrEqual(3);
    expect(EXEMPLES_LOTS.some((e) => e.q.includes(0))).toBe(true);
  });
  it("défis : trois niveaux, reproductibles, correction calculée", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiLots(g);
      expect(d.niveau).toBe(((g - 1) % 3) + 1);
      expect(d.enonce.startsWith(`Niveau ${d.niveau}`)).toBe(true);
      expect(genererDefiLots(g)).toEqual(d);
      for (const x of d.q) expect(x).toBeLessThanOrEqual(360);
      const bonne = reponseAttendueLots(d);
      expect(verifierDefiLots(d, bonne).ok).toBe(true);
      if (d.type === "nombre") {
        expect(verifierDefiLots(d, String(Number(bonne) + 1)).ok).toBe(false);
        expect(verifierDefiLots(d, "abc").saisieInvalide).toBe(true);
        if (d.genre === "maximum") expect(Number(bonne)).toBe(pgcdListe(d.q));
      } else {
        expect(verifierDefiLots(d, bonne === "Oui" ? "Non" : "Oui").ok).toBe(false);
        expect(verifierDefiLots(d, "").saisieInvalide).toBe(true);
      }
    }
    const oui = new Set<string>();
    for (let g = 1; g <= 90; g += 3) oui.add(reponseAttendueLots(genererDefiLots(g)));
    expect(oui.has("Oui") && oui.has("Non")).toBe(true);
  });
  it("rendu statique sans exception", () => {
    expect(renderToStaticMarkup(createElement(ExpLots))).toContain("Partage en lots identiques");
    for (const e of EXEMPLES_LOTS) expect(() => renderToStaticMarkup(createElement(ExpLots, { exemple: e.id }))).not.toThrow();
    expect(() => renderToStaticMarkup(createElement(ExpLots, { exemple: "inconnu" }))).not.toThrow();
  });
});
