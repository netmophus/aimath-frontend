import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import type { Root } from "mdast";

import {
  COMPLEMENT,
  FRAGMENT_DIX,
  FRAGMENT_PAR_DEFAUT,
  comptageBases,
  complementaireAligne,
  complementaireSensConventionnel,
  genererFragment,
  inverser,
  positionIndice,
  resumeFragment,
  verifierBrin,
  type Base,
} from "@/lib/adn/sequences";
import {
  bornesLiaisons,
  compositionFragment,
  formaterNombre,
  lireEntier,
  proportionsDepuisGC,
  resoudreProblemeInverse,
  verdictCoherence,
  verifierProposition,
} from "@/lib/adn/chargaff";
import {
  CONSTRUCTION_VIDE,
  DEFIS,
  MESSAGE_INHABITUEL,
  basculerBase,
  basculerPhosphate,
  basculerSucre,
  classer,
  verifierDefi,
} from "@/lib/adn/nucleotides";
import {
  conclusionDebloquee,
  previsionBrachetJuste,
  previsionJuste,
  resultatBrachet,
  resultatFeulgen,
  TRAITEMENTS,
} from "@/lib/adn/colorations";
import {
  DIFFERENCE_ATTENDUE,
  RAPPORT_ATTENDU,
  bilanHypotheses,
  differenceProportions,
  previsionGriffithJuste,
  rapportProportions,
  SITUATIONS_GRIFFITH,
} from "@/lib/adn/experiences";
import { ANCRES, STRUCTURES, VUES, estVisible, projeter as projeterNoyau, zonesCategorie } from "@/lib/adn/noyau";
import { ANGLE_PAIRE, DECALAGE_BRINS, PAS_AXIAL, positionPaire, pointBrin, projeter, squelette, torsion } from "@/lib/adn/helice";
import { QUESTIONS, bilanQuiz, estBonneReponse, toutesLesQuestions } from "@/lib/adn/questions";
import { ACTIVITES_ADN, FICHES_ACTIVITES, LaboAdnSyntaxeError, contientLaboAdn, estLangageAdn, parserLaboAdn } from "@/lib/laboAdn";
import { remarkLaboAdn } from "@/lib/remarkLaboAdn";

describe("séquences : complémentarité et orientation", () => {
  it("complémentaire alignée du fragment par défaut", () => {
    expect(complementaireAligne(FRAGMENT_PAR_DEFAUT)).toBe("TCAGCTAG");
  });
  it("complémentaire réécrite en 5′→3′", () => {
    expect(complementaireSensConventionnel(FRAGMENT_PAR_DEFAUT)).toBe("GATCGACT");
    expect(inverser("TCAGCTAG")).toBe("GATCGACT");
  });
  it("fragment de dix paires", () => {
    expect(FRAGMENT_DIX).toBe("ATGCGTACAT");
    expect(complementaireAligne(FRAGMENT_DIX)).toBe("TACGCATGTA");
  });
  it("la double complémentation redonne la séquence initiale", () => {
    for (const s of ["AGTCGATC", "ATGCGTACAT", "GGGGCCCC", "A"]) {
      expect(complementaireAligne(complementaireAligne(s))).toBe(s);
      expect(complementaireSensConventionnel(complementaireSensConventionnel(s))).toBe(s);
    }
  });
  it("les deux brins sont antiparallèles : lire le complémentaire de 5′→3′ revient à inverser l'aligné", () => {
    const s = FRAGMENT_PAR_DEFAUT;
    const aligne = complementaireAligne(s); // lu de 3′ à 5′
    expect([...aligne].reverse().join("")).toBe(complementaireSensConventionnel(s));
  });
  it("refuse les séquences invalides", () => {
    expect(() => complementaireAligne("AGUC")).toThrow(RangeError);
    expect(() => complementaireAligne("")).toThrow(RangeError);
    expect(() => comptageBases("agtc")).toThrow(RangeError);
  });
  it("comptage et résumé : 8 paires, 4 A-T, 4 G-C, 16 nucléotides, 20 liaisons H", () => {
    expect(comptageBases(FRAGMENT_PAR_DEFAUT)).toEqual({ A: 2, T: 2, G: 2, C: 2 });
    expect(resumeFragment(FRAGMENT_PAR_DEFAUT)).toEqual({ paires: 8, pairesAT: 4, pairesGC: 4, nucleotides: 16, liaisonsH: 20 });
  });
  it("résumé du fragment de dix paires", () => {
    const r = resumeFragment(FRAGMENT_DIX);
    expect(r.paires).toBe(10);
    expect(r.pairesAT + r.pairesGC).toBe(10);
    expect(r.liaisonsH).toBe(2 * r.pairesAT + 3 * r.pairesGC);
    expect(r.nucleotides).toBe(20);
  });
});

