import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp04";
import { borneL, nbPairesDessin, solutionForte } from "@/components/labo-hcl-naoh/exp/04/modele";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

/** Formes de saisie équivalentes d'un même nombre positif. */
function formes(x: number): string[] {
  const e = x.toExponential(8);
  const [m, ex] = e.split("e");
  return [String(x), String(x).replace(".", ","), e, e.replace(".", ","), `${m.replace(".", ",")}×10^${ex.replace("+", "")}`];
}
const lireC = (txt: string) => {
  const m = txt.match(/C=(\d+(?:\{,\})?\d*)\\times10\^\{-(\d)\}/)!;
  return Number(m[1].replace("{,}", ".")) * 10 ** -Number(m[2]);
};
const solute = (txt: string) => (txt.includes("\\mathrm{NaOH}") ? "NaOH" : "HCl");
const phIndep = (s: string, C: number) => (s === "HCl" ? -Math.log10(C) : 14 + Math.log10(C));

describe("Exp04 : force chimique et concentration", () => {
  it("structure et contenu", () => {
    verifierStructure(def, 4);
    expect(def.famille).toBe("acides");
    expect(def.etapes.length).toBe(7);
    expect(def.guidees.length).toBe(3);
    expect(def.defis.map((d) => d.niveau)).toEqual(["decouverte", "application", "application", "raisonnement", "raisonnement", "raisonnement"]);
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toMatch(/^identique/);
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("plus grand de $2$ unités");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toBe("plus petit de $2$ unités");
  });

  it("valeurs recalculées à la main", () => {
    // HCl : pH = −log C ; NaOH : pH = 14 + log C ; minoritaire = 1e-14 / C
    const a = solutionForte("HCl", -1);
    expect(a.C).toBeCloseTo(0.1, 12);
    expect(a.pH).toBeCloseTo(1, 12);
    expect(a.minoritaire).toBeCloseTo(1e-13, 20);
    expect(a.rapportMajoC).toBe(1);
    expect(a.proportion).toBe(1);
    expect(solutionForte("HCl", -3).pH).toBeCloseTo(3, 12);
    expect(solutionForte("HCl", -3).minoritaire / 1e-11).toBeCloseTo(1, 9);
    expect(solutionForte("NaOH", -3).pH).toBeCloseTo(11, 12);
    expect(solutionForte("NaOH", -1).pH).toBeCloseTo(13, 12);
    expect(solutionForte("NaOH", -1).minoritaire / 1e-13).toBeCloseTo(1, 9);
    // 2,5e-3 : pH = 2,60206
    expect(solutionForte("HCl", Math.log10(2.5e-3)).pH).toBeCloseTo(2.60206, 4);
    expect(solutionForte("NaOH", Math.log10(2.5e-3)).pH).toBeCloseTo(11.39794, 4);
    // la dilution par 100 ajoute 2 (HCl) ou retire 2 (NaOH)
    expect(solutionForte("HCl", -3).pH - solutionForte("HCl", -1).pH).toBeCloseTo(2, 12);
    expect(solutionForte("NaOH", -3).pH - solutionForte("NaOH", -1).pH).toBeCloseTo(-2, 12);
    // pas de ion minoritaire nul
    for (let l = -6; l <= -1; l += 0.25) expect(solutionForte("HCl", l).minoritaire).toBeGreaterThan(0);
  });

  it("entrées invalides : jamais NaN ni Infinity", () => {
    for (const x of [NaN, Infinity, -Infinity, -100, 100, 0]) {
      const l = borneL(x);
      expect(l).toBeGreaterThanOrEqual(-6);
      expect(l).toBeLessThanOrEqual(-1);
      for (const s of ["HCl", "NaOH"] as const) {
        const d = solutionForte(s, x);
        for (const v of [d.C, d.pH, d.majoritaire, d.minoritaire, d.rapportMajoC]) expect(Number.isFinite(v)).toBe(true);
      }
      expect(Number.isInteger(nbPairesDessin(x))).toBe(true);
    }
    expect(borneL(-10)).toBe(-6);
    expect(borneL(3)).toBe(-1);
    // plus de paires dessinées pour une solution plus concentrée, mais au moins une paire toujours
    expect(nbPairesDessin(-1)).toBeGreaterThan(nbPairesDessin(-6));
    expect(nbPairesDessin(-6)).toBeGreaterThanOrEqual(2);
  });

  it("étapes et guidées", () => {
    expect(def.etapes.map((e) => e.etat!.lA)).toEqual([-1, -1, -1, -1, -1, -1, -2]);
    expect(def.etapes[5].etat!.s).toBe("NaOH");
    const g = def.guidees;
    expect(g[0].manipulee!({ s: "HCl", lA: -1, lB: -2 })).toBe(true);
    expect(g[0].manipulee!({ s: "HCl", lA: -1, lB: -1 })).toBe(false);
    expect(g[1].manipulee!({ s: "HCl", lA: -2, lB: -4 })).toBe(true);
    expect(g[1].manipulee!({ s: "HCl", lA: -2, lB: -2 })).toBe(false);
    expect(g[2].manipulee!({ s: "NaOH", lA: -2, lB: -4 })).toBe(true);
    expect(g[2].manipulee!({ s: "HCl", lA: -2, lB: -4 })).toBe(false);
    expect(g[0].manipulee!({ s: "NaOH", lA: -1, lB: -2 })).toBe(false);
    g.forEach((x) => expect(x.manipulee!({ ...def.defaut, ...x.depart }), x.id).toBe(false));
    expect(g[1].observation({ s: "HCl", lA: -2, lB: -4 })).toContain("pH de A = 2 ; pH de B = 4 ; différence = 2");
    expect(g[2].observation({ s: "NaOH", lA: -2, lB: -4 })).toContain("pH de A = 12 ; pH de B = 10");
  });

  it("boutons de dilution désactivés hors domaine", () => {
    const rendu = (lA: number) => {
      const html = renderToStaticMarkup(createElement(def.Controles, { e: { s: "HCl", lA, lB: -3 }, set: () => {}, interactif: true, mode: "explorer" }));
      const bouton = (t: string) => new RegExp(`<button[^>]*disabled=""[^>]*>(?:(?!</button>).)*${t}`).test(html);
      return { dix: bouton("diluée 10 fois"), cent: bouton("diluée 100 fois"), alerte: html.includes("Dilution limitée") };
    };
    expect(rendu(-1)).toEqual({ dix: false, cent: false, alerte: false });
    expect(rendu(-4)).toEqual({ dix: false, cent: false, alerte: false });
    expect(rendu(-5)).toEqual({ dix: false, cent: true, alerte: true });
    expect(rendu(-6)).toEqual({ dix: true, cent: true, alerte: true });
  });

  it("défis : 120 graines, réponses correctes recalculées, formes équivalentes", () => {
    const vusChoix = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0 || rang === 3) {
        const options = d.choix!.options;
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        for (let i = 0; i < options.length; i++) if (i !== d.choix!.bonne) expect(verifierChoix(d, i).etat).toBe("faux");
        expect(verifierChoix(d, null).etat).toBe("invalide");
        if (rang === 3) {
          const t = d.donnees[0];
          const vraie = /soude ne modifie pas|vaut \$1\$ aussi bien/.test(t);
          expect(options[d.choix!.bonne]).toBe(vraie ? "Vraie" : "Fausse");
        } else {
          vusChoix.add(d.consigne);
          expect(d.correction).toContain(options[d.choix!.bonne]);
        }
        return;
      }
      if (rang === 5) {
        const s = solute(d.donnees[0]);
        const lA = Number(d.donnees[0].match(/C_A=10\^\{(-\d)\}/)![1]);
        const f = Number(d.consigne.match(/\$(\d+)\$ fois/)![1]);
        const dd = Math.log10(f);
        expect(Number.isInteger(dd)).toBe(true);
        const cible = d.etat!.cible;
        expect(cible({ s: s as "HCl" | "NaOH", lA, lB: lA - dd })).toBe(true);
        expect(cible({ s: s as "HCl" | "NaOH", lA, lB: lA })).toBe(false);
        expect(cible({ s: s === "HCl" ? "NaOH" : "HCl", lA, lB: lA - dd })).toBe(false);
        expect(lA - dd).toBeGreaterThanOrEqual(-6);
        expect(verifierEtat(d, { s: s as "HCl", lA, lB: lA - dd }).etat).toBe("juste");
        return;
      }
      let attendu: number;
      if (rang === 1) {
        attendu = phIndep(solute(d.donnees[0]), lireC(d.donnees[0]));
      } else if (rang === 2) {
        const F = Number(d.donnees[1].match(/F=(\d+)/)![1]);
        attendu = phIndep(solute(d.donnees[0]), lireC(d.donnees[0]) / F);
        expect(lireC(d.donnees[0]) / F).toBeGreaterThanOrEqual(1e-6 * 0.999);
      } else {
        const pa = Number(d.donnees[0].match(/pH\}_A=(\d+)/)![1]);
        const pb = Number(d.donnees[0].match(/pH\}_B=(\d+)/)![1]);
        attendu = 10 ** Math.abs(pa - pb);
        expect(solute(d.donnees[0]) === "HCl" ? pb > pa : pa > pb).toBe(true);
        expect(pb).toBeGreaterThanOrEqual(1);
        expect(pb).toBeLessThanOrEqual(13);
      }
      expect(d.nombre!.attendu).toBeCloseTo(attendu, 6);
      for (const f of formes(attendu)) expect(verifierNombre(d, f).etat, `forme ${f}`).toBe("juste");
      expect(verifierNombre(d, String(attendu * 1.5 + 1)).etat).toBe("faux");
      expect(verifierNombre(d, "").etat).toBe("invalide");
      expect(verifierNombre(d, "abc").etat).toBe("invalide");
      expect(verifierNombre(d, "NaN").etat).not.toBe("juste");
      for (const t of d.erreursTypiques ?? []) expect(Number.isFinite(t.valeur)).toBe(true);
    });
    expect(vusChoix.size).toBeGreaterThanOrEqual(3);
  });
});
