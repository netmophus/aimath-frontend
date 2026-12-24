import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import type { Root } from "mdast";

import { LaboResolutionSyntaxeError, contientLaboResolution, parserBlocLaboResolution, SQUELETTE_LABO_RESOLUTION } from "@/lib/laboResolution";
import { remarkLaboResolution } from "@/lib/remarkLaboResolution";
import { remarkLaboEquations } from "@/lib/remarkLaboEquations";
import { EXPERIENCES_R16, FAMILLES_R16, IDS_R16, MODES_R16, estIdR16, estModeR16 } from "@/lib/resolution16/registre";
import { decouperListe, dedoublonner, lireListeComplexes, verifCoefficients, verifEnsemble } from "@/lib/resolution16/reponses16";
import { cx } from "@/lib/complexes";

type Noeud = { type: string; lang?: string; value?: string; data?: { hName?: string; hProperties?: Record<string, string> }; children?: Noeud[] };
function transformer(md: string, ...plugins: Array<() => (tree: Root) => void>): Noeud {
  let proc = unified().use(remarkParse).use(remarkMath) as unknown as ReturnType<typeof unified>;
  for (const p of plugins) proc = proc.use(p) as typeof proc;
  return proc.runSync(proc.parse(md)) as unknown as Noeud;
}

describe("registre du laboratoire Résoudre dans ℂ", () => {
  it("16 expériences numérotées de 1 à 16, identifiants uniques, 4 familles, 4 modes", () => {
    expect(EXPERIENCES_R16.map((e) => e.numero)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(new Set(IDS_R16).size).toBe(16);
    expect(FAMILLES_R16.map((f) => f.id)).toEqual(["A", "B", "C", "D"]);
    expect(EXPERIENCES_R16.filter((e) => e.famille === "A")).toHaveLength(4);
    expect(EXPERIENCES_R16.filter((e) => e.famille === "B")).toHaveLength(6);
    expect(EXPERIENCES_R16.filter((e) => e.famille === "C")).toHaveLength(4);
    expect(EXPERIENCES_R16.filter((e) => e.famille === "D")).toHaveLength(2);
    expect(MODES_R16.map((m) => m.libelle)).toEqual(["Découvrir", "Manipuler", "Expérience guidée", "Défis"]);
    expect(estIdR16("synthese")).toBe(true);
    expect(estIdR16("inconnu")).toBe(false);
    expect(estModeR16("defis")).toBe(true);
    expect(estModeR16("autre")).toBe(false);
  });
});

describe("analyse du bloc ```labo-resolution-complexes", () => {
  it("sans directive : première expérience, exemple 0", () => {
    expect(parserBlocLaboResolution("")).toEqual({ experience: "carre-complexe", exemple: 0 });
    expect(parserBlocLaboResolution("# commentaire\n")).toEqual({ experience: "carre-complexe", exemple: 0 });
  });
  it("accepte chaque expérience, la casse libre et un exemple", () => {
    for (const id of IDS_R16) expect(parserBlocLaboResolution(`experience: ${id}`).experience).toBe(id);
    expect(parserBlocLaboResolution("Experience:  SYNTHESE \nexemple: 2")).toEqual({ experience: "synthese", exemple: 2 });
  });
  it("refuse les erreurs avec un message en français", () => {
    expect(() => parserBlocLaboResolution("experience: plan")).toThrow(LaboResolutionSyntaxeError);
    expect(() => parserBlocLaboResolution("experience: plan")).toThrow(/Expérience inconnue/);
    expect(() => parserBlocLaboResolution("exemple: x")).toThrow(/entier/);
    expect(() => parserBlocLaboResolution("couleur: bleu")).toThrow(/Directive inconnue/);
    expect(() => parserBlocLaboResolution("n'importe quoi")).toThrow(/Ligne invalide/);
    expect(() => parserBlocLaboResolution("exemple: 1\nexemple: 2")).toThrow(/répétée/);
  });
  it("détecte un bloc existant et fournit un squelette valide", () => {
    expect(contientLaboResolution(SQUELETTE_LABO_RESOLUTION)).toBe(true);
    expect(contientLaboResolution("```labo-equations-complexes\nonglet: racines\n```")).toBe(false);
    expect(parserBlocLaboResolution("experience: carre-complexe")).toBeDefined();
  });
});

describe("plugin remark ```labo-resolution-complexes", () => {
  it("transforme le bloc en <figure data-laboresolution-source> sans code brut ; l'ancien bloc reste intact", () => {
    const arbre = transformer("```labo-resolution-complexes\nexperience: synthese\n```\n\n```labo-equations-complexes\nonglet: racines\n```\n", remarkLaboResolution, remarkLaboEquations);
    const figures = (arbre.children ?? []).filter((n) => n.data?.hName === "figure");
    expect(figures).toHaveLength(2);
    expect(figures[0].data?.hProperties?.["data-laboresolution-source"]).toBe("experience: synthese");
    expect(figures[0].data?.hProperties).not.toHaveProperty("data-laboequations-source");
    expect(figures[1].data?.hProperties?.["data-laboequations-source"]).toBe("onglet: racines");
    expect((arbre.children ?? []).some((n) => n.type === "code")).toBe(false);
  });
  it("ignore les autres blocs de code", () => {
    const arbre = transformer("```python\nprint(1)\n```\n", remarkLaboResolution);
    expect(arbre.children?.[0].type).toBe("code");
  });
});

describe("lecture et vérification des réponses", () => {
  it("découpe les listes sans casser les décimales", () => {
    expect(decouperListe("2+i ; 1-3i")).toEqual(["2+i", "1-3i"]);
    expect(decouperListe("2+i et 1-3i")).toEqual(["2+i", "1-3i"]);
    expect(decouperListe("2+i, 1-3i")).toEqual(["2+i", "1-3i"]);
    expect(decouperListe("1,5+2i")).toEqual(["1,5+2i"]);
    expect(decouperListe("{3 ; -1}")).toEqual(["3", "-1"]);
    expect(decouperListe("  ")).toEqual([]);
  });
  it("signale les saisies invalides en français", () => {
    const l = lireListeComplexes("abc");
    expect(l.ok).toBe(false);
    expect(lireListeComplexes("").ok).toBe(false);
    const l2 = lireListeComplexes("1+2i ; 3-i");
    expect(l2.ok && l2.valeurs).toEqual([cx(1, 2), cx(3, -1)]);
  });
  it("ensemble de racines : ordre libre, doublons tolérés, intrus et manques distingués", () => {
    const v = verifEnsemble([cx(2, 1), cx(1, -3)], "Revois le calcul.");
    expect(v("1-3i ; 2+i").ok).toBe(true);
    expect(v("2+i ; 1-3i ; 2+i").ok).toBe(true);
    expect(v("2+i").ok).toBe(false);
    expect(v("2+i").message).toMatch(/manque/);
    expect(v("2+i ; 1-3i ; 5").message).toMatch(/en trop/);
    expect(v("2+i ; 7").message).toMatch(/n'est pas solution/);
    const m = verifEnsemble([cx(3, 0), cx(3, 0), cx(1, 0)], "", "", true);
    expect(m("3 ; 3 ; 1").ok).toBe(true);
    expect(m("3 ; 1").ok).toBe(false);
  });
  it("coefficients : nombre et valeurs", () => {
    const v = verifCoefficients([cx(1, 0), cx(-3, 0), cx(2, 0)], "");
    expect(v("1 ; -3 ; 2").ok).toBe(true);
    expect(v("1 ; -3").message).toMatch(/3 nombres/);
    expect(v("1 ; 3 ; 2").ok).toBe(false);
    expect(dedoublonner([cx(1, 1), cx(1, 1), cx(0, 0)])).toHaveLength(2);
  });
});
