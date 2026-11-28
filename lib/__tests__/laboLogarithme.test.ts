import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  EXEMPLES_LOGARITHME,
  ONGLETS_LOGARITHME,
  SQUELETTE_LABO_LOGARITHME,
  contientLaboLogarithme,
  parserBlocLaboLogarithme,
} from "@/lib/laboLogarithme";
import LaboLogarithme from "@/components/labo-logarithme/LaboLogarithme";
import LaboLogarithmeBloc from "@/components/labo-logarithme/LaboLogarithmeBloc";
import RenduMarkdown from "@/components/RenduMarkdown";

const NL = String.fromCharCode(10);
const MAUVAIS = /NaN|Infinity|undefined|\[object/;
const TOUS = ["explorer", "proprietes", "limites", "derivation", "equations"];

describe("bloc ```logarithme : directives", () => {
  it("bloc vide : explorer et les cinq onglets", () => {
    expect(parserBlocLaboLogarithme("")).toStrictEqual({ onglet: "explorer", onglets: TOUS });
  });
  it("la syntaxe de la demande est acceptée", () => {
    expect(parserBlocLaboLogarithme("onglet: explorer\nonglets: explorer, proprietes, limites, derivation, equations")).toStrictEqual({ onglet: "explorer", onglets: TOUS });
  });
  it("onglets ordonne et limite ; ouverture = premier", () => {
    expect(parserBlocLaboLogarithme("onglets: Equations, LIMITES")).toStrictEqual({ onglet: "equations", onglets: ["equations", "limites"] });
  });
  it("exemple : l'onglet se déduit de l'exemple", () => {
    expect(parserBlocLaboLogarithme("exemple: deriv-x-ln-x")).toStrictEqual({ onglet: "derivation", onglets: TOUS, exemple: "deriv-x-ln-x" });
  });
  it("identifiants d'exemple uniques entre onglets", () => {
    const tous = ONGLETS_LOGARITHME.flatMap((o) => EXEMPLES_LOGARITHME[o]);
    expect(new Set(tous).size).toBe(tous.length);
  });
  for (const [source, motif] of [
    ["onglet: zzz", /Onglet inconnu/],
    ["onglets: explorer, explorer", /répété/],
    ["onglets: explorer,", /vide/],
    ["onglet: limites\nonglets: explorer", /ne figure pas/],
    ["onglet: explorer\nexemple: ln-zero", /appartient/],
    ["exemple: nimporte", /inconnu/],
    ["couleur: rouge", /Directive inconnue/],
    ["onglet: explorer\nonglet: explorer", /répétée/],
    ["texte sans deux-points", /Ligne invalide/],
  ] as const) {
    it(`erreur claire pour : ${source.replace(/\n/g, " / ")}`, () => {
      expect(() => parserBlocLaboLogarithme(source)).toThrow(motif);
    });
  }
  it("gabarit et détection de doublon", () => {
    expect(SQUELETTE_LABO_LOGARITHME).toContain("onglets: explorer, proprietes, limites, derivation, equations");
    expect(contientLaboLogarithme(SQUELETTE_LABO_LOGARITHME)).toBe(true);
    expect(contientLaboLogarithme("texte ```logarithme")).toBe(false);
    const corps = SQUELETTE_LABO_LOGARITHME.split(NL).filter((l) => l.includes(":")).join(NL);
    expect(parserBlocLaboLogarithme(corps)).toStrictEqual({ onglet: "explorer", onglets: TOUS });
  });
});

describe("rendu des simulations (SSR)", () => {
  for (const o of ONGLETS_LOGARITHME) {
    it(`onglet ${o} : rendu propre, trois zones, défi`, () => {
      const html = renderToStaticMarkup(createElement(LaboLogarithme, { data: { onglet: o, onglets: [...ONGLETS_LOGARITHME] } }));
      expect(html).toContain("Laboratoire du logarithme népérien");
      expect(html).toContain("Découvrir");
      expect(html).toContain("Comprendre");
      expect(html).toContain("Vérifier");
      expect(html).toContain("Réinitialiser");
      expect(html).not.toMatch(MAUVAIS);
    });
    for (const ex of EXEMPLES_LOGARITHME[o]) {
      it(`exemple ${ex} : rendu propre`, () => {
        const html = renderToStaticMarkup(createElement(LaboLogarithme, { data: { onglet: o, onglets: [...ONGLETS_LOGARITHME], exemple: ex } }));
        expect(html.length).toBeGreaterThan(2000);
        expect(html).not.toMatch(MAUVAIS);
      });
    }
  }
});

describe("pont Markdown", () => {
  for (const source of ["onglets: explorer, zzz", "exemple: nimporte", "onglet: explorer\nexemple: ln-zero", "couleur: rouge"]) {
    it(`encadré d'erreur pour : ${source.replace(/\n/g, " / ")}`, () => {
      expect(renderToStaticMarkup(createElement(LaboLogarithmeBloc, { source }))).toContain("non affichable");
    });
  }
  it("RenduMarkdown transforme un bloc ```logarithme, sans afficher la directive", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Intro\n\n```logarithme\nonglet: explorer\nonglets: explorer, proprietes, limites, derivation, equations\n```\n\nSuite" }));
    expect(html).toContain("Laboratoire du logarithme népérien");
    expect(html).not.toContain("onglets: explorer");
    expect(html).toContain("Suite");
  });
  it("bloc invalide : encadré, la leçon survit", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Avant\n\n```logarithme\nonglet: xx\n```\n\nAprès" }));
    expect(html).toContain("non affichable");
    expect(html).toContain("Avant");
    expect(html).toContain("Après");
  });
  it("non-régression : complexes, similitudes, récurrence, convergence à côté", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "```complexes\nonglet: plan\n```\n\n```similitudes\n```\n\n```recurrence\n```\n\n```convergence\n```\n\n```logarithme\n```" }));
    expect(html).toContain("Laboratoire des nombres complexes");
    expect(html).toContain("Laboratoire des similitudes planes directes");
    expect(html).toContain("Laboratoire du raisonnement par récurrence");
    expect(html).toContain("Laboratoire de convergence des suites numériques");
    expect(html).toContain("Laboratoire du logarithme népérien");
  });
});
