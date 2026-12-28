import { describe, expect, it } from "vitest";
import def from "@/components/labo-solutions-chimie/exp/Exp15";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { controleGeneral } from "./solutionsChimieFamille4Commun";

const PKE: Record<number, number> = { 0: 15, 25: 14, 60: 13 };
const num = (s: string) => Number(s.replace("{,}", "."));
const nat = (p: number, T: number) => (Math.abs(p - PKE[T] / 2) < 1e-9 ? "neutre" : p < PKE[T] / 2 ? "acide" : "basique");

describe("Exp15 — acide, neutre, basique", () => {
  it("structure, textes, KaTeX", () => { controleGeneral(def); }, 60000);
  it("prédictions correctes", () => {
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe(nat(6.5, 25));
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe(nat(7, 60));
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toBe(String(PKE[0] / 2).replace(".", ","));
  });
  it("défis : réponses correctes acceptées", () => {
    for (let s = 1; s <= 200; s++) {
      const d1 = def.defis[0].tirer(creerRng(s));
      const T = Number(/\$(\d+)\\ °/.exec(d1.donnees[0])![1]);
      const p = num(/pH=(-?[\d{},]+)/.exec(d1.donnees[1])![1]);
      // Les options sont mélangées : on retrouve l'option par son signe de comparaison.
      const signe = { acide: "]>[", neutre: "]=[", basique: "]<[" }[nat(p, T) as "acide" | "neutre" | "basique"];
      const idx = d1.choix!.options.findIndex((o) => o.replace(/\s/g, "").includes(signe));
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(verifierChoix(d1, idx).etat).toBe("juste");
      expect(verifierChoix(d1, (idx + 1) % 3).etat).toBe("faux");

      const d2 = def.defis[1].tirer(creerRng(s));
      const T2 = Number(/\$(\d+)\\ °/.exec(d2.donnees[0])![1]);
      const att = d2.titre === "pH de neutralité" ? PKE[T2] / 2 : Math.sqrt(10 ** -PKE[T2]);
      expect(verifierNombre(d2, String(att)).etat).toBe("juste");
      expect(verifierNombre(d2, String(att * 3)).etat).toBe("faux");

      const d3 = def.defis[2].tirer(creerRng(s));
      const p3 = num(/pH=(-?[\d{},]+)/.exec(d3.donnees[0])![1]);
      const attendu = `0 °C : ${nat(p3, 0)} ; 25 °C : ${nat(p3, 25)} ; 60 °C : ${nat(p3, 60)}`;
      expect(d3.choix!.options[d3.choix!.bonne]).toBe(attendu);
      expect(new Set(d3.choix!.options).size).toBe(3);
      expect(verifierChoix(d3, d3.choix!.bonne).etat).toBe("juste");
    }
  });
});
