import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import ExpDivCommuns from "@/components/labo-arith/ExpDivCommuns";
import {
  EXEMPLES_DC,
  analyseDC,
  candidats,
  diviseurs,
  dispositionVenn,
  evaluerSelection,
  genererDefiDC,
  indiceSelection,
  lireDiv,
  verifierDefiDC,
  verifierListeCommuns,
} from "@/lib/laboArith/divcommuns";

const pgcdBrut = (a: number, b: number) => {
  let g = 1;
  for (let d = 1; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) g = d;
  return g;
};

describe("diviseurs communs", () => {
  it("lecture : 0, négatifs, bornes, texte", () => {
    expect(lireDiv("24")).toMatchObject({ ok: true, valeur: 24 });
    const neg = lireDiv("-24");
    expect(neg).toMatchObject({ ok: true, valeur: 24, brute: -24 });
    expect(lireDiv("0").ok).toBe(false);
    expect(lireDiv("1000").ok).toBe(false);
    expect(lireDiv("").ok).toBe(false);
    expect(lireDiv("abc").ok).toBe(false);
    expect(lireDiv("99999999999999999999").ok).toBe(false);
  });
  it("exemples connus", () => {
    expect(analyseDC(24, 36).communs).toEqual([1, 2, 3, 4, 6, 12]);
    expect(analyseDC(24, 36).pgcd).toBe(12);
    expect(analyseDC(12, 35).communs).toEqual([1]);
    expect(analyseDC(18, 18).communs).toEqual(diviseurs(18));
    expect(analyseDC(1, 7).communs).toEqual([1]);
    expect(analyseDC(48, 180).pgcd).toBe(12);
    expect(analyseDC(48, 180).communs).toEqual([1, 2, 3, 4, 6, 12]);
  });
  it("accord avec la force brute et propriété sur une plage", () => {
    for (let a = 1; a <= 80; a++)
      for (let b = 1; b <= 80; b++) {
        const A = analyseDC(a, b);
        expect(A.pgcd).toBe(pgcdBrut(a, b));
        expect(A.propriete).toBe(true);
        expect(A.communs).toEqual(diviseurs(A.pgcd));
        expect(A.seulA.length + A.communs.length).toBe(A.da.length);
        expect(A.seulB.length + A.communs.length).toBe(A.db.length);
      }
    expect(analyseDC(840, 720).propriete).toBe(true);
    expect(diviseurs(840)).toHaveLength(32);
  });
  it("évaluation de la sélection et indices sans fuite", () => {
    const e = evaluerSelection([1, 2, 5], 24, 36);
    expect(e.bons).toEqual([1, 2]);
    expect(e.erreurs).toEqual([5]);
    expect(e.nbOublis).toBe(4);
    expect(evaluerSelection([1, 2, 3, 4, 6, 12], 24, 36).complet).toBe(true);
    expect(indiceSelection([1, 2], 24, 36, 1)).toBe("Il en manque 4.");
    expect(indiceSelection([1, 2, 5], 24, 36, 1)).toContain("1 de tes choix");
    expect(indiceSelection([1, 2, 3, 4, 6, 12], 24, 36, 2)).toContain("complète");
    expect(candidats(12, 35)).toEqual([1, 2, 3, 4, 5, 6, 7, 12, 35]);
  });
  it("liste saisie", () => {
    expect(verifierListeCommuns("1, 2 ; 3 4 6 12", 24, 36).ok).toBe(true);
    expect(verifierListeCommuns("1 2", 24, 36).ok).toBe(false);
    expect(verifierListeCommuns("x", 24, 36).saisieInvalide).toBe(true);
  });
  it("disposition : pas de chevauchement, hauteur adaptée", () => {
    for (const [a, b] of [[24, 36], [48, 180], [840, 720], [1, 7], [18, 18]]) {
      const A = analyseDC(a, b);
      const D = dispositionVenn(A.seulA, A.communs, A.seulB);
      const tous = [...D.zones.a, ...D.zones.b, ...D.zones.c];
      expect(tous).toHaveLength(A.seulA.length + A.seulB.length + A.communs.length);
      for (const p of tous) {
        expect(p.x - D.cote / 2).toBeGreaterThanOrEqual(0);
        expect(p.x + D.cote / 2).toBeLessThanOrEqual(360);
        expect(p.y - D.cote / 2).toBeGreaterThanOrEqual(0);
        expect(p.y + D.cote / 2).toBeLessThanOrEqual(D.hauteur);
      }
      for (let i = 0; i < tous.length; i++)
        for (let j = i + 1; j < tous.length; j++) expect(Math.abs(tous[i].x - tous[j].x) >= D.cote - 1e-9 || Math.abs(tous[i].y - tous[j].y) >= D.cote - 1e-9).toBe(true);
    }
  });
  it("défis : 3 niveaux, reproductibles, correction calculée", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiDC(g);
      expect(genererDefiDC(g)).toEqual(d);
      expect(d.enonce.startsWith(`Niveau ${((g - 1) % 3) + 1}`)).toBe(true);
      if (d.genre === "compter" || d.genre === "compterGrand") {
        const n = analyseDC(d.a, d.b).communs.length;
        expect(verifierDefiDC(d, String(n)).ok).toBe(true);
        expect(verifierDefiDC(d, String(n + 1)).ok).toBe(false);
      } else if (d.genre === "pgcd") {
        expect(verifierDefiDC(d, String(pgcdBrut(d.a, d.b))).ok).toBe(true);
        expect(verifierDefiDC(d, "0").ok).toBe(false);
      } else {
        expect(verifierDefiDC(d, `${d.g} ; ${2 * d.g}`).ok).toBe(true);
        expect(verifierDefiDC(d, "1 ; 1").ok).toBe(false);
        expect(verifierDefiDC(d, "12").saisieInvalide).toBe(true);
      }
      expect(verifierDefiDC(d, "abc").saisieInvalide).toBe(true);
    }
  });
  it("rendu statique sans exception", () => {
    expect(renderToStaticMarkup(createElement(ExpDivCommuns))).toContain("Diviseurs communs");
    for (const e of EXEMPLES_DC) expect(renderToStaticMarkup(createElement(ExpDivCommuns, { exemple: e.id }))).toContain("<svg");
    expect(renderToStaticMarkup(createElement(ExpDivCommuns, { exemple: "inconnu" }))).toContain("<svg");
  });
});
