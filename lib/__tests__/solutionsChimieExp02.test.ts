import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp02";
import { AFFIRMATIONS_D3_2, QUESTIONS_D1_2 } from "@/components/labo-solutions-chimie/exp/02/contenu";
import { comptes, cristal, dispersion, particulesIoniques, position, DISPOSITION_GRAND } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import { bilan, equationDissolution } from "@/lib/solutionsChimie/chimie";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./solutionsChimieFamille1Commun";

describe("Exp02 : dissolution de NaCl", () => {
  it("structure et guidées", () => {
    verifierStructure(def, 2);
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("Ils sont déjà dans le cristal");
    // g2 : pour 6 unités, 6 ions Cl⁻ (valeur recalculée à partir de l'équation)
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe(String(6 * 1));
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toMatch(/oxygène/);
    expect(g[1].manipulee!({ n: 6, phase: 6 })).toBe(true);
    expect(g[1].manipulee!({ n: 5, phase: 6 })).toBe(false);
    expect(def.etapes.length).toBe(6);
    def.etapes.forEach((et, k) => expect(et.etat!.phase).toBe(k + 1));
  });

  it("moteur de scène : conservation, bornes, positions", () => {
    const eq = equationDissolution("NaCl");
    expect(bilan(eq).ok).toBe(true);
    for (let n = 1; n <= 8; n++) {
      const c = comptes("NaCl", n);
      expect(c).toEqual({ cation: n, anion: n, charge: 0 });
      const parts = particulesIoniques("NaCl", n, DISPOSITION_GRAND);
      expect(parts.length).toBe(2 * n);
      expect(parts.filter((p) => p.nature === "Na").length).toBe(n);
      for (let prog = 1; prog <= 6; prog += 0.25) {
        for (const p of parts) {
          const [x, y] = position(p.wps, prog);
          expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true);
          expect(x).toBeGreaterThan(100);
          expect(x).toBeLessThan(500);
          if (prog >= 2) {
            expect(y).toBeGreaterThan(170);
            expect(y).toBeLessThan(335);
          }
        }
      }
    }
    expect(cristal("NaCl", 8, 0, 0, 28, 250).length).toBe(16);
    expect(dispersion(16, DISPOSITION_GRAND.eau, 1).length).toBe(16);
  });

  it("défis : réponses correctes recalculées", () => {
    const vus = new Set<string>();
    const types = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const q = QUESTIONS_D1_2.find((x) => x.q === d.consigne)!;
        vus.add(q.cle);
        const attendues: Record<string, string> = { phase3: "Phase 3", ions: "$\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$", cote: "Le côté de l'oxygène ($\\delta^-$)", avant: "Oui, ils sont déjà dans le cristal" };
        const i = d.choix!.options.indexOf(attendues[q.cle]);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % d.choix!.options.length).etat).toBe("faux");
      } else if (rang === 1) {
        const N = Number(/N = (\d+)/.exec(d.donnees[0])?.[1] ?? NaN);
        let attendu: number;
        if (/Quelle quantité d'ions/.test(d.consigne)) {
          attendu = Number(/([\d,]+) mol/.exec(d.donnees[0])![1].replace(",", ".")); // 1 mol NaCl -> 1 mol Na+
          types.add("n");
        } else if (/Nombre total|Combien d'ions \(de toutes/.test(d.consigne)) {
          attendu = N * 2;
          types.add("total");
        } else if (d.consigne.startsWith("Combien d'ions $\\mathrm{Cl^-}$")) {
          attendu = N;
          types.add("cl");
        } else {
          attendu = N * (+1) + N * (-1);
          types.add("charge");
        }
        expect(verifierNombre(d, String(attendu).replace(".", ",")).etat, d.consigne).toBe("juste");
        expect(verifierNombre(d, String(attendu + 5)).etat).toBe("faux");
      } else if (d.saisie === "etat") {
        const k = Number(/exactement (\d+) ions/.exec(d.consigne)![1]);
        expect(verifierEtat(d, { n: k, phase: 6 }).etat).toBe("juste");
        expect(verifierEtat(d, { n: k, phase: 5 }).etat).toBe("faux");
        expect(verifierEtat(d, { n: k + 1, phase: 6 }).etat).toBe("faux");
        types.add("etat");
      } else {
        const a = AFFIRMATIONS_D3_2.find((x) => {
          const N = Number(/(\d+) unités|Si (\d+)/.exec(d.donnees[0])?.[1] ?? /Si (\d+)/.exec(d.donnees[0])?.[1] ?? 3);
          return d.donnees[0].includes(x.texte(N));
        })!;
        expect(a).toBeTruthy();
        const vraies: Record<string, boolean> = { creent: false, neutre: true, equation: true, orientation: false, nombres: false };
        expect(verifierChoix(d, vraies[a.cle] ? 0 : 1).etat).toBe("juste");
        expect(verifierChoix(d, vraies[a.cle] ? 1 : 0).etat).toBe("faux");
        types.add("choix");
        vus.add(a.cle);
      }
    });
    expect(vus.size).toBe(QUESTIONS_D1_2.length + AFFIRMATIONS_D3_2.length);
    expect([...types].sort()).toEqual(["charge", "choix", "cl", "etat", "n", "total"]);
  });
});
