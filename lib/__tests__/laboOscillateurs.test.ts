import { describe, expect, it } from "vitest";

import { LaboOscillateursSyntaxeError, ONGLETS_OSCILLATEURS, parserBlocOscillateurs } from "@/lib/laboOscillateurs";
import { evaluerReponse, type Question } from "@/lib/dynamiqueExercices";
import {
  questionsAmortissement,
  questionsAssociations,
  questionsCinematique,
  questionsConditions,
  questionsEnergie,
  questionsHooke,
  questionsHorizontal,
  questionsVertical,
} from "@/lib/oscillateursQuestions";
import { remarkLaboOscillateurs } from "@/lib/remarkLaboOscillateurs";
import { AMORTI_DEFAUT, ASSOCIATION_DEFAUT, CONDITIONS_DEFAUT, CINEMATIQUE_DEFAUT, ENERGIE_DEFAUT, HOOKE_DEFAUT, HORIZONTAL_DEFAUT, VERTICAL_DEFAUT } from "@/lib/laboOscillateurs";

describe("parseur du bloc labo-oscillateurs", () => {
  it("accepte les huit identifiants", () => {
    expect(ONGLETS_OSCILLATEURS).toHaveLength(8);
    for (const o of ONGLETS_OSCILLATEURS) expect(parserBlocOscillateurs(`onglet: ${o}`).onglet).toBe(o);
  });
  it("applique des valeurs par défaut valides et lit les surcharges (virgule décimale acceptée)", () => {
    const d = parserBlocOscillateurs("onglet: horizontal\nm: 0,8\nk: 60\nx0: -0.05");
    expect(d.onglet).toBe("horizontal");
    expect(d.params).toMatchObject({ m: 0.8, k: 60, x0: -0.05, v0: 0 });
    const a = parserBlocOscillateurs("onglet: associations\nmontage: parallele\nk1: 20");
    expect(a.params).toMatchObject({ montage: "parallele", k1: 20, k2: 60 });
  });
  it("ignore les lignes vides et les commentaires", () => {
    expect(parserBlocOscillateurs("\n# commentaire\n\nonglet: amortissement\n").onglet).toBe("amortissement");
  });
  it("rejette les entrées invalides avec un message en français", () => {
    const echec = (s: string, re: RegExp) => expect(() => parserBlocOscillateurs(s)).toThrow(re);
    echec("", /onglet/);
    echec("onglet: inconnu", /inconnue/);
    echec("onglet: hooke\nzzz: 3", /inconnue/);
    echec("onglet: hooke\nm: 1", /ne s'applique pas/);
    echec("onglet: hooke\nk: abc", /numérique invalide/);
    echec("onglet: hooke\nk: 0", /raideur/);
    echec("onglet: hooke\nx: -0.5", /déformation/);
    echec("onglet: vertical\nl0: -0.2", /négative/);
    echec("onglet: vertical\nx0: 0.9", /spires|amplitude/);
    echec("onglet: horizontal\nm: 0", /masse/);
    echec("onglet: horizontal\nx0: 0.5", /position/);
    echec("onglet: horizontal\nv0: Infinity", /numérique invalide/);
    echec("onglet: amortissement\nb: -2", /amortissement/);
    echec("onglet: associations\nmontage: zigzag", /Montage inconnu/);
    echec("onglet: hooke\nmontage: serie", /montage/);
    echec("n'importe quoi", /non reconnue/);
    expect(() => parserBlocOscillateurs("onglet: hooke\nk: -1")).toThrow(LaboOscillateursSyntaxeError);
  });
});

describe("transformation Markdown", () => {
  it("remplace uniquement les blocs labo-oscillateurs", () => {
    const arbre = {
      type: "root",
      children: [
        { type: "code", lang: "labo-oscillateurs", value: "onglet: hooke" },
        { type: "code", lang: "js", value: "x" },
      ],
    };
    remarkLaboOscillateurs()(arbre as never);
    const [a, b] = arbre.children as unknown as Array<{ type: string; data?: { hProperties: Record<string, string> } }>;
    expect(a.type).toBe("laboOscillateursBloc");
    expect(a.data?.hProperties["data-laboosc-source"]).toBe("onglet: hooke");
    expect(b.type).toBe("code");
  });
});

function repondreJuste(q: Question) {
  return evaluerReponse(q, q.type === "choix" ? q.attendu : String(q.attendu));
}

describe("questions du mode S'exercer", () => {
  const jeux: Array<[string, Question[]]> = [
    ["hooke", questionsHooke(HOOKE_DEFAUT)],
    ["horizontal", questionsHorizontal(HORIZONTAL_DEFAUT)],
    ["vertical", questionsVertical(VERTICAL_DEFAUT)],
    ["conditions", questionsConditions(CONDITIONS_DEFAUT)],
    ["cinematique", questionsCinematique(CINEMATIQUE_DEFAUT)],
    ["energie", questionsEnergie(ENERGIE_DEFAUT, null)],
    ["energie vertical", questionsEnergie(ENERGIE_DEFAUT, { g: 9.8, l0: 0.25 })],
    ["associations serie", questionsAssociations(ASSOCIATION_DEFAUT)],
    ["associations parallele", questionsAssociations({ ...ASSOCIATION_DEFAUT, montage: "parallele" })],
    ["associations opposes", questionsAssociations({ ...ASSOCIATION_DEFAUT, montage: "opposes" })],
    ["amortissement", questionsAmortissement(AMORTI_DEFAUT)],
  ];
  it.each(jeux)("%s : au moins cinq questions, réponses attendues finies et acceptées", (_nom, qs) => {
    expect(qs.length).toBeGreaterThanOrEqual(5);
    const ids = new Set(qs.map((q) => q.id));
    expect(ids.size).toBe(qs.length);
    for (const q of qs) {
      if (q.type === "nombre") expect(Number.isFinite(q.attendu)).toBe(true);
      expect(repondreJuste(q).ok).toBe(true);
      expect(q.explication.length).toBeGreaterThan(10);
    }
  });
  it("refuse une réponse fausse et accepte la tolérance de 2 %", () => {
    const q = questionsHorizontal(HORIZONTAL_DEFAUT).find((x) => x.id === "o-omega")!;
    if (q.type !== "nombre") throw new Error("type");
    expect(evaluerReponse(q, String(q.attendu * 1.01)).ok).toBe(true);
    expect(evaluerReponse(q, String(q.attendu * 1.2)).ok).toBe(false);
    expect(evaluerReponse(q, "abc").ok).toBe(false);
    expect(evaluerReponse(q, `${String(q.attendu).replace(".", ",")} rad/s`).ok).toBe(true);
    expect(evaluerReponse(q, `${q.attendu} m`).ok).toBe(false);
  });
  it("dépendent des paramètres choisis", () => {
    const a = questionsHorizontal({ m: 0.5, k: 50, x0: 0.1, v0: 0 });
    const b = questionsHorizontal({ m: 1, k: 100, x0: 0.05, v0: 0.2 });
    const va = (a.find((q) => q.id === "o-periode") as Extract<Question, { type: "nombre" }>).attendu;
    const vb = (b.find((q) => q.id === "o-force") as Extract<Question, { type: "nombre" }>).attendu;
    expect(va).toBeCloseTo(2 * Math.PI * Math.sqrt(0.01), 12);
    expect(vb).toBeCloseTo(-5, 12);
  });
  it("ne pose pas de question de phase quand l'amplitude est nulle", () => {
    const qs = questionsConditions({ m: 0.5, k: 50, x0: 0, v0: 0 });
    expect(qs.find((q) => q.id === "c-phase")).toBeUndefined();
    expect(qs.length).toBeGreaterThanOrEqual(5);
    for (const q of qs) if (q.type === "nombre") expect(Number.isFinite(q.attendu)).toBe(true);
  });
  it("amortissement critique et suramorti : questions valides", () => {
    for (const b of [0, 10, 25]) {
      const qs = questionsAmortissement({ ...AMORTI_DEFAUT, b });
      expect(qs.length).toBeGreaterThanOrEqual(5);
      for (const q of qs) expect(repondreJuste(q).ok).toBe(true);
    }
  });
});
