import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { EXEMPLES_COMPLEXES, LaboComplexesSyntaxeError, ONGLETS_COMPLEXES, parserBlocLaboComplexes } from "@/lib/laboComplexes";
import LaboComplexes from "@/components/labo-complexes/LaboComplexes";
import LaboComplexesBloc from "@/components/labo-complexes/LaboComplexesBloc";

const MAUVAIS = /NaN|Infinity|undefined|\[object/;

describe("directives onglets / exemple : rétrocompatibilité", () => {
  it("un bloc sans nouvelle directive renvoie exactement { onglet } (aucune clé ajoutée)", () => {
    expect(parserBlocLaboComplexes("")).toStrictEqual({ onglet: "plan" });
    expect(parserBlocLaboComplexes("onglet: racines")).toStrictEqual({ onglet: "racines" });
    expect(parserBlocLaboComplexes("# commentaire\nonglet: Geometrie")).toStrictEqual({ onglet: "geometrie" });
  });
  it("les six identifiants d'onglet sont inchangés et dans le même ordre", () => {
    expect(ONGLETS_COMPLEXES).toEqual(["plan", "calculs", "formes", "rotations", "racines", "geometrie"]);
  });
});

describe("directive onglets", () => {
  it("liste ordonnée : l'ouverture se fait sur le premier onglet de la liste", () => {
    expect(parserBlocLaboComplexes("onglets: formes, plan, geometrie")).toStrictEqual({ onglet: "formes", onglets: ["formes", "plan", "geometrie"] });
  });
  it("onglet: choisit l'ouverture parmi la liste ; casse et espaces tolérés", () => {
    expect(parserBlocLaboComplexes("onglets:  Plan ,  FORMES \nonglet: formes")).toStrictEqual({ onglet: "formes", onglets: ["plan", "formes"] });
  });
  it("refuse un onglet inconnu, vide, répété, ou une ouverture hors liste", () => {
    expect(() => parserBlocLaboComplexes("onglets: plan, zzz")).toThrow(/Onglet inconnu dans la liste/);
    expect(() => parserBlocLaboComplexes("onglets: plan,,formes")).toThrow(/vide/);
    expect(() => parserBlocLaboComplexes("onglets:")).toThrow(/vide/);
    expect(() => parserBlocLaboComplexes("onglets: plan, plan")).toThrow(/répété/);
    expect(() => parserBlocLaboComplexes("onglets: plan, formes\nonglet: racines")).toThrow(/ne figure pas dans la liste/);
  });
  it("refuse une directive répétée", () => {
    expect(() => parserBlocLaboComplexes("onglet: plan\nonglet: formes")).toThrow(/répétée/);
  });
});

describe("directive exemple", () => {
  it("chaque exemple de la liste fermée est accepté et fixe l'onglet quand onglet: est absent", () => {
    for (const o of ONGLETS_COMPLEXES) {
      for (const e of EXEMPLES_COMPLEXES[o]) expect(parserBlocLaboComplexes(`exemple: ${e}`)).toStrictEqual({ onglet: o, exemple: e });
    }
  });
  it("les identifiants d'exemple sont uniques sur tout le laboratoire", () => {
    const tous = ONGLETS_COMPLEXES.flatMap((o) => EXEMPLES_COMPLEXES[o]);
    expect(new Set(tous).size).toBe(tous.length);
  });
  it("exemple + onglet cohérents : accepté ; incohérents : refusé", () => {
    expect(parserBlocLaboComplexes("onglet: rotations\nexemple: moivre-i")).toStrictEqual({ onglet: "rotations", exemple: "moivre-i" });
    expect(() => parserBlocLaboComplexes("onglet: plan\nexemple: moivre-i")).toThrow(/appartient à l'onglet « rotations »/);
  });
  it("exemple hors de la liste « onglets » : refusé ; exemple inconnu ou vide : refusé", () => {
    expect(() => parserBlocLaboComplexes("onglets: plan, formes\nexemple: moivre-i")).toThrow(/ne figure pas dans la liste/);
    expect(() => parserBlocLaboComplexes("exemple: n-importe-quoi")).toThrow(/Exemple inconnu/);
    expect(() => parserBlocLaboComplexes("exemple:")).toThrow(/Exemple vide/);
  });
});

describe("rendu : onglets limités et exemples", () => {
  it("sans directive : six onglets (comportement actuel)", () => {
    const html = renderToStaticMarkup(createElement(LaboComplexes, { data: { onglet: "plan" } }));
    expect(html.match(/role="tab"/g)).toHaveLength(6);
  });
  it("avec onglets: seuls les onglets listés sont proposés, dans l'ordre indiqué", () => {
    const html = renderToStaticMarkup(createElement(LaboComplexes, { data: parserBlocLaboComplexes("onglets: geometrie, plan, formes") }));
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    const ordre = ["Géométrie", "Plan complexe", "Trois formes"].map((l) => html.indexOf(l));
    expect(ordre.every((i) => i >= 0)).toBe(true);
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
    expect(html).not.toContain("Rotations");
  });
  it("un seul onglet : pas de barre d'onglets, la simulation s'affiche", () => {
    const html = renderToStaticMarkup(createElement(LaboComplexes, { data: parserBlocLaboComplexes("onglets: racines") }));
    expect(html).not.toContain('role="tab"');
    expect(html).toContain("Laboratoire des nombres complexes");
    expect(html).toContain("Réinitialiser");
  });
  it("chaque exemple prédéfini se rend sans valeur invalide", () => {
    for (const o of ONGLETS_COMPLEXES) {
      for (const e of EXEMPLES_COMPLEXES[o]) {
        const html = renderToStaticMarkup(createElement(LaboComplexes, { data: parserBlocLaboComplexes(`exemple: ${e}`) }));
        expect(html, `exemple ${e}`).not.toMatch(MAUVAIS);
        expect(html, `exemple ${e}`).toContain("Réinitialiser");
        expect(html, `exemple ${e}`).toContain("<svg");
      }
    }
  }, 60000);
});

describe("pont Markdown : configurations invalides", () => {
  const cas = ["onglets: plan, zzz", "exemple: nimporte", "onglet: plan\nexemple: moivre-i", "onglets: plan\nonglet: racines", "couleur: rouge", "ligne sans deux-points"];
  for (const source of cas) {
    it(`encadré d'erreur (pas d'exception) pour : ${source.replace(/\n/g, " / ")}`, () => {
      const html = renderToStaticMarkup(createElement(LaboComplexesBloc, { source }));
      expect(html).toContain("non affichable");
      expect(html).not.toContain("Lancer un défi");
    });
  }
  it("une erreur de syntaxe est bien une LaboComplexesSyntaxeError", () => {
    expect(() => parserBlocLaboComplexes("onglets: x")).toThrow(LaboComplexesSyntaxeError);
  });
  it("une configuration valide s'affiche", () => {
    expect(renderToStaticMarkup(createElement(LaboComplexesBloc, { source: "onglets: plan, formes\nexemple: 1+i" }))).toContain("Laboratoire des nombres complexes");
  });
});