describe("séquences : contrôle du brin saisi", () => {
  const juste = [...complementaireAligne(FRAGMENT_PAR_DEFAUT)] as Base[];
  it("réussite quand toutes les positions sont complémentaires", () => {
    const b = verifierBrin(FRAGMENT_PAR_DEFAUT, juste);
    expect(b.reussi).toBe(true);
    expect(b.erreurs).toBe(0);
  });
  it("signale les erreurs et les positions vides sans donner la solution", () => {
    const saisie: Array<Base | null> = [...juste];
    saisie[2] = "A"; // faux (attendu A ? brin 1 en 2 = T → complément A) : on force une erreur nette
    saisie[2] = "G";
    saisie[5] = null;
    const b = verifierBrin(FRAGMENT_PAR_DEFAUT, saisie);
    expect(b.reussi).toBe(false);
    expect(b.etats[2]).toBe("erreur");
    expect(b.etats[5]).toBe("vide");
    expect(b.erreurs).toBe(1);
    expect(b.vides).toBe(1);
    expect(JSON.stringify(b)).not.toContain("TCAGCTAG");
  });
  it("l'indice ne désigne qu'une seule position (la première à corriger)", () => {
    const saisie: Array<Base | null> = [...juste];
    saisie[3] = null;
    saisie[6] = "G";
    expect(positionIndice(FRAGMENT_PAR_DEFAUT, saisie)).toBe(3);
    expect(positionIndice(FRAGMENT_PAR_DEFAUT, juste)).toBeNull();
  });
  it("génération locale : taille respectée, bases valides, au moins une paire A-T et G-C", () => {
    const suite = [0, 0.1, 0.3, 0.6, 0.99];
    for (const n of [6, 8, 10, 12, 20]) {
      let k = 0;
      const s = genererFragment(n, () => suite[k++ % suite.length]);
      expect(s).toHaveLength(n);
      const c = comptageBases(s);
      expect(c.A + c.T).toBeGreaterThan(0);
      expect(c.G + c.C).toBeGreaterThan(0);
      const r = resumeFragment(s);
      expect(r.liaisonsH).toBe(2 * r.pairesAT + 3 * r.pairesGC);
    }
    // cas dégénéré : alea constant -> uniquement des A -> une paire G-C est imposée
    const s = genererFragment(6, () => 0);
    expect(comptageBases(s).G + comptageBases(s).C).toBeGreaterThan(0);
    expect(() => genererFragment(1, Math.random)).toThrow(RangeError);
    expect(() => genererFragment(21, Math.random)).toThrow(RangeError);
  });
  it("COMPLEMENT : A-T et G-C", () => {
    expect(COMPLEMENT).toEqual({ A: "T", T: "A", G: "C", C: "G" });
  });
});

describe("Chargaff : proportions théoriques", () => {
  it("GC = 40 % -> A = T = 30 %, G = C = 20 %", () => {
    expect(proportionsDepuisGC(40)).toMatchObject({ A: 30, T: 30, G: 20, C: 20, purines: 50, pyrimidines: 50 });
  });
  it("cas limites 0 % et 100 %", () => {
    expect(proportionsDepuisGC(0)).toMatchObject({ A: 50, T: 50, G: 0, C: 0 });
    expect(proportionsDepuisGC(100)).toMatchObject({ A: 0, T: 0, G: 50, C: 50 });
  });
  it("somme à 100 % pour tout GC entier", () => {
    for (let gc = 0; gc <= 100; gc += 1) {
      const p = proportionsDepuisGC(gc);
      expect(p.A + p.T + p.G + p.C).toBe(100);
    }
  });
  it("refuse les valeurs hors domaine", () => {
    expect(() => proportionsDepuisGC(-1)).toThrow(RangeError);
    expect(() => proportionsDepuisGC(101)).toThrow(RangeError);
    expect(() => proportionsDepuisGC(Number.NaN)).toThrow(RangeError);
  });
});

