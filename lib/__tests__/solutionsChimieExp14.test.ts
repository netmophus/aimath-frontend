import { describe, expect, it } from "vitest";
import def, { phraseComparaison, resoudre } from "@/components/labo-solutions-chimie/exp/Exp14";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { controleGeneral } from "./solutionsChimieFamille4Commun";

const PKE: Record<number, number> = { 0: 15, 25: 14, 60: 13 };
const num = (s: string) => Number(s.replace("{,}", "."));
const conc = (s: string) => { const m = /([\d{},]+)\\times10\^\{-(\d+)\}/.exec(s)!; return num(m[1]) * 10 ** -Number(m[2]); };

describe("Exp14 — calculs de concentrations ioniques", () => {
  it("structure, textes, KaTeX", () => { controleGeneral(def); }, 60000);
  it("prédictions correctes", () => {
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toContain("10^{-5}");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("3,6");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toBe("10");
    expect(-Math.log10(2.5e-4)).toBeCloseTo(3.602, 3);
    expect(13 + Math.log10(1e-3)).toBe(10);
  });
  it("résolution : quatre modes, saisies invalides", () => {
    const b = def.defaut;
    const r1 = resoudre({ ...b, mode: 1, saisie: "9", T: 25 }) as { pH: number; oh: number; h3o: number };
    expect(r1.oh).toBeCloseTo(1e-5, 15); expect(r1.h3o).toBeCloseTo(1e-9, 18);
    const r2 = resoudre({ ...b, mode: 2, saisie: "2,5e-4" }) as { pH: number };
    expect(r2.pH).toBeCloseTo(3.602, 3);
    const r3 = resoudre({ ...b, mode: 3, saisie: "1e-3", T: 60 }) as { pH: number };
    expect(r3.pH).toBeCloseTo(10, 9);
    const r4 = resoudre({ ...b, mode: 4, typeKe: "pKe", saisie: "13", saisie2: "7" }) as { T: number; oh: number; nature: string };
    expect(r4.T).toBe(60); expect(r4.oh).toBeCloseTo(1e-6, 12); expect(r4.nature).toBe("basique");
    const r5 = resoudre({ ...b, mode: 4, typeKe: "Ke", saisie: "1e-15", saisie2: "7" }) as { T: number };
    expect(r5.T).toBe(0);
    for (const s of ["abc", "-3", "0", "1e400", "--"]) {
      for (const mode of [1, 2, 3, 4] as const) {
        const r = resoudre({ ...b, mode, saisie: s });
        if ("erreur" in r) expect(r.erreur ?? "").not.toMatch(/NaN|Infinity|undefined/);
        else expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
    expect("erreur" in resoudre({ ...b, mode: 4, typeKe: "pKe", saisie: "12" })).toBe(true);
    expect("erreur" in resoudre({ ...b, mode: 2, saisie: "10" })).toBe(true);
    expect(phraseComparaison(3, 5)).toContain("100 fois plus grande");
    expect(phraseComparaison(5, 3)).toContain("100 fois plus petite");
    expect(phraseComparaison(3, 3)).not.toMatch(/NaN/);
  });
  it("défis : réponses correctes acceptées", () => {
    for (let s = 1; s <= 200; s++) {
      const d1 = def.defis[0].tirer(creerRng(s));
      const sens0 = d1.consigne.includes("donne le pH");
      const bonneTxt = sens0 ? "$pH=pK_e+\\log[\\mathrm{OH^-}]$" : "$[\\mathrm{OH^-}]=10^{pH-pK_e}$";
      expect(d1.choix!.options.indexOf(bonneTxt)).toBe(d1.choix!.bonne);
      expect(verifierChoix(d1, d1.choix!.options.indexOf(bonneTxt)).etat).toBe("juste");
      expect(verifierChoix(d1, (d1.choix!.bonne + 1) % 3).etat).toBe("faux");

      const d2 = def.defis[1].tirer(creerRng(s));
      let attendu: number;
      if (d2.titre.startsWith("De pH")) attendu = 10 ** -num(/pH=(-?[\d{},]+)/.exec(d2.donnees[0])![1]);
      else if (d2.titre.startsWith("De [OH")) {
        const T = Number(/\$(\d+)\\ °/.exec(d2.donnees[0])![1]);
        attendu = PKE[T] + Math.log10(conc(d2.donnees[1]));
      } else attendu = -Math.log10(conc(d2.donnees[0]));
      expect(verifierNombre(d2, String(attendu).replace(".", ",")).etat, String(attendu) + JSON.stringify(d2.donnees)).toBe("juste");
      expect(verifierNombre(d2, String(attendu + (d2.titre.startsWith("De pH") ? attendu : 1))).etat).toBe("faux");
      expect(verifierNombre(d2, "").etat).toBe("invalide");

      const d3 = def.defis[2].tirer(creerRng(s));
      const a = num(/pH=(-?[\d{},]+)/.exec(d3.donnees[0])![1]), b = num(/pH=(-?[\d{},]+)/.exec(d3.donnees[1])![1]);
      const r = 10 ** (b - a);
      expect(r).toBeGreaterThan(1);
      expect(verifierNombre(d3, String(r)).etat).toBe("juste");
      expect(verifierNombre(d3, String(1 / r)).etat).toBe("faux");
    }
  });
});
