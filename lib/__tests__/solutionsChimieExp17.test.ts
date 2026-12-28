import { describe, expect, it } from "vitest";
import def, { scenarioDefi } from "@/components/labo-solutions-chimie/exp/Exp17";
import { ETAPES_TP, FLACONS, affichageEcran, echantillonDe, rejouer, sequenceCorrecte } from "@/components/labo-solutions-chimie/exp/17/machine";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { sequenceAvecFaute as sequenceAvecFauteLocale } from "@/components/labo-solutions-chimie/exp/17/machine";
import { chainesDefi, controlerKatex, controlerStructure, controlerTextes, lire, pourChaqueGraine, toutesLesChainesFixes } from "./aide/solutionsChimieFamille5";

describe("Exp 17 : structure", () => {
  it("3 guidées (7 rubriques), 3 défis, ≥ 5 étapes", () => controlerStructure(def, 17));
  it("étapes « Comprendre » : états issus de la machine, valeurs citées cohérentes", () => {
    expect(def.etapes).toHaveLength(10);
    const tp = (k: number) => def.etapes[k].etat!.tp!;
    expect(tp(0).allume).toBe(true);
    expect(tp(1).etalonnage).toBe("correct");
    expect(tp(4).immersion?.t).toBe(0);
    expect(tp(5).immersion?.t).toBe(30);
    expect(tp(6).lecture?.pH).toBe(5.6);
    expect(tp(8).tableau).toHaveLength(1);
    expect(tp(8).tableau[0].fiable).toBe(true);
    expect(tp(9).tableau[0].pH).toBe(5.95);
    expect(tp(9).tableau[0].ecart).toBeCloseTo(0.35, 10);
    expect(def.etapes[9].resultat).toContain("5,95");
    expect(def.etapes[9].resultat).toContain("+0,35");
  });
  it("prédictions des guidées vérifiées par la machine", () => {
    // g1 : seule la paire 4,01 / 9,18 donne un étalonnage correct
    const g1 = def.guidees[0].prediction;
    expect(g1.choix[g1.bonne]).toContain("4,01");
    expect(g1.choix[g1.bonne]).toContain("9,18");
    expect(rejouer([{ type: "allumer" }, { type: "etalonner", refs: ["ref4", "ref9"] }]).etalonnage).toBe("correct");
    expect(rejouer([{ type: "allumer" }, { type: "etalonner", refs: ["robinet", "ref9"] }]).etalonnage).toBe("faux");
    // g2 : sans étalonnage, décalage de quelques dixièmes, mais une valeur est bien affichée
    const g2 = def.guidees[1];
    const fin = rejouer(
      [{ type: "plonger", echantillon: "pluie" }, { type: "attendre", secondes: 30 }, { type: "saisirTemperature", valeur: 12 }, { type: "lire" }, { type: "reporter" }],
      g2.depart.tp!,
    );
    const ecart = Math.abs(fin.tableau[0].ecart);
    expect(ecart).toBeGreaterThan(0.1);
    expect(ecart).toBeLessThan(1);
    expect(g2.prediction.choix[g2.prediction.bonne]).toContain("quelques dixièmes");
    // g3 : sans rinçage, tiré vers 9,18 (valeur plus élevée)
    const g3 = def.guidees[2];
    const fin3 = rejouer(
      [{ type: "plonger", echantillon: "lait" }, { type: "attendre", secondes: 30 }, { type: "saisirTemperature", valeur: 8 }, { type: "lire" }, { type: "reporter" }],
      g3.depart.tp!,
    );
    expect(fin3.tableau[0].ecart).toBeGreaterThan(0);
    expect(fin3.tableau[0].causes).toContain("rincage");
    expect(g3.prediction.choix[g3.prediction.bonne]).toContain("plus élevé");
  });
  it("manipulee : faux au départ, vrai après la manipulation demandée", () => {
    const [g1, g2, g3] = def.guidees;
    expect(g1.manipulee!({ ...def.defaut, ...g1.depart })).toBe(false);
    expect(g1.manipulee!({ ...def.defaut, tp: rejouer([{ type: "etalonner", refs: ["ref4", "ref9"] }], g1.depart.tp!) })).toBe(true);
    for (const g of [g2, g3]) {
      expect(g.manipulee!({ ...def.defaut, ...g.depart })).toBe(false);
      const t = rejouer(sequenceCorrecte("pluie"));
      expect(g.manipulee!({ ...def.defaut, tp: t })).toBe(true);
    }
  });
  it("observations sans NaN, avec les valeurs de la machine", () => {
    const g = def.guidees[1];
    const t = rejouer([{ type: "plonger", echantillon: "pluie" }, { type: "attendre", secondes: 30 }, { type: "lire" }, { type: "reporter" }], g.depart.tp!);
    const o = g.observation({ ...def.defaut, tp: t });
    expect(o).toMatch(/pH lu \d,\d\d/);
    expect(o).not.toMatch(/NaN|Infinity|undefined/);
  });
  it("textes : $ pairs, mots interdits (dont « tampon »), KaTeX compilable", () => {
    const s = toutesLesChainesFixes(def);
    controlerTextes(s);
    controlerKatex(s);
    for (const e of ETAPES_TP) controlerTextes([e.titre, e.consigne]);
    expect(JSON.stringify(def.etapes.map((e) => [e.quoi, e.resultat]))).not.toMatch(/tampon/i);
  });
});