describe("Chargaff : composition d'un fragment", () => {
  it("valeurs initiales : 800 paires, 320 G-C", () => {
    expect(compositionFragment(800, 320)).toMatchObject({
      pairesAT: 480,
      pairesGC: 320,
      nucleotides: 1600,
      A: 480,
      T: 480,
      G: 320,
      C: 320,
      pctA: 30,
      pctG: 20,
      pctGC: 40,
      liaisonsH: 1920,
      longueurNm: 272,
      tours: 80,
    });
  });
  it("relations générales sur des couples variés", () => {
    for (const [npb, ngc] of [[1, 0], [1, 1], [10, 3], [999, 500], [100000, 50000]] as const) {
      const c = compositionFragment(npb, ngc);
      expect(c.nucleotides).toBe(2 * npb);
      expect(c.pairesAT + c.pairesGC).toBe(npb);
      expect(c.liaisonsH).toBe(2 * c.pairesAT + 3 * c.pairesGC);
      expect(c.pctA + c.pctT + c.pctG + c.pctC).toBeCloseTo(100, 9);
      expect(c.A + c.T + c.G + c.C).toBe(c.nucleotides);
    }
  });
  it("ADN uniquement A-T et uniquement G-C", () => {
    expect(compositionFragment(100, 0)).toMatchObject({ pairesAT: 100, liaisonsH: 200, pctGC: 0 });
    expect(compositionFragment(100, 100)).toMatchObject({ pairesGC: 100, liaisonsH: 300, pctGC: 100 });
  });
  it("refuse G-C > total, valeurs négatives, non entières, nulles, extrêmes", () => {
    expect(() => compositionFragment(10, 11)).toThrow(RangeError);
    expect(() => compositionFragment(10, -1)).toThrow(RangeError);
    expect(() => compositionFragment(10.5, 2)).toThrow(RangeError);
    expect(() => compositionFragment(0, 0)).toThrow(RangeError);
    expect(() => compositionFragment(100001, 0)).toThrow(RangeError);
    expect(() => compositionFragment(Number.NaN, 0)).toThrow(RangeError);
    expect(() => compositionFragment(Number.POSITIVE_INFINITY, 0)).toThrow(RangeError);
  });
  it("aucune valeur NaN ni Infinity sur tout le domaine échantillonné", () => {
    for (const npb of [1, 2, 7, 800, 100000]) {
      for (const ngc of [0, 1, Math.floor(npb / 2), npb]) {
        const c = compositionFragment(npb, Math.min(ngc, npb));
        for (const v of Object.values(c)) expect(Number.isFinite(v)).toBe(true);
      }
    }
  });
});

describe("Chargaff : problème inverse et cohérence", () => {
  it("exemple 1000 paires, 2450 liaisons", () => {
    const r = resoudreProblemeInverse(1000, 2450);
    expect(r.coherent).toBe(true);
    if (r.coherent) {
      expect(r.pairesAT).toBe(550);
      expect(r.pairesGC).toBe(450);
      expect(r.composition).toMatchObject({ nucleotides: 2000, A: 550, G: 450, pctA: 27.5, pctG: 22.5, pctGC: 45, longueurNm: 340, tours: 100 });
    }
  });
  it("relations nGC = NH − 2Npb, nAT = 3Npb − NH et système de deux équations", () => {
    for (const [npb, nh] of [[10, 25], [1000, 2000], [1000, 3000], [200, 500]] as const) {
      const r = resoudreProblemeInverse(npb, nh);
      expect(r.coherent).toBe(true);
      if (r.coherent) {
        expect(r.pairesGC).toBe(nh - 2 * npb);
        expect(r.pairesAT).toBe(3 * npb - nh);
        expect(r.pairesAT + r.pairesGC).toBe(npb);
        expect(2 * r.pairesAT + 3 * r.pairesGC).toBe(nh);
      }
    }
  });
  it("données incompatibles : 3100 liaisons pour 1000 paires, et moins que le minimum", () => {
    expect(bornesLiaisons(1000)).toEqual({ min: 2000, max: 3000 });
    const sup = resoudreProblemeInverse(1000, 3100);
    expect(sup).toEqual({ coherent: false, verdict: "sur-maximum", bornes: { min: 2000, max: 3000 } });
    expect(JSON.stringify(sup)).not.toContain("-100");
    expect(resoudreProblemeInverse(1000, 1999)).toMatchObject({ coherent: false, verdict: "sous-minimum" });
    expect(verdictCoherence(1000, 2000)).toBe("compatible");
    expect(verdictCoherence(1000, 3000)).toBe("compatible");
  });
  it("200 paires et 500 liaisons : 100 paires G-C (question 3)", () => {
    const r = resoudreProblemeInverse(200, 500);
    expect(r.coherent && r.pairesGC).toBe(100);
  });
  it("vérification de la proposition de l'élève", () => {
    expect(verifierProposition(1000, 2450, 550, 450)).toEqual({ somme: true, liaisons: true, exact: true });
    expect(verifierProposition(1000, 2450, 500, 500)).toEqual({ somme: true, liaisons: false, exact: false });
    expect(verifierProposition(1000, 3100, 600, 400)).toMatchObject({ exact: false });
  });
  it("entrées invalides refusées par la fonction pure", () => {
    expect(() => resoudreProblemeInverse(0, 10)).toThrow(RangeError);
    expect(() => resoudreProblemeInverse(10, -5)).toThrow(RangeError);
    expect(() => resoudreProblemeInverse(10.5, 20)).toThrow(RangeError);
  });
});

