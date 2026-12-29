import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp07";
import { VALS, bilan07, valeurDe, type E07, type Val } from "@/components/labo-hcl-naoh/exp/07/calcul";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";
import { lireTex, verifierRendu } from "./hclNaohExp089";

const KE = 1e-14;
const html = (e: E07, mode: "explorer" | "guidee" | "defis", partie: "Scene" | "Controles" = "Controles") =>
  renderToStaticMarkup(createElement(def[partie] as never, { e, set: () => undefined, interactif: true, mode, reduit: true } as never));
const E = (p: Partial<E07>): E07 => ({ ...def.defaut, ...p });
/** Concentration de l'ion minoritaire calculée ici : majoritaire = (C + √(C² + 4Ke)) / 2, minoritaire = Ke / majoritaire. */
const epsLocal = (C: number) => KE / ((C + Math.sqrt(C * C + 4 * KE)) / 2);
const CORRECT: Record<"HCl" | "NaOH", Pick<E07, "h3o" | "oh" | "na" | "cl">> = {
  HCl: { h3o: "C+e", oh: "e", na: "0", cl: "C" },
  NaOH: { h3o: "e", oh: "C+e", na: "C", cl: "0" },
};
const coef: Record<Val, (C: number, ep: number) => number> = { "0": () => 0, e: (_C, ep) => ep, C: (C) => C, "C+e": (C, ep) => C + ep, "2C": (C) => 2 * C };

describe("Exp07 : structure", () => {
  it("textes, étapes, guidées, défis", () => {
    verifierStructure(def, 7);
    expect(def.famille).toBe("composition");
    expect(def.objectifs).toEqual([2, 4]);
    expect(def.etapes.length).toBeGreaterThanOrEqual(6);
    expect(def.guidees.length).toBeGreaterThanOrEqual(3);
    expect(def.defis.length).toBeGreaterThanOrEqual(4);
  });
  it("les étapes appliquent un état complet valide et le bilan annoncé", () => {
    def.etapes.forEach((et) => {
      const b = bilan07(E(et.etat as Partial<E07>));
      expect(Number.isFinite(b.positives) && Number.isFinite(b.negatives) && Number.isFinite(b.pH)).toBe(true);
    });
    // étape 4 : bilan correct ; étape 3 : écart ε ; étape 7 : équilibré mais faux ; étape 8 : pH 3
    expect(bilan07(E(def.etapes[3].etat as Partial<E07>)).correct).toBe(true);
    const b3 = bilan07(E(def.etapes[2].etat as Partial<E07>));
    expect(b3.equilibre).toBe(true);
    expect(b3.correct).toBe(false);
    expect(b3.message).toMatch(/jamais nulle/);
    expect(b3.eps).toBeCloseTo(1e-11, 14);
    const b7 = bilan07(E(def.etapes[6].etat as Partial<E07>));
    expect(b7.equilibre).toBe(true);
    expect(b7.correct).toBe(false);
    const b8 = bilan07(E(def.etapes[7].etat as Partial<E07>));
    expect(b8.correct).toBe(true);
    expect(b8.pH).toBeCloseTo(3, 9);
  });
});

