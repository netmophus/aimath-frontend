import { describe, expect, it } from "vitest";
import {
  CONSEQUENCES, ECHANTILLONS, ECHANTILLONS_FAUTE, ETAPES_TP, FLACONS, NOMS_CAUSES, T_STABILISATION,
  affichageEcran, appliquer, dernieresCauses, etapeSuivante, etapesFaites, etatInitial, rejouer, sequenceAvecFaute, sequenceCorrecte,
  type Action, type Cause,
} from "@/components/labo-solutions-chimie/exp/17/machine";

const derniere = (e: ReturnType<typeof etatInitial>) => e.tableau[e.tableau.length - 1];

describe("machine du pH-mètre : tables", () => {
  it("neuf étapes, étalons 4,01 et 9,18, le robinet n'est pas une référence", () => {
    expect(ETAPES_TP).toHaveLength(9);
    expect(FLACONS.ref4.pH).toBe(4.01);
    expect(FLACONS.ref9.pH).toBe(9.18);
    expect(FLACONS.robinet.reference).toBe(false);
    for (const c of Object.keys(NOMS_CAUSES) as Cause[]) expect(CONSEQUENCES[c].length).toBeGreaterThan(30);
  });
});

describe("machine du pH-mètre : TP correct", () => {
  it("la progression suit les neuf étapes dans l'ordre", () => {
    const seq: Action[] = [
      { type: "allumer" }, { type: "etalonner", refs: ["ref4", "ref9"] }, { type: "rincer" }, { type: "eponger" },
      { type: "plonger", echantillon: "pluie" }, { type: "attendre", secondes: 30 }, { type: "lire" }, { type: "rincer" },
    ];
    let e = etatInitial();
    expect(etapeSuivante(e)).toBe(1);
    const attendu = [2, 3, 4, 5, 6, 7, 8, 9];
    seq.forEach((a, k) => {
      e = appliquer(e, a);
      expect(etapeSuivante(e)).toBe(attendu[k]);
    });
    e = appliquer(e, { type: "reporter" });
    // Le cycle se referme : prochaine mesure, on repart à l'étape 4 (l'électrode vient d'être rincée).
    expect(etapeSuivante(e)).toBe(4);
    expect(etapesFaites(e)[2]).toBe(true);
    expect(e.tableau).toHaveLength(1);
  });

  it("pour chaque échantillon, un TP correct redonne exactement le pH simulé, sans cause d'erreur", () => {
    for (const ech of ECHANTILLONS) {
      const e = rejouer(sequenceCorrecte(ech.id));
      const l = derniere(e);
      expect(l.causes).toEqual([]);
      expect(l.pH).toBe(ech.pH);
      expect(l.ecart).toBe(0);
      expect(l.fiable).toBe(true);
      expect(l.stable).toBe(true);
    }
  });

  it("plusieurs mesures de suite remplissent le tableau (numérotation, journal)", () => {
    let e = rejouer(sequenceCorrecte("pluie"));
    const suite: Action[] = [
      { type: "eponger" }, { type: "plonger", echantillon: "minerale" }, { type: "attendre", secondes: 40 },
      { type: "saisirTemperature", valeur: 15 }, { type: "lire" }, { type: "rincer" }, { type: "reporter" },
    ];
    e = rejouer(suite, e);
    expect(e.tableau.map((l) => l.n)).toEqual([1, 2]);
    expect(derniere(e).causes).toEqual([]);
    expect(derniere(e).pH).toBe(7.3);
    expect(e.journal.map((j) => j.n)).toEqual(e.journal.map((_, i) => i + 1));
  });
});