describe("saisies numériques", () => {
  it("accepte les entiers", () => {
    expect(lireEntier("1000", 1, 100000, "Paires")).toEqual({ ok: true, valeur: 1000 });
    expect(lireEntier(" 25 ", 0, 100, "x")).toEqual({ ok: true, valeur: 25 });
    expect(lireEntier("10,0", 0, 100, "x")).toEqual({ ok: true, valeur: 10 });
  });
  it("signale champ vide, négatif, non entier, texte, trop petit et trop grand", () => {
    for (const [t, motif] of [["", "vide"], ["-5", "négative"], ["12,5", "entier"], ["3.2", "entier"], ["abc", "entier"], ["1e3", "entier"], ["0", "minimale"], ["999999", "maximale"]] as const) {
      const r = lireEntier(t, 1, 100000, "Champ");
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.message).toContain(motif);
    }
  });
  it("valeur extrême : jamais NaN", () => {
    const r = lireEntier("9".repeat(30), 1, 100000, "Champ");
    expect(r.ok).toBe(false);
  });
  it("formatage français", () => {
    expect(formaterNombre(27.5)).toBe("27,5");
    expect(formaterNombre(30)).toBe("30");
    expect(formaterNombre(Number.NaN)).toBe("—");
  });
});

describe("nucléotides : combinaisons du modèle scolaire", () => {
  const c = (sucre: "desoxyribose" | "ribose" | null, base: "A" | "T" | "G" | "C" | "U" | null, phosphate: boolean) => classer({ sucre, base, phosphate });
  it("vide et incomplets", () => {
    expect(classer(CONSTRUCTION_VIDE).categorie).toBe("vide");
    expect(c("desoxyribose", null, false).categorie).toBe("incomplet");
    expect(c(null, "A", false).categorie).toBe("incomplet");
    expect(c(null, null, true).categorie).toBe("incomplet");
    expect(c("desoxyribose", null, true).detail).toContain("base azotée");
    expect(c(null, "A", true).detail).toContain("un sucre");
  });
  it("nucléoside sans phosphate ; terme « désoxyribonucléoside » seulement avec désoxyribose et base de l'ADN", () => {
    expect(c("desoxyribose", "A", false)).toMatchObject({ categorie: "nucleoside", titre: "Nucléoside", detail: "Désoxyribonucléoside" });
    expect(c("ribose", "U", false)).toMatchObject({ categorie: "nucleoside", detail: "Ribonucléoside" });
    expect(c(null, "A", false).detail).not.toContain("Désoxyribonucléoside");
    expect(c("desoxyribose", "U", false).detail).toBe(MESSAGE_INHABITUEL);
  });
  it("nucléotides de l'ADN : désoxyribose + phosphate + A/T/G/C", () => {
    expect(c("desoxyribose", "A", true)).toMatchObject({ categorie: "nucleotide-adn", titre: "Nucléotide de l'ADN", detail: "Nucléotide à adénine" });
    expect(c("desoxyribose", "T", true).detail).toBe("Nucléotide à thymine");
    expect(c("desoxyribose", "G", true).detail).toBe("Nucléotide à guanine");
    expect(c("desoxyribose", "C", true).detail).toBe("Nucléotide à cytosine");
  });
  it("nucléotides de l'ARN : ribose + phosphate + A/U/G/C", () => {
    for (const b of ["A", "U", "G", "C"] as const) expect(c("ribose", b, true).categorie).toBe("nucleotide-arn");
    expect(c("ribose", "U", true).detail).toBe("Nucléotide à uracile");
  });
  it("combinaisons inhabituelles : message neutre, jamais « impossible »", () => {
    for (const [s, b] of [["desoxyribose", "U"], ["ribose", "T"]] as const) {
      const r = c(s, b, true);
      expect(r.categorie).toBe("combinaison-inhabituelle");
      expect(r.detail).toBe("Cette combinaison ne correspond pas aux nucléotides habituels attendus dans le modèle scolaire sélectionné.");
      expect(`${r.titre} ${r.detail}`.toLowerCase()).not.toContain("impossible");
    }
  });
  it("sélection : remplacer, retirer et rebasculer", () => {
    let k = basculerSucre(CONSTRUCTION_VIDE, "desoxyribose");
    k = basculerSucre(k, "ribose");
    expect(k.sucre).toBe("ribose");
    k = basculerSucre(k, "ribose");
    expect(k.sucre).toBeNull();
    k = basculerBase(basculerBase(k, "A"), "C");
    expect(k.base).toBe("C");
    expect(basculerPhosphate(basculerPhosphate(k)).phosphate).toBe(false);
  });
  it("défis : exigent la construction effective", () => {
    expect(DEFIS).toHaveLength(4);
    expect(verifierDefi(1, { sucre: "desoxyribose", base: "A", phosphate: false })).toBe(true);
    expect(verifierDefi(1, { sucre: "desoxyribose", base: "A", phosphate: true })).toBe(false);
    expect(verifierDefi(2, { sucre: "desoxyribose", base: "A", phosphate: true })).toBe(true);
    expect(verifierDefi(2, { sucre: "ribose", base: "A", phosphate: true })).toBe(false);
    expect(verifierDefi(3, { sucre: "desoxyribose", base: "C", phosphate: true })).toBe(true);
    expect(verifierDefi(4, { sucre: "ribose", base: "U", phosphate: true })).toBe(true);
    expect(verifierDefi(4, { sucre: "desoxyribose", base: "U", phosphate: true })).toBe(false);
    expect(verifierDefi(4, CONSTRUCTION_VIDE)).toBe(false);
    expect(() => verifierDefi(9 as never, CONSTRUCTION_VIDE)).toThrow(RangeError);
  });
});

