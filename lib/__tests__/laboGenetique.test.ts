import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import type { Root } from "mdast";

import {
  COMBINAISONS_MARQUEUR,
  ETAPES_DIZYGOTES,
  ETAPES_MONOZYGOTES,
  FICHES_SIMULATIONS,
  GENERATION_MAX,
  HYPOTHESES,
  LaboGenetiqueSyntaxeError,
  MATRICE_RESULTATS,
  MAX_ENFANTS,
  QUESTIONS_CLONE,
  QUESTIONS_JUMEAUX,
  QUESTIONS_LOCALISATION,
  QUESTIONS_TRANSMISSION,
  QUESTION_ANALYSE_FINALE,
  SQUELETTE_LABO_GENETIQUE,
  TABLE_DIVISIONS,
  TABLEAU_JUMEAUX,
  ajouterEnfant,
  chapeauAttendu,
  combiner,
  comparerConditions,
  contientLaboGenetique,
  estGreffeReciproque,
  generationPrecedente,
  generationSuivante,
  greffesReciproquesFaites,
  hypotheseCompatible,
  nombreCellules,
  nouvelEnfant,
  parserLaboGenetique,
  peutDiviser,
  peutRevenir,
  realiserExperience,
  structuresAvecAdn,
  verifierReponse,
  type Enfant,
  type Espece,
  type QuestionQCM,
} from "@/lib/laboGenetique";
import { remarkLaboGenetique } from "@/lib/remarkLaboGenetique";

describe("directive labo-genetique", () => {
  it("défaut : accueil, sans mode", () => {
    expect(parserLaboGenetique("")).toEqual({ simulation: "accueil", mode: null });
  });
  it("quatre simulations et leurs modes", () => {
    for (const s of ["transmission", "clone", "jumeaux", "localisation"]) expect(parserLaboGenetique(`simulation: ${s}`).simulation).toBe(s);
    expect(parserLaboGenetique("simulation: clone\nmode: peau").mode).toBe("peau");
    expect(parserLaboGenetique("simulation: jumeaux\nmode: environnement").mode).toBe("environnement");
    expect(parserLaboGenetique("simulation: localisation\nmode: hammerling").mode).toBe("hammerling");
  });
  it("erreurs explicites", () => {
    expect(() => parserLaboGenetique("simulation: xyz")).toThrow(LaboGenetiqueSyntaxeError);
    expect(() => parserLaboGenetique("foo: 1")).toThrow(LaboGenetiqueSyntaxeError);
    expect(() => parserLaboGenetique("simulation: clone\nsimulation: clone")).toThrow(LaboGenetiqueSyntaxeError);
    expect(() => parserLaboGenetique("abc")).toThrow(LaboGenetiqueSyntaxeError);
    expect(() => parserLaboGenetique("simulation: clone\nmode: hammerling")).toThrow(LaboGenetiqueSyntaxeError);
    expect(() => parserLaboGenetique("simulation: transmission\nmode: x")).toThrow(LaboGenetiqueSyntaxeError);
    expect(() => parserLaboGenetique("mode: peau")).toThrow(LaboGenetiqueSyntaxeError);
  });
  it("squelette, détection, plugin remark", () => {
    expect(contientLaboGenetique(SQUELETTE_LABO_GENETIQUE)).toBe(true);
    expect(contientLaboGenetique("texte")).toBe(false);
    const arbre = unified().use(remarkParse).parse("avant\n\n```labo-genetique\nsimulation: clone\n```\n\n```js\nx\n```\n") as Root;
    remarkLaboGenetique()(arbre);
    expect(arbre.children.map((n) => n.type as string)).toEqual(["paragraph", "laboGenetiqueBloc", "code"]);
  });
});

describe("simulation 1 : transmission", () => {
  it("les quatre combinaisons A/C, A/D, B/C, B/D", () => {
    expect(COMBINAISONS_MARQUEUR.map((c) => c.combinaison)).toEqual(["A/C", "A/D", "B/C", "B/D"]);
    for (const c of COMBINAISONS_MARQUEUR) expect(combiner(c.pere, c.mere)).toBe(c.combinaison);
  });
  it("une version d'origine paternelle (A ou B) et une d'origine maternelle (C ou D)", () => {
    for (const c of COMBINAISONS_MARQUEUR) {
      expect(["A", "B"]).toContain(c.combinaison.split("/")[0]);
      expect(["C", "D"]).toContain(c.combinaison.split("/")[1]);
    }
    expect(() => combiner("C", "C")).toThrow(RangeError);
    expect(() => combiner("A", "A")).toThrow(RangeError);
  });
  it("exemple A (père) + D (mère) = A/D", () => {
    expect(nouvelEnfant("A", "D")).toEqual({ pere: "A", mere: "D", combinaison: "A/D" });
  });
  it("historique limité à quatre enfants", () => {
    let h: Enfant[] = [];
    for (const [p, m] of [["A", "C"], ["A", "D"], ["B", "C"], ["B", "D"], ["A", "C"]] as const) h = ajouterEnfant(h, nouvelEnfant(p, m));
    expect(MAX_ENFANTS).toBe(4);
    expect(h.map((e) => e.combinaison)).toEqual(["A/C", "A/D", "B/C", "B/D"]);
  });
  it("l'historique n'est pas modifié en place", () => {
    const h: Enfant[] = [];
    ajouterEnfant(h, nouvelEnfant("A", "C"));
    expect(h).toHaveLength(0);
  });
});

