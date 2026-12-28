import { describe, expect, it } from "vitest";
import def from "@/components/labo-solutions-chimie/exp/Exp13";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { verifierChoix, verifierEtat } from "@/lib/solutionsChimie/defis";
import { verifierNombre } from "@/lib/solutionsChimie/defis";
import { controleGeneral } from "./solutionsChimieFamille4Commun";

const PKE: Record<number, number> = { 0: 15, 25: 14, 60: 13 };

describe("Exp13 — échelle du pH", () => {
  it("structure, textes, KaTeX", { timeout: 60000 }, () => {
    controleGeneral(def);
  });
  it("prédictions correctes (calcul indépendant)", () => {
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("1 000");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("basique"); // 6,8 > 13/2
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toContain("10^{-2}");
    for (const a of g) expect(a.observation({ ...def.defaut, ...a.depart })).not.toMatch(/NaN|Infinity|undefined/);
  });
  it("défis : réponses correctes acceptées", () => {
    for (let s = 1; s <= 200; s++) {
      const d1 = def.defis[0].tirer(creerRng(s));
      const T = Number(/\$(\d+)\\ °/.exec(d1.donnees[0])![1]);
      const p = Number(/pH=(-?[\d{},]+)/.exec(d1.donnees[2])![1].replace("{,}", "."));
      const att = Math.abs(p - PKE[T] / 2) < 1e-9 ? 1 : p < PKE[T] / 2 ? 0 : 2;
      expect(verifierChoix(d1, att).etat).toBe("juste");
      expect(verifierChoix(d1, (att + 1) % 3).etat).toBe("faux");

      const d2 = def.defis[1].tirer(creerRng(s));
      const pH = Number(/pH=(-?[\d{},]+)/.exec(d2.donnees.at(-1)!)![1].replace("{,}", "."));
      const estOH = d2.titre.includes("OH");
      const T2 = estOH ? Number(/\$(\d+)\\ °/.exec(d2.donnees[0])![1]) : 25;
      const attendu = estOH ? 10 ** (pH - PKE[T2]) : 10 ** -pH;
      expect(verifierNombre(d2, String(attendu)).etat).toBe("juste");
      expect(verifierNombre(d2, String(attendu * 2)).etat).toBe("faux");
      expect(verifierNombre(d2, "abc").etat).toBe("invalide");

      const d3 = def.defis[2].tirer(creerRng(s));
      const Tc = Number(/température (\d+) °C/.exec(d3.consigne)![1]);
      const k = /plus grande/.test(d3.consigne) ? Number(/\$10\^\{(\d+)\}\$ fois/.exec(d3.consigne)![1]) : -Number(/\$10\^\{(\d+)\}\$ fois/.exec(d3.consigne)![1]);
      const cible = (PKE[Tc] + k) / 2;
      expect(verifierEtat(d3, { pH: cible, T: Tc as 0 | 25 | 60 }).etat).toBe("juste");
      expect(verifierEtat(d3, { pH: cible + 1, T: Tc as 0 | 25 | 60 }).etat).toBe("faux");
    }
  });
});