describe("colorations : états des six situations", () => {
  it("Feulgen : témoin magenta, DNase diminué, RNase conservé", () => {
    expect(resultatFeulgen("aucun").chromatine).toMatchObject({ etat: "present", texte: "Magenta" });
    expect(resultatFeulgen("dnase").chromatine).toMatchObject({ etat: "diminue", texte: "Fortement diminué ou absent" });
    expect(resultatFeulgen("rnase").chromatine).toMatchObject({ etat: "present", texte: "Magenta conservé" });
  });
  it("Brachet : tableau des résultats attendus", () => {
    const t = resultatBrachet("aucun");
    expect([t.chromatine.etat, t.nucleole.etat, t.cytoplasme.etat]).toEqual(["present", "present", "present"]);
    const r = resultatBrachet("rnase");
    expect([r.chromatine.etat, r.nucleole.etat, r.cytoplasme.etat]).toEqual(["present", "diminue", "diminue"]);
    const d = resultatBrachet("dnase");
    expect([d.chromatine.etat, d.nucleole.etat, d.cytoplasme.etat]).toEqual(["diminue", "present", "present"]);
    expect(d.nucleole.texte).toContain("pouvant être conservé");
  });
  it("aucune mesure quantitative inventée (pas de pourcentage, d'unité ni de durée dans les textes)", () => {
    for (const t of TRAITEMENTS) {
      const textes = [resultatFeulgen(t).chromatine.texte, ...Object.values(resultatBrachet(t)).map((o) => o.texte)].join(" ");
      expect(textes).not.toMatch(/\d/);
    }
  });
  it("prévisions", () => {
    expect(previsionJuste("present", "aucun")).toBe(true);
    expect(previsionJuste("diminue", "aucun")).toBe(false);
    expect(previsionJuste("diminue", "dnase")).toBe(true);
    expect(previsionJuste("inconnu", "dnase")).toBeNull();
    expect(previsionBrachetJuste("present", "diminue", "rnase")).toEqual({ vert: true, rouge: true });
    expect(previsionBrachetJuste("diminue", "present", "rnase")).toEqual({ vert: false, rouge: false });
    expect(previsionBrachetJuste("inconnu", "inconnu", "dnase")).toEqual({ vert: null, rouge: null });
  });
  it("la conclusion exige les trois traitements", () => {
    expect(conclusionDebloquee([])).toBe(false);
    expect(conclusionDebloquee(["aucun", "dnase"])).toBe(false);
    expect(conclusionDebloquee(["rnase", "aucun", "dnase"])).toBe(true);
  });
});

