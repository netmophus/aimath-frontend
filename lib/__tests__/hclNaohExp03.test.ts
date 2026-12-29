import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp03";
import { AFFIRMATIONS_D3_3, EQUATIONS_D5_3, PHASES_D3_3, QUESTIONS_D1_3 } from "@/components/labo-hcl-naoh/exp/03/contenu";
import { DEFAUT_E3, EQUATION_NAOH, GRILLES, bornerN, bornerPhase, ionsLiberes, particulesNaOH, reseauNaOH } from "@/components/labo-hcl-naoh/exp/03/modele";
import { DISPOSITION_GRAND } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import { bilan, bilanCharges } from "@/lib/solutionsChimie/chimie";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { EQ_NAOH } from "@/lib/hclNaoh/moteur";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

describe("Exp03 : dissolution de NaOH(s)", () => {
  it("structure et équation", () => {
    verifierStructure(def, 3);
    expect(def.etapes.length).toBeGreaterThanOrEqual(6);
    const b = bilan(EQUATION_NAOH);
    expect(b.ok).toBe(true);
    expect(b.atomesGauche).toEqual({ Na: 1, O: 1, H: 1 });
    expect(b.atomesDroite).toEqual({ Na: 1, O: 1, H: 1 });
    expect(b.chargeGauche).toBe(0);
    expect(b.chargeDroite).toBe(0);
    expect(EQ_NAOH).toContain("NaOH_{(s)}");
    expect(bilanCharges({ Na: 0.1, OH: 0.1 }).equilibre).toBe(true);
    expect(def.exemples!.length).toBeGreaterThanOrEqual(2);
  });

  it("réseau en damier : alternance et nombres d'ions", () => {
    for (let n = 1; n <= 8; n++) {
      const [c, l] = GRILLES[n];
      expect(c * l).toBe(2 * n);
      const r = reseauNaOH(n, 28);
      expect(r.length).toBe(2 * n);
      expect(r.filter((x) => x.ion === "Na").length).toBe(n);
      expect(r.filter((x) => x.ion === "OH").length).toBe(n);
      // deux ions voisins (distance 28) sont toujours de nature différente
      for (const a of r) for (const b of r) if (a !== b && Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - 28) < 1e-9) expect(a.ion).not.toBe(b.ion);
      for (const a of r) expect(Math.hypot(a.dir[0], a.dir[1])).toBeCloseTo(1, 9);
    }
    // 4 colonnes x 3 lignes : 2 ions intérieurs sur 12
    expect(reseauNaOH(6, 28).filter((x) => !x.bord).length).toBe(2);
    expect(reseauNaOH(4, 28).filter((x) => !x.bord).length).toBe(0);
    // le solide est neutre : pas de molécule isolée (chaque ion a un voisin de signe opposé)
    const parts = particulesNaOH(5, DISPOSITION_GRAND);
    expect(parts.length).toBe(10);
    parts.forEach((p) => {
      expect(p.wps.length).toBe(6);
      p.wps.forEach((w) => w.forEach((v) => expect(Number.isFinite(v)).toBe(true)));
    });
  });

  it("compteur d'ions libérés", () => {
    for (let n = 1; n <= 8; n++) {
      expect(ionsLiberes(n, 1).total).toBe(0);
      expect(ionsLiberes(n, 3).total).toBe(0);
      expect(ionsLiberes(n, 5)).toEqual({ na: n, oh: n, total: 2 * n, charge: 0 });
      expect(ionsLiberes(n, 6).total).toBe(2 * n);
      const p4 = ionsLiberes(n, 4);
      expect(p4.total).toBeLessThanOrEqual(2 * n);
      expect(p4.charge).toBe(0);
    }
    expect(ionsLiberes(6, 4).total).toBe(10);
    expect(ionsLiberes(8, 4).total).toBe(12);
    expect(ionsLiberes(4, 4).total).toBe(8);
  });

  it("entrées invalides bornées", () => {
    expect(bornerN(NaN)).toBe(DEFAUT_E3.n);
    expect(bornerN(Infinity)).toBe(DEFAUT_E3.n);
    expect(bornerN(-3)).toBe(1);
    expect(bornerN(99)).toBe(8);
    expect(bornerN(3.6)).toBe(4);
    expect(bornerPhase(NaN)).toBe(1);
    expect(bornerPhase(0)).toBe(1);
    expect(bornerPhase(12)).toBe(6);
    expect(ionsLiberes(NaN, NaN).total).toBe(0);
    expect(ionsLiberes(-5, 99).total).toBe(2);
  });

  it("guidées et étapes", () => {
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toMatch(/Na\^\+.*OH\^-.*entourés/);
    expect(g[0].manipulee!({ n: 4, phase: 6, comparer: false })).toBe(true);
    expect(g[0].manipulee!({ n: 4, phase: 5, comparer: false })).toBe(false);
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("$10$ ions");
    expect(g[1].manipulee!({ n: 5, phase: 6, comparer: false })).toBe(true);
    expect(g[1].manipulee!({ n: 4, phase: 6, comparer: false })).toBe(false);
    expect(g[1].observation({ n: 5, phase: 6, comparer: false })).toContain("10 ions libérés");
    expect(g[2].prediction.bonne).toBe(0);
    expect(g[2].prediction.choix[0]).toMatch(/déjà présents/);
    g.forEach((x) => expect(x.manipulee!({ ...def.defaut, ...x.depart }), x.id).toBe(false));
    expect(g[2].manipulee!({ n: 4, phase: 6, comparer: true })).toBe(true);
    expect(g[2].manipulee!({ n: 4, phase: 6, comparer: false })).toBe(false);
    expect(def.etapes.map((x) => x.etat!.phase)).toEqual([1, 2, 3, 4, 5, 6, 6, 6]);
    expect(def.etapes[6].etat!.comparer).toBe(true);
  });

  it("défis : réponses recalculées, 120 graines", () => {
    const vus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const q = QUESTIONS_D1_3.find((x) => x.q === d.consigne)!;
        const attendues: Record<string, string> = {
          solide: "Un réseau d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$", ions: "$\\mathrm{Na^+}$ et $\\mathrm{OH^-}$", nom: "Une dissolution", phase: "Phase 4",
          eau: "Elles sont polaires : l'oxygène porte $\\delta^-$ et les hydrogènes $\\delta^+$",
        };
        const i = d.choix!.options.indexOf(attendues[q.cle]);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        vus.add("d1" + q.cle);
      } else if (rang === 1) {
        let attendu: number;
        let faux: string;
        if (d.titre.startsWith("Ions libérés")) {
          const k = Number(/\$(\d+)\$/.exec(d.donnees[0])![1]);
          attendu = 2 * k;
          faux = String(k);
          vus.add("tot");
        } else if (d.titre.startsWith("Quantité d'ions hydroxyde")) {
          const mm = /m=(\d+)[{},]*(\d)\\/.exec(d.donnees[0])!;
          const masse = Number(`${mm[1]}.${mm[2]}`);
          attendu = masse / 40;
          faux = String(masse * 40);
          vus.add("mass");
        } else if (d.titre.startsWith("Quantité totale")) {
          const mm = /=(\d+)[{},]*(\d+)\\/.exec(d.donnees[0])!;
          const n = Number(`${mm[1]}.${mm[2]}`);
          attendu = 2 * n;
          faux = String(n);
          vus.add("qt");
        } else {
          attendu = 0;
          faux = "3";
          vus.add("charge");
        }
        expect(verifierNombre(d, String(attendu)).etat, d.titre).toBe("juste");
        expect(verifierNombre(d, String(attendu).replace(".", ",")).etat).toBe("juste");
        expect(verifierNombre(d, faux).etat).toBe("faux");
        if (attendu !== 0) {
          const sci = attendu.toExponential(3).replace("e", "×10^");
          expect(verifierNombre(d, sci).etat).toBe("juste");
          expect(verifierNombre(d, attendu.toExponential(3)).etat).toBe("juste");
        }
        expect(verifierNombre(d, "abc").etat).toBe("invalide");
      } else if (rang === 2) {
        const a = AFFIRMATIONS_D3_3.find((x) => d.donnees[0].includes(x.texte))!;
        const vraies: Record<string, boolean> = { molecules: false, alternance: true, conserve: true, ionisation: false, charge: false, eau: true };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        vus.add("d3");
      } else if (rang === 3) {
        if (d.consigne.startsWith("Règle la scène pour que le compteur")) {
          const total = Number(/affiche (\d+) ions/.exec(d.consigne)![1]);
          const k = total / 2;
          expect(verifierEtat(d, { n: k, phase: 6, comparer: false }).etat).toBe("juste");
          expect(verifierEtat(d, { n: k, phase: 5, comparer: false }).etat).toBe("juste");
          expect(verifierEtat(d, { n: k, phase: 2, comparer: false }).etat).toBe("faux");
          vus.add("compteur");
        } else {
          const p = PHASES_D3_3.find((x) => d.consigne.includes(x.texte))!;
          expect(verifierEtat(d, { n: 4, phase: p.phase, comparer: false }).etat).toBe("juste");
          expect(verifierEtat(d, { n: 4, phase: p.phase === 6 ? 5 : p.phase + 1, comparer: false }).etat).toBe("faux");
          vus.add("phase");
        }
      } else {
        const i = d.choix!.options.indexOf(EQUATIONS_D5_3.bonne);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        vus.add("eq");
      }
    });
    for (const c of ["tot", "mass", "qt", "charge", "d3", "compteur", "phase", "eq", "d1solide", "d1ions", "d1nom", "d1phase", "d1eau"]) expect(vus.has(c), c).toBe(true);
  });
  it("rendu de la scène et des commandes (toutes phases, sans NaN)", () => {
    const phases = def.defaut.phase !== undefined ? [1, 2, 3, 4, 5, 6] : [];
    for (const variante of [{}, { n: 4, comparer: true }, { n: 8 }, { n: 1 }]) {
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
