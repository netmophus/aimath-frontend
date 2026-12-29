/** Outils de test communs aux expériences 7, 8 et 9 du laboratoire HCl/NaOH (ce fichier n'est pas un test). */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { calculSolute } from "@/components/labo-hcl-naoh/exp/08/calcul";
import { normaliserPuissance } from "@/components/labo-hcl-naoh/exp/08/format";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";

import { MAUVAIS_NOMBRES, parcourirDefis, verifierStructure, type Def } from "./hclNaohCommun";

/** Lit un nombre écrit par texC : « 2{,}5\times10^{-3} », « 10^{-4} », « 2\times10^{-6} », « 4{,}5 ». */
export function lireTex(s: string): number {
  const m = /(?:(\d+(?:\{,\}\d+)?)\\times)?10\^\{(-?\d+)\}/.exec(s);
  if (m) return (m[1] ? Number(m[1].replace("{,}", ".")) : 1) * 10 ** Number(m[2]);
  const d = /(-?\d+(?:\{,\}\d+)?)/.exec(s);
  if (!d) throw new Error(`Nombre introuvable dans « ${s} »`);
  return Number(d[1].replace("{,}", "."));
}

/** Rend la scène et les commandes de l'état donné : jamais NaN, Infinity ni undefined dans le HTML produit. */
export function verifierRendu(def: Def, etat: object, mode: "explorer" | "guidee" = "explorer") {
  const set = () => undefined;
  const scene = renderToStaticMarkup(createElement(def.Scene as never, { e: etat, set, mode, reduit: true } as never));
  const ctrl = renderToStaticMarkup(createElement(def.Controles as never, { e: etat, set, interactif: true, mode } as never));
  for (const html of [scene, ctrl]) {
    const texte = html.replace(/<[^>]*>/g, " ");
    expect(MAUVAIS_NOMBRES.test(texte), `rendu invalide pour ${JSON.stringify(etat)} : ${texte.match(MAUVAIS_NOMBRES)?.[0]}`).toBe(false);
  }
  expect(scene).toContain("<title>");
  expect(scene).toContain("<desc>");
}

// --- Suite commune aux expériences 8 (HCl) et 9 (NaOH) ------------------------------------------------------------------------


type S = "HCl" | "NaOH";
/** Calculs écrits en dur : −log C pour HCl, 14 + log C pour NaOH (25 °C). */
const pHLocal = (s: S, C: number) => (s === "HCl" ? -Math.log10(C) : 14 + Math.log10(C));

