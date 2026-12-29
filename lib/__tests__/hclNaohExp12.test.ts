import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp12";
import { SCENARIOS_D1 } from "@/components/labo-hcl-naoh/exp/12/contenu";
import { calculer12, indexC1, texConc, fv, LISTE_C1 } from "@/components/labo-hcl-naoh/exp/12/modele";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(Math.abs(b), 1e-300));
const nb = (t: string) => Number(t.replace("{,}", "."));
/** Lit une concentration KaTeX « 5{,}5\times10^{-3} » ou « 10^{-2} ». */
const lireConc = (tex: string): number => {
  const m = /(?:([\d{,}]+)\\times)?10\^\{(-?\d+)\}/.exec(tex)!;
  return (m[1] ? nb(m[1]) : 1) * 10 ** Number(m[2]);
};
const lireV = (tex: string): number => nb(/=([\d{,}]+)\\ \\mathrm\{mL\}/.exec(tex)![1]);
const formes = (x: number): string[] => {
  const [m, e] = x.toExponential(3).split("e");
  const ex = Number(e);
  return [`${m.replace(".", ",")}e${ex}`, `${m}e${ex}`, `${m.replace(".", ",")}×10^${ex}`, `${m}*10^${ex}`, String(x).replace(".", ",")];
};

describe("Exp12 : comprendre la dilution", () => {
  it("structure", () => {
    verifierStructure(def, 12);
    expect(def.famille).toBe("preparation");
    expect(def.objectifs).toEqual([6]);
    expect(def.etapes.length).toBe(7);
    expect(def.etapes.map((x) => x.etat!.phase)).toEqual([0, 1, 2, 3, 4, 5, 5]);
    expect(def.defis.map((d) => d.niveau)).toEqual(["decouverte", "application", "application", "application", "raisonnement", "raisonnement"]);
  });

  it("valeurs littérales de la dilution", () => {
    const a = calculer12({ C1: 0.1, V1: 10, V2: 100 });
    proche(a.F, 10);
    proche(a.C2, 0.01);
    proche(a.n, 1); // mmol : 0,1 mol/L × 10 mL
    proche(a.vEauAjoutee, 90);
    expect(a.corrige).toBe(false);
    expect(a.position).toBe("dans");
    const b = calculer12({ C1: 0.1, V1: 5, V2: 100 });
    proche(b.F, 20);
    proche(b.C2, 0.005);
    const c = calculer12({ C1: 0.02, V1: 5, V2: 500 });
    proche(c.F, 100);
    proche(c.C2, 2e-4);
    proche(calculer12({ C1: 0.1, V1: 10, V2: 200 }).C2, 0.005);
    proche(calculer12({ C1: 0.1, V1: 25, V2: 25 }).F, 1);
    proche(calculer12({ C1: 0.001, V1: 1, V2: 1000 }).C2, 1e-6);
    expect(calculer12({ C1: 0.001, V1: 1, V2: 1000 }).position).toBe("dans");
    // conservation : C₁V₁ = C₂V₂
    for (const C1 of LISTE_C1) for (const [V1, V2] of [[1, 50], [5, 100], [20, 250], [25, 500], [3, 7]]) {
      const d = calculer12({ C1, V1, V2 });
      proche(d.C1 * d.V1, d.C2 * d.V2, 1e-12);
      proche(d.F, d.V2 / d.V1);
      proche(d.F, d.C1 / d.C2);
    }
  });

  it("entrées incohérentes corrigées, jamais NaN", () => {
    const x = calculer12({ C1: 0.1, V1: 50, V2: 20 });
    expect(x.corrige).toBe(true);
    expect(x.V2).toBe(50);
    proche(x.F, 1);
    for (const v of [NaN, Infinity, -Infinity, 0, -5]) {
      const d = calculer12({ C1: v, V1: v, V2: v });
      for (const k of [d.C1, d.V1, d.V2, d.F, d.C2, d.n, d.vEauAjoutee]) expect(Number.isFinite(k)).toBe(true);
      expect(d.V2).toBeGreaterThanOrEqual(d.V1);
      expect(d.F).toBeGreaterThanOrEqual(1);
    }
    expect(calculer12({ C1: 0.1, V1: 1000, V2: 1000 }).V1).toBe(250);
    expect(texConc(NaN)).not.toMatch(/NaN|Infinity/);
    expect(fv(NaN)).toBe("—");
    expect(indexC1(0.1)).toBe(6);
    expect(indexC1(0.0049)).toBe(2);
    expect(indexC1(NaN)).toBe(6);
  });

  it("particules schématiques : conservation et densité", () => {
    const d = calculer12({ C1: 0.1, V1: 10, V2: 100 });
    expect(d.nMere).toBe(60);
    expect(d.nFille).toBe(6); // 60 × 10 / 100
    expect(calculer12({ C1: 0.05, V1: 20, V2: 200 }).nMere).toBe(30);
    expect(calculer12({ C1: 0.001, V1: 1, V2: 1000 }).nFille).toBeGreaterThanOrEqual(1);
  });

  it("guidées", () => {
    const g = def.guidees;
    expect(g.length).toBe(4);
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("$C_2=0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("$V_1=5\\ \\mathrm{mL}$");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toBe("$230\\ \\mathrm{mL}$");
    proche(calculer12({ C1: 0.1, V1: 20, V2: 250 }).vEauAjoutee, 230);
    expect(g[3].prediction.choix[g[3].prediction.bonne]).toBe("Elle est divisée par $2$.");
    const etat = def.defaut;
    expect(g[0].manipulee!({ ...etat, V1: 10, V2: 100 })).toBe(true);
    expect(g[0].manipulee!({ ...etat, V1: 20, V2: 100 })).toBe(false);
    expect(g[1].manipulee!({ ...etat, V1: 5, V2: 100 })).toBe(true);
    expect(g[1].manipulee!({ ...etat, V1: 4, V2: 100 })).toBe(false);
    expect(g[2].manipulee!({ ...etat, V1: 20, V2: 250, phase: 3 })).toBe(true);
    expect(g[2].manipulee!({ ...etat, V1: 20, V2: 250, phase: 2 })).toBe(false);
    expect(g[2].manipulee!({ ...etat, V1: 20, V2: 100, phase: 3 })).toBe(false);
    expect(g[3].manipulee!({ ...etat, V1: 10, V2: 200 })).toBe(true);
    expect(g[3].manipulee!({ ...etat, V1: 10, V2: 100 })).toBe(false);
    expect(g[0].observation({ ...etat })).toContain("C₂ = 0,01 mol·L⁻¹");
    expect(g[0].observation({ ...etat })).toContain("n = C₁V₁ = 1 mmol");
    expect(g[2].observation({ ...etat, V1: 20, V2: 250 })).toContain("eau ajoutée ≈ 230 mL");
    expect(g[3].observation({ ...etat, V2: 200 })).toContain("C₂ = 5,0×10⁻³ mol·L⁻¹");
    for (const x of g) expect(x.observation({ ...etat, C1: NaN, V1: NaN, V2: NaN })).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("mode guidé et mode défi : réponses non affichées au départ, V₂ jamais modifié en silence", () => {
    const rendu = (partie: "Scene" | "Controles", e: object, mode: string) =>
      renderToStaticMarkup(createElement(def[partie] as never, { e, set: () => undefined, interactif: true, mode, reduit: true } as never)).replace(/<[^>]*>/g, " ");
    def.guidees.forEach((g) => {
      const dep = { ...def.defaut, ...g.depart };
      expect(g.manipulee!(dep), g.id).toBe(false);
      for (const partie of ["Scene", "Controles"] as const) expect(rendu(partie, dep, "guidee"), g.id).not.toMatch(/NaN|Infinity|undefined/);
    });
    // g3 : la réponse (230 mL d'eau pour la fiole de 250 mL) n'est pas affichée au départ (fiole de 100 mL, eau 80 mL)
    const dep3 = { ...def.defaut, ...def.guidees[2].depart };
    expect(rendu("Controles", dep3, "guidee")).not.toMatch(/230/);
    expect(rendu("Scene", dep3, "guidee")).not.toMatch(/230/);
    // défi : C₂ et F masqués
    const e = { ...def.defaut, C1: 0.1, V1: 5, V2: 250 };
    expect(rendu("Scene", e, "defis")).toMatch(/masqués/);
    expect(rendu("Scene", e, "defis")).not.toMatch(/C₂ = 2/);
    expect(rendu("Controles", e, "defis")).not.toMatch(/C_2=C_1\/F|Contrôle|C_1\/C_2/);
    expect(rendu("Controles", e, "explorer")).toMatch(/Contrôle/);
    // V₁ > V₂ : avertissement visible (le volume final est ramené à V₁, pas modifié en silence)
    expect(rendu("Controles", { ...def.defaut, V1: 200, V2: 100 }, "explorer")).toMatch(/retient V₂ = V₁/);
    expect(rendu("Controles", { ...def.defaut, V1: 10, V2: 100 }, "explorer")).not.toMatch(/retient V₂ = V₁/);
    // légende : plus de « proportionnel à la concentration »
    expect(rendu("Scene", def.defaut, "explorer")).not.toMatch(/proportionnel/);
  });

  it("défi 1 : indices propres à chaque énoncé, progressifs, sans la réponse", () => {
    const parCle = new Map<string, string[]>();
    parcourirDefis({ ...def, defis: [def.defis[0]] } as typeof def, (d) => {
      const cle = (Object.keys(SCENARIOS_D1) as Array<keyof typeof SCENARIOS_D1>).find((k) => SCENARIOS_D1[k].consigne === d.consigne)!;
      parCle.set(cle, d.indices);
      expect(d.indices.length).toBe(3);
      expect(d.indices.join(" ")).not.toMatch(/seulement de l'eau/);
    });
    expect(parCle.size).toBe(3);
    const textes = [...parCle.values()].map((x) => x[0]);
    expect(new Set(textes).size).toBe(3);
    expect(parCle.get("diminue")!.join(" ")).not.toMatch(/plus petite/);
  });

  it("défis : réponses recalculées sur 120 graines", () => {
    const vus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const cle = (Object.keys(SCENARIOS_D1) as Array<keyof typeof SCENARIOS_D1>).find((k) => SCENARIOS_D1[k].consigne === d.consigne)!;
        expect(cle).toBeTruthy();
        expect(d.choix!.options[d.choix!.bonne]).toBe(SCENARIOS_D1[cle].bonne);
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        expect(verifierChoix(d, (d.choix!.bonne + 1) % 4).etat).toBe("faux");
        vus.add(cle);
      } else if (rang === 1) {
        const C1 = lireConc(d.donnees[0]);
        const V1 = lireV(d.donnees[1]);
        const V2 = lireV(d.donnees[2]);
        expect(V2).toBeGreaterThanOrEqual(V1);
        const attendu = (C1 * V1) / V2; // C₂ = C₁V₁/V₂
        proche(d.nombre!.attendu, attendu);
        for (const f of formes(attendu)) expect(verifierNombre(d, f).etat, f).toBe("juste");
        expect(verifierNombre(d, String(attendu * 1.2)).etat).toBe("faux");
        expect(verifierNombre(d, String(C1)).message).toMatch(/mère|inversé|diminue/);
        expect(verifierNombre(d, "2,5,3").etat).toBe("invalide");
      } else if (rang === 2) {
        const C1 = lireConc(d.donnees[0]);
        const C2 = lireConc(d.donnees[1]);
        const V2 = lireV(d.donnees[2]);
        const attendu = V2 / (C1 / C2); // V₁ = V₂ / F
        proche(d.nombre!.attendu, attendu, 1e-6);
        expect(Number.isInteger(Math.round(attendu * 1e6) / 1e6)).toBe(true);
        for (const f of formes(attendu)) expect(verifierNombre(d, f).etat, f).toBe("juste");
        expect(verifierNombre(d, String(V2)).etat).toBe("faux");
        expect(verifierNombre(d, String(attendu * 1.2)).etat).toBe("faux");
      } else if (rang === 3) {
        const C1 = lireConc(d.donnees[0]);
        const C2 = lireConc(d.donnees[1]);
        const F = C1 / C2;
        proche(d.nombre!.attendu, F, 1e-6);
        expect(verifierNombre(d, String(Math.round(F))).etat).toBe("juste");
        expect(verifierNombre(d, `${Math.round(F)}e0`).etat).toBe("juste");
        expect(verifierNombre(d, String(1 / F)).etat).toBe("faux");
        expect(verifierNombre(d, String(1 / F)).message).toMatch(/C_2\/C_1|facteur/);
        expect(verifierNombre(d, String(F * 2)).etat).toBe("faux");
      } else if (rang === 4) {
        const C1 = lireConc(d.donnees[0]);
        const V2 = lireV(d.donnees[1]);
        const C2 = lireConc(d.donnees[2]);
        const V1 = (V2 * C2) / C1; // C₁V₁ = C₂V₂
        const bon = { ...def.defaut, C1, V1, V2 };
        expect(verifierEtat(d, bon).etat).toBe("juste");
        expect(verifierEtat(d, { ...bon, V1: V1 + 1 }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, V2: V2 + 50 }).etat).toBe("faux");
        expect(verifierEtat(d, { ...bon, C1: C1 * 2 }).etat).toBe("faux");
        expect(Number.isInteger(V1)).toBe(true);
        expect(V1).toBeGreaterThanOrEqual(1);
        expect(V1).toBeLessThanOrEqual(250);
        const dep = d.etat!.depart as { V1: number; V2: number };
        expect(dep.V1).not.toBe(V1);
        expect(dep.V2).not.toBe(V2);
        expect(calculer12(bon).C2).toBeCloseTo(C2, 12);
      } else {
        const C1 = lireConc(d.donnees[0]);
        const V1 = lireV(d.donnees[1]);
        const Veau = nb(/=?\$?([\d{,}]+)\\ \\mathrm\{mL\}/.exec(d.donnees[2])![1]);
        const reel = (C1 * V1) / (V1 + Veau);
        const vise = (C1 * V1) / Veau;
        proche(d.nombre!.attendu, reel);
        for (const f of formes(reel)) expect(verifierNombre(d, f).etat, f).toBe("juste");
        expect(reel).toBeLessThan(vise);
        expect(verifierNombre(d, String(vise)).etat).toBe("faux");
        expect(verifierNombre(d, String(vise)).message).toMatch(/visée/);
        vus.add(`d6-${Veau}`);
      }
    });
    expect([...vus].sort()).toEqual(["conserve", "d6-100", "d6-150", "d6-200", "d6-250", "d6-50", "d6-500", "diminue", "facteur"]);
    // d6 : grille élargie, tirages variés (au moins 60 énoncés distincts sur 120 graines)
    const ens = new Set<string>();
    for (let g = 1; g <= 120; g++) ens.add(JSON.stringify(def.defis[5].tirer(creerRng(g)).donnees));
    expect(ens.size).toBeGreaterThan(60);
  });
});
