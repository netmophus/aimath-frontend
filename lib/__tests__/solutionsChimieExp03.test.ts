import { describe, expect, it } from "vitest";

import def from "@/components/labo-solutions-chimie/exp/Exp03";
import { equationsFausses } from "@/components/labo-solutions-chimie/exp/03/contenu";
import { legendesPhases3 } from "@/components/labo-solutions-chimie/exp/03/Scene";
import { comptes } from "@/components/labo-solutions-chimie/exp/02/dissolution";
import { bilan, equationDissolution, texEquation } from "@/lib/solutionsChimie/chimie";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { COMPOSES_IDS, type ComposeId } from "@/lib/solutionsChimie/donnees";
import { parcourirDefis, verifierStructure, verifierTexte } from "./solutionsChimieFamille1Commun";

/** Table indépendante : nombres d'ions par unité formulaire et charges. */
const TABLE: Record<ComposeId, { tex: string; nuC: number; nuA: number; zC: number; zA: number; cat: string; an: string }> = {
  NaCl: { tex: "\\mathrm{NaCl}", nuC: 1, nuA: 1, zC: 1, zA: -1, cat: "\\mathrm{Na^{+}}", an: "\\mathrm{Cl^{-}}" },
  KCl: { tex: "\\mathrm{KCl}", nuC: 1, nuA: 1, zC: 1, zA: -1, cat: "\\mathrm{K^{+}}", an: "\\mathrm{Cl^{-}}" },
  CaCl2: { tex: "\\mathrm{CaCl_2}", nuC: 1, nuA: 2, zC: 2, zA: -1, cat: "\\mathrm{Ca^{2+}}", an: "\\mathrm{Cl^{-}}" },
  MgCl2: { tex: "\\mathrm{MgCl_2}", nuC: 1, nuA: 2, zC: 2, zA: -1, cat: "\\mathrm{Mg^{2+}}", an: "\\mathrm{Cl^{-}}" },
  Na2SO4: { tex: "\\mathrm{Na_2SO_4}", nuC: 2, nuA: 1, zC: 1, zA: -2, cat: "\\mathrm{Na^{+}}", an: "\\mathrm{SO_4^{2-}}" },
  MgNO32: { tex: "\\mathrm{Mg(NO_3)_2}", nuC: 1, nuA: 2, zC: 2, zA: -1, cat: "\\mathrm{Mg^{2+}}", an: "\\mathrm{NO_3^{-}}" },
  NaNO3: { tex: "\\mathrm{NaNO_3}", nuC: 1, nuA: 1, zC: 1, zA: -1, cat: "\\mathrm{Na^{+}}", an: "\\mathrm{NO_3^{-}}" },
};
const trouve = (texte: string): ComposeId => COMPOSES_IDS.find((id) => texte.includes(`$${TABLE[id].tex}$`))!;
const eqAttendue = (id: ComposeId) => {
  const t = TABLE[id];
  return `${t.tex}_{(\\mathrm{s})} \\longrightarrow ${t.nuC > 1 ? t.nuC : ""}${t.cat}_{(\\mathrm{aq})} + ${t.nuA > 1 ? t.nuA : ""}${t.an}_{(\\mathrm{aq})}`;
};

