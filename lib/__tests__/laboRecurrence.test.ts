import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  EXEMPLES_RECURRENCE,
  LaboRecurrenceSyntaxeError,
  ONGLETS_RECURRENCE,
  SQUELETTE_LABO_RECURRENCE,
  contientLaboRecurrence,
  parserBlocLaboRecurrence,
} from "@/lib/laboRecurrence";
import LaboRecurrence from "@/components/labo-recurrence/LaboRecurrence";
import LaboRecurrenceBloc from "@/components/labo-recurrence/LaboRecurrenceBloc";
import RenduMarkdown from "@/components/RenduMarkdown";

const MAUVAIS = /NaN|Infinity|undefined|\[object/;

describe("bloc ```recurrence : directives", () => {
  it("bloc vide : dominos et les trois onglets", () => {
    expect(parserBlocLaboRecurrence("")).toStrictEqual({ onglet: "dominos", onglets: ["dominos", "suites", "demontrer"] });
  });
  it("la syntaxe de la demande est acceptée", () => {
    expect(parserBlocLaboRecurrence("onglet: dominos\nonglets: dominos, suites, demontrer")).toStrictEqual({ onglet: "dominos", onglets: ["dominos", "suites", "demontrer"] });
  });
  it("onglets ordonne et limite ; ouverture = premier", () => {
    expect(parserBlocLaboRecurrence("onglets: Demontrer, DOMINOS")).toStrictEqual({ onglet: "demontrer", onglets: ["demontrer", "dominos"] });
  });
  it("refuse les valeurs invalides", () => {
    expect(() => parserBlocLaboRecurrence("onglet: zzz")).toThrow(/Onglet inconnu/);
    expect(() => parserBlocLaboRecurrence("onglets: dominos, zzz")).toThrow(/Onglet inconnu dans la liste/);
    expect(() => parserBlocLaboRecurrence("onglets: dominos,,suites")).toThrow(/vide/);
    expect(() => parserBlocLaboRecurrence("onglets: dominos, dominos")).toThrow(/répété/);
    expect(() => parserBlocLaboRecurrence("onglets: dominos\nonglet: suites")).toThrow(/ne figure pas dans la liste/);
    expect(() => parserBlocLaboRecurrence("couleur: rouge")).toThrow(/Directive inconnue/);
    expect(() => parserBlocLaboRecurrence("onglet: dominos\nonglet: suites")).toThrow(/répétée/);
    expect(() => parserBlocLaboRecurrence("pas de deux-points")).toThrow(/Ligne invalide/);
    expect(() => parserBlocLaboRecurrence("exemple: nimporte")).toThrow(/Exemple inconnu/);
    expect(() => parserBlocLaboRecurrence("exemple:")).toThrow(/Exemple vide/);
  });
  it("exemples : l'onglet se déduit ; cohérence vérifiée ; identifiants uniques", () => {
    const tous = ONGLETS_RECURRENCE.flatMap((o) => EXEMPLES_RECURRENCE[o]);
    expect(new Set(tous).size).toBe(tous.length);
    for (const o of ONGLETS_RECURRENCE) for (const e of EXEMPLES_RECURRENCE[o]) expect(parserBlocLaboRecurrence(`exemple: ${e}`)).toMatchObject({ onglet: o, exemple: e });
    expect(() => parserBlocLaboRecurrence("onglet: dominos\nexemple: majoration")).toThrow(/appartient à l'onglet « suites »/);
  });
  it("gabarit d'insertion valide et détection de doublon", () => {
    const interne = SQUELETTE_LABO_RECURRENCE.replace(/^\s*```recurrence\n/, "").replace(/\n```\s*$/, "");
    expect(() => parserBlocLaboRecurrence(interne)).not.toThrow();
    expect(contientLaboRecurrence(SQUELETTE_LABO_RECURRENCE)).toBe(true);
    expect(contientLaboRecurrence("```similitudes\n```")).toBe(false);
  });
  it("erreur typée", () => {
    expect(() => parserBlocLaboRecurrence("onglet: x")).toThrow(LaboRecurrenceSyntaxeError);
  });
});

describe("rendu du laboratoire", () => {
  it("trois onglets par défaut ; un seul onglet : pas de barre", () => {
    const h = renderToStaticMarkup(createElement(LaboRecurrence, { data: parserBlocLaboRecurrence("") }));
    expect(h.match(/role="tab"/g)).toHaveLength(3);
    const un = renderToStaticMarkup(createElement(LaboRecurrence, { data: parserBlocLaboRecurrence("onglets: suites") }));
    expect(un).not.toContain('role="tab"');
    expect(un).toContain("Laboratoire du raisonnement par récurrence");
  });
  it("chaque onglet : trois zones, Réinitialiser, pas de valeur invalide", () => {
    for (const o of ONGLETS_RECURRENCE) {
      const html = renderToStaticMarkup(createElement(LaboRecurrenceBloc, { source: `onglet: ${o}` }));
      expect(html, o).not.toMatch(MAUVAIS);
      for (const z of ["1 · Découvrir", "2 · Comprendre", "3 · Vérifier"]) expect(html, `${o} ${z}`).toContain(z);
      expect(html, o).toContain("Réinitialiser");
    }
  });
  it("dominos : commandes demandées et mise en garde sur l'animation finie", () => {
    const html = renderToStaticMarkup(createElement(LaboRecurrenceBloc, { source: "onglet: dominos" }));
    for (const t of ["Lecture", "Étape suivante", "Vitesse", "Initialisation", "Hérédité", "ne le <strong>démontre pas</strong>"]) expect(html, t).toContain(t);
    expect(html).toContain("<svg");
  });
  it("suites : tableau, droite y = 2, prévisions, deux propriétés", () => {
    const html = renderToStaticMarkup(createElement(LaboRecurrenceBloc, { source: "onglet: suites" }));
    expect(html).toContain("<table");
    expect(html).toContain("y = 2");
    expect(html).toContain("plus grand que");
    expect(html).toContain("Majoration");
    expect(html).toContain("Croissance");
  });
  it("démontrer : les cinq étapes, correction, différence observation/démonstration", () => {
    const html = renderToStaticMarkup(createElement(LaboRecurrenceBloc, { source: "onglet: demontrer" }));
    expect(html).toContain("Énoncé de P(n)");
    expect(html).toContain("Afficher la correction complète");
    expect(html).toContain("Observation expérimentale");
  });
  it("chaque exemple se rend", () => {
    for (const o of ONGLETS_RECURRENCE) for (const e of EXEMPLES_RECURRENCE[o]) expect(renderToStaticMarkup(createElement(LaboRecurrenceBloc, { source: `exemple: ${e}` })), e).not.toMatch(MAUVAIS);
  });
});

describe("pont Markdown", () => {
  for (const source of ["onglets: dominos, zzz", "exemple: nimporte", "onglet: dominos\nexemple: majoration", "couleur: rouge"]) {
    it(`encadré d'erreur pour : ${source.replace(/\n/g, " / ")}`, () => {
      expect(renderToStaticMarkup(createElement(LaboRecurrenceBloc, { source }))).toContain("non affichable");
    });
  }
  it("RenduMarkdown transforme un bloc ```recurrence, sans afficher la directive", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Intro\n\n```recurrence\nonglet: dominos\nonglets: dominos, suites, demontrer\n```\n\nSuite" }));
    expect(html).toContain("Laboratoire du raisonnement par récurrence");
    expect(html).not.toContain("onglets: dominos");
    expect(html).toContain("Suite");
  });
  it("bloc invalide : encadré, la leçon survit", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Avant\n\n```recurrence\nonglet: xx\n```\n\nAprès" }));
    expect(html).toContain("non affichable");
    expect(html).toContain("Avant");
    expect(html).toContain("Après");
  });
  it("non-régression : complexes et similitudes à côté", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "```complexes\nonglet: plan\n```\n\n```similitudes\n```\n\n```recurrence\n```" }));
    expect(html).toContain("Laboratoire des nombres complexes");
    expect(html).toContain("Laboratoire des similitudes planes directes");
    expect(html).toContain("Laboratoire du raisonnement par récurrence");
  });
});
