import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  EXEMPLES_CONVERGENCE,
  LaboConvergenceSyntaxeError,
  ONGLETS_CONVERGENCE,
  SQUELETTE_LABO_CONVERGENCE,
  contientLaboConvergence,
  parserBlocLaboConvergence,
} from "@/lib/laboConvergence";
import LaboConvergence from "@/components/labo-convergence/LaboConvergence";
import LaboConvergenceBloc from "@/components/labo-convergence/LaboConvergenceBloc";
import RenduMarkdown from "@/components/RenduMarkdown";

const MAUVAIS = /NaN|Infinity|undefined|\[object/;

describe("bloc ```convergence : directives", () => {
  it("bloc vide : explorer et les quatre onglets", () => {
    expect(parserBlocLaboConvergence("")).toStrictEqual({ onglet: "explorer", onglets: ["explorer", "limite", "oscillations", "monotone"] });
  });
  it("la syntaxe de la demande est acceptée", () => {
    expect(parserBlocLaboConvergence("onglet: explorer\nonglets: explorer, limite, oscillations, monotone")).toStrictEqual({
      onglet: "explorer",
      onglets: ["explorer", "limite", "oscillations", "monotone"],
    });
  });
  it("onglets ordonne et limite ; ouverture = premier", () => {
    expect(parserBlocLaboConvergence("onglets: Monotone, LIMITE")).toStrictEqual({ onglet: "monotone", onglets: ["monotone", "limite"] });
  });
  it("refuse les valeurs invalides", () => {
    expect(() => parserBlocLaboConvergence("onglet: zzz")).toThrow(/Onglet inconnu/);
    expect(() => parserBlocLaboConvergence("onglets: explorer, zzz")).toThrow(/Onglet inconnu dans la liste/);
    expect(() => parserBlocLaboConvergence("onglets: explorer,,limite")).toThrow(/vide/);
    expect(() => parserBlocLaboConvergence("onglets: explorer, explorer")).toThrow(/répété/);
    expect(() => parserBlocLaboConvergence("onglets: explorer\nonglet: limite")).toThrow(/ne figure pas dans la liste/);
    expect(() => parserBlocLaboConvergence("couleur: rouge")).toThrow(/Directive inconnue/);
    expect(() => parserBlocLaboConvergence("onglet: explorer\nonglet: limite")).toThrow(/répétée/);
    expect(() => parserBlocLaboConvergence("pas de deux-points")).toThrow(/Ligne invalide/);
    expect(() => parserBlocLaboConvergence("exemple: nimporte")).toThrow(/Exemple inconnu/);
    expect(() => parserBlocLaboConvergence("exemple:")).toThrow(/Exemple vide/);
  });
  it("exemples : l'onglet se déduit ; cohérence vérifiée ; identifiants uniques", () => {
    const tous = ONGLETS_CONVERGENCE.flatMap((o) => EXEMPLES_CONVERGENCE[o]);
    expect(new Set(tous).size).toBe(tous.length);
    for (const o of ONGLETS_CONVERGENCE) for (const e of EXEMPLES_CONVERGENCE[o]) expect(parserBlocLaboConvergence(`exemple: ${e}`)).toMatchObject({ onglet: o, exemple: e });
    expect(() => parserBlocLaboConvergence("onglet: explorer\nexemple: epsilon-0-1")).toThrow(/appartient à l'onglet « limite »/);
  });
  it("gabarit d'insertion valide et détection de doublon", () => {
    const interne = SQUELETTE_LABO_CONVERGENCE.replace(/^\s*```convergence\n/, "").replace(/\n```\s*$/, "");
    expect(() => parserBlocLaboConvergence(interne)).not.toThrow();
    expect(contientLaboConvergence(SQUELETTE_LABO_CONVERGENCE)).toBe(true);
    expect(contientLaboConvergence("```recurrence\n```")).toBe(false);
  });
  it("erreur typée", () => {
    expect(() => parserBlocLaboConvergence("onglet: x")).toThrow(LaboConvergenceSyntaxeError);
  });
});

describe("rendu du laboratoire", () => {
  it("quatre onglets par défaut ; un seul onglet : pas de barre", () => {
    const h = renderToStaticMarkup(createElement(LaboConvergence, { data: parserBlocLaboConvergence("") }));
    expect(h.match(/role="tab"/g)).toHaveLength(4);
    const un = renderToStaticMarkup(createElement(LaboConvergence, { data: parserBlocLaboConvergence("onglets: limite") }));
    expect(un).not.toContain('role="tab"');
    expect(un).toContain("Laboratoire de convergence des suites numériques");
  });
  it("chaque onglet : trois zones, Réinitialiser, pas de valeur invalide", () => {
    for (const o of ONGLETS_CONVERGENCE) {
      const html = renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: `onglet: ${o}` }));
      expect(html, o).not.toMatch(MAUVAIS);
      for (const z of ["1 · Découvrir", "2 · Comprendre", "3 · Vérifier"]) expect(html, `${o} ${z}`).toContain(z);
      expect(html, o).toContain("Réinitialiser");
    }
  });
  it("explorer : commandes et tableau", () => {
    const html = renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: "onglet: explorer" }));
    for (const t of ["Lecture", "Étape suivante", "Vitesse", "<table", "Ce qui est démontré"]) expect(html, t).toContain(t);
  });
  it("limite : rang N démontré et mise en garde sur l'entrée unique", () => {
    const html = renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: "exemple: epsilon-0-1" }));
    expect(html).toContain("Rang N démontré");
    expect(html).toContain("dans la bande");
    const precoce = renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: "exemple: entree-precoce" }));
    expect(precoce).toContain("N = 21");
  });
  it("oscillations : enveloppes et non-monotonie", () => {
    const html = renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: "onglet: oscillations" }));
    expect(html).toContain("Enveloppes");
    expect(html).toContain("Non monotone");
  });
  it("monotone : théorème, hypothèses, conclusion, droite y = 2", () => {
    const html = renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: "onglet: monotone" }));
    for (const t of ["Théorème de convergence monotone", "Hypothèse 1", "Hypothèse 2", "Conclusion", "y = 2", "n&#x27;est pas nécessairement la limite"]) expect(html, t).toContain(t);
  });
  it("chaque exemple se rend", () => {
    for (const o of ONGLETS_CONVERGENCE) for (const e of EXEMPLES_CONVERGENCE[o]) expect(renderToStaticMarkup(createElement(LaboConvergenceBloc, { source: `exemple: ${e}` })), e).not.toMatch(MAUVAIS);
  });
});