export function suiteSolute(def: Def, num: number, s: S) {
  const hcl = s === "HCl";
  const E = (logC: number) => ({ logC });
  describe(`Exp0${num} : valeurs de pH (${s})`, () => {
    it("structure et textes", () => {
      verifierStructure(def, num);
      expect(def.famille).toBe("ph");
      expect(def.objectifs).toEqual([3, 5]);
      expect(def.defis.length).toBeGreaterThanOrEqual(4);
      expect((def.exemples ?? []).length).toBeGreaterThan(2);
    });
    it("valeurs littérales du pH, de [H3O+] et de [OH-]", () => {
      const table: Array<[number, number]> = hcl
        ? [[1e-1, 1], [1e-2, 2], [1e-3, 3], [1e-4, 4], [1e-6, 6], [2.5e-3, 2.602], [6.7e-3, 2.174], [3.2e-5, 4.495]]
        : [[1e-1, 13], [1e-2, 12], [1e-3, 11], [1e-4, 10], [1e-6, 8], [2.5e-3, 11.398], [8.7e-2, 12.9395], [3.2e-5, 9.505]];
      for (const [C, pH] of table) {
        const c = calculSolute(s, Math.log10(C));
        expect(c.pH).toBeCloseTo(pH, 3);
        expect(c.C / C).toBeCloseTo(1, 9);
        expect(c.pKe).toBe(14);
        // ion majoritaire ≈ C, minoritaire ≈ Ke/C
        expect((hcl ? c.h3o : c.oh) / C).toBeCloseTo(1, 9);
        expect((hcl ? c.oh : c.h3o) / (1e-14 / C)).toBeCloseTo(1, 9);
        expect(c.position).toBe("dans");
        expect(c.avertissement).toBeNull();
      }
    });
    it("bilan de référence, hors domaine et valeurs invalides", () => {
      expect(calculSolute(s, -6).pHref).toBeCloseTo(hcl ? 5.9957 : 8.0043, 3);
      expect(calculSolute(s, -7).pHref).toBeCloseTo(hcl ? 6.791 : 7.209, 3);
      expect(calculSolute(s, -7).pH).toBeCloseTo(7, 9);
      expect(calculSolute(s, -7).avertissement).toMatch(/inférieure/);
      expect(calculSolute(s, 0).avertissement).toMatch(/supérieure/);
      expect(calculSolute(s, 0).pH).toBeCloseTo(hcl ? 0 : 14, 9);
      for (const x of [NaN, Infinity, -Infinity, 5, -30]) {
        const c = calculSolute(s, x);
        for (const v of [c.logC, c.C, c.pH, c.h3o, c.oh, c.pHref]) expect(Number.isFinite(v)).toBe(true);
        expect(c.logC).toBeGreaterThanOrEqual(-7);
        expect(c.logC).toBeLessThanOrEqual(0);
      }
      // jamais d'ion minoritaire nul
      for (let l = -7; l <= 0; l += 0.5) expect(Math.min(calculSolute(s, l).h3o, calculSolute(s, l).oh)).toBeGreaterThan(0);
    });
    it("étapes : pH annoncés", () => {
      const attendu = hcl ? [1, 2, 3, 2.6, 6, 7] : [13, 12, 11, 11.4, 8, 7];
      expect(def.etapes.length).toBe(attendu.length);
      def.etapes.forEach((et, k) => expect(calculSolute(s, (et.etat as { logC: number }).logC).pH).toBeCloseTo(attendu[k], 1));
    });
    it("rendu sans valeur invalide", () => {
      for (const logC of [-7, -6, -3, -1, 0, NaN]) {
        verifierRendu(def, E(logC));
        verifierRendu(def, E(logC), "guidee");
      }
    });
    it("guidées : manipulation, prédictions", () => {
      def.guidees.forEach((g) => expect(g.manipulee!({ ...def.defaut, ...g.depart }), g.id).toBe(false));
      const [g1, g2, g3, g4] = def.guidees;
      expect(g1.manipulee!(E(-3))).toBe(true);
      expect(g1.manipulee!(E(-2))).toBe(false);
      expect(g2.manipulee!(E(-4))).toBe(true);
      expect(g2.manipulee!(E(-3))).toBe(false);
      expect(g3.manipulee!(E(Math.log10(2.5e-3)))).toBe(true);
      expect(g3.manipulee!(E(-2.5))).toBe(false);
      expect(g4.manipulee!(E(-7))).toBe(true);
      expect(g4.manipulee!(E(-6))).toBe(false);
      const choix = (g: typeof g1) => g.prediction.choix[g.prediction.bonne];
      expect(choix(g1)).toBe(hcl ? "$\\mathrm{pH}\\approx3$" : "$\\mathrm{pH}\\approx11$");
      expect(choix(g2)).toBe(hcl ? "Il augmente de 2 unités" : "Il diminue de 2 unités");
      expect(choix(g3)).toBe(hcl ? "$\\mathrm{pH}\\approx2{,}6$" : "$\\mathrm{pH}\\approx11{,}4$");
      expect(choix(g4)).toMatch(/bilan de référence/);
      // valeurs littérales utilisées par les prédictions
      expect(pHLocal(s, 1e-3)).toBeCloseTo(hcl ? 3 : 11, 9);
      expect(pHLocal(s, 1e-4) - pHLocal(s, 1e-2)).toBeCloseTo(hcl ? 2 : -2, 9);
      expect(pHLocal(s, 2.5e-3)).toBeCloseTo(hcl ? 2.602 : 11.398, 3);
      for (const g of def.guidees) expect(g.observation({ ...def.defaut, ...g.depart })).not.toMatch(/NaN|Infinity|undefined/);
    });
    it("défis : 120 graines, bonnes réponses acceptées, mauvaises refusées, formes équivalentes", () => {
      parcourirDefis(def, (d, rang) => {
        if (rang === 0) {
          const k = -Math.log10(lireTex(d.donnees[0]));
          const att = hcl ? k : 14 - k;
          expect(Number.isInteger(Math.round(k))).toBe(true);
          expect(verifierNombre(d, String(att)).etat).toBe("juste");
          expect(verifierNombre(d, `${att},00`).etat).toBe("juste");
          expect(verifierNombre(d, `${att}.0`).etat).toBe("juste");
          expect(verifierNombre(d, String(att + 1)).etat).toBe("faux");
          expect(verifierNombre(d, hcl ? String(-k) : String(k)).etat).toBe("faux");
          expect((d.erreursTypiques ?? []).length).toBeGreaterThan(0);
          expect(verifierNombre(d, "pH").etat).toBe("invalide");
        } else if (rang === 1) {
          const C = lireTex(d.donnees[0]);
          const att = pHLocal(s, C);
          expect(verifierNombre(d, att.toFixed(2).replace(".", ",")).etat).toBe("juste");
          expect(verifierNombre(d, att.toFixed(2)).etat).toBe("juste");
          expect(verifierNombre(d, `${att.toFixed(1)}`).etat === "juste" || Math.abs(Number(att.toFixed(1)) - att) > 0.03).toBe(true);
          expect(verifierNombre(d, String(att + 0.2)).etat).toBe("faux");
          expect(verifierNombre(d, String(att - 0.2)).etat).toBe("faux");
          const k = Math.ceil(-Math.log10(C) - 1e-9);
          const naif = hcl ? k : 14 - k;
          const v = verifierNombre(d, String(naif));
          expect(v.etat).toBe("faux");
          expect(v.message).toMatch(/mantisse/);
        } else if (rang === 2) {
          const t = lireTex(d.donnees[0]);
          const logC = hcl ? -t : t - 14;
          expect(verifierEtat(d, E(logC)).etat).toBe("juste");
          expect(verifierEtat(d, E(logC + 0.05)).etat).toBe("juste");
          expect(verifierEtat(d, E(logC + 0.3)).etat).toBe("faux");
          expect(verifierEtat(d, E(logC - 0.3)).etat).toBe("faux");
          expect(d.etat!.cible({ ...def.defaut, ...d.etat!.depart })).toBe(false);
        } else if (rang === 3) {
          const a = lireTex(d.donnees[0]), b = lireTex(d.donnees[1]);
          const rapport = 10 ** Math.abs(a - b);
          expect(hcl ? b > a : b < a).toBe(true);
          expect(verifierNombre(d, String(rapport)).etat).toBe("juste");
          expect(verifierNombre(d, rapport.toExponential(2)).etat).toBe("juste");
          expect(verifierNombre(d, rapport.toExponential(2).replace("e+", "×10^")).etat).toBe("juste");
          expect(verifierNombre(d, String(rapport * 3)).etat).toBe("faux");
          expect(verifierNombre(d, String(Math.abs(a - b))).etat).toBe("faux");
        } else if (rang === 4) {
          const hors = d.choix!.options.map((o) => { const C = lireTex(o); return C < 1e-6 * 0.999 || C > 0.1 * 1.001; });
          expect(hors.filter(Boolean).length).toBe(1);
          const bonne = hors.indexOf(true);
          expect(bonne).toBe(d.choix!.bonne);
          expect(verifierChoix(d, bonne).etat).toBe("juste");
          expect(verifierChoix(d, (bonne + 1) % 4).etat).toBe("faux");
        } else {
          const k = -Math.log10(lireTex(d.donnees[0]));
          const eleve = lireTex(d.donnees[1]);
          const attendu = pHLocal(s, 10 ** -k);
          expect(Math.abs(eleve - attendu)).toBeGreaterThan(0.5);
          const motif = hcl ? (eleve === -k ? /oublié le signe/ : /relation de la soude/) : eleve === k ? /relation de \$\\mathrm\{HCl\}\$/ : /oublié d'ajouter 14/;
          if (hcl) expect([-k, 14 - k]).toContain(eleve); else expect([k, -k]).toContain(eleve);
          const bonne = d.choix!.options.filter((o) => motif.test(o));
          expect(bonne.length).toBe(1);
          expect(d.choix!.options[d.choix!.bonne]).toBe(bonne[0]);
          expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
          expect(verifierChoix(d, (d.choix!.bonne + 2) % 4).etat).toBe("faux");
        }
      });
    });
    it("corrections de relecture : défi à réglage masqué, précision, formulations, saisie 10^-4", () => {
      const rendu = (partie: "Scene" | "Controles", e: object, mode: string) =>
        renderToStaticMarkup(createElement(def[partie] as never, { e, set: () => undefined, interactif: true, mode, reduit: true } as never)).replace(/<[^>]*>/g, " ");
      const e = E(-3);
      // mode défi : le pH, la courbe et l'échelle sont masqués ; ils restent visibles en Explorer
      for (const partie of ["Scene", "Controles"] as const) {
        const d = rendu(partie, e, "defis"), x = rendu(partie, e, "explorer");
        expect(d).not.toMatch(/pH\s*=\s*\d|pH ≈ \d|Relation du programme/);
        expect(MAUVAIS_NOMBRES.test(d)).toBe(false);
        expect(x.length).toBeGreaterThan(d.length);
      }
      expect(rendu("Scene", e, "defis")).toMatch(/masqués/);
      expect(rendu("Scene", e, "explorer")).toMatch(/Étapes|pH/);
      // mode guidé : la prédiction libre (qui révèle la valeur) est retirée
      expect(rendu("Controles", e, "guidee")).not.toMatch(/Prédis avant de lire/);
      expect(rendu("Controles", e, "explorer")).toMatch(/Prédis avant de lire/);
      // d3 : texte et code alignés sur 0,05 unité de pH (± 0,05 accepté, 0,06 refusé)
      parcourirDefis(def, (d, rang) => {
        if (rang === 2) {
          expect(d.donnees.join(" ")).toMatch(/0,05 unité de pH/);
          const t = lireTex(d.donnees[0]);
          const logC = hcl ? -t : t - 14;
          expect(verifierEtat(d, E(logC + 0.05)).etat).toBe("juste");
          expect(verifierEtat(d, E(logC + 0.06)).etat).toBe("faux");
          expect(d.consigne).toMatch(/pas affiché/);
        }
        if (rang === 4) {
          // l'indice sur l'exposant ne prétend plus que l'exposant suffit (0,5 a l'exposant −1 mais dépasse 10⁻¹)
          expect(d.indices.join(" ")).not.toMatch(/l'exposant doit rester entre/);
          expect(d.indices[1]).toMatch(/5\\times10\^\{-1\}|0\{,\}1/);
        }
        if (rang < 2 || rang === 3 || rang === 5) {
          expect(d.consigne).not.toMatch(/de acide|de solution de soude|solution de solution/);
          if (rang === 0 || rang === 1) expect(d.consigne).toMatch(hcl ? /solution d'acide chlorhydrique/ : /solution de soude/);
        }
      }, 40);
      // valeur hors domaine 0,5 présente dans le jeu du défi 5 pour au moins une graine
      let vu05 = false;
      for (let g = 1; g <= 120 && !vu05; g++) vu05 = def.defis[4].tirer(creerRng(g)).choix!.options.some((o) => /5\\times10\^\{-1\}/.test(o));
      expect(vu05).toBe(true);
      // étape 6 et g4 (HCl) : « une quantité comparable », jamais « autant »
      const textes = [...def.etapes.map((x) => x.pourquoi), ...def.guidees.map((x) => x.explication)].join(" ");
      expect(textes).not.toMatch(/autant d'ions hydronium/);
      // saisie « 10^-4 » normalisée localement
      expect(normaliserPuissance("10^-4")).toBe("1e-4");
      expect(normaliserPuissance("10^{-3}")).toBe("1e-3");
      expect(normaliserPuissance("10⁻⁶")).toBe("1e-6");
      expect(normaliserPuissance("2,5e-3")).toBe("2,5e-3");
      expect(normaliserPuissance("abc")).toBe("abc");
    });
    it("tirages reproductibles et variés", () => {
      for (let r = 0; r < def.defis.length; r++) {
        const a = def.defis[r].tirer(creerRng(11)), b = def.defis[r].tirer(creerRng(11));
        expect(a.donnees).toEqual(b.donnees);
        const vus = new Set<string>();
        for (let g = 1; g <= 120; g++) { const x = def.defis[r].tirer(creerRng(g)); vus.add(JSON.stringify([x.donnees, x.choix?.options])); };
        expect(vus.size, `défi ${r + 1}`).toBeGreaterThan(2);
      }
    });
  });
}