describe("simulation 2 : clone cellulaire", () => {
  it("1, 2, 4, 8, 16, 32 cellules", () => {
    expect([0, 1, 2, 3, 4, 5].map(nombreCellules)).toEqual([1, 2, 4, 8, 16, 32]);
    expect(TABLE_DIVISIONS.map((t) => t.cellules)).toEqual([1, 2, 4, 8, 16, 32]);
    expect(GENERATION_MAX).toBe(5);
  });
  it("génération hors limites refusée", () => {
    expect(() => nombreCellules(6)).toThrow(RangeError);
    expect(() => nombreCellules(-1)).toThrow(RangeError);
    expect(() => nombreCellules(1.5)).toThrow(RangeError);
  });
  it("étapes suivante et précédente, bornées", () => {
    expect(generationSuivante(4)).toBe(5);
    expect(generationSuivante(5)).toBe(5);
    expect(generationPrecedente(1)).toBe(0);
    expect(generationPrecedente(0)).toBe(0);
    expect(peutDiviser(4)).toBe(true);
    expect(peutDiviser(5)).toBe(false);
    expect(peutRevenir(0)).toBe(false);
    expect(peutRevenir(3)).toBe(true);
  });
});

describe("simulation 3 : jumeaux", () => {
  it("une cellule-œuf pour les monozygotes, deux pour les dizygotes", () => {
    const l = (nom: string) => TABLEAU_JUMEAUX.find((x) => x.critere === nom)!;
    expect(l("Nombre de cellules-œufs initiales")).toMatchObject({ monozygotes: "1", dizygotes: "2" });
    expect(l("Nombre de fécondations")).toMatchObject({ monozygotes: "1", dizygotes: "2" });
    expect(l("Origine embryonnaire")).toMatchObject({ monozygotes: "Commune", dizygotes: "Distincte" });
    expect(l("Identité parfaite des caractères")).toMatchObject({ monozygotes: "Non garantie", dizygotes: "Non garantie" });
    expect(ETAPES_MONOZYGOTES).toHaveLength(5);
    expect(ETAPES_DIZYGOTES).toHaveLength(5);
  });
  it("la séparation n'est pas présentée comme immédiate", () => {
    const texte = ETAPES_MONOZYGOTES.map((e) => e.texte).join(" ");
    expect(texte).not.toMatch(/imm[ée]diatement|première division/i);
  });
  it("comparaison qualitative des conditions de vie", () => {
    expect(comparerConditions("reguliere", "faible").identiques).toBe(false);
    expect(comparerConditions("faible", "reguliere").identiques).toBe(false);
    expect(comparerConditions("reguliere", "reguliere").identiques).toBe(true);
    expect(comparerConditions("faible", "faible").identiques).toBe(true);
    for (const [a, b] of [["reguliere", "faible"], ["reguliere", "reguliere"], ["faible", "faible"]] as const) {
      expect(comparerConditions(a, b).texte).not.toMatch(/\d|systématiquement/);
    }
  });
});

