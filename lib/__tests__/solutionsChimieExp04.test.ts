import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp04";
import { AFFIRMATIONS_D3_4 } from "@/components/labo-solutions-chimie/exp/04/contenu";
import { niveauCourant } from "@/components/labo-solutions-chimie/exp/04/Scene";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { COMPOSES_IDS, type ComposeId } from "@/lib/solutionsChimie/donnees";
import { parcourirDefis, verifierStructure, verifierTexte } from "./solutionsChimieFamille1Commun";

const TABLE: Record<ComposeId, { tex: string; nuC: number; nuA: number; an: string }> = {
  NaCl: { tex: "\\mathrm{NaCl}", nuC: 1, nuA: 1, an: "\\mathrm{Cl^{-}}" },
  KCl: { tex: "\\mathrm{KCl}", nuC: 1, nuA: 1, an: "\\mathrm{Cl^{-}}" },
  CaCl2: { tex: "\\mathrm{CaCl_2}", nuC: 1, nuA: 2, an: "\\mathrm{Cl^{-}}" },
  MgCl2: { tex: "\\mathrm{MgCl_2}", nuC: 1, nuA: 2, an: "\\mathrm{Cl^{-}}" },
  Na2SO4: { tex: "\\mathrm{Na_2SO_4}", nuC: 2, nuA: 1, an: "\\mathrm{SO_4^{2-}}" },
  MgNO32: { tex: "\\mathrm{Mg(NO_3)_2}", nuC: 1, nuA: 2, an: "\\mathrm{NO_3^{-}}" },
  NaNO3: { tex: "\\mathrm{NaNO_3}", nuC: 1, nuA: 1, an: "\\mathrm{NO_3^{-}}" },
};
const trouve = (t: string): ComposeId => COMPOSES_IDS.find((id) => t.includes(`$${TABLE[id].tex}$`))!;

describe("Exp04 : sel et sucre", () => {
  it("structure, guidées et courant qualitatif", () => {
    verifierStructure(def, 4);
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("Des molécules de saccharose neutres");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("Celle de A seulement");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toMatch(/molécules neutres pour le sucre/);
    // Le sucre ne conduit jamais ; le sel conduit seulement circuit fermé et ions dispersés.
    for (const phase of [1, 2, 3, 4]) {
      expect(niveauCourant(phase, true, "B")).toBe(0);
      expect(niveauCourant(phase, false, "A")).toBe(0);
    }
    expect(niveauCourant(4, true, "A")).toBe(2);
    expect(niveauCourant(1, true, "A")).toBe(0);
    for (const id of COMPOSES_IDS) for (const phase of [1, 2, 3, 4]) for (const courant of [true, false]) def.guidees.forEach((x, k) => verifierTexte(x.observation({ compose: id, phase, courant }), `obs ${k}`));
    expect(def.etapes.length).toBe(6);
  });

  it("défis : réponses correctes recalculées", () => {
    const types = new Set<string>();
    const cles = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const bonnes = ["A seulement", "Des molécules neutres dispersées", "Des ions", "Non, elle est neutre"];
        const i = d.choix!.options.findIndex((o) => bonnes.includes(o));
        expect(i, d.consigne).toBeGreaterThanOrEqual(0);
        expect(d.choix!.options.filter((o) => bonnes.includes(o)).length).toBe(1);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % d.choix!.options.length).etat).toBe("faux");
        cles.add(String(bonnes.indexOf(d.choix!.options[i])));
      } else if (rang === 1) {
        const N = Number(/N = (\d+)/.exec(d.donnees[0])![1]);
        let attendu: number;
        if (d.titre === "Ions dans le bécher B") {
          attendu = 0;
          types.add("B");
        } else {
          const id = trouve(d.donnees[0]);
          const t = TABLE[id];
          if (d.titre === "Ions dans le bécher A") {
            attendu = (t.nuC + t.nuA) * N;
            types.add("A");
          } else {
            expect(d.consigne).toContain(`$${t.an}$`);
            attendu = t.nuA * N;
            types.add("anion");
          }
        }
        expect(verifierNombre(d, String(attendu)).etat, d.consigne).toBe("juste");
        expect(verifierNombre(d, String(attendu + 3)).etat).toBe("faux");
      } else if (d.saisie === "etat") {
        const id = trouve(d.consigne);
        expect(verifierEtat(d, { compose: id, phase: 4, courant: true }).etat).toBe("juste");
        expect(verifierEtat(d, { compose: id, phase: 4, courant: false }).etat).toBe("faux");
        expect(verifierEtat(d, { compose: id, phase: 3, courant: true }).etat).toBe("faux");
        types.add("etat");
      } else {
        const a = AFFIRMATIONS_D3_4.find((x) => d.donnees[0].includes(x.texte))!;
        const vraies: Record<string, boolean> = { ions: false, seuleA: true, conduitPas: false, moleculesB: true, eauIons: true };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        types.add("choix");
      }
    });
    expect(cles.size).toBe(4);
    expect([...types].sort()).toEqual(["A", "B", "anion", "choix", "etat"]);
  });
});
