import { describe, expect, it } from "vitest";

import {
  analyserCaryotype, cellulesModele, chromosomesCaryotype, chromosomesFictifs, comptageStructure, comptagesEtape, compter, copiesDisponibles, diviser,
  effectifGroupe, ESPECES, ETATS_COMPTEUR, formuleDepuisObservations, indiceMitotique, nombreDiploideValide, nouveauDefi, paireValide, REPARTITION_MODELE,
  SCENARIOS_REPARTITION, STOCK_FILS, verifierRepartition, type PhaseCellule,
} from "@/lib/rcc/moteur";
import { QUESTIONS_RC, toutesLesQuestionsRc } from "@/lib/rcc/questions";
import { ACTIVITES_RC, contientLaboReproConforme, estLangageReproConforme, FICHES_RC, LaboReproConformeSyntaxeError, parserLaboReproConforme } from "@/lib/laboReproConforme";

describe("simulation 1 : microscope", () => {
  const cellules = cellulesModele();
  it("30 cellules, identifiants uniques, répartition 18/5/3/2/2", () => {
    expect(cellules).toHaveLength(30);
    expect(new Set(cellules.map((c) => c.id)).size).toBe(30);
    for (const p of Object.keys(REPARTITION_MODELE) as PhaseCellule[]) expect(cellules.filter((c) => c.phase === p)).toHaveLength(REPARTITION_MODELE[p]);
  });
  it("indice mitotique 12/30 = 40 %", () => {
    expect(indiceMitotique(cellules)).toEqual({ mitose: 12, total: 30, pourcentage: 40 });
  });
});

describe("simulation 2 : comptages 2n = 4", () => {
  it("table de la consigne", () => {
    expect(comptagesEtape("interphase-avant")[0]).toMatchObject({ chromosomes: 4, chromatides: 4, adn: 4 });
    for (const e of ["interphase-apres", "prophase", "metaphase"] as const) expect(comptagesEtape(e)[0]).toMatchObject({ chromosomes: 4, chromatides: 8, adn: 8 });
    expect(comptagesEtape("anaphase")).toMatchObject([{ chromosomes: 8, chromatides: 8, adn: 8 }, { chromosomes: 4, chromatides: 4, adn: 4 }]);
    expect(comptagesEtape("telophase")[0]).toMatchObject({ chromosomes: 4, chromatides: 4, adn: 4 });
    expect(comptagesEtape("cytodierese")[0]).toMatchObject({ chromosomes: 4, chromatides: 4, adn: 4 });
  });
});

describe("simulation 3 : structure", () => {
  it("états 1/1/1, 1/2/2, 2/2/2", () => {
    expect(comptageStructure("non-duplique")).toEqual({ chromosomes: 1, chromatides: 1, adn: 1 });
    expect(comptageStructure("duplique")).toEqual({ chromosomes: 1, chromatides: 2, adn: 2 });
    expect(comptageStructure("separe")).toEqual({ chromosomes: 2, chromatides: 2, adn: 2 });
  });
});

describe("simulation 4 : compteur", () => {
  it("cas de référence", () => {
    expect(compter(46, "metaphase")).toEqual({ chromosomes: 46, chromatides: 92, adn: 92 });
    expect(compter(46, "anaphase-cellule")).toEqual({ chromosomes: 92, chromatides: 92, adn: 92 });
    expect(compter(46, "anaphase-pole").chromosomes).toBe(46);
    expect(compter(16, "metaphase")).toMatchObject({ chromosomes: 16, chromatides: 32 });
    expect(compter(12, "metaphase")).toMatchObject({ chromosomes: 12, chromatides: 24 });
  });
  it("tous les états pour toutes les espèces suivent les formules N / 2N", () => {
    for (const e of ESPECES) {
      for (const s of ETATS_COMPTEUR) {
        const r = compter(e.n2, s.id);
        expect(r.adn).toBe(r.chromatides);
        expect([e.n2, 2 * e.n2]).toContain(r.chromosomes);
      }
    }
  });
  it("nombre diploïde personnalisé : pair, 2 à 100", () => {
    expect([2, 4, 100, 46].every(nombreDiploideValide)).toBe(true);
    expect([0, 1, 3, 101, 102, -4, 4.5, NaN].some(nombreDiploideValide)).toBe(false);
    expect(() => compter(7, "avant")).toThrow(RangeError);
  });
  it("défi aléatoire valide", () => {
    for (let i = 0; i < 50; i++) {
      const d = nouveauDefi();
      expect(nombreDiploideValide(d.n)).toBe(true);
    }
    expect(nouveauDefi(() => 0.999999).n).toBe(78);
  });
});

