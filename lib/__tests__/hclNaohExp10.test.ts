import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp10";
import { REPONSES_D6, SCENARIOS_D5 } from "@/components/labo-hcl-naoh/exp/10/contenu";
import { bornerPH, calculer10, exposantTable, phTable, texConc, texteConc } from "@/components/labo-hcl-naoh/exp/10/modele";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const proche = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(Math.abs(b), 1e-300));
const nb = (t: string) => Number(t.replace("{,}", "."));
/** Formes équivalentes d'une même réponse (virgule, point, notation scientifique). */
const formes = (x: number): string[] => {
  const [m, e] = x.toExponential(2).split("e");
  const ex = Number(e);
  return [`${m.replace(".", ",")}e${ex}`, `${m}e${ex}`, `${m.replace(".", ",")}×10^${ex}`, `${m}*10^${ex}`, String(x)];
};

describe("Exp10 : retrouver la concentration à partir du pH", () => {
  it("structure et contenu", () => {
    verifierStructure(def, 10);
    expect(def.famille).toBe("ph");
    expect(def.objectifs).toEqual([5]);
    expect(def.etapes.length).toBeGreaterThanOrEqual(6);
    expect(def.defis.map((d) => d.niveau)).toEqual(["decouverte", "application", "application", "raisonnement", "raisonnement", "raisonnement"]);
  });

  it("valeurs littérales du calcul inverse", () => {
    proche(calculer10({ s: "HCl", pH: 3 }).C, 1e-3);
    proche(calculer10({ s: "HCl", pH: 4.5 }).C, 3.1622776601683795e-5);
    proche(calculer10({ s: "HCl", pH: 1 }).C, 0.1);
    proche(calculer10({ s: "NaOH", pH: 12 }).C, 1e-2);
    proche(calculer10({ s: "NaOH", pH: 11 }).C, 1e-3);
    proche(calculer10({ s: "NaOH", pH: 8.5 }).C, 3.1622776601683795e-6);
    proche(calculer10({ s: "NaOH", pH: 13 }).C, 0.1);
    proche(calculer10({ s: "NaOH", pH: 3 }).C, 1e-11);
    expect(calculer10({ s: "HCl", pH: 3 }).position).toBe("dans");
    expect(calculer10({ s: "HCl", pH: 6 }).position).toBe("dans");
    expect(calculer10({ s: "HCl", pH: 7 }).position).toBe("trop-diluee");
    expect(calculer10({ s: "HCl", pH: 0.5 }).position).toBe("trop-concentree");
    expect(calculer10({ s: "NaOH", pH: 13.5 }).position).toBe("trop-concentree");
    expect(calculer10({ s: "NaOH", pH: 3 }).avertissement).toMatch(/inférieure à/);
    expect(calculer10({ s: "HCl", pH: 3 }).avertissement).toBeNull();
    proche(calculer10({ s: "HCl", pH: 3 }).logC, -3);
    proche(calculer10({ s: "NaOH", pH: 12 }).exposant, -2);
  });

  it("table de correspondance et mise en forme", () => {
    expect(phTable("HCl")).toEqual([1, 2, 3, 4, 5, 6]);
    expect(phTable("NaOH")).toEqual([8, 9, 10, 11, 12, 13]);
    expect(phTable("HCl").map((k) => exposantTable("HCl", k))).toEqual([-1, -2, -3, -4, -5, -6]);
    expect(phTable("NaOH").map((k) => exposantTable("NaOH", k))).toEqual([-6, -5, -4, -3, -2, -1]);
    expect(texConc(1e-3)).toBe("10^{-3}");
    expect(texConc(3.1622776e-5)).toBe("3{,}2\\times10^{-5}");
    expect(texConc(9.96e-4)).toBe("10^{-3}");
    expect(texteConc(3.1622776e-5)).toBe("3,2×10⁻⁵ mol·L⁻¹");
  });

  it("entrées invalides : jamais NaN ni Infinity", () => {
    for (const pH of [NaN, Infinity, -Infinity, -5, 99]) {
      for (const s of ["HCl", "NaOH"] as const) {
        const c = calculer10({ s, pH });
        expect(Number.isFinite(c.C)).toBe(true);
        expect(c.C).toBeGreaterThan(0);
        expect(Number.isFinite(c.logC)).toBe(true);
      }
    }
    expect(bornerPH(NaN)).toBe(7);
    expect(bornerPH(99)).toBe(14);
    expect(bornerPH(-3)).toBe(0);
    expect(texConc(NaN)).not.toMatch(/NaN/);
    expect(texConc(0)).not.toMatch(/NaN|Infinity/);
  });

  it("étapes cohérentes", () => {
    const et = def.etapes.map((x) => ({ ...def.defaut, ...x.etat }));
    proche(calculer10(et[3]).C, 1e-3);
    expect(et.map((x) => x.etape)).toEqual([0, 1, 2, 3, 3, 3, 3, 3]);
    proche(calculer10(et[5]).C, 1e-2);
    expect(calculer10(et[6]).position).toBe("trop-diluee");
    expect(calculer10(et[7]).position).toBe("trop-diluee");
  });

  it("activités guidées", () => {
    const g = def.guidees;
    expect(g.length).toBeGreaterThanOrEqual(3);
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("$C\\approx10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("$C\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toContain("3{,}2\\times10^{-4}");
    expect(g[3].prediction.choix[g[3].prediction.bonne]).toBe("$100$");
    expect(g[0].manipulee!({ s: "HCl", pH: 4, etape: 3 })).toBe(true);
    expect(g[0].manipulee!({ s: "NaOH", pH: 4, etape: 3 })).toBe(false);
    expect(g[0].manipulee!({ s: "HCl", pH: 7, etape: 3 })).toBe(false);
    expect(g[1].manipulee!({ s: "NaOH", pH: 11, etape: 3 })).toBe(true);
    expect(g[1].manipulee!({ s: "HCl", pH: 11, etape: 3 })).toBe(false);
    expect(g[2].manipulee!({ s: "HCl", pH: 3.5, etape: 3 })).toBe(true);
    expect(g[3].manipulee!({ s: "NaOH", pH: 12, etape: 0 })).toBe(true);
    expect(g[0].observation({ s: "HCl", pH: 4, etape: 3 })).toContain("1,0×10⁻⁴");
    expect(g[1].observation({ s: "NaOH", pH: 11, etape: 3 })).toContain("1,0×10⁻³");
    expect(g[2].observation({ s: "HCl", pH: 3.5, etape: 3 })).toContain("3,2×10⁻⁴");
    expect(g[3].observation({ s: "NaOH", pH: 12, etape: 3 })).toContain("rapport des concentrations vaut 100");
    for (const x of g) {
      expect(x.observation({ s: "HCl", pH: NaN, etape: 3 })).not.toMatch(/NaN|undefined|Infinity/);
      expect(x.observation({ s: "NaOH", pH: 14, etape: 3 })).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it("mode guidé et mode défi : rien ne donne la réponse avant l'essai", () => {
    const rendu = (partie: "Scene" | "Controles", e: object, mode: string) =>
      renderToStaticMarkup(createElement(def[partie] as never, { e, set: () => undefined, interactif: true, mode, reduit: true } as never)).replace(/<[^>]*>/g, " ");
    def.guidees.forEach((g) => {
      const dep = { ...def.defaut, ...g.depart };
      expect(g.manipulee!(dep), g.id).toBe(false);
      // la table de correspondance (qui donne C pour chaque pH entier) est masquée en mode guidé
      expect(rendu("Controles", dep, "guidee"), g.id).not.toMatch(/Table de correspondance/);
      expect(rendu("Controles", dep, "explorer"), g.id).toMatch(/Table de correspondance/);
    });
    // g1 part d'un acide à pH 2 (et non plus à pH 7)
    expect(def.guidees[0].depart).toMatchObject({ s: "HCl", pH: 2 });
    // défi : ni la concentration, ni le calcul, ni la table, ni l'axe
    const dep = { s: "NaOH", pH: 11, etape: 3 };
    const c = rendu("Controles", dep, "defis");
    expect(c).not.toMatch(/Résultats|Calcul pas à pas|Table de correspondance/);
    expect(rendu("Scene", dep, "defis")).not.toMatch(/Concentration C en mol/);
    expect(rendu("Scene", dep, "explorer")).toMatch(/Concentration C en mol/);
  });

  it("défis : réponses recalculées sur 120 graines", () => {
    const vus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      const don = d.donnees.join(" ");
      const s = don.includes("NaOH") ? "NaOH" : "HCl";
      if (rang === 0) {
        const k = Number(/mathrm\{pH\}=(\d+)/.exec(don)![1]);
        const e = s === "HCl" ? -k : k - 14;
        const i = d.choix!.options.indexOf(`$10^{${e}}\\ \\mathrm{mol\\cdot L^{-1}}$`);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(d.choix!.bonne).toBe(i);
        expect(d.choix!.options.length).toBe(4);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % 4).etat).toBe("faux");
        expect(verifierChoix(d, null).etat).toBe("invalide");
      } else if (rang === 1) {
        const ph = nb(/mathrm\{pH\}=([\d{,}]+)\$/.exec(don)![1]);
        const attendu = s === "HCl" ? 10 ** -ph : 10 ** (ph - 14);
        expect(ph).toBeGreaterThanOrEqual(s === "HCl" ? 1 : 8);
        expect(ph).toBeLessThanOrEqual(s === "HCl" ? 6 : 13);
        proche(d.nombre!.attendu, attendu, 1e-9);
        for (const f of formes(attendu)) expect(verifierNombre(d, f).etat, f).toBe("juste");
        // la valeur arrondie à 2 chiffres significatifs, telle qu'affichée dans la correction, est acceptée
        const [m2, e2] = attendu.toExponential(1).split("e");
        for (const f of [`${m2.replace(".", ",")}e${e2}`, `${m2}e${e2}`, `${m2.replace(".", ",")}×10^${e2}`]) expect(verifierNombre(d, f).etat, f).toBe("juste");
        expect(verifierNombre(d, String(attendu * 1.5)).etat).toBe("faux");
        expect(verifierNombre(d, String(attendu / 10)).etat).toBe("faux");
        const typ = s === "HCl" ? 10 ** ph : 10 ** -ph;
        expect(verifierNombre(d, String(typ)).message).toMatch(/exposant|relation/);
        expect(verifierNombre(d, "abc").etat).toBe("invalide");
        expect(verifierNombre(d, "").etat).toBe("invalide");
        vus.add(`d2${s}`);
      } else if (rang === 2) {
        const [a, b] = [...don.matchAll(/mathrm\{pH\}=([\d{,}]+)\$/g)].map((m) => nb(m[1]));
        const attendu = 10 ** Math.abs(b - a);
        proche(d.nombre!.attendu, attendu, 1e-9);
        for (const f of formes(attendu)) expect(verifierNombre(d, f).etat, f).toBe("juste");
        expect(verifierNombre(d, String(Math.abs(b - a))).etat === "juste" && Math.abs(b - a) === attendu).toBe(false);
        expect(verifierNombre(d, String(attendu * 2)).etat).toBe("faux");
      } else if (rang === 3) {
        const m = Number(/(\d)\\times10\^\{-(\d)\}/.exec(d.donnees[1])![1]);
        const k = Number(/(\d)\\times10\^\{-(\d)\}/.exec(d.donnees[1])![2]);
        const C = m * 10 ** -k;
        const cible = s === "HCl" ? -Math.log10(C) : 14 + Math.log10(C);
        const autre = s === "HCl" ? "NaOH" : "HCl";
        expect(verifierEtat(d, { s, pH: cible, etape: 3 }).etat).toBe("juste");
        expect(verifierEtat(d, { s, pH: Math.round(cible * 10) / 10 + 0.0, etape: 0 }).etat).toBe("juste");
        expect(verifierEtat(d, { s, pH: cible + 0.5, etape: 3 }).etat).toBe("faux");
        expect(verifierEtat(d, { s: autre, pH: cible, etape: 3 }).etat).toBe("faux");
        expect((d.etat!.depart as { s: string }).s).toBe(autre);
      } else if (rang === 4) {
        const cle = d.consigne.includes("inconnue") ? "inconnu" : d.consigne.includes("$\\mathrm{HCl}$ et") ? "hcl" : "naoh";
        vus.add(`d5${cle}`);
        expect(d.choix!.options[d.choix!.bonne]).toBe(SCENARIOS_D5[cle].bonne);
        expect(d.choix!.options.length).toBe(4);
        expect(verifierChoix(d, (d.choix!.bonne + 1) % 4).etat).toBe("faux");
      } else {
        const ph = Number(/mathrm\{pH\}=(\d+)/.exec(don)![1]);
        const eleve = Number(/10\^\{(-?\d+)\}/.exec(d.donnees[2])![1]);
        const bonne = eleve === -ph && s === "NaOH" ? 0 : eleve === ph - 14 && s === "HCl" ? 1 : eleve === 14 - ph ? 2 : -1;
        expect(bonne).toBeGreaterThanOrEqual(0);
        expect(d.choix!.options).toEqual([...REPONSES_D6]);
        expect(d.choix!.bonne).toBe(bonne);
        expect(eleve).not.toBe(s === "HCl" ? -ph : ph - 14);
        vus.add(`d6${bonne}`);
      }
    });
    expect([...vus].sort()).toEqual(["d2HCl", "d2NaOH", "d5hcl", "d5inconnu", "d5naoh", "d60", "d61", "d62"]);
  });
});
