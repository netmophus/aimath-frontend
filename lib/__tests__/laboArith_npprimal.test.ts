import { describe, expect, it } from "vitest";

import {
  EXEMPLES_PRIMAL,
  NB_TYPES_PRIMAL,
  analysePrimal,
  conclusionPrimal,
  couplesFigure,
  encadrementTex,
  explicationRacine,
  genererDefiPrimal,
  lireNpprimal,
  lireOuiNon,
  piegeRacine,
  scorePredictions,
  verifierDefiPrimal,
} from "@/lib/laboArith/npprimal";
import { estPremier } from "@/lib/premiers";

describe("npprimal : test de primalité", () => {
  it("lecture et bornes", () => {
    expect(lireNpprimal("97")).toEqual({ ok: true, valeur: 97 });
    expect(lireNpprimal("−97")).toEqual({ ok: true, valeur: -97 });
    expect(lireNpprimal("1 000 000").ok).toBe(true);
    expect(lireNpprimal("1000001").ok).toBe(false);
    expect(lireNpprimal("-1000001").ok).toBe(false);
    expect(lireNpprimal("2.5").ok).toBe(false);
  });
  it("valeurs de référence : premiers", () => {
    for (const n of [2, 97, 113, 257]) expect(analysePrimal(n).categorie).toBe("premier");
  });
  it("valeurs de référence : non premiers", () => {
    expect(analysePrimal(0).categorie).toBe("zero");
    expect(analysePrimal(1).categorie).toBe("unite");
    expect(analysePrimal(-1).categorie).toBe("unite");
    expect(analysePrimal(49).plusPetitDiviseur).toBe(7);
    expect(analysePrimal(143).plusPetitDiviseur).toBe(11);
    expect(analysePrimal(169).plusPetitDiviseur).toBe(13);
    expect(analysePrimal(221).plusPetitDiviseur).toBe(13);
    expect(analysePrimal(437).plusPetitDiviseur).toBe(19);
  });
  it("négatifs : élément premier de ℤ ssi |n| premier", () => {
    expect(analysePrimal(-97).categorie).toBe("premier");
    expect(conclusionPrimal(analysePrimal(-97))).toContain("élément premier de ℤ");
    expect(conclusionPrimal(analysePrimal(-143))).toContain("pas un élément premier");
    expect(conclusionPrimal(analysePrimal(0))).toContain("ni premier ni composé");
    expect(conclusionPrimal(analysePrimal(-1))).toContain("ni premier ni composé");
  });
  it("accord avec estPremier de 0 à 3000", () => {
    for (let n = 0; n <= 3000; n++) expect(analysePrimal(n).categorie === "premier").toBe(estPremier(n));
  });
  it("divisions : quotients, restes, arrêt au premier diviseur", () => {
    const a = analysePrimal(97);
    expect(a.r).toBe(9);
    expect(a.candidats).toEqual([2, 3, 5, 7]);
    expect(a.divisions.map((t) => t.reste)).toEqual([1, 1, 2, 6]);
    expect(a.divisions[0].quotient).toBe(48);
    const b = analysePrimal(437);
    expect(b.divisions[b.divisions.length - 1]).toMatchObject({ p: 19, quotient: 23, reste: 0, divise: true });
    expect(b.divisions.length).toBe(8);
    expect(encadrementTex(143)).toContain("11^2=121");
  });
  it("la racine doit être testée : 169, 49, 25", () => {
    for (const m of [169, 49, 25]) {
      const t = piegeRacine(m);
      expect(t).not.toBeNull();
      expect(t!.testesSansRacine.every((p) => m % p !== 0)).toBe(true);
      expect(m % t!.r).toBe(0);
      expect(explicationRacine(m)).toContain("il faut le tester");
    }
    expect(piegeRacine(143)).toBeNull();
    expect(piegeRacine(97)).toBeNull();
  });
  it("couples autour de la racine", () => {
    expect(couplesFigure(143)).toEqual([[1, 143], [11, 13]]);
    expect(couplesFigure(97)).toEqual([[1, 97]]);
    expect(couplesFigure(169)).toEqual([[1, 169], [13, 13]]);
  });
  it("prédictions : comparaison", () => {
    const a = analysePrimal(143);
    const preds = { 0: false, 1: false, 2: true } as Record<number, boolean>;
    expect(scorePredictions(a.divisions, preds, 3)).toEqual({ bonnes: 2, total: 3 });
    expect(scorePredictions(a.divisions, preds, 0)).toEqual({ bonnes: 0, total: 0 });
    expect(lireOuiNon(" Oui ")).toBe(true);
    expect(lireOuiNon("NON")).toBe(false);
    expect(lireOuiNon("peut-être")).toBeNull();
  });
  it("exemples fournis", () => {
    expect(EXEMPLES_PRIMAL.map((e) => e.n)).toEqual(expect.arrayContaining([97, 113, 143, 169, 221, 437, 2, 257, -97]));
  });
  it("défis : 40 graines, bonne réponse acceptée, fausse refusée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiPrimal(g);
      genres.add(d.genre);
      expect(genererDefiPrimal(g)).toEqual(d);
      expect(d.explication.length).toBeGreaterThan(10);
      if (d.type === "choix") {
        expect(verifierDefiPrimal(d, String(d.attendu)).ok).toBe(true);
        expect(verifierDefiPrimal(d, d.attendu === "Oui" ? "Non" : "Oui").ok).toBe(false);
        expect(d.attendu === "Oui").toBe(estPremier(d.n));
      } else {
        expect(verifierDefiPrimal(d, ` ${d.attendu} `).ok).toBe(true);
        expect(verifierDefiPrimal(d, String((d.attendu as number) + 1)).ok).toBe(false);
      }
    }
    expect(genres.size).toBe(NB_TYPES_PRIMAL);
    expect(verifierDefiPrimal(genererDefiPrimal(1), "abc").saisieInvalide).toBe(true);
  });
});
