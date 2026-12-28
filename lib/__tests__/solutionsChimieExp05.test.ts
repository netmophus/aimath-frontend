import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp05";
import { AFFIRMATIONS_D3_5, PHASES_D3, QUESTIONS_D1_5 } from "@/components/labo-solutions-chimie/exp/05/contenu";
import { bilan, equationIonisationHCl, texEquation } from "@/lib/solutionsChimie/chimie";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./solutionsChimieFamille1Commun";

describe("Exp05 : ionisation de HCl", () => {
  it("structure, équation et guidées", () => {
    verifierStructure(def, 5);
    expect(def.etapes.length).toBe(6);
    const eq = equationIonisationHCl();
    const b = bilan(eq);
    expect(b.ok).toBe(true);
    // comptage indépendant : H = 1 + 2 = 3 ; O = 1 ; Cl = 1 ; charge 0 = (+1) + (-1)
    expect(b.atomesGauche).toEqual({ H: 3, Cl: 1, O: 1 });
    expect(b.atomesDroite).toEqual({ H: 3, O: 1, Cl: 1 });
    expect(b.chargeGauche).toBe(0);
    expect(b.chargeDroite).toBe(0);
    expect(texEquation(eq)).toBe("\\mathrm{HCl}_{(\\mathrm{g})} + \\mathrm{H_2O}_{(\\ell)} \\longrightarrow \\mathrm{H_3O^{+}}_{(\\mathrm{aq})} + \\mathrm{Cl^{-}}_{(\\mathrm{aq})}");
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("$\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("$3$ de chaque côté");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toMatch(/^Non/);
    expect(g[1].manipulee!({ phase: 5, charges: true, comparer: false })).toBe(true);
    expect(def.etapes.map((x) => x.etat!.phase)).toEqual([1, 2, 3, 4, 5, 5]);
  });

  it("défis : réponses correctes recalculées", () => {
    const types = new Set<string>();
    const cles = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const q = QUESTIONS_D1_5.find((x) => x.q === d.consigne)!;
        cles.add(q.cle);
        const attendues: Record<string, string> = { ion: "$\\mathrm{H_3O^+}$", phase: "Phase 4", avant: "Des molécules neutres, sans ions", chlorure: "$-1$ ($\\mathrm{Cl^-}$)" };
        const i = d.choix!.options.indexOf(attendues[q.cle]);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
      } else if (rang === 1) {
        const k = Number(/\$(\d+)\$/.exec(d.donnees[0])![1]);
        let attendu: number;
        if (d.titre.startsWith("Atomes d'hydrogène avant")) { attendu = k * (1 + 2); types.add("Havant"); }
        else if (d.titre.startsWith("Atomes d'hydrogène après")) { attendu = k * 3; types.add("Hapres"); }
        else if (d.titre.startsWith("Charge")) { attendu = k * (+1) + k * (-1); types.add("charge"); }
        else { attendu = k * 2; types.add("ions"); }
        expect(verifierNombre(d, String(attendu)).etat, d.titre).toBe("juste");
        expect(verifierNombre(d, String(attendu + 2)).etat).toBe("faux");
      } else if (d.saisie === "etat") {
        const p = PHASES_D3.find((x) => d.consigne.includes(x.texte))!;
        expect(p).toBeTruthy();
        expect(verifierEtat(d, { phase: p.phase, charges: true, comparer: false }).etat).toBe("juste");
        expect(verifierEtat(d, { phase: p.phase === 5 ? 4 : p.phase + 1, charges: true, comparer: false }).etat).toBe("faux");
        types.add("etat");
      } else {
        const a = AFFIRMATIONS_D3_5.find((x) => d.donnees[0].includes(x.texte))!;
        const vraies: Record<string, boolean> = { dejaIons: false, transfo: true, charge: true, eau: false, libre: false };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        types.add("choix");
      }
    });
    expect(cles.size).toBe(4);
    expect([...types].sort()).toEqual(["Havant", "Hapres", "charge", "choix", "etat", "ions"].sort());
  });
});