describe("simulation 5 : caryotype", () => {
  it("niveau 1 : trois paires, 2n = 6, n = 3", () => {
    const c = chromosomesFictifs();
    expect(c).toHaveLength(6);
    expect(new Set(c.map((x) => x.type)).size).toBe(3);
    expect(paireValide(c[0], c[1])).toBe(true);
    expect(paireValide(c[0], c[2])).toBe(false);
    expect(paireValide(c[0], c[0])).toBe(false);
  });
  it("quatre caryotypes : totaux, sexuels, chromosomes 21, formule", () => {
    expect(analyserCaryotype("46,XX")).toMatchObject({ total: 46, sexuels: "XX", nb21: 2, trisomie21: false });
    expect(analyserCaryotype("46,XY")).toMatchObject({ total: 46, sexuels: "XY", nb21: 2 });
    expect(analyserCaryotype("47,XX,+21")).toMatchObject({ total: 47, sexuels: "XX", nb21: 3, trisomie21: true });
    expect(analyserCaryotype("47,XY,+21")).toMatchObject({ total: 47, sexuels: "XY", nb21: 3, trisomie21: true });
    for (const c of ["46,XX", "46,XY", "47,XX,+21", "47,XY,+21"] as const) {
      const a = analyserCaryotype(c);
      expect(chromosomesCaryotype(c)).toHaveLength(a.total);
      expect(formuleDepuisObservations(a.total, a.sexuels, a.nb21)).toBe(c);
    }
    expect(effectifGroupe("47,XY,+21", "21")).toBe(3);
    expect(effectifGroupe("46,XY", "Y")).toBe(1);
    expect(effectifGroupe("46,XX", "X")).toBe(2);
  });
});

describe("simulation 6 : reproduction conforme", () => {
  const [conf, egal, diff] = SCENARIOS_REPARTITION.map((s) => verifierRepartition({ lot1: s.lot1, lot2: s.lot2 }));
  it("situation conforme", () => {
    expect(conf).toMatchObject({ conforme: true, nombreConserve: true, informationConservee: true });
  });
  it("incorrecte à nombre égal : nombre conservé, information non, a′ absent du lot 1 et a absent du lot 2", () => {
    expect(egal).toMatchObject({ nombreConserve: true, informationConservee: false, conforme: false, manquants1: ["A2"], manquants2: ["A1"] });
  });
  it("incorrecte à nombres différents", () => {
    expect(diff).toMatchObject({ nombreConserve: false, informationConservee: false, conforme: false });
  });
  it("le stock ne permet ni création ni perte", () => {
    expect(STOCK_FILS).toHaveLength(8);
    expect(copiesDisponibles({ lot1: ["A1"], lot2: ["A1"] }, "A1")).toBe(0);
    expect(copiesDisponibles({ lot1: [], lot2: [] }, "B2")).toBe(2);
  });
  it("divisions : exemples de contrôle", () => {
    expect(diviser(1, 4, 4)).toMatchObject({ cellulesFinales: 16, evenements: 15 });
    expect(diviser(3, 3, 46)).toEqual({ cellulesFinales: 24, evenements: 21, chromosomesPopulation: 1104 });
    expect(diviser(5, 3, 46)).toEqual({ cellulesFinales: 40, evenements: 35, chromosomesPopulation: 1840 });
    expect(diviser(2, 3, 4).cellulesFinales).toBe(16);
    expect(diviser(4, 0, 8)).toMatchObject({ cellulesFinales: 4, evenements: 0 });
    expect(() => diviser(0, 1, 4)).toThrow();
    expect(() => diviser(11, 1, 4)).toThrow();
    expect(() => diviser(1, 7, 4)).toThrow();
  });
});