describe("pont Markdown", () => {
  for (const source of ["onglets: explorer, zzz", "exemple: nimporte", "onglet: explorer\nexemple: epsilon-0-1", "couleur: rouge"]) {
    it(`encadré d'erreur pour : ${source.replace(/\n/g, " / ")}`, () => {
      expect(renderToStaticMarkup(createElement(LaboConvergenceBloc, { source }))).toContain("non affichable");
    });
  }
  it("RenduMarkdown transforme un bloc ```convergence, sans afficher la directive", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Intro\n\n```convergence\nonglet: explorer\nonglets: explorer, limite, oscillations, monotone\n```\n\nSuite" }));
    expect(html).toContain("Laboratoire de convergence des suites numériques");
    expect(html).not.toContain("onglets: explorer");
    expect(html).toContain("Suite");
  });
  it("bloc invalide : encadré, la leçon survit", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Avant\n\n```convergence\nonglet: xx\n```\n\nAprès" }));
    expect(html).toContain("non affichable");
    expect(html).toContain("Avant");
    expect(html).toContain("Après");
  });
  it("non-régression : complexes, similitudes et récurrence à côté", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "```complexes\nonglet: plan\n```\n\n```similitudes\n```\n\n```recurrence\n```\n\n```convergence\n```" }));
    expect(html).toContain("Laboratoire des nombres complexes");
    expect(html).toContain("Laboratoire des similitudes planes directes");
    expect(html).toContain("Laboratoire du raisonnement par récurrence");
    expect(html).toContain("Laboratoire de convergence des suites numériques");
  });
});