describe("expériences historiques", () => {
  it("Griffith : quatre situations", () => {
    expect(SITUATIONS_GRIFFITH.map((s) => s.issue)).toEqual(["mort", "survie", "survie", "mort"]);
    expect(SITUATIONS_GRIFFITH.filter((s) => s.recupereS).map((s) => s.id)).toEqual(["S-vivantes", "R-S-tuees"]);
    expect(previsionGriffithJuste("R-S-tuees", "mort")).toBe(true);
    expect(previsionGriffithJuste("S-tuees", "mort")).toBe(false);
    expect(() => previsionGriffithJuste("X" as never, "mort")).toThrow(RangeError);
  });
  it("Avery : bilan des hypothèses", () => {
    expect(bilanHypotheses({ H1: "incompatible", H2: "incompatible", H3: "compatible" }).tousExacts).toBe(true);
    expect(bilanHypotheses({ H1: "compatible", H2: "inconnu", H3: "compatible" })).toMatchObject({ exacts: 1, faux: 1, nonEvalues: 1, tousExacts: false });
  });
  it("Hershey et Chase : 75 − 15 = 60 points de pourcentage et rapport 5", () => {
    expect(differenceProportions(75, 15)).toBe(60);
    expect(rapportProportions(75, 15)).toBe(5);
    expect(DIFFERENCE_ATTENDUE).toBe(60);
    expect(RAPPORT_ATTENDU).toBe(5);
    expect(() => rapportProportions(75, 0)).toThrow(RangeError);
  });
});

describe("explorateur du noyau", () => {
  it("cinq structures avec repères 1 à 5 distincts", () => {
    expect(STRUCTURES).toHaveLength(5);
  });
  it("mise en évidence par catégorie, selon la vue", () => {
    expect(zonesCategorie("adn", "noyau")).toEqual(["chromatine"]);
    expect(zonesCategorie("adn", "cellule")).toEqual(["chromatine", "mitochondries"]);
    expect(zonesCategorie("arn", "noyau")).toEqual(["nucleole", "nucleoplasme"]);
    expect(zonesCategorie("arn", "cellule")).toEqual(expect.arrayContaining(["nucleole", "nucleoplasme", "cytoplasme", "mitochondries"]));
    expect(zonesCategorie("lipides", "noyau")).toEqual(["enveloppe"]);
    expect(zonesCategorie("lipides", "cellule")).toContain("membrane-plasmique");
    expect(zonesCategorie("proteines", "noyau").length).toBeGreaterThan(3);
    expect(zonesCategorie("toutes", "cellule").length).toBeGreaterThan(zonesCategorie("toutes", "noyau").length);
  });
  it("la projection et la visibilité sont cohérentes ; les cinq repères sont visibles en mode « reconnaître »", () => {
    expect(projeterNoyau(VUES.cellule, 200, 150)).toEqual({ x: 200, y: 150 });
    for (const id of STRUCTURES) {
      const a = ANCRES[id];
      expect(estVisible(VUES.reconnaissance, a.x, a.y)).toBe(true);
    }
  });
  it("les repères visibles ne se chevauchent pas (≥ 30 unités d'écran)", () => {
    const pts = STRUCTURES.map((id) => projeterNoyau(VUES.reconnaissance, ANCRES[id].x, ANCRES[id].y));
    for (let i = 0; i < pts.length; i += 1) for (let j = i + 1; j < pts.length; j += 1) expect(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)).toBeGreaterThan(30);
  });
});

