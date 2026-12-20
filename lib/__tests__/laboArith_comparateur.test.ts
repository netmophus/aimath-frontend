import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ExpComparateur from "@/components/labo-arith/ExpComparateur";
import {
  CAP_LIGNES,
  EXEMPLES_COMP,
  analyse,
  bonneReponseComp,
  borneLame,
  etatSoustraction,
  faitA,
  fractionBarre,
  genererDefiComp,
  iterEuclide,
  iterExhaustive,
  iterSoustractions,
  lignesVisibles,
  lireVal,
  litteralEuclide,
  litteralExhaustive,
  litteralSoustractions,
  nbEtapesCourse,
  pasCourse,
  plusRapides,
  verifierDefiComp,
} from "@/lib/laboArith/comparateur";

describe("comparateur d'algorithmes", () => {
  it("lecture bornée", () => {
    expect(lireVal("48")).toEqual({ ok: true, valeur: 48 });
    expect(lireVal("1 000 000")).toEqual({ ok: true, valeur: 1000000 });
    for (const t of ["", "0", "-5", "abc", "1,5", "1000001", "123456789", "-123456789", "99999999999999999999"]) expect(lireVal(t).ok).toBe(false);
  });
  it("formules = exécution littérale sur 1…400", () => {
    const ecarts: string[] = [];
    for (let a = 1; a <= 400; a++)
      for (let b = 1; b <= 400; b++) {
        const e = litteralExhaustive(a, b);
        const s = litteralSoustractions(a, b);
        const u = litteralEuclide(a, b);
        if (iterExhaustive(a, b) !== e.iter || iterSoustractions(a, b) !== s.iter || iterEuclide(a, b) !== u.iter || e.resultat !== s.resultat || s.resultat !== u.resultat) ecarts.push(`${a},${b}`);
      }
    expect(ecarts).toEqual([]);
  }, 120000);
  it("borne de Lamé sur 1…400", () => {
    const ecarts: string[] = [];
    for (let a = 1; a <= 400; a++) for (let b = 1; b <= 400; b++) if (iterEuclide(a, b) > borneLame(a, b)) ecarts.push(`${a},${b}`);
    expect(ecarts).toEqual([]);
  }, 120000);
  it("valeurs connues", () => {
    expect(iterSoustractions(10000, 9999)).toBe(9999);
    expect(iterEuclide(10000, 9999)).toBe(2);
    expect(iterEuclide(987, 610)).toBe(14);
    expect(iterEuclide(48, 18)).toBe(3);
    expect(iterSoustractions(48, 18)).toBe(4);
    expect(iterSoustractions(7, 7)).toBe(0);
    expect(iterEuclide(7, 7)).toBe(1);
    expect(iterExhaustive(7, 7)).toBe(1);
  });
  it("bornes extrêmes rapides et états par blocs", () => {
    expect(iterSoustractions(1000000, 1)).toBe(999999);
    expect(iterExhaustive(1000000, 999999)).toBe(999999);
    for (let a = 1; a <= 40; a++)
      for (let b = 1; b <= 40; b++) {
        let x = a;
        let y = b;
        for (let k = 0; k <= iterSoustractions(a, b); k++) {
          expect(etatSoustraction(a, b, k)).toEqual([x, y]);
          if (x > y) x -= y;
          else if (y > x) y -= x;
        }
      }
  });
  it("lignes d'étapes plafonnées", () => {
    const petit = lignesVisibles("soustractions", 48, 18, 4, 4);
    expect(petit.tete.map((l) => l.texte)[0]).toBe("a = 48, b = 18 → 30, 18");
    expect(petit.tronque).toBe(false);
    const grand = lignesVisibles("soustractions", 10000, 9999, 9999, 9999);
    expect(grand.tronque).toBe(true);
    expect(grand.tete.length + grand.queue.length).toBe(10);
    expect(grand.masquees).toBe(9989);
    const exh = lignesVisibles("exhaustive", 1000000, 999999, 999999, 999999);
    expect(exh.queue[exh.queue.length - 1].texte).toContain("diviseur commun");
    expect(lignesVisibles("euclide", 987, 610, 14, 14).tete).toHaveLength(14);
    expect(lignesVisibles("soustractions", 7, 7, 0, 0).tete).toHaveLength(0);
    expect(CAP_LIGNES).toBe(200);
  });
  it("course synchronisée", () => {
    expect(pasCourse(30)).toBe(1);
    expect(pasCourse(1000000)).toBe(16667);
    expect(nbEtapesCourse(0)).toBe(1);
    const an = analyse(10000, 9999);
    const pas = pasCourse(an.maxTotal);
    const dernier = nbEtapesCourse(an.maxTotal) - 1;
    expect(faitA(dernier, pas, an.pistes[0].total)).toBe(an.pistes[0].total);
    expect(faitA(0, pas, 5)).toBe(0);
    expect(faitA(1, 1, 2)).toBe(1);
    expect(faitA(9, 1, 2)).toBe(2);
    expect(fractionBarre(0, 100, false)).toBe(0);
    expect(fractionBarre(100, 100, true)).toBe(1);
    expect(fractionBarre(10, 100, true)).toBeGreaterThan(fractionBarre(10, 100, false));
    expect(plusRapides(an)).toEqual(["euclide"]);
  });
  it("exemples valides sauf le trop grand", () => {
    for (const e of EXEMPLES_COMP) expect(lireVal(String(e.a)).ok && lireVal(String(e.b)).ok).toBe(e.a <= 1000000);
  });
  it("défis : 3 niveaux, reproductibles, correction calculée", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiComp(g);
      expect(d.niveau).toBe(((g - 1) % 3) + 1);
      expect(d.enonce.startsWith(`Niveau ${d.niveau}`)).toBe(true);
      expect(genererDefiComp(g)).toEqual(d);
      const bonne = bonneReponseComp(d);
      expect(verifierDefiComp(d, String(bonne)).ok).toBe(true);
      if (d.type === "nombre") {
        expect(verifierDefiComp(d, String((bonne as number) + 1)).ok).toBe(false);
        expect(verifierDefiComp(d, "abc").saisieInvalide).toBe(true);
      } else {
        expect(verifierDefiComp(d, "").saisieInvalide).toBe(true);
        expect(d.choix).toHaveLength(3);
        expect(d.choix).toContain(bonne);
      }
    }
  });
  it("rendu statique sans exception", () => {
    for (const ex of [undefined, "c10000-9999", "c987-610", "c7-7", "c123456789-6", "inconnu"]) {
      const html = renderToStaticMarkup(createElement(ExpComparateur, { exemple: ex }));
      expect(html).toContain("Comparateur d");
      expect(html).toContain("temps d");
    }
    expect(renderToStaticMarkup(createElement(ExpComparateur, { exemple: "c123456789-6" }))).toContain("Calcul refusé");
  });
});