describe("machine du pH-mètre : erreurs simulées (valeurs recalculées à la main pour l'eau de pluie, pH 5,6 à 12 °C)", () => {
  const pluie = (faute: Exclude<Cause, "eau_residuelle">, s?: number) => derniere(rejouer(sequenceAvecFaute(faute, "pluie", s)));
  it("étalonnage oublié : 7 + (5,6 − 7) × 0,93 + 0,25 = 5,95", () => {
    const l = pluie("etalonnage_oublie");
    expect(l.causes).toEqual(["etalonnage_oublie"]);
    expect(l.pH).toBe(5.95);
    expect(l.ecart).toBeCloseTo(0.35, 10);
    expect(l.fiable).toBe(false);
  });
  it("mauvaise solution de référence : 7 + (5,6 − 7) × 0,95 + 0,45 = 6,12", () => {
    const l = pluie("etalonnage_faux");
    expect(l.causes).toEqual(["etalonnage_faux"]);
    expect(l.pH).toBe(6.12);
  });
  it("électrode mal rincée : 0,88 × 5,6 + 0,12 × 9,18 = 6,03 (tirée vers l'étalon 9,18)", () => {
    const l = pluie("rincage");
    expect(l.causes).toEqual(["rincage"]);
    expect(l.pH).toBe(6.03);
  });
  it("lecture trop rapide (5 s) : 5,6 + 1,4 × exp(−0,5) = 6,45 ; instable", () => {
    const l = pluie("lecture_rapide", 5);
    expect(l.causes).toEqual(["lecture_rapide"]);
    expect(l.stable).toBe(false);
    expect(l.pH).toBe(6.45);
  });
  it("température non renseignée : 7 + (5,6 − 7) × 285,15 / 298,15 = 5,66", () => {
    const l = pluie("temperature");
    expect(l.causes).toEqual(["temperature"]);
    expect(l.pH).toBe(5.66);
    expect(l.temperatureSaisie).toBeNull();
  });
  it("chaque erreur est détectée seule, sur chaque échantillon concerné", () => {
    for (const f of Object.keys(ECHANTILLONS_FAUTE) as Array<keyof typeof ECHANTILLONS_FAUTE>) {
      for (const id of ECHANTILLONS_FAUTE[f]) {
        for (const s of [5, 10, 15]) {
          const e = rejouer(sequenceAvecFaute(f, id, s));
          expect(dernieresCauses(e)).toEqual([f]);
          expect(Math.abs(derniere(e).ecart)).toBeGreaterThanOrEqual(0.05);
        }
      }
    }
  });
  it("une lecture à 30 s est stable, à 29 s non", () => {
    expect(T_STABILISATION).toBe(30);
    expect(pluie("lecture_rapide", 29).stable).toBe(false);
    expect(pluie("lecture_rapide", 30).stable).toBe(true);
  });
  it("éponge oubliée : cause mineure eau_residuelle seule", () => {
    const e = rejouer(sequenceCorrecte("lait").filter((a) => a.type !== "eponger"));
    expect(dernieresCauses(e)).toEqual(["eau_residuelle"]);
  });
  it("éponger sans rincer garde le film : alerte au journal", () => {
    const e = rejouer([{ type: "allumer" }, { type: "etalonner", refs: ["ref4", "ref9"] }, { type: "eponger" }]);
    expect(e.film).toBe(9.18);
    expect(e.journal[e.journal.length - 1].severite).toBe("alerte");
  });
});

describe("machine du pH-mètre : gestes impossibles", () => {
  it("refus (journal seul) avant allumage, sans plongée ou sans lecture", () => {
    const e0 = etatInitial();
    const actions: Action[] = [
      { type: "etalonner", refs: ["ref4", "ref9"] }, { type: "plonger", echantillon: "pluie" }, { type: "attendre", secondes: 10 }, { type: "lire" }, { type: "reporter" },
    ];
    for (const a of actions) {
      const e = appliquer(e0, a);
      expect(e.journal[0].severite).toBe("refus");
      expect(e.tableau).toHaveLength(0);
      expect({ ...e, journal: [] }).toEqual({ ...e0, journal: [] });
    }
  });
  it("étalonnage : deux solutions différentes exigées", () => {
    const e = rejouer([{ type: "allumer" }, { type: "etalonner", refs: ["ref4", "ref4"] }]);
    expect(e.etalonnage).toBe("aucun");
    expect(e.journal[e.journal.length - 1].severite).toBe("refus");
  });
  it("échantillon inconnu, température hors plage, attente non finie : refus sans NaN", () => {
    let e = rejouer([{ type: "allumer" }, { type: "plonger", echantillon: "xyz" }, { type: "saisirTemperature", valeur: Number.NaN }, { type: "saisirTemperature", valeur: 150 }]);
    expect(e.immersion).toBeNull();
    expect(e.temperatureSaisie).toBeNull();
    e = rejouer([{ type: "plonger", echantillon: "pluie" }, { type: "attendre", secondes: Number.POSITIVE_INFINITY }], e);
    expect(e.immersion?.t).toBe(0);
    for (const j of e.journal) expect(j.texte).not.toMatch(/NaN|Infinity|undefined/);
  });
  it("l'attente est plafonnée", () => {
    const e = rejouer([{ type: "allumer" }, { type: "plonger", echantillon: "pluie" }, { type: "attendre", secondes: 5000 }]);
    expect(e.immersion?.t).toBe(600);
  });
  it("réinitialiser rend l'état initial", () => {
    expect(appliquer(rejouer(sequenceCorrecte("lait")), { type: "reinitialiser" })).toEqual(etatInitial());
  });
});

describe("machine du pH-mètre : écran", () => {
  it("éteint, puis tirets, puis valeur à deux décimales avec virgule", () => {
    let e = etatInitial();
    expect(affichageEcran(e).texte).toBe("");
    e = rejouer([{ type: "allumer" }], e);
    expect(affichageEcran(e).texte).toBe("----");
    e = rejouer([{ type: "etalonner", refs: ["ref4", "ref9"] }, { type: "rincer" }, { type: "eponger" }, { type: "plonger", echantillon: "minerale" }, { type: "saisirTemperature", valeur: 15 }, { type: "attendre", secondes: 40 }], e);
    expect(affichageEcran(e)).toEqual({ texte: "7,30", stable: true });
  });
  it("pure : n'altère pas l'état d'origine", () => {
    const e = rejouer([{ type: "allumer" }]);
    const copie = JSON.stringify(e);
    appliquer(e, { type: "etalonner", refs: ["ref4", "ref9"] });
    expect(JSON.stringify(e)).toBe(copie);
  });
});