describe("questions et syntaxe", () => {
  it("dix-huit questions, trois par activité, bonne réponse valide", () => {
    expect(toutesLesQuestionsRc()).toHaveLength(18);
    for (const a of ACTIVITES_RC) expect(QUESTIONS_RC[a]).toHaveLength(3);
    for (const q of toutesLesQuestionsRc()) {
      expect(q.options).toHaveLength(4);
      expect(q.retours).toHaveLength(4);
      expect(q.retours.every((r) => typeof r === "string" && r.length > 0)).toBe(true);
      expect(q.bonne).toBeGreaterThanOrEqual(0);
      expect(q.bonne).toBeLessThan(4);
    }
    expect(new Set(toutesLesQuestionsRc().map((q) => q.id)).size).toBe(18);
  });
  it("parseur du bloc", () => {
    expect(parserLaboReproConforme("activite: accueil").activite).toBe("accueil");
    expect(parserLaboReproConforme("").activite).toBe("accueil");
    expect(parserLaboReproConforme("activite: caryotype").activite).toBe("caryotype");
    expect(() => parserLaboReproConforme("activite: x")).toThrow(LaboReproConformeSyntaxeError);
    expect(() => parserLaboReproConforme("foo: bar")).toThrow(LaboReproConformeSyntaxeError);
    expect(estLangageReproConforme("labo-reproduction-conforme")).toBe(true);
    expect(contientLaboReproConforme("a\n```labo-reproduction-conforme\nactivite: accueil\n```")).toBe(true);
    expect(FICHES_RC.map((f) => f.titreCourt)).toEqual(["Microscope", "Mitose", "ADN et chromosomes", "Compteur", "Caryotype", "Reproduction conforme"]);
  });
});

import { etatAnimation, NB_ETAPES } from "@/lib/rcc/animation";

describe("animation 2n = 4", () => {
  it("huit chromatides à toute étape, quatre par pôle en fin d'anaphase", () => {
    for (let p = 0; p <= NB_ETAPES - 1; p += 0.25) expect(etatAnimation(p).chromatides).toHaveLength(8);
    const a = etatAnimation(4).chromatides;
    const gauche = a.filter((c) => c.x < 300).map((c) => c.id).sort();
    const droite = a.filter((c) => c.x > 300).map((c) => c.id).sort();
    expect(gauche).toEqual(["A1", "A2", "B1", "B2"]);
    expect(droite).toEqual(["A1", "A2", "B1", "B2"]);
  });
  it("métaphase : les huit chromatides sont sur l'équateur, appariées par chromosome", () => {
    const m = etatAnimation(3).chromatides;
    expect(m.every((c) => Math.abs(c.x - 300) <= 5)).toBe(true);
  });
});

import { formeGroupe } from "@/lib/rcc/moteur";

describe("formes fictives des groupes", () => {
  it("longueurs décroissantes, formes distinctes entre groupes", () => {
    const L = Array.from({ length: 22 }, (_, i) => formeGroupe(String(i + 1)).longueur);
    for (let i = 1; i < 22; i++) expect(L[i]).toBeLessThan(L[i - 1]);
    const signatures = new Set(Array.from({ length: 22 }, (_, i) => JSON.stringify(formeGroupe(String(i + 1)))));
    expect(signatures.size).toBe(22);
    expect(formeGroupe("Y").longueur).toBeLessThan(formeGroupe("X").longueur);
    for (const g of [...Array.from({ length: 22 }, (_, i) => String(i + 1)), "X", "Y"]) {
      const f = formeGroupe(g);
      expect(f.centromere).toBeGreaterThan(0);
      expect(f.centromere).toBeLessThan(1);
      expect(Number.isFinite(f.longueur)).toBe(true);
      expect(f.bandes.every((b) => b > 0 && b < 1)).toBe(true);
    }
    expect([13, 14, 15, 21, 22].every((g) => formeGroupe(String(g)).centromere <= 0.15)).toBe(true);
  });
});

import { assignationDepuisLots, assignationInitiale, deplacerJeton, JETONS_FILS, lotsDepuisAssignation } from "@/lib/rcc/moteur";

describe("assignation des chromosomes fils", () => {
  it("huit jetons, déplacement sans création ni perte", () => {
    expect(JETONS_FILS).toHaveLength(8);
    let a = assignationInitiale();
    a = deplacerJeton(a, "A1#1", "lot1");
    a = deplacerJeton(a, "A1#1", "lot2");
    a = deplacerJeton(a, "inconnu#9", "lot1");
    expect(Object.keys(a)).toHaveLength(8);
    expect(lotsDepuisAssignation(a)).toEqual({ lot1: [], lot2: ["A1"] });
  });
  it("les scénarios se chargent et sont jugés comme attendu", () => {
    for (const s of SCENARIOS_REPARTITION) {
      const a = assignationDepuisLots(s.lot1, s.lot2);
      expect(Object.keys(a)).toHaveLength(8);
      const v = verifierRepartition(lotsDepuisAssignation(a));
      expect(v.conforme).toBe(s.id === "conforme");
      expect(v.nonPlaces).toBe(0);
    }
  });
});