describe("Exp07 : bilan de charges", () => {
  it("le bilan de référence équilibre exactement les charges (calcul indépendant) pour C de 10⁻⁶ à 10⁻¹", () => {
    for (const s of ["HCl", "NaOH"] as const) {
      for (let logC = -6; logC <= -1 + 1e-9; logC += 0.25) {
        const C = 10 ** logC;
        const ep = epsLocal(C);
        const e = E({ s, logC, ...CORRECT[s] });
        const b = bilan07(e);
        expect(b.eps / ep).toBeCloseTo(1, 9);
        expect(b.correct).toBe(true);
        expect(b.equilibre).toBe(true);
        expect(Math.abs(b.positives - b.negatives)).toBeLessThanOrEqual(1e-12 * b.positives);
        expect(b.positives / (C + ep)).toBeCloseTo(1, 9);
        // produit ionique : [H3O+][OH-] = Ke
        const h = s === "HCl" ? C + ep : ep, o = s === "HCl" ? ep : C + ep;
        expect((h * o) / KE).toBeCloseTo(1, 6);
      }
    }
  });
  it("les 625 combinaisons : équilibre et exactitude recalculés indépendamment", () => {
    for (const s of ["HCl", "NaOH"] as const) {
      for (const logC of [-6, -4, -2.5, -1]) {
        const C = 10 ** logC, ep = epsLocal(C);
        for (const h of VALS) for (const o of VALS) for (const n of VALS) for (const c of VALS) {
          const pos = coef[h](C, ep) + coef[n](C, ep);
          const neg = coef[o](C, ep) + coef[c](C, ep);
          const max = Math.max(pos, neg);
          const b = bilan07(E({ s, logC, h3o: h, oh: o, na: n, cl: c }));
          expect(b.vide).toBe(max === 0);
          expect(b.equilibre).toBe(max > 0 && Math.abs(pos - neg) <= 1e-9 * max);
          const ref = CORRECT[s];
          expect(b.correct).toBe(h === ref.h3o && o === ref.oh && n === ref.na && c === ref.cl);
          expect(Number.isFinite(b.positives) && Number.isFinite(b.negatives) && Number.isFinite(b.rel)).toBe(true);
          expect(/NaN|Infinity|undefined/.test(b.message)).toBe(false);
        }
      }
    }
  });
  it("messages pédagogiques", () => {
    expect(bilan07(E({})).message).toMatch(/Aucune valeur/);
    // minoritaire oublié à 10⁻⁶ : déséquilibre de l'ordre de 1 %
    const oubli = bilan07(E({ s: "HCl", logC: -6, h3o: "C+e", oh: "0", cl: "C" }));
    expect(oubli.equilibre).toBe(false);
    expect(oubli.rel).toBeGreaterThan(0.009);
    expect(oubli.rel).toBeLessThan(0.011);
    // ion minoritaire à 0 mais balance équilibrée (C = 10⁻³ : H3O+ = C, Cl- = C)
    const m = bilan07(E({ s: "HCl", logC: -3, h3o: "C", oh: "0", cl: "C" }));
    expect(m.message).toMatch(/jamais nulle/);
    expect(bilan07(E({ s: "HCl", logC: -3, h3o: "C", oh: "0", na: "C", cl: "2C" })).message).toMatch(/Na⁺ n'est pas apporté/);
    expect(bilan07(E({ s: "NaOH", logC: -3, ...CORRECT.NaOH })).message).toMatch(/\[Na⁺\] \+ \[H₃O⁺\] = \[OH⁻\]/);
  });
  it("entrées invalides : jamais NaN, Infinity ou undefined", () => {
    for (const logC of [NaN, Infinity, -Infinity, 12, -40]) {
      const b = bilan07(E({ logC, ...CORRECT.HCl }));
      expect(Number.isFinite(b.C) && b.C >= 1e-6 * 0.999 && b.C <= 0.1 * 1.001).toBe(true);
      expect(Number.isFinite(b.eps)).toBe(true);
    }
    expect(valeurDe("2C", 0.01, 1e-12)).toBe(0.02);
  });
  it("rendu sans valeur invalide", () => {
    for (const s of ["HCl", "NaOH"] as const) for (const logC of [-6, -3, -1, NaN]) {
      verifierRendu(def, E({ s, logC, ...CORRECT[s], valide: true }));
      verifierRendu(def, E({ s, logC }));
      verifierRendu(def, E({ s, logC, h3o: "2C", cl: "e" }), "guidee");
      for (const mode of ["guidee", "defis"] as const) {
        for (const e of [E({ s, logC }), E({ s, logC, ...CORRECT[s], valide: true })]) {
          expect(/NaN|Infinity|undefined/.test(html(e, mode).replace(/<[^>]*>/g, " "))).toBe(false);
        }
      }
    }
  });
});

describe("Exp07 : guidées", () => {
  it("manipulée fausse au départ, vraie pour la bonne manipulation", () => {
    def.guidees.forEach((g) => {
      expect(g.manipulee!({ ...def.defaut, ...g.depart }), g.id).toBe(false);
    });
    const [g1, g2, g3, g4] = def.guidees;
    expect(g1.manipulee!(E({ s: "HCl", logC: -2, ...CORRECT.HCl, valide: true }))).toBe(true);
    expect(g1.manipulee!(E({ s: "HCl", logC: -2, ...CORRECT.HCl, valide: false }))).toBe(false);
    expect(g2.manipulee!(E({ s: "NaOH", logC: -4, ...CORRECT.NaOH, valide: true }))).toBe(true);
    expect(g2.manipulee!(E({ s: "HCl", logC: -4, ...CORRECT.HCl, valide: true }))).toBe(false);
    expect(g3.manipulee!(E({ s: "HCl", logC: -6, ...CORRECT.HCl, valide: true }))).toBe(true);
    expect(g4.manipulee!(E({ s: "HCl", logC: -3, ...CORRECT.HCl, valide: true }))).toBe(true);
  });
  it("mode guidé : ni les commandes ni la scène ne donnent la réponse du QCM (état de départ)", () => {
    const [g1, g2, g3, g4] = def.guidees;
    const dep = (g: typeof g1) => E(g.depart as Partial<E07>);
    // g1 : la relation d'électroneutralité n'apparaît pas dans les commandes, même après validation
    const g1ok = E({ ...CORRECT.HCl, s: "HCl", logC: -2, valide: true });
    expect(html(g1ok, "guidee")).not.toMatch(/\[Cl⁻\] \+ \[OH⁻\]/);
    expect(html(dep(g1), "guidee")).not.toMatch(/\[Cl⁻\] \+ \[OH⁻\]/);
    // g2 : la valeur de ε (10⁻¹⁰) n'est affichée ni dans la liste, ni dans le texte, ni dans le message validé
    const g2ok = E({ ...CORRECT.NaOH, s: "NaOH", logC: -4, valide: true });
    for (const h of [html(dep(g2), "guidee"), html(g2ok, "guidee"), html(dep(g2), "guidee", "Scene")]) expect(h).not.toMatch(/10⁻¹⁰|10\^\{-10\}/);
    expect(html(g2ok, "explorer")).toMatch(/10⁻¹⁰/);
    // g3 : le départ est un bilan vide (aucun écart affiché)
    expect(bilan07(dep(g3)).vide).toBe(true);
    // g4 : le pH n'apparaît qu'après validation et la remarque sur la neutralité est masquée
    expect(html(dep(g4), "guidee")).not.toMatch(/relation du programme/);
    expect(html(dep(g4), "guidee")).not.toMatch(/neutralité acido-basique/);
    expect(html({ ...dep(g4), valide: true }, "guidee")).toMatch(/relation du programme/);
    expect(html(dep(g4), "explorer")).toMatch(/relation du programme/);
  });
  it("g3 : observation sur l'état final, écart relatif d'environ 1 %", () => {
    const g3 = def.guidees[2];
    const fin = E({ s: "HCl", logC: -6, ...CORRECT.HCl, valide: true });
    const o = g3.observation(fin);
    expect(o).toMatch(/0,98 %/);
    expect(o).not.toMatch(/déséquilibrée/);
    expect(g3.manipulee!(fin)).toBe(true);
    // g1 : quatre chiffres significatifs (1,01×10⁻⁶ et non 10⁻⁶) et écart explicite
    const o1 = def.guidees[0].observation(E({ s: "HCl", logC: -6, ...CORRECT.HCl, valide: true }));
    expect(o1).toMatch(/positives 1,01×10⁻⁶ mol·L⁻¹, négatives 1,01×10⁻⁶ mol·L⁻¹ \(écart 0 mol/);
  });
  it("mode défi : soluté et concentration verrouillés", () => {
    const e = E({ ...CORRECT.HCl, valide: false });
    const nb = (h: string) => (h.match(/disabled=""/g) ?? []).length;
    expect(nb(html(e, "defis"))).toBeGreaterThan(nb(html(e, "explorer")));
  });
  it("prédictions correctes", () => {
    const [g1, g2, g3, g4] = def.guidees;
    expect(g1.prediction.choix[g1.prediction.bonne]).toBe("$[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$");
    // g2 : ε = 10⁻¹⁴ / 10⁻⁴ = 10⁻¹⁰
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("10^{-10}");
    expect(epsLocal(1e-4)).toBeCloseTo(1e-10, 14);
    // g3 : écart relatif ≈ 1 % à 10⁻⁶
    expect(g3.prediction.choix[g3.prediction.bonne]).toBe("Environ 1 %");
    expect(epsLocal(1e-6) / (1e-6 + epsLocal(1e-6))).toBeCloseTo(0.0098, 3);
    expect(g4.prediction.choix[g4.prediction.bonne]).toContain("acide");
    expect(-Math.log10(1e-3)).toBe(3);
  });
});

describe("Exp07 : défis", () => {
  it("génération sur 120 graines : textes valides, réponses correctes acceptées et fausses refusées", () => {
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const hcl = /HCl/.test(d.donnees[0]);
        const bonne = hcl ? "$[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$" : "$[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$";
        const i = d.choix!.options.indexOf(bonne);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        expect(verifierChoix(d, null).etat).toBe("invalide");
      } else if (rang === 1) {
        const hcl = /Cl\^-/.test(d.donnees[0]);
        const a = lireTex(d.donnees[0]), b = lireTex(d.donnees[1]);
        const attendu = hcl ? b - a : b - a; // [H3O+] − [Cl-] (HCl) ou [OH-] − [Na+] (NaOH)
        const C = a;
        // même convention que la scène : ε exact du bilan de référence (écart ≤ 1 % avec Ke/C)
        expect(Math.abs(attendu / epsLocal(C) - 1)).toBeLessThan(0.03);
        expect(verifierNombre(d, String(epsLocal(C))).etat).toBe("juste");
        expect(verifierNombre(d, String(attendu)).etat).toBe("juste");
        expect(verifierNombre(d, String(attendu).replace(".", ",")).etat).toBe("juste");
        const sci = attendu.toExponential(2);
        expect(verifierNombre(d, sci).etat).toBe("juste");
        expect(verifierNombre(d, sci.replace("e", "×10^")).etat).toBe("juste");
        expect(verifierNombre(d, String(attendu * 2)).etat).toBe("faux");
        expect(verifierNombre(d, String(b)).etat).toBe("faux");
        expect(verifierNombre(d, "abc").etat).toBe("invalide");
      } else if (rang === 2) {
        const s = /\\mathrm\{NaOH\}/.test(d.donnees[0]) ? "NaOH" : "HCl";
        const logC = (d.etat!.depart as { logC: number }).logC;
        expect(10 ** logC / lireTex(d.donnees[1])).toBeGreaterThan(0.97);
        expect(10 ** logC / lireTex(d.donnees[1])).toBeLessThan(1.03);
        const bon = E({ s, logC, ...CORRECT[s], valide: true });
        expect(verifierEtat(d, bon).etat).toBe("juste");
        expect(verifierEtat(d, { ...bon, valide: false }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, oh: "0" }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, s: s === "HCl" ? "NaOH" : "HCl" }).etat).toBe("faux");
        const dep = { ...def.defaut, ...d.etat!.depart };
        expect(dep.s).toBe(s);
        expect(d.etat!.cible(dep)).toBe(false);
      } else if (rang === 3) {
        const pH = lireTex(d.donnees[2]);
        const hcl = /HCl/.test(d.donnees[0]);
        const k = -Math.log10(lireTex(d.donnees[1]));
        expect(hcl ? pH : 14 - pH).toBeCloseTo(k, 9);
        const bonne = d.choix!.options.findIndex((o) => /électriquement neutre et (acide|basique)/.test(o));
        expect(d.choix!.options.filter((o) => /électriquement neutre et/.test(o)).length).toBe(1);
        expect(verifierChoix(d, bonne).etat).toBe("juste");
        expect(d.choix!.options[bonne]).toContain(hcl ? "acide" : "basique");
        expect(verifierChoix(d, (bonne + 1) % 4).etat).toBe("faux");
      } else {
        const C = lireTex(d.donnees[0]);
        const eps = KE / C;
        const pct = (100 * eps) / (C + eps);
        expect(verifierNombre(d, String(pct)).etat).toBe("juste");
        expect(verifierNombre(d, String(100 * eps / C)).etat).toBe("juste"); // approximation ε/C
        expect(verifierNombre(d, String(pct * 3)).etat).toBe("faux");
        expect(verifierNombre(d, "").etat).toBe("invalide");
      }
    });
  });
  it("tirages reproductibles et variés", () => {
    const a = def.defis[1].tirer(creerRng(5)), b = def.defis[1].tirer(creerRng(5));
    expect(a.donnees).toEqual(b.donnees);
    const vus = new Set<string>();
    for (let s = 1; s <= 120; s++) vus.add(def.defis[1].tirer(creerRng(s)).donnees[0]);
    expect(vus.size).toBeGreaterThan(3);
  });
});
