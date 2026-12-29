import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp01";
import { AFFIRMATIONS_D4_1, MASSES_D3_1, QUESTIONS_D1_1, QUESTIONS_D5_1 } from "@/components/labo-hcl-naoh/exp/01/contenu";
import { DEFAUT_E1, REACTIONS, bilanReaction, bornerPhase1, diagnostic, identificationJuste, participantAu, roles, variationCharge, type E1 } from "@/components/labo-hcl-naoh/exp/01/modele";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const E = (p: Partial<E1>): E1 => ({ ...DEFAUT_E1, ...p });

describe("Exp01 : transfert de proton", () => {
  it("structure et bilans", () => {
    verifierStructure(def, 1);
    expect(def.objectifs).toEqual([1]);
    expect(def.etapes.length).toBe(7);
    const b0 = bilanReaction({ reaction: 0 });
    // comptage indépendant : HCl + H2O -> H3O+ + Cl- : H 1+2 = 3, O 1, Cl 1 ; charges 0 = +1 -1
    expect(b0.atomesGauche).toEqual({ H: 3, Cl: 1, O: 1 });
    expect(b0.atomesDroite).toEqual({ H: 3, O: 1, Cl: 1 });
    expect(b0.chargeGauche).toBe(0);
    expect(b0.chargeDroite).toBe(0);
    expect(b0.ok).toBe(true);
    // 2 H2O -> H3O+ + OH- : H 4, O 2 ; charge 0
    const b1 = bilanReaction({ reaction: 1 });
    expect(b1.atomesGauche).toEqual({ H: 4, O: 2 });
    expect(b1.atomesDroite).toEqual({ H: 4, O: 2 });
    expect(b1.ok).toBe(true);
    expect(REACTIONS[0].equation(false)).toContain("\\mathrm{HCl}_{(\\mathrm{g})}+\\mathrm{H_2O}");
    expect(REACTIONS[0].equation(true).startsWith("\\mathrm{H_2O}")).toBe(true);
    expect(REACTIONS[1].equation(true)).toContain("\\rightleftharpoons");
    expect(variationCharge(REACTIONS[0].reactifs[0])).toBe(-1);
    expect(variationCharge(REACTIONS[0].reactifs[1])).toBe(1);
    expect(variationCharge(REACTIONS[1].reactifs[0])).toBe(-1);
    expect(def.exemples!.length).toBe(3);
  });

  it("rôles et diagnostic", () => {
    expect(roles(E({}))).toEqual({ donneur: 0, accepteur: 1 });
    expect(roles(E({ inverse: true }))).toEqual({ donneur: 1, accepteur: 0 });
    expect(participantAu(E({ inverse: true }), 0).espece.texte).toBe("H₂O");
    expect(diagnostic(E({})).etat).toBe("vide");
    expect(diagnostic(E({ donneur: 0, accepteur: 0 })).etat).toBe("conflit");
    expect(diagnostic(E({ donneur: 0 })).etat).toBe("partiel");
    expect(diagnostic(E({ donneur: 1 })).etat).toBe("partiel");
    expect(diagnostic(E({ donneur: 0, accepteur: 1 })).etat).toBe("juste");
    expect(diagnostic(E({ donneur: 1, accepteur: 0 })).etat).toBe("faux");
    expect(diagnostic(E({ donneur: 1, accepteur: 0, inverse: true })).etat).toBe("juste");
    expect(identificationJuste(E({ donneur: 0, accepteur: 1, inverse: true }))).toBe(false);
    // eau pure : les deux molécules sont identiques, tout couple de choix distincts est correct
    expect(diagnostic(E({ reaction: 1, donneur: 1, accepteur: 0 })).etat).toBe("juste");
    expect(diagnostic(E({ reaction: 1, donneur: 0, accepteur: 1 })).etat).toBe("juste");
    expect(roles(E({ reaction: 1, donneur: 1 }))).toEqual({ donneur: 1, accepteur: 0 });
    expect(roles(E({ reaction: 1 }))).toEqual({ donneur: 0, accepteur: 1 });
  });

  it("entrées invalides", () => {
    expect(bornerPhase1(NaN)).toBe(1);
    expect(bornerPhase1(Infinity)).toBe(1);
    expect(bornerPhase1(99)).toBe(5);
    expect(bornerPhase1(-2)).toBe(1);
    // état corrompu : jamais d'exception ni de texte NaN
    const mauvais = { reaction: 7, inverse: false, phase: NaN, donneur: 5, accepteur: -9 } as unknown as E1;
    expect(() => diagnostic(mauvais)).not.toThrow();
    expect(diagnostic(mauvais).message).not.toMatch(/NaN|undefined/);
    expect(() => roles(mauvais)).not.toThrow();
  });

  it("guidées", () => {
    const g = def.guidees;
    expect(g.length).toBe(4);
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("$\\mathrm{HCl}$");
    expect(g[0].manipulee!(E({ donneur: 0, accepteur: 1, phase: 4 }))).toBe(true);
    expect(g[0].manipulee!(E({ donneur: 0, accepteur: 1, phase: 3 }))).toBe(false);
    expect(g[0].manipulee!(E({ donneur: 0, accepteur: 0, phase: 5 }))).toBe(false);
    expect(g[0].observation(E({ donneur: 0, accepteur: 1, phase: 4 }))).toContain("Correct : HCl donne un proton, H₂O reçoit");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toMatch(/passe du donneur à l'accepteur/);
    expect(g[1].manipulee!(E({ phase: 5 }))).toBe(true);
    expect(g[1].manipulee!(E({ phase: 5, reaction: 1 }))).toBe(false);
    expect(g[1].observation(E({ phase: 5 }))).toContain("Cl⁻ (charge 0 → −1)");
    g.forEach((x) => expect(x.manipulee!({ ...def.defaut, ...x.depart }), x.id).toBe(false));
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toMatch(/^\$\\mathrm\{HCl\}\$, comme avant/);
    expect(g[2].manipulee!(E({ inverse: true, donneur: 1 }))).toBe(true);
    expect(g[2].manipulee!(E({ inverse: false, donneur: 1 }))).toBe(false);
    expect(g[3].prediction.choix[g[3].prediction.bonne]).toBe("$\\mathrm{OH^-}$");
    expect(g[3].manipulee!(E({ reaction: 1, phase: 5, donneur: 0 }))).toBe(true);
    expect(g[3].manipulee!(E({ reaction: 0, phase: 5, donneur: 0 }))).toBe(false);
  });

  it("défis : réponses recalculées, 120 graines", () => {
    const vus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const q = QUESTIONS_D1_1.find((x) => x.q === d.consigne)!;
        const attendues: Record<string, string> = {
          donneur: "Une espèce qui perd un proton $\\mathrm{H^+}$", accepteur: "Une espèce qui gagne un proton $\\mathrm{H^+}$", donHCl: "$\\mathrm{HCl}$", accH2O: "$\\mathrm{H_2O}$", produitAcc: "$\\mathrm{H_3O^+}$", produitDon: "$\\mathrm{Cl^-}$",
        };
        const i = d.choix!.options.indexOf(attendues[q.cle]);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        vus.add("d1" + q.cle);
      } else if (rang === 1) {
        const inv = d.donnees[0].includes("\\mathrm{H_2O}_{(\\ell)}+\\mathrm{HCl}");
        const bon = inv ? { donneur: 1, accepteur: 0 } : { donneur: 0, accepteur: 1 };
        const mauvais = inv ? { donneur: 0, accepteur: 1 } : { donneur: 1, accepteur: 0 };
        expect(verifierEtat(d, E({ inverse: inv, ...bon } as Partial<E1>)).etat).toBe("juste");
        expect(verifierEtat(d, E({ inverse: inv, ...mauvais } as Partial<E1>)).etat).toBe("faux");
        expect(verifierEtat(d, E({ inverse: inv })).etat).toBe("faux");
        expect(verifierEtat(d, E({ inverse: inv, reaction: 1, donneur: 0, accepteur: 1 })).etat).toBe("faux");
        expect(verifierEtat(d, E({ inverse: !inv, ...bon } as Partial<E1>)).etat).toBe("faux");
        vus.add(inv ? "inv" : "dir");
      } else if (rang === 2) {
        let attendu: number;
        let faux: string;
        if (d.titre.startsWith("Hydrogènes")) {
          const k = Number(/\$(\d+)\$/.exec(d.donnees[0])![1]);
          attendu = 3 * k; faux = String(k); vus.add("H");
        } else if (d.titre.startsWith("Charge totale")) {
          attendu = 0; faux = "2"; vus.add("charge");
        } else if (d.titre.startsWith("Variation")) {
          const k = Number(/\$(\d+)\$/.exec(d.donnees[0])![1]);
          attendu = -k; faux = String(k); vus.add("variation");
        } else if (d.titre.startsWith("Protons")) {
          const k = Number(/\$(\d+)\$/.exec(d.donnees[0])![1]);
          attendu = k; faux = String(2 * k); vus.add("protons");
        } else {
          const mm = /m=(\d+)\{,\}(\d+)/.exec(d.donnees[0])!;
          const m = Number(`${mm[1]}.${mm[2]}`);
          expect(MASSES_D3_1).toContain(m);
          attendu = m / 36.5; faux = String(m * 36.5); vus.add("masse");
        }
        expect(verifierNombre(d, String(attendu)).etat, d.titre).toBe("juste");
        expect(verifierNombre(d, String(attendu).replace(".", ",")).etat).toBe("juste");
        expect(verifierNombre(d, faux).etat).toBe("faux");
        if (attendu !== 0) {
          expect(verifierNombre(d, attendu.toExponential(3)).etat).toBe("juste");
          expect(verifierNombre(d, attendu.toExponential(3).replace("e", "×10^")).etat).toBe("juste");
        }
        expect(verifierNombre(d, "x").etat).toBe("invalide");
      } else if (rang === 3) {
        const a = AFFIRMATIONS_D4_1.find((x) => d.donnees[0].includes(x.texte))!;
        const vraies: Record<string, boolean> = { chargeDon: true, chargeAcc: false, libre: false, ordre: false, eauPure: true, conservation: true, toujours: false };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        vus.add("d4");
      } else {
        const q = QUESTIONS_D5_1.find((x) => x.q === d.consigne)!;
        const i = d.choix!.options.indexOf(q.bonne);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        vus.add("d5" + q.cle);
      }
    });
    for (const c of ["inv", "dir", "H", "charge", "variation", "protons", "masse", "d4", "d5ordre", "d5eauDon", "d5libre", "d5role"]) expect(vus.has(c), c).toBe(true);
  });
  it("rendu de la scène et des commandes (toutes phases, sans NaN)", () => {
    const phases = [1, 2, 3, 4, 5, 6];
    for (const variante of [{}, { reaction: 0, inverse: false, donneur: 0, accepteur: 1 }, { reaction: 1, inverse: true, donneur: 1, accepteur: 1 }] as Array<Partial<E1>>) {
      for (const phase of phases) {
        const e = { ...def.defaut, ...variante, phase };
        for (const mode of ["explorer", "comprendre"] as const) {
          const html = renderToStaticMarkup(createElement("div", null, createElement(def.Scene, { e, set: () => {}, mode, reduit: true }), createElement(def.Controles, { e, set: () => {}, interactif: mode === "explorer", mode })));
          expect(html.length).toBeGreaterThan(500);
          expect(html).not.toMatch(/NaN|undefined|Infinity/);
        }
      }
    }
  });
});