describe("Exp03 : composés ioniques", () => {
  it("structure, guidées et moteur", () => {
    verifierStructure(def, 3);
    expect(def.etapes.length).toBe(7);
    for (const id of COMPOSES_IDS) {
      const t = TABLE[id];
      expect(texEquation(equationDissolution(id)), id).toBe(eqAttendue(id));
      expect(bilan(equationDissolution(id)).ok, id).toBe(true);
      expect(t.nuC * t.zC + t.nuA * t.zA, `neutralité ${id}`).toBe(0);
      for (let n = 1; n <= 6; n++) expect(comptes(id, n)).toEqual({ cation: t.nuC * n, anion: t.nuA * n, charge: 0 });
      legendesPhases3(id).forEach((l, k) => verifierTexte(l, `légende ${id} ${k}`));
    }
    const g = def.guidees;
    expect(g[0].prediction.choix[g[0].prediction.bonne]).toBe(String(3 * TABLE.CaCl2.nuA));
    expect(g[1].prediction.choix[g[1].prediction.bonne]).toContain("$2$ ions $\\mathrm{Na^+}$ et $1$ ion");
    expect(g[2].prediction.bonne).toBe(0);
    for (const id of COMPOSES_IDS) for (const ph of [1, 3, 6]) def.guidees.forEach((x, k) => verifierTexte(x.observation({ compose: id, n: 3, phase: ph }), `obs ${k} ${id}`));
    expect(g[0].manipulee!({ compose: "CaCl2", n: 3, phase: 6 })).toBe(true);
  });

  it("équations fausses : jamais égales à la juste et au moins 3 distinctes", () => {
    for (const id of COMPOSES_IDS) {
      const f = equationsFausses(id);
      expect(f.length, id).toBeGreaterThanOrEqual(3);
      expect(f).not.toContain(texEquation(equationDissolution(id)));
    }
  });

  it("défis : réponses correctes recalculées", () => {
    const types = new Set<string>();
    const composesVus = new Set<string>();
    parcourirDefis(def, (d, rang) => {
      if (rang === 0) {
        const id = trouve(d.consigne);
        composesVus.add(id);
        const t = TABLE[id];
        const cation = d.consigne.startsWith("Quel cation");
        const bonne = `$${cation ? t.cat : t.an}$`;
        const i = d.choix!.options.indexOf(bonne);
        expect(i, d.consigne).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        expect(verifierChoix(d, (i + 1) % d.choix!.options.length).etat).toBe("faux");
      } else if (rang === 1) {
        const id = trouve(d.donnees[0]);
        const t = TABLE[id];
        let attendu: number;
        if (d.titre === "Compter les anions") {
          attendu = t.nuA * Number(/N = (\d+)/.exec(d.donnees[0])![1]);
          types.add("anions");
        } else if (d.titre === "Nombre total d'ions") {
          attendu = (t.nuC + t.nuA) * Number(/N = (\d+)/.exec(d.donnees[0])![1]);
          types.add("total");
        } else {
          attendu = t.nuC * Number(/([\d,]+) mol/.exec(d.donnees[0])![1].replace(",", "."));
          types.add("mol");
        }
        expect(verifierNombre(d, String(attendu).replace(".", ",")).etat, d.consigne).toBe("juste");
        expect(verifierNombre(d, String(attendu + 4)).etat).toBe("faux");
      } else if (d.saisie === "choix") {
        const id = trouve(d.consigne);
        const i = d.choix!.options.indexOf(`$${eqAttendue(id)}$`);
        expect(i, d.consigne).toBeGreaterThanOrEqual(0);
        expect(verifierChoix(d, i).etat).toBe("juste");
        d.choix!.options.forEach((o, k) => {
          if (k !== i) expect(verifierChoix(d, k).etat).toBe("faux");
        });
        types.add("equation");
      } else {
        const id = trouve(d.consigne);
        const t = TABLE[id];
        const T = Number(/exactement (\d+) ions/.exec(d.consigne)![1]);
        const n = T / (t.nuC + t.nuA);
        expect(Number.isInteger(n)).toBe(true);
        expect(verifierEtat(d, { compose: id, n, phase: 6 }).etat).toBe("juste");
        expect(verifierEtat(d, { compose: id, n, phase: 5 }).etat).toBe("faux");
        expect(verifierEtat(d, { compose: id, n: n + 1, phase: 6 }).etat).toBe("faux");
        types.add("etat");
      }
    });
    expect(composesVus.size).toBe(7);
    expect([...types].sort()).toEqual(["anions", "equation", "etat", "mol", "total"]);
  });
});