describe("Exp 17 : défis (250 graines)", () => {
  it("d1 : l'étape suivante est la bonne (ordre recopié dans le test)", () => {
    const ordre = [
      "Préparer l'appareil", "Étalonner avec deux solutions de référence", "Rincer l'électrode", "Éponger l'électrode sans frotter",
      "Plonger l'électrode dans l'échantillon", "Attendre la stabilisation de l'affichage", "Lire le pH et la température",
      "Rincer entre deux mesures", "Reporter les résultats dans un tableau",
    ];
    const vus = new Set<number>();
    pourChaqueGraine(def, 0, (d) => {
      const k = Number(/^Étape (\d+) :/.exec(d.donnees[0])![1]);
      expect(d.choix!.options).toHaveLength(3);
      expect(new Set(d.choix!.options).size).toBe(3);
      expect(d.choix!.options[d.choix!.bonne]).toBe(ordre[k]);
      expect(d.consigne).toContain(ordre[k - 1]);
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      vus.add(k);
    });
    expect(vus.size).toBe(8);
  });
  it("d2 : rapport 10^(pH_ref − pH_affiché) recalculé indépendamment", () => {
    pourChaqueGraine(def, 1, (d) => {
      const ref = lire(/référence de l'échantillon : ([\d,]+)/.exec(d.donnees[0])![1]);
      const lu = lire(/affiché par l'appareil : ([\d,]+)/.exec(d.donnees[1])![1]);
      const attendu = 10 ** (ref - lu);
      expect(Math.abs(d.nombre!.attendu / attendu - 1)).toBeLessThan(1e-9);
      expect(verifierNombre(d, attendu.toFixed(3).replace(".", ",")).etat).toBe("juste");
      expect(verifierNombre(d, String(10 ** (lu - ref))).etat).toBe("faux");
      expect(verifierNombre(d, "1").etat).toBe("faux");
      expect(verifierNombre(d, "x").etat).toBe("invalide");
      expect(Math.abs(lu - ref)).toBeGreaterThan(0.19);
      expect(d.erreursTypiques!.length).toBe(2);
    });
  });
  it("d3 : la faute désignée est celle qui ressort des lignes de l'énoncé (analyse du texte)", () => {
    const vues = new Set<string>();
    pourChaqueGraine(def, 2, (d) => {
      const txt = d.donnees.join("\n");
      const anomalies: string[] = [];
      if (/Étalonnage : non effectué/.test(txt)) anomalies.push("Étalonnage oublié");
      if (/Étalonnage : effectué avec l'eau du robinet/.test(txt)) anomalies.push("Mauvaise solution de référence");
      if (/après l'étalonnage : non/.test(txt)) anomalies.push("Électrode mal rincée");
      const attente = Number(/Attente avant la lecture : (\d+) s/.exec(txt)![1]);
      if (attente < 30) anomalies.push("Lecture trop rapide");
      if (/Température réglée sur l'appareil : non/.test(txt)) anomalies.push("Température non renseignée");
      expect(anomalies).toHaveLength(1);
      expect(d.choix!.options[d.choix!.bonne]).toBe(anomalies[0]);
      expect(d.choix!.options).toHaveLength(5);
      expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
      // le pH affiché et l'écart annoncés sont ceux de la machine
      const pHlu = lire(/Valeur affichée dans le tableau : pH ([\d,]+)/.exec(txt)![1]);
      const ref = lire(/de référence : pH (\d+(?:,\d+)?)/.exec(txt)![1]);
      const ecart = lire(/écart ([+−])([\d,]+)\)/.exec(txt)![2]) * (txt.includes("écart −") ? -1 : 1);
      expect(Math.abs(pHlu - ref - ecart)).toBeLessThan(0.051);
      expect(Math.abs(ecart)).toBeGreaterThanOrEqual(0.05);
      vues.add(anomalies[0]);
    });
    expect(vues.size).toBe(5);
  });
  it("scénarios de défi : aucune erreur autre que la faute choisie", () => {
    for (const f of ["etalonnage_oublie", "etalonnage_faux", "rincage", "lecture_rapide", "temperature"] as const) {
      const s = scenarioDefi(f, f === "temperature" ? "savon" : "pluie", f === "lecture_rapide" ? 10 : 30);
      expect(s.etat.tableau[0].causes).toEqual([f]);
    }
    expect(echantillonDe("savon")?.T).toBe(40);
    expect(FLACONS.ref9.pH).toBe(9.18);
    controlerKatex(chainesDefi(def.defis[1].tirer(() => 0.3)));
  });
});

describe("Exp 17 : corrections de relecture", () => {
  it("l'étape 6 (attendre) annonce la valeur réellement affichée : 5,60 stable", () => {
    const e = def.etapes[5].etat as typeof def.defaut;
    const a = affichageEcran(e.tp);
    expect(a).toEqual({ texte: "5,60", stable: true });
    expect(def.etapes[5].resultat).toContain("5,60");
    // la température est réglée avant l'attente dans la séquence correcte
    const types = sequenceCorrecte("pluie").map((x) => x.type);
    expect(types.indexOf("saisirTemperature")).toBeLessThan(types.indexOf("attendre"));
  });
  it("conséquences chiffrées cohérentes avec les écarts de la machine", () => {
    for (const id of ["pluie", "lait", "minerale", "savon"]) {
      const l = rejouer(sequenceAvecFauteLocale("etalonnage_oublie", id)).tableau[0];
      expect(Math.abs(l.ecart)).toBeGreaterThanOrEqual(0.1);
      expect(Math.abs(l.ecart)).toBeLessThanOrEqual(0.4);
    }
  });
  it("aucune mention « sans alerte » ne contredit le journal", () => {
    expect(JSON.stringify(def.etapes) + JSON.stringify(def.guidees.map((g) => [g.explication, g.verification]))).not.toMatch(/sans alerte|aucun signal d'alerte/);
  });
});
