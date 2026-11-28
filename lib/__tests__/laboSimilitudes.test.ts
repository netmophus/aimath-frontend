import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  EXEMPLES_SIMILITUDES,
  LaboSimilitudesSyntaxeError,
  ONGLETS_SIMILITUDES,
  ONGLETS_SIMILITUDES_DEFAUT,
  SQUELETTE_LABO_SIMILITUDES,
  contientLaboSimilitudes,
  parserBlocLaboSimilitudes,
} from "@/lib/laboSimilitudes";
import { cx } from "@/lib/complexes";
import { messageImpossible, texDeg, texEcritureAffine } from "@/lib/similitudesAffichage";
import { analyser } from "@/lib/similitudes";
import { Nature } from "@/components/labo-similitudes/commun";
import LaboSimilitudes from "@/components/labo-similitudes/LaboSimilitudes";
import LaboSimilitudesBloc from "@/components/labo-similitudes/LaboSimilitudesBloc";
import RenduMarkdown from "@/components/RenduMarkdown";

const MAUVAIS = /NaN|Infinity|undefined|\[object/;

describe("bloc ```similitudes : directives", () => {
  it("bloc vide : onglet explorer et les trois onglets du cœur du programme (la composition n'est pas activée par défaut)", () => {
    expect(parserBlocLaboSimilitudes("")).toStrictEqual({ onglet: "explorer", onglets: ["explorer", "transformations", "determiner"] });
    expect(ONGLETS_SIMILITUDES_DEFAUT).not.toContain("composition");
  });
  it("la syntaxe de la demande est acceptée", () => {
    expect(parserBlocLaboSimilitudes("onglet: explorer\nonglets: explorer, transformations, determiner, composition")).toStrictEqual({
      onglet: "explorer",
      onglets: ["explorer", "transformations", "determiner", "composition"],
    });
  });
  it("onglet: composition sans liste ajoute la composition aux onglets proposés", () => {
    expect(parserBlocLaboSimilitudes("onglet: composition")).toStrictEqual({ onglet: "composition", onglets: ["explorer", "transformations", "determiner", "composition"] });
  });
  it("onglets: ordonne et limite ; l'ouverture est le premier onglet de la liste", () => {
    expect(parserBlocLaboSimilitudes("onglets:  Determiner ,  EXPLORER ")).toStrictEqual({ onglet: "determiner", onglets: ["determiner", "explorer"] });
  });
  it("commentaires et casse tolérés", () => {
    expect(parserBlocLaboSimilitudes("# note\nONGLET: Transformations")).toMatchObject({ onglet: "transformations" });
  });
  it("refuse : onglet inconnu, liste vide ou répétée, ouverture hors liste, directive inconnue ou répétée", () => {
    expect(() => parserBlocLaboSimilitudes("onglet: zzz")).toThrow(/Onglet inconnu/);
    expect(() => parserBlocLaboSimilitudes("onglets: explorer, zzz")).toThrow(/Onglet inconnu dans la liste/);
    expect(() => parserBlocLaboSimilitudes("onglets: explorer,,determiner")).toThrow(/vide/);
    expect(() => parserBlocLaboSimilitudes("onglets: explorer, explorer")).toThrow(/répété/);
    expect(() => parserBlocLaboSimilitudes("onglets: explorer\nonglet: determiner")).toThrow(/ne figure pas dans la liste/);
    expect(() => parserBlocLaboSimilitudes("couleur: rouge")).toThrow(/Directive inconnue/);
    expect(() => parserBlocLaboSimilitudes("onglet: explorer\nonglet: determiner")).toThrow(/répétée/);
    expect(() => parserBlocLaboSimilitudes("pas de deux-points")).toThrow(/Ligne invalide/);
  });
  it("exemples : chacun fixe l'onglet ; les identifiants sont uniques ; cohérence exemple/onglet vérifiée", () => {
    const tous = ONGLETS_SIMILITUDES.flatMap((o) => EXEMPLES_SIMILITUDES[o]);
    expect(new Set(tous).size).toBe(tous.length);
    for (const o of ONGLETS_SIMILITUDES) {
      for (const e of EXEMPLES_SIMILITUDES[o]) expect(parserBlocLaboSimilitudes(`exemple: ${e}`)).toMatchObject({ onglet: o, exemple: e });
    }
    expect(() => parserBlocLaboSimilitudes("onglet: explorer\nexemple: deux-rotations")).toThrow(/appartient à l'onglet « composition »/);
    expect(() => parserBlocLaboSimilitudes("onglets: explorer\nexemple: deux-rotations")).toThrow(/ne figure pas dans la liste/);
    expect(() => parserBlocLaboSimilitudes("exemple: nimporte")).toThrow(/Exemple inconnu/);
    expect(() => parserBlocLaboSimilitudes("exemple:")).toThrow(/Exemple vide/);
  });
  it("le gabarit d'insertion est valide, et la détection de doublon fonctionne", () => {
    const interne = SQUELETTE_LABO_SIMILITUDES.replace(/^\s*```similitudes\n/, "").replace(/\n```\s*$/, "");
    expect(() => parserBlocLaboSimilitudes(interne)).not.toThrow();
    expect(contientLaboSimilitudes(SQUELETTE_LABO_SIMILITUDES)).toBe(true);
    expect(contientLaboSimilitudes("```complexes\n```")).toBe(false);
  });
});

describe("rendu du laboratoire", () => {
  it("par défaut : trois onglets, pas de composition ; avec composition demandée : quatre", () => {
    const h3 = renderToStaticMarkup(createElement(LaboSimilitudes, { data: parserBlocLaboSimilitudes("") }));
    expect(h3.match(/role="tab"/g)).toHaveLength(3);
    expect(h3).not.toContain("Composition");
    const h4 = renderToStaticMarkup(createElement(LaboSimilitudes, { data: parserBlocLaboSimilitudes("onglets: explorer, transformations, determiner, composition") }));
    expect(h4.match(/role="tab"/g)).toHaveLength(4);
  });
  it("un seul onglet : pas de barre d'onglets", () => {
    const html = renderToStaticMarkup(createElement(LaboSimilitudes, { data: parserBlocLaboSimilitudes("onglets: determiner") }));
    expect(html).not.toContain('role="tab"');
    expect(html).toContain("Laboratoire des similitudes planes directes");
  });
  it("chaque onglet se rend avec ses trois zones, un repère SVG, Réinitialiser, et sans valeur invalide", () => {
    for (const o of ONGLETS_SIMILITUDES) {
      const html = renderToStaticMarkup(createElement(LaboSimilitudesBloc, { source: `onglet: ${o}` }));
      expect(html, o).not.toMatch(MAUVAIS);
      for (const z of ["1 · Découvrir", "2 · Comprendre", "3 · Vérifier"]) expect(html, `${o} ${z}`).toContain(z);
      expect(html, o).toContain("<svg");
      expect(html, o).toContain("Réinitialiser");
    }
  });
  it("chaque exemple prédéfini se rend sans valeur invalide", () => {
    for (const o of ONGLETS_SIMILITUDES) {
      for (const e of EXEMPLES_SIMILITUDES[o]) {
        const html = renderToStaticMarkup(createElement(LaboSimilitudesBloc, { source: `exemple: ${e}` }));
        expect(html, `exemple ${e}`).not.toMatch(MAUVAIS);
        expect(html, `exemple ${e}`).toContain("<svg");
      }
    }
  });
  it("cas dégénérés : points confondus affichent le message d'impossibilité, pas de NaN", () => {
    const html = renderToStaticMarkup(createElement(LaboSimilitudesBloc, { source: "exemple: points-confondus" }));
    expect(html).not.toMatch(MAUVAIS);
    expect(html).toContain("A et B sont confondus");
  });
});

describe("pont Markdown", () => {
  const cas = ["onglets: explorer, zzz", "exemple: nimporte", "onglet: explorer\nexemple: deux-rotations", "onglets: explorer\nonglet: composition", "couleur: rouge"];
  for (const source of cas) {
    it(`encadré d'erreur (pas d'exception) pour : ${source.replace(/\n/g, " / ")}`, () => {
      const html = renderToStaticMarkup(createElement(LaboSimilitudesBloc, { source }));
      expect(html).toContain("non affichable");
      expect(html).not.toContain("Lancer un défi");
    });
  }
  it("RenduMarkdown transforme un bloc ```similitudes en laboratoire, sans afficher la directive brute", () => {
    const md = "Intro\n\n```similitudes\nonglet: explorer\nonglets: explorer, transformations, determiner\n```\n\nSuite";
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: md }));
    expect(html).toContain("Laboratoire des similitudes planes directes");
    expect(html).not.toContain("onglets: explorer");
    expect(html).toContain("Suite");
  });
  it("RenduMarkdown : un bloc invalide donne l'encadré, le reste de la leçon survit", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "Avant\n\n```similitudes\nonglet: xx\n```\n\nAprès" }));
    expect(html).toContain("non affichable");
    expect(html).toContain("Avant");
    expect(html).toContain("Après");
  });
  it("non-régression : le bloc ```complexes continue de fonctionner à côté", () => {
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: "```complexes\nonglet: plan\n```\n\n```similitudes\n```" }));
    expect(html).toContain("Laboratoire des nombres complexes");
    expect(html).toContain("Laboratoire des similitudes planes directes");
  });
});