describe("simulation 4 : localisation", () => {
  it("noyau et mitochondries portent de l'ADN ; le globule rouge mature n'en porte pas", () => {
    expect(structuresAvecAdn("nucleee")).toEqual(["noyau", "mitochondries"]);
    expect(structuresAvecAdn("globule-rouge")).toEqual([]);
  });
  it("matrice des résultats : le chapeau est celui de l'espèce du rhizoïde nucléé", () => {
    expect(MATRICE_RESULTATS).toEqual([
      { rhizoide: "M", tige: "M", resultat: "M", temoin: true },
      { rhizoide: "M", tige: "C", resultat: "M", temoin: false },
      { rhizoide: "C", tige: "M", resultat: "C", temoin: false },
      { rhizoide: "C", tige: "C", resultat: "C", temoin: true },
    ]);
    for (const l of MATRICE_RESULTATS) expect(chapeauAttendu(l.rhizoide, l.tige)).toBe(l.resultat);
  });
  it("tige C + rhizoïde M : type M (question 3)", () => {
    expect(realiserExperience("M", "C", "M")).toMatchObject({ resultat: "M", juste: true });
    expect(realiserExperience("M", "C", "C")).toMatchObject({ resultat: "M", juste: false });
  });
  it("les témoins M/M et C/C ne sont pas des greffes réciproques", () => {
    expect(estGreffeReciproque("M", "M")).toBe(false);
    expect(estGreffeReciproque("M", "C")).toBe(true);
  });
  it("conclusion seulement après les deux greffes réciproques", () => {
    const e = (r: Espece, t: Espece) => realiserExperience(r, t, r);
    expect(greffesReciproquesFaites([])).toBe(false);
    expect(greffesReciproquesFaites([e("M", "M"), e("C", "C")])).toBe(false);
    expect(greffesReciproquesFaites([e("M", "C")])).toBe(false);
    expect(greffesReciproquesFaites([e("C", "M")])).toBe(false);
    expect(greffesReciproquesFaites([e("M", "C"), e("C", "M")])).toBe(true);
  });
  it("comparaison des hypothèses : H1 compatible, H2 incompatible", () => {
    const e = (r: Espece, t: Espece) => realiserExperience(r, t, r);
    expect(hypotheseCompatible([])).toBe("indetermine");
    expect(hypotheseCompatible([e("M", "M"), e("C", "C")])).toBe("indetermine");
    expect(hypotheseCompatible([e("M", "C"), e("C", "M")])).toBe("H1");
    expect(HYPOTHESES.H1).toMatch(/principalement de l'origine du noyau/);
    expect(HYPOTHESES.H2).toMatch(/exclusivement/);
    expect(QUESTION_ANALYSE_FINALE.bonne).toBe(0);
  });
});

describe("questions pédagogiques", () => {
  const toutes: QuestionQCM[] = [...QUESTIONS_TRANSMISSION, ...QUESTIONS_CLONE, ...QUESTIONS_JUMEAUX, ...QUESTIONS_LOCALISATION, QUESTION_ANALYSE_FINALE];
  it("3 + 4 + 4 + 5 questions finales (+ l'analyse H1/H2)", () => {
    expect(QUESTIONS_TRANSMISSION).toHaveLength(3);
    expect(QUESTIONS_CLONE).toHaveLength(4);
    expect(QUESTIONS_JUMEAUX).toHaveLength(4);
    expect(QUESTIONS_LOCALISATION).toHaveLength(5);
    expect(toutes).toHaveLength(17);
  });
  it("identifiants uniques, réponse valide, explication présente", () => {
    expect(new Set(toutes.map((q) => q.id)).size).toBe(toutes.length);
    for (const q of toutes) {
      expect(q.bonne).toBeGreaterThanOrEqual(0);
      expect(q.bonne).toBeLessThan(q.options.length);
      expect(q.explication.length).toBeGreaterThan(20);
      expect(verifierReponse(q, q.bonne)).toBe(true);
      expect(verifierReponse(q, null)).toBe(false);
      for (let i = 0; i < q.options.length; i++) if (i !== q.bonne) expect(verifierReponse(q, i)).toBe(false);
    }
  });
  it("réponses attendues du cahier des charges", () => {
    expect(QUESTIONS_TRANSMISSION.map((q) => q.bonne)).toEqual([2, 1, 1]);
    expect(QUESTIONS_CLONE.map((q) => q.bonne)).toEqual([0, 1, 1, 1]);
    expect(QUESTIONS_JUMEAUX.map((q) => q.bonne)).toEqual([0, 1, 1, 1]);
    expect(QUESTIONS_LOCALISATION.map((q) => q.bonne)).toEqual([1, 0, 0, 1, 1]);
  });
});

describe("accueil", () => {
  it("quatre fiches avec les durées demandées", () => {
    expect(FICHES_SIMULATIONS.map((f) => [f.titreCourt, f.duree])).toEqual([
      ["Hérédité", "5 minutes"],
      ["Clone cellulaire", "5 minutes"],
      ["Jumeaux", "7 minutes"],
      ["Localisation", "10 minutes"],
    ]);
    for (const f of FICHES_SIMULATIONS) expect(f.miniature).toMatch(/^\/images\/svt\/terminale-d\/notion-information-genetique\/.+\.svg$/);
  });
});
