import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import def from "@/components/labo-hcl-naoh/exp/Exp06";
import { borneLogC, calculCompo, nbPaires } from "@/components/labo-hcl-naoh/exp/05/modele";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const S = "NaOH" as "HCl" | "NaOH";
const HCL = S === "HCl";

/** Formes de saisie équivalentes d'un même nombre positif. */
function formes(x: number): string[] {
  const e = x.toExponential(8);
  const [m, ex] = e.split("e");
  return [String(x), String(x).replace(".", ","), e, e.replace(".", ","), `${m.replace(".", ",")}×10^${ex.replace("+", "")}`];
}
/** Composition de référence recalculée sans le moteur : [majo] = (C + √(C² + 4Ke))/2, [mino] = Ke/[majo]. */
const refIndep = (C: number) => {
  const majo = (C + Math.sqrt(C * C + 4e-14)) / 2;
  return { majo, mino: 1e-14 / majo };
};
const relatif = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe("Exp06 : ions dans une solution de NaOH", () => {
  it("structure et contenu", () => {
    verifierStructure(def, 6);
    expect(def.famille).toBe("composition");
    expect(def.etapes.length).toBe(8);
    expect(def.guidees.length).toBe(3);
    expect(def.defis.length).toBe(6);
    expect(def.defis.map((d) => d.niveau)).toEqual(["decouverte", "application", "application", "raisonnement", "raisonnement", "raisonnement"]);
    expect(def.objectifs).toEqual(HCL ? [2, 4] : [2, 3]);
    expect(def.exemples!.length).toBe(3);
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe("$1{,}0\\times10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$");
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toBe("Elle est divisée par $10$");
    expect(g[2].prediction.choix[g[2].prediction.bonne]).toBe("D'environ $1\\ \\%$");
  });

  it("composition recalculée indépendamment", () => {
    for (const logC of [-6, -5, -4, -3, -2, -1, -2.35, -6.5, -8, 0]) {
      const C = 10 ** logC;
      const d = calculCompo(S, logC);
      const r = refIndep(C);
      expect(relatif(d.C, C)).toBeLessThan(1e-12);
      const [sp, mj, mn] = d.ions;
      expect(sp.ion).toBe(HCL ? "Cl" : "Na");
      expect(mj.ion).toBe(HCL ? "H3O" : "OH");
      expect(mn.ion).toBe(HCL ? "OH" : "H3O");
      expect(relatif(sp.reference, C)).toBeLessThan(1e-12);
      expect(relatif(mj.reference, r.majo)).toBeLessThan(1e-9);
      expect(relatif(mn.reference, r.mino)).toBeLessThan(1e-9);
      expect(relatif(sp.programme, C)).toBeLessThan(1e-12);
      expect(relatif(mj.programme, C)).toBeLessThan(1e-12);
      expect(relatif(mn.programme, 1e-14 / C)).toBeLessThan(1e-12);
      // bilan de charge : positives = négatives
      const plus = HCL ? r.majo : C + r.mino;
      const moins = HCL ? C + r.mino : r.majo;
      expect(relatif(d.chargesPlus, plus)).toBeLessThan(1e-9);
      expect(relatif(d.chargesMoins, moins)).toBeLessThan(1e-9);
      expect(d.chargesEgales).toBe(true);
      // Ke respecté
      expect(relatif(mj.reference * mn.reference, 1e-14)).toBeLessThan(1e-9);
      expect(mn.reference).toBeGreaterThan(0);
      expect(relatif(d.rapport, r.majo / r.mino)).toBeLessThan(1e-9);
    }
    // valeurs littérales
    const a = calculCompo(S, -6);
    expect(relatif(a.ions[1].reference, 1.0099019514e-6)).toBeLessThan(1e-8);
    expect(relatif(a.ions[2].reference, 9.90195135e-9)).toBeLessThan(1e-6);
    expect(a.pHProgramme).toBeCloseTo(HCL ? 6 : 8, 10);
    expect(a.pHReference).toBeCloseTo(HCL ? 5.99571 : 8.00429, 4);
    expect((a.ions[1].reference / a.ions[1].programme - 1) * 100).toBeCloseTo(0.99, 2);
    const b = calculCompo(S, -3);
    expect(b.pHProgramme).toBeCloseTo(HCL ? 3 : 11, 10);
    expect(b.pHReference).toBeCloseTo(HCL ? 3 : 11, 6);
    expect(relatif(b.ions[2].programme, 1e-11)).toBeLessThan(1e-12);
    expect(relatif(b.rapport, 1e8)).toBeLessThan(1e-6);
    const c = calculCompo(S, -1);
    expect(relatif(c.ions[2].reference, 1e-13)).toBeLessThan(1e-6);
    expect(c.pHProgramme).toBeCloseTo(HCL ? 1 : 13, 10);
  });

  it("entrées invalides : jamais NaN ni Infinity", () => {
    for (const x of [NaN, Infinity, -Infinity, -100, 100, 0]) {
      const l = borneLogC(x);
      expect(l).toBeGreaterThanOrEqual(-8);
      expect(l).toBeLessThanOrEqual(0);
      const d = calculCompo(S, x);
      for (const v of [d.C, d.pHProgramme, d.pHReference, d.chargesPlus, d.chargesMoins, d.rapport, ...d.ions.flatMap((i) => [i.programme, i.reference])]) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).not.toBeNaN();
      }
      d.ions.forEach((i) => expect(i.reference).toBeGreaterThan(0));
      expect(Number.isInteger(nbPaires(x))).toBe(true);
    }
    expect(nbPaires(-1)).toBeGreaterThan(nbPaires(-6));
    expect(nbPaires(-8)).toBeGreaterThanOrEqual(3);
  });

  it("défi de réglage : ion minoritaire masqué en mode défis, visible en Explorer", () => {
    const e = { logC: -4, brut: "" };
    const rendre = (mode: "defis" | "explorer") => {
      const p = { e, set: () => {}, mode, reduit: true };
      const scene = renderToStaticMarkup(createElement(def.Scene, p));
      const ctl = renderToStaticMarkup(createElement(def.Controles, { ...p, interactif: true }));
      return { scene, ctl };
    };
    const d = rendre("defis");
    const x = rendre("explorer");
    expect(d.scene).toContain("valeur masquée");
    expect(d.ctl).toContain("valeur masquée");
    expect(d.ctl).not.toContain("Rapport");
    expect(d.scene).not.toContain("1,0×10⁻¹⁰");
    expect(x.scene).toContain("1,0×10⁻¹⁰");
    expect(x.scene).not.toContain("valeur masquée");
    expect(x.ctl).toContain("Rapport");
  });

  it("guidées : manipulation fausse à l'état de départ ; texte du bilan de référence", () => {
    def.guidees.forEach((x) => expect(x.manipulee!({ ...def.defaut, ...x.depart }), x.id).toBe(false));
    expect(def.guidees[2].situation).toMatch(/deux modèles idéaux/);
    expect(def.guidees[2].explication).toMatch(/pas à résoudre/);
    expect(def.etapes[6].pourquoi).toMatch(/deux modèles idéaux/);
  });

  it("étapes et guidées", () => {
    expect(def.etapes.map((e) => e.etat!.logC)).toEqual([-2, -2, -2, -2, -2, -4, -6, -3]);
    const g = def.guidees;
    const ok = (k: number, logC: number) => g[k].manipulee!({ logC, brut: "" });
    expect(ok(0, -3)).toBe(true);
    expect(ok(0, -2)).toBe(false);
    expect(ok(1, -2)).toBe(true);
    expect(ok(1, -3)).toBe(false);
    expect(ok(2, -6)).toBe(true);
    expect(ok(2, -5)).toBe(false);
    expect(g[0].observation({ logC: -3, brut: "" })).toContain("C = 1,0×10⁻³ mol·L⁻¹");
    expect(g[0].observation({ logC: -3, brut: "" })).toMatch(/1,0×10⁻¹¹ mol·L⁻¹\.$/);
    expect(g[2].observation({ logC: -6, brut: "" })).toContain("écart relatif : 0,99 %");
    for (const e of def.etapes) {
      const d = calculCompo(S, e.etat!.logC!);
      expect(d.chargesEgales).toBe(true);
    }
  });

  it("défis : 120 graines, réponses recalculées, formes équivalentes", () => {
    const parseC = (t: string) => {
      const m = t.match(/C=(\d+(?:\{,\}\d+)?)\\times10\^\{-(\d)\}/)!;
      return Number(m[1].replace("{,}", ".")) * 10 ** -Number(m[2]);
    };
    parcourirDefis(def, (d, rang) => {
      if (rang === 0 || rang === 5) {
        const o = d.choix!.options;
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        o.forEach((_, i) => i !== d.choix!.bonne && expect(verifierChoix(d, i).etat).toBe("faux"));
        expect(verifierChoix(d, null).etat).toBe("invalide");
        if (rang === 0) {
          // réponse attendue recalculée selon la question
          const q = d.consigne;
          const bonne = o[d.choix!.bonne];
          if (q.startsWith("Quel est l'ion minoritaire")) expect(bonne).toBe(HCL ? "$\\mathrm{OH^-}$" : "$\\mathrm{H_3O^+}$");
          else if (q.startsWith("Que vaut")) expect(bonne).toBe("$C$");
          else if (q.includes("est-il présent")) expect(bonne).toMatch(/^Oui : sa concentration est très faible/);
          else expect(bonne).toBe("$[" + (HCL ? "\\mathrm{OH^-}" : "\\mathrm{H_3O^+}") + "]\\approx K_e/C$");
        } else {
          const t = d.donnees[0];
          const vraies = [/multiplie \$C\$ par \$10\$/, /\]=C\$\./, /Le bilan de charge s'écrit/];
          const fausses = [/totalement absent/, /n'est pas électriquement neutre/, /Plus la solution est diluée/];
          const v = vraies.some((x) => x.test(t));
          const f = fausses.some((x) => x.test(t));
          expect(v !== f, t).toBe(true);
          expect(o[d.choix!.bonne]).toBe(v ? "Vraie" : "Fausse");
        }
        return;
      }
      if (rang === 4) {
        const j = Number(d.consigne.match(/10\^\{-(\d+)\}/)![1]);
        const cible = j - 14;
        expect(d.etat!.cible({ logC: cible, brut: "" })).toBe(true);
        expect(d.etat!.cible({ logC: cible + 0.5, brut: "" })).toBe(false);
        expect(d.etat!.cible({ logC: cible - 0.5, brut: "" })).toBe(false);
        expect(verifierEtat(d, { logC: cible, brut: "" }).etat).toBe("juste");
        expect(d.etat!.cible({ logC: (d.etat!.depart as { logC: number }).logC, brut: "" })).toBe(false);
        // C visé dans le domaine du programme et atteignable par le curseur
        expect(cible).toBeGreaterThanOrEqual(-6);
        expect(cible).toBeLessThanOrEqual(-1);
        // l'ion minoritaire calculé par la scène vaut bien 10^−j
        expect(relatif(calculCompo(S, cible).ions[2].programme, 10 ** -j)).toBeLessThan(1e-9);
        return;
      }
      let attendu: number;
      if (rang === 1) {
        const C = parseC(d.donnees[0]);
        expect(C).toBeGreaterThanOrEqual(1e-6);
        expect(C).toBeLessThanOrEqual(1e-1);
        attendu = 1e-14 / C;
        expect(d.nombre!.unite).toBe("mol·L⁻¹");
      } else if (rang === 2) {
        const p = Number(d.donnees[0].match(/pH\}=(\d+(?:\{,\}\d)?)/)![1].replace("{,}", "."));
        attendu = HCL ? 10 ** (p - 14) : 10 ** -p;
        expect(p).toBeGreaterThan(HCL ? 1.99 : 8.99);
      } else {
        const k = Number(d.donnees[0].match(/C=10\^\{-(\d)\}/)![1]);
        attendu = 10 ** (14 - 2 * k);
      }
      expect(relatif(d.nombre!.attendu, attendu)).toBeLessThan(1e-9);
      for (const f of formes(attendu)) expect(verifierNombre(d, f).etat, `forme ${f}`).toBe("juste");
      expect(verifierNombre(d, String(attendu * 3)).etat).toBe("faux");
      expect(verifierNombre(d, "").etat).toBe("invalide");
      expect(verifierNombre(d, "dix").etat).toBe("invalide");
      expect(verifierNombre(d, "Infinity").etat).not.toBe("juste");
      for (const t of d.erreursTypiques ?? []) expect(Number.isFinite(t.valeur)).toBe(true);
    });
  });
});