describe("affichage TeX", () => {
  it("texEcritureAffine", () => {
    expect(texEcritureAffine({ a: cx(1), b: cx(0) })).toBe("z' = z");
    expect(texEcritureAffine({ a: cx(2), b: cx(-3) })).toBe("z' = 2z - 3");
    expect(texEcritureAffine({ a: cx(0, 1), b: cx(1, 1) })).toBe("z' = iz + \\left(1 + i\\right)");
    expect(texEcritureAffine({ a: cx(-1), b: cx(0) })).toBe("z' = -z");
    expect(texEcritureAffine({ a: cx(1, 1), b: cx(2) })).toContain("\\left(1 + i\\right)z + 2");
  });
  it("texDeg", () => {
    expect(texDeg(Math.PI / 2)).toBe("90^\\circ");
    expect(texDeg(0)).toBe("0^\\circ");
  });
  it("Nature : phrase française en HTML (accents intacts, pas découpés par KaTeX), pour les cinq natures", () => {
    const rendu = (a: ReturnType<typeof cx>, b: ReturnType<typeof cx>) => {
      const an = analyser({ a, b });
      return renderToStaticMarkup(createElement(Nature, { an: an as NonNullable<typeof an> }));
    };
    expect(rendu(cx(1), cx(0))).toContain("identité (tout point est invariant)");
    expect(rendu(cx(1), cx(2, 1))).toContain("translation de vecteur");
    expect(rendu(cx(0, 1), cx(1, 1))).toContain("rotation de centre");
    // Non-régression : le centre est composé en KaTeX (symbole Ω), jamais le mot « Omega » (antislash perdu).
    expect(rendu(cx(0, 1), cx(1, 1))).toContain("Ω");
    expect(rendu(cx(0, 1), cx(1, 1))).not.toMatch(/Omega/);
    expect(rendu(cx(1), cx(2, 1))).not.toMatch(/vec\{|\\vec/);
    expect(rendu(cx(2), cx(1))).toContain("homothétie de centre");
    expect(rendu(cx(-1), cx(1))).toContain("(symétrie centrale)");
    expect(rendu(cx(1, 1), cx(0))).toContain("similitude directe de centre");
  });
  it("messages d'impossibilité distincts et en français", () => {
    const m = [messageImpossible("A-B-confondus-images-distinctes"), messageImpossible("A-B-confondus-images-confondues"), messageImpossible("images-confondues")];
    expect(new Set(m).size).toBe(3);
    for (const t of m) expect(t).toMatch(/[a-zé]/);
  });
});

describe("export d'erreur", () => {
  it("LaboSimilitudesSyntaxeError est levée", () => {
    expect(() => parserBlocLaboSimilitudes("onglet: x")).toThrow(LaboSimilitudesSyntaxeError);
  });
});