describe("double hélice : géométrie", () => {
  it("l'hélice est droite (torsion positive) et la phase avance de 36° par paire", () => {
    expect(torsion()).toBeGreaterThan(0);
    expect(ANGLE_PAIRE).toBeCloseTo(Math.PI / 5, 12);
  });
  it("vérification numérique indépendante du sens : au premier plan, le brin monte vers la droite", () => {
    // brin parcouru avec y croissant ; on cherche des points avec z > 0 (face à l'observateur) et on mesure dx/dy.
    let n = 0;
    for (let t = 0; t < 2 * Math.PI; t += 0.05) {
      const p = pointBrin(t, (PAS_AXIAL * t) / ANGLE_PAIRE);
      const q = pointBrin(t + 0.001, (PAS_AXIAL * (t + 0.001)) / ANGLE_PAIRE);
      if (p.z > 0.2) {
        expect(q.x - p.x).toBeGreaterThan(0); // dx/dy > 0 : « / »
        n += 1;
      }
    }
    expect(n).toBeGreaterThan(10);
  });
  it("une paire de bases se trouve à 0,34 nm de la suivante et dix paires font un tour de 3,4 nm", () => {
    const a = positionPaire(0, 11);
    const b = positionPaire(1, 11);
    expect(a.y - b.y).toBeCloseTo(0.34, 12);
    const bas = positionPaire(10, 11);
    expect(a.y - bas.y).toBeCloseTo(3.4, 12);
    expect(a.t - bas.t).toBeCloseTo(2 * Math.PI, 12);
    expect(a.brin1.x).toBeCloseTo(bas.brin1.x, 9);
    expect(a.brin1.z).toBeCloseTo(bas.brin1.z, 9);
  });
  it("le rayon est de 1 nm (diamètre 2 nm) et les deux brins sont décalés de 150° à la même hauteur", () => {
    const p = positionPaire(3, 10);
    expect(Math.hypot(p.brin1.x, p.brin1.z)).toBeCloseTo(1, 12);
    expect(Math.hypot(p.brin2.x, p.brin2.z)).toBeCloseTo(1, 12);
    expect(p.brin1.y).toBe(p.brin2.y);
    expect(DECALAGE_BRINS).toBeCloseTo((150 * Math.PI) / 180, 12);
  });
  it("le fragment de huit paires ne fait pas un tour complet", () => {
    expect(8 * 36).toBe(288);
    expect(8 * ANGLE_PAIRE).toBeLessThan(2 * Math.PI);
  });
  it("les squelettes passent exactement par les paires de bases", () => {
    const n = 9;
    const sq1 = squelette(n, 1, 8);
    const sq2 = squelette(n, 2, 8);
    expect(sq1).toHaveLength((n - 1) * 8 + 1);
    for (let i = 0; i < n; i += 1) {
      const p = positionPaire(i, n);
      expect(sq1[i * 8].x).toBeCloseTo(p.brin1.x, 9);
      expect(sq1[i * 8].z).toBeCloseTo(p.brin1.z, 9);
      expect(sq2[i * 8].y).toBeCloseTo(p.brin2.y, 9);
      expect(sq2[i * 8].x).toBeCloseTo(p.brin2.x, 9);
    }
  });
  it("projection : lacet de 0 puis 2π donne la même image ; le zoom agrandit", () => {
    const p = { x: 0.7, y: 1.1, z: -0.4 };
    const a = projeter(p, { lacet: 0, tangage: 0.3 }, 1, { x: 100, y: 100 }, 50);
    const b = projeter(p, { lacet: 2 * Math.PI, tangage: 0.3 }, 1, { x: 100, y: 100 }, 50);
    expect(b.x).toBeCloseTo(a.x, 9);
    expect(b.y).toBeCloseTo(a.y, 9);
    const z = projeter(p, { lacet: 0, tangage: 0.3 }, 2, { x: 100, y: 100 }, 50);
    expect(Math.abs(z.x - 100)).toBeCloseTo(2 * Math.abs(a.x - 100), 9);
  });
  it("antiparallélisme : le brin 2 se lit de bas en haut en 5′→3′ ; la séquence reste la même dans les vues plane et spatiale", () => {
    const s = FRAGMENT_PAR_DEFAUT;
    const comp = complementaireAligne(s);
    // vue plane : brin 1 de gauche à droite (5′→3′) = indice croissant, brin 2 aligné de 3′ à 5′ ; vue spatiale : indice 0 au sommet
    const hauteurs = [...s].map((_, i) => positionPaire(i, s.length).y);
    for (let i = 1; i < s.length; i += 1) expect(hauteurs[i]).toBeLessThan(hauteurs[i - 1]);
    expect(complementaireSensConventionnel(s)).toBe([...comp].reverse().join(""));
  });
});

