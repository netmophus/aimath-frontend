import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp02";
import { AFFIRMATIONS_D3_2, CONCENTRATIONS_D2, EQUATIONS_D5_2, PHASES_D3_2, QUESTIONS_D1_2 } from "@/components/labo-hcl-naoh/exp/02/contenu";
import { DEFAUT_E2, bornerN2, bornerPhase2, comptage } from "@/components/labo-hcl-naoh/exp/02/modele";
import { bilan, equationIonisationHCl, texEquation } from "@/lib/solutionsChimie/chimie";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

describe("Exp02 : ionisation de HCl", () => {
  it("structure, équation et bilans", () => {
    verifierStructure(def, 2);
    expect(def.etapes.length).toBe(7);
    const b = bilan(equationIonisationHCl());
    expect(b.ok).toBe(true);
    expect(b.atomesGauche).toEqual({ H: 3, Cl: 1, O: 1 });
    expect(b.atomesDroite).toEqual({ H: 3, O: 1, Cl: 1 });
    expect(b.chargeGauche).toBe(0);
    expect(b.chargeDroite).toBe(0);
    expect(texEquation(equationIonisationHCl())).toContain("\\longrightarrow");
    expect(def.objectifs).toEqual([1, 2, 4]);
    expect(def.etapes.map((x) => x.etat!.phase)).toEqual([1, 2, 3, 4, 5, 6, 6]);
  });

  it("comptage avant/après et bornes", () => {
    for (let n = 1; n <= 6; n++) {
      const c = comptage(n);
      expect(c.atomesAvant).toEqual({ H: 3 * n, Cl: n, O: n });
      expect(c.atomesApres).toEqual({ H: 3 * n, O: n, Cl: n });
      expect(c.chargeAvant).toBe(0);
      expect(c.chargeApres).toBe(0);
      expect(c.ionsFormes).toBe(2 * n);
      expect(c.conserve).toBe(true);
    }
    expect(comptage(NaN).ionsFormes).toBe(2 * DEFAUT_E2.n);
    expect(comptage(-4).ionsFormes).toBe(2);
    expect(comptage(1e9).ionsFormes).toBe(12);
    expect(bornerPhase2(NaN)).toBe(1);
    expect(bornerPhase2(9)).toBe(6);
    expect(bornerN2(Infinity)).toBe(DEFAUT_E2.n);
  });

  it("guidées", () => {
    const g = def.guidees;
    expect(g.length).toBe(4);
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toMatch(/^Il part sans son électron/);
    g.forEach((x) => expect(x.manipulee!({ ...def.defaut, ...x.depart }), x.id).toBe(false));
    expect(g[0].manipulee!({ phase: 5, charges: true, n: 3, comparer: false })).toBe(true);
    expect(g[0].manipulee!({ phase: 4, charges: true, n: 3, comparer: false })).toBe(false);
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("$12$ avant et $12$ après");
    expect(g[1].manipulee!({ phase: 3, charges: true, n: 4, comparer: false })).toBe(true);
    expect(g[1].observation({ phase: 3, charges: true, n: 4, comparer: false })).toContain("H 12 → 12");
    expect(g[2].observation({ phase: 6, charges: true, n: 3, comparer: false })).toContain("6");
    expect(g[2].manipulee!({ phase: 6, charges: true, n: 3, comparer: false })).toBe(true);
    expect(g[3].manipulee!({ phase: 6, charges: true, n: 3, comparer: true })).toBe(true);
    expect(g[3].manipulee!({ phase: 6, charges: true, n: 3, comparer: false })).toBe(false);
    g.forEach((x) => expect(x.prediction.choix.length).toBe(3));
  });

  it("défis : réponses recalculées, 120 graines", () => {
    const vus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const q = QUESTIONS_D1_2.find((x) => x.q === d.consigne)!;
        const attendues: Record<string, string> = { ion: "$\\mathrm{H_3O^+}$", phase: "Phase 4", avant: "Des molécules neutres, sans ions", chlorure: "$-1$ ($\\mathrm{Cl^-}$)", disp: "Les ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ se dispersent dans la solution" };
        const i = d.choix!.options.indexOf(attendues[q.cle]);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        vus.add("d1" + q.cle);
      } else if (rang === 1) {
        let attendu: number;
        let faux: string;
        if (d.titre.startsWith("Concentration")) {
          const m = /=(\d+)\{,\}(\d+)\\ \\mathrm\{mol\}.*V=(\d+)\{,\}(\d+)/.exec(d.donnees[0])!;
          const n = Number(`${m[1]}.${m[2]}`);
          const V = Number(`${m[3]}.${m[4]}`);
          expect(CONCENTRATIONS_D2.some((c) => c.n === n && c.V === V)).toBe(true);
          attendu = n / V;
          faux = String(n * V);
          vus.add("conc");
        } else {
          const k = Number(/\$(\d+)\$/.exec(d.donnees[0])![1]);
          if (d.titre.startsWith("Atomes d'hydrogène avant")) { attendu = k * (1 + 2); vus.add("Havant"); }
          else if (d.titre.startsWith("Atomes d'hydrogène après")) { attendu = k * 3; vus.add("Hapres"); }
          else if (d.titre.startsWith("Charge")) { attendu = k * (+1) + k * (-1); vus.add("charge"); }
          else { attendu = k * 2; vus.add("ions"); }
          faux = String(attendu + 2);
        }
        expect(verifierNombre(d, String(attendu)).etat, d.titre).toBe("juste");
        expect(verifierNombre(d, String(attendu).replace(".", ",")).etat).toBe("juste");
        expect(verifierNombre(d, faux).etat).toBe("faux");
        if (attendu !== 0) {
          expect(verifierNombre(d, attendu.toExponential(3)).etat).toBe("juste");
          expect(verifierNombre(d, attendu.toExponential(3).replace("e", "×10^")).etat).toBe("juste");
        }
        expect(verifierNombre(d, "").etat).toBe("invalide");
      } else if (rang === 2) {
        const a = AFFIRMATIONS_D3_2.find((x) => d.donnees[0].includes(x.texte))!;
        const vraies: Record<string, boolean> = { dejaIons: false, transfo: true, charge: true, eau: false, libre: false, total: false };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        vus.add("d3");
      } else if (rang === 3) {
        if (d.consigne.includes("tableau indique")) {
          const total = Number(/indique (\d+) ions/.exec(d.consigne)![1]);
          expect(verifierEtat(d, { phase: 6, charges: true, n: total / 2, comparer: false }).etat).toBe("juste");
          expect(verifierEtat(d, { phase: 5, charges: true, n: total / 2, comparer: false }).etat).toBe("faux");
          expect(verifierEtat(d, { phase: 6, charges: true, n: total / 2 === 6 ? 5 : total / 2 + 1, comparer: false }).etat).toBe("faux");
          vus.add("tab");
        } else {
          const p = PHASES_D3_2.find((x) => d.consigne.includes(x.texte))!;
          expect(verifierEtat(d, { phase: p.phase, charges: true, n: 3, comparer: false }).etat).toBe("juste");
          expect(verifierEtat(d, { phase: p.phase === 6 ? 5 : p.phase + 1, charges: true, n: 3, comparer: false }).etat).toBe("faux");
          vus.add("phase");
        }
      } else {
        const i = d.choix!.options.indexOf(EQUATIONS_D5_2.bonne);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 2) % 4).etat).toBe("faux");
        vus.add("eq");
      }
    });
    for (const c of ["conc", "Havant", "Hapres", "charge", "ions", "d3", "tab", "phase", "eq", "d1ion", "d1disp"]) expect(vus.has(c), c).toBe(true);
  });
  it("rendu de la scène et des commandes (toutes phases, sans NaN)", () => {
    const phases = def.defaut.phase !== undefined ? [1, 2, 3, 4, 5, 6] : [];
    for (const variante of [{}, { n: 3, comparer: true }, { n: 6, charges: false }]) {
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