describe("questions de validation", () => {
  it("dix-huit questions, trois par activité, identifiants uniques", () => {
    const toutes = toutesLesQuestions();
    expect(toutes).toHaveLength(18);
    expect(new Set(toutes.map((q) => q.id)).size).toBe(18);
    for (const k of Object.keys(QUESTIONS) as Array<keyof typeof QUESTIONS>) expect(QUESTIONS[k]).toHaveLength(3);
  });
  it("chaque question a 4 options, une bonne réponse valide, un retour par option et une explication", () => {
    for (const q of toutesLesQuestions()) {
      expect(q.options).toHaveLength(4);
      expect(q.retours).toHaveLength(4);
      expect(q.bonne).toBeGreaterThanOrEqual(0);
      expect(q.bonne).toBeLessThan(4);
      expect(q.explication.length).toBeGreaterThan(20);
      expect(q.revoir.length).toBeGreaterThan(5);
      expect(new Set(q.options).size).toBe(4);
    }
  });
  it("bonnes réponses conformes au sujet : B C A / B B B / B C C / B A C / C C B / A C B", () => {
    const attendu: Record<string, number[]> = {
      noyau: [1, 2, 0],
      colorations: [1, 0, 1],
      experiences: [1, 2, 2],
      nucleotide: [1, 0, 2],
      helice: [2, 2, 1],
      calcul: [0, 2, 1],
    };
    for (const [k, rep] of Object.entries(attendu)) expect(QUESTIONS[k as keyof typeof QUESTIONS].map((q) => q.bonne)).toEqual(rep);
  });
  it("les questions chiffrées sont vérifiées par le calcul", () => {
    const [q1, q2, q3] = QUESTIONS.calcul;
    expect((100 - 2 * 35) / 2).toBe(15);
    expect(q1.options[q1.bonne]).toBe("15 %.");
    expect(2 * 500).toBe(1000);
    expect(q2.options[q2.bonne]).toBe("1000.");
    expect(500 - 2 * 200).toBe(100);
    expect(q3.options[q3.bonne]).toBe("100.");
  });
  it("bilan et correction", () => {
    const qs = QUESTIONS.noyau;
    expect(estBonneReponse(qs[0], 1)).toBe(true);
    expect(estBonneReponse(qs[0], 0)).toBe(false);
    expect(estBonneReponse(qs[0], null)).toBe(false);
    expect(bilanQuiz(qs, { "noyau-1": 1, "noyau-2": 2, "noyau-3": 0 })).toEqual({ correctes: 3, total: 3, arevoir: [] });
    const b = bilanQuiz(qs, { "noyau-1": 0, "noyau-2": 2 });
    expect(b.correctes).toBe(1);
    expect(b.arevoir).toHaveLength(2);
  });
  it("réinitialisation : un bilan vide ne compte aucune réussite", () => {
    expect(bilanQuiz(QUESTIONS.helice, {}).correctes).toBe(0);
  });
});

describe("bloc Markdown labo-adn", () => {
  it("six fiches ordonnées avec identifiants techniques", () => {
    expect(FICHES_ACTIVITES.map((f) => f.id)).toEqual([...ACTIVITES_ADN]);
    expect(FICHES_ACTIVITES.map((f) => f.ordre)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(FICHES_ACTIVITES.map((f) => f.duree)).toEqual(["5 min", "10 min", "10 min", "5 min", "10 min", "10 min"]);
    expect(FICHES_ACTIVITES.map((f) => f.identifiant)).toEqual([
      "dna-nucleus-explorer",
      "dna-staining-lab",
      "dna-historical-evidence",
      "dna-nucleotide-builder",
      "dna-double-helix-builder",
      "dna-composition-calculator",
    ]);
  });
  it("analyse des directives", () => {
    expect(parserLaboAdn("")).toEqual({ activite: "accueil" });
    expect(parserLaboAdn("activite: accueil")).toEqual({ activite: "accueil" });
    expect(parserLaboAdn("# commentaire\nactivite: Helice")).toEqual({ activite: "helice" });
    expect(() => parserLaboAdn("activite: mitose")).toThrow(LaboAdnSyntaxeError);
    expect(() => parserLaboAdn("simulation: noyau")).toThrow(LaboAdnSyntaxeError);
    expect(() => parserLaboAdn("noyau")).toThrow(LaboAdnSyntaxeError);
    expect(() => parserLaboAdn("activite: noyau\nactivite: calcul")).toThrow(LaboAdnSyntaxeError);
  });
  it("reconnaissance du langage et du bloc", () => {
    expect(estLangageAdn("labo-adn")).toBe(true);
    expect(estLangageAdn("labo-genetique")).toBe(false);
    expect(contientLaboAdn("texte\n\n```labo-adn\nactivite: accueil\n```\n")).toBe(true);
    expect(contientLaboAdn("```labo-genetique\n```")).toBe(false);
  });
  it("le plugin remark remplace le bloc par une figure porteuse de la source", () => {
    const arbre = unified().use(remarkParse).parse("Intro\n\n```labo-adn\nactivite: accueil\n```\n\n```js\nx\n```\n") as Root;
    remarkLaboAdn()(arbre);
    const types = arbre.children.map((n) => n.type as string);
    expect(types).toEqual(["paragraph", "laboAdnBloc", "code"]);
    const bloc = arbre.children[1] as unknown as { data: { hName: string; hProperties: Record<string, string> } };
    expect(bloc.data.hName).toBe("figure");
    expect(bloc.data.hProperties["data-laboadn-source"]).toBe("activite: accueil");
  });
});
