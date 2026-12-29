import { describe, expect, it } from "vitest";
import def, { nu, scenarioDefi } from "@/components/labo-hcl-naoh/exp/Exp17";
import { MAX_RAPIDES, deduire, mesureRapide, phTheorique } from "@/components/labo-hcl-naoh/exp/17/analyse";
import {
  type Action, ECHANTILLONS, ECHANTILLONS_FAUTE, ETAPES_TP, affichageEcran, echantillonDe, etatInitial, rejouer, sequenceAvecFaute, sequenceCorrecte,
} from "@/components/labo-hcl-naoh/exp/17/machine";
import { verifierChoix, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { parcourirDefis, verifierStructure } from "./hclNaohCommun";

const proche = (a: number, b: number, d = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(d);

describe("Exp 17 : échantillons et machine", () => {
  it("pH théoriques recalculés : −log C ; pKe + log C (pKe = 14 à 25 °C, 13 à 60 °C)", () => {
    proche(echantillonDe("hcl4")!.pH, 4);
    proche(echantillonDe("hcl5")!.pH, 5);
    proche(echantillonDe("naoh25")!.pH, 14 - 5);
    proche(echantillonDe("naoh60")!.pH, 13 - 5);
    expect(ECHANTILLONS.every((x) => x.pH >= 4 && x.pH <= 9)).toBe(true);
    ECHANTILLONS.forEach((x) => expect(phTheorique(x.id)).toBeCloseTo(x.pH, 12));
  });
  it("TP correct : écart nul, mesure fiable, aucune cause", () => {
    for (const x of ECHANTILLONS) {
      const l = rejouer(sequenceCorrecte(x.id)).tableau[0];
      expect(l.pH).toBeCloseTo(x.pH, 2);
      expect(l.causes).toEqual([]);
      expect(l.fiable).toBe(true);
    }
  });
  it("chaque faute listée produit la cause et un écart d'au moins 0,05", () => {
    for (const [faute, liste] of Object.entries(ECHANTILLONS_FAUTE)) {
      for (const id of liste) {
        for (const s of faute === "lecture_rapide" ? [5, 10, 15] : [30]) {
          const l = rejouer(sequenceAvecFaute(faute as keyof typeof ECHANTILLONS_FAUTE, id, s)).tableau[0];
          expect(l.causes, `${faute} ${id}`).toContain(faute);
          expect(Math.abs(l.ecart), `${faute} ${id} ${s}`).toBeGreaterThanOrEqual(0.05);
          expect(Number.isFinite(l.pH)).toBe(true);
        }
      }
    }
  });
  it("valeurs citées dans les étapes (recalcul à la main)", () => {
    // étalonnage oublié sur HCl 1e-5 : 7 + (5 − 7)·0,93 + 0,25 = 5,39
    const l = rejouer(sequenceAvecFaute("etalonnage_oublie", "hcl5")).tableau[0];
    expect(l.pH).toBe(5.39);
    proche(l.ecart, 0.39, 1e-9);
    const d = deduire("hcl5", l.pH);
    proche(d.C, 10 ** -5.39, 1e-15);
    expect(d.rel).toBeLessThan(-0.58);
    expect(d.rel).toBeGreaterThan(-0.60);
    expect(def.etapes[9].resultat).toContain("5,39");
    expect(def.etapes[9].resultat).toContain("4{,}1\\times10^{-6}");
    // soude 1e-5 à 25 °C : pH 9 → C = 10^(9−14)
    const s = rejouer(sequenceCorrecte("naoh25")).tableau[0];
    expect(s.pH).toBe(9);
    proche(deduire("naoh25", s.pH).C, 1e-5, 1e-15);
    // soude à 60 °C : pKe = 13, pH 8 → C = 10^(8−13)
    proche(deduire("naoh60", 8).C, 1e-5, 1e-15);
    // bornes ±0,1 : −20,6 % / +25,9 %
    const b = deduire("hcl5", 5);
    proche(b.max / 1e-5 - 1, 10 ** 0.1 - 1, 1e-9);
    proche(b.min / 1e-5 - 1, 10 ** -0.1 - 1, 1e-9);
    expect(b.max / 1e-5 - 1).toBeCloseTo(0.259, 3);
    expect(b.min / 1e-5 - 1).toBeCloseTo(-0.206, 3);
  });
  it("écran jamais NaN, attente bornée, entrées invalides refusées sans plantage", () => {
    let t = rejouer([{ type: "allumer" }]);
    t = rejouer([{ type: "attendre", secondes: Number.NaN }, { type: "saisirTemperature", valeur: Number.NaN }, { type: "saisirTemperature", valeur: -5 }, { type: "plonger", echantillon: "inconnu" }, { type: "lire" }], t);
    expect(t.tableau).toHaveLength(0);
    expect(affichageEcran(t).texte).toBe("----");
    t = rejouer([{ type: "plonger", echantillon: "hcl5" }, { type: "attendre", secondes: 1e9 }, { type: "lire" }], t);
    expect(t.immersion!.t).toBeLessThanOrEqual(600);
    expect(Number.isFinite(t.lecture!.pH)).toBe(true);
    expect(etatInitial().journal).toHaveLength(0);
  });
});

describe("Exp 17 : mesures simulées reproductibles (ETALONNAGES, lecturePH)", () => {
  it("même graine, même rang : même valeur ; valeurs finies", () => {
    for (const etal of ["correct", "decale", "pente", "ancien"]) {
      for (const imp of [false, true]) {
        for (let k = 0; k < MAX_RAPIDES; k++) {
          const a = mesureRapide("hcl5", etal, imp, 1702, k);
          expect(a).toEqual(mesureRapide("hcl5", etal, imp, 1702, k));
          expect(Number.isFinite(a.lu)).toBe(true);
        }
      }
    }
  });
  it("lecture = 7 + pente·(pH − 7) + décalage à l'incertitude près", () => {
    // décalé : 5 + 0,30 ; pente 92 % : 7 − 2·0,92 ; ancien : 5 − 0,15
    for (let k = 0; k < 20; k++) {
      expect(Math.abs(mesureRapide("hcl5", "decale", false, 3, k).lu - 5.3)).toBeLessThan(0.15);
      expect(Math.abs(mesureRapide("hcl5", "pente", false, 3, k).lu - 5.16)).toBeLessThan(0.15);
      expect(Math.abs(mesureRapide("hcl5", "ancien", false, 3, k).lu - 4.85)).toBeLessThan(0.15);
      expect(Math.abs(mesureRapide("hcl5", "correct", false, 3, k).lu - 5)).toBeLessThan(0.15);
    }
  });
  it("étalonnage inconnu : repli sans plantage", () => {
    expect(Number.isFinite(mesureRapide("hcl5", "n'importe quoi", false, 1, 0).lu)).toBe(true);
    expect(Number.isFinite(mesureRapide("inconnu", "correct", false, Number.NaN, 0).lu)).toBe(true);
  });
});

describe("Exp 17 : structure, étapes, guidées", () => {
  it("structure et textes", () => verifierStructure(def, 17));
  it("états des étapes issus de la machine", () => {
    const tp = (k: number) => def.etapes[k].etat!.tp!;
    expect(tp(0).allume).toBe(true);
    expect(tp(1).etalonnage).toBe("correct");
    expect(tp(4).immersion?.t).toBe(0);
    expect(tp(5).immersion?.t).toBe(30);
    expect(tp(6).lecture?.pH).toBe(5);
    expect(tp(8).tableau[0].fiable).toBe(true);
    expect(tp(9).tableau[0].pH).toBe(5.39);
    expect(def.etapes[10].etat!.tp!.tableau[0].pH).toBe(9);
    expect(def.etapes[10].etat!.ech).toBe("naoh25");
  });
  it("guidées : prédictions vérifiées et manipulee", () => {
    const [g1, g2, g3, g4] = def.guidees;
    expect(g1.manipulee!({ ...def.defaut, ...g1.depart })).toBe(false);
    expect(g1.manipulee!({ ...def.defaut, tp: rejouer([{ type: "etalonner", refs: ["ref4", "ref9"] }], g1.depart.tp!) })).toBe(true);
    const fin2 = rejouer([{ type: "plonger", echantillon: "hcl5" }, { type: "attendre", secondes: 30 }, { type: "saisirTemperature", valeur: 12 }, { type: "lire" }, { type: "reporter" }], g2.depart.tp!);
    expect(Math.abs(fin2.tableau[0].ecart)).toBeGreaterThan(0.1);
    expect(Math.abs(fin2.tableau[0].ecart)).toBeLessThan(1);
    const fin3 = rejouer([{ type: "plonger", echantillon: "hcl4" }, { type: "attendre", secondes: 30 }, { type: "saisirTemperature", valeur: 40 }, { type: "lire" }, { type: "reporter" }], g3.depart.tp!);
    expect(fin3.tableau[0].ecart).toBeGreaterThan(0);
    expect(fin3.tableau[0].causes).toContain("rincage");
    expect(g3.prediction.choix[g3.prediction.bonne]).toContain("plus élevé");
    for (const [g, fin] of [[g2, fin2], [g3, fin3]] as const) {
      expect(g.manipulee!({ ...def.defaut, ...g.depart })).toBe(false);
      expect(g.manipulee!({ ...def.defaut, tp: fin })).toBe(true);
      expect(g.observation({ ...def.defaut, tp: fin })).toContain("Concentration retrouvée");
    }
    // g2 : un élève qui étalonne avant de mesurer ne fait pas la manipulation demandée
    expect(g2.manipulee!({ ...def.defaut, tp: rejouer([{ type: "etalonner", refs: ["ref4", "ref9"] }, ...[{ type: "plonger", echantillon: "hcl5" }, { type: "attendre", secondes: 30 }, { type: "saisirTemperature", valeur: 12 }, { type: "lire" }, { type: "reporter" }] as Action[]], g2.depart.tp!) })).toBe(false);
    // g3 : avec rinçage, la manipulation « sans rincer » n'est pas faite
    expect(g3.manipulee!({ ...def.defaut, tp: rejouer([{ type: "rincer" }, { type: "plonger", echantillon: "hcl4" }, { type: "attendre", secondes: 30 }, { type: "saisirTemperature", valeur: 40 }, { type: "lire" }, { type: "reporter" }] as Action[], g3.depart.tp!) })).toBe(false);
    // g4 : étalonnage décalé de +0,30 → pH lu trop grand → concentration plus petite
    const dep = { ...def.defaut, ...g4.depart };
    expect(g4.manipulee!(dep)).toBe(false);
    const rapide = mesureRapide("hcl5", "decale", false, dep.graine, 0);
    const apres = { ...dep, etal: "decale", rapides: [rapide] };
    expect(g4.manipulee!(apres)).toBe(true);
    expect(deduire("hcl5", rapide.lu).C).toBeLessThan(1e-5);
    expect(g4.prediction.choix[g4.prediction.bonne]).toContain("plus petite");
    expect(g4.observation(apres)).toContain("Concentration retrouvée");
  });
  it("exemples : états valides", () => {
    expect((def.exemples ?? []).length).toBeGreaterThanOrEqual(5);
    for (const x of def.exemples ?? []) expect(echantillonDe(x.etat.ech!)).toBeTruthy();
  });
  it("nu() ne partage pas d'état mutable", () => {
    expect(nu(etatInitial()).rapides).not.toBe(nu(etatInitial()).rapides);
  });
});

const decimal = (x: number) => String(x).replace(".", ",");
const formes = (x: number): string[] => {
  const [m, ex] = x.toExponential(6).split("e");
  return [decimal(x), String(x), `${decimal(Number(m))}e${ex}`, `${Number(m)}×10^${ex}`];
};
const lireDec = (t: string, re: RegExp) => Number((re.exec(t)![1]).replace("{,}", ".").replace(",", "."));

describe("Exp 17 : défis sur 120 graines", () => {
  it("réponses correctes, fausses refusées, formes équivalentes", () => {
    parcourirDefis(def, (d) => {
      if (d.saisie === "nombre") {
        for (const f of formes(d.nombre!.attendu)) expect(verifierNombre(d, f).etat, `${d.id} ${f}`).toBe("juste");
        expect(verifierNombre(d, decimal(d.nombre!.attendu * 2)).etat).toBe("faux");
        expect(verifierNombre(d, "x").etat).toBe("invalide");
      } else {
        expect(verifierChoix(d, d.choix!.bonne).etat).toBe("juste");
        expect(verifierChoix(d, (d.choix!.bonne + 1) % d.choix!.options.length).etat).toBe("faux");
      }
    });
  });
  it("valeurs recalculées indépendamment", () => {
    for (let g = 1; g <= 120; g++) {
      const d2 = def.defis[1].tirer(creerRng(g));
      const pH = lireDec(d2.donnees[1], /\$([\d{},]+)\$/);
      const hcl = d2.donnees[0].includes("HCl");
      proche(d2.nombre!.attendu, hcl ? 10 ** -pH : 10 ** (pH - 14), 1e-15);
      const d3 = def.defis[2].tirer(creerRng(g));
      const ref = Number(/: ([\d,]+)/.exec(d3.donnees[0])![1].replace(",", "."));
      const aff = Number(/: ([\d,]+)/.exec(d3.donnees[1])![1].replace(",", "."));
      proche(d3.nombre!.attendu, 10 ** (ref - aff), 1e-9);
      const d5 = def.defis[4].tirer(creerRng(g));
      const pH5 = lireDec(d5.donnees[1], /pH lu : \$([\d{},]+)\$/);
      proche(d5.nombre!.attendu, d5.donnees[0].includes("HCl") ? 10 ** -(pH5 - 0.1) : 10 ** (pH5 + 0.1 - 14), 1e-15);
      const d6 = def.defis[5].tirer(creerRng(g));
      const th = Number(/: ([\d,]+)/.exec(d6.donnees[0])![1].replace(",", "."));
      const lu = Number(/: ([\d,]+)/.exec(d6.donnees[1])![1].replace(",", "."));
      expect(d6.choix!.options).toHaveLength(3);
      expect(d6.choix!.options[d6.choix!.bonne].startsWith(Math.abs(lu - th) <= 0.1 + 1e-9 ? "Compatible" : "Trop grand")).toBe(true);
    }
  });
  it("trouver la faute : la cause du scénario est bien celle de la bonne réponse", () => {
    for (let g = 1; g <= 120; g++) {
      const d = def.defis[3].tirer(creerRng(g));
      const bonne = d.choix!.options[d.choix!.bonne];
      expect(Object.values({ a: "Étalonnage oublié", b: "Mauvaise solution de référence", c: "Électrode mal rincée", d: "Lecture trop rapide", e: "Température non renseignée" })).toContain(bonne);
    }
    const vus = new Set<string>();
    for (let g = 1; g <= 120; g++) {
      const d = def.defis[3].tirer(creerRng(g * 7919 + 3));
      expect(d.correction).toContain("L'anomalie est : ");
      expect(d.correction).not.toContain("ligne anormale est celle qui");
      expect(d.correction).not.toContain("0,35 à 0,5");
      vus.add(JSON.stringify(d.donnees));
    }
    expect(vus.size).toBeGreaterThanOrEqual(8);
    for (const i of [0, 3]) expect(JSON.stringify(def.defis[i].tirer(creerRng(3 * 7919 + i)).donnees)).not.toBe(JSON.stringify(def.defis[i].tirer(creerRng(17 * 7919 + i)).donnees));
    const dd1 = new Set(Array.from({ length: 120 }, (_, g) => JSON.stringify(def.defis[0].tirer(creerRng(g * 7919)).donnees)));
    expect(dd1.size).toBeGreaterThanOrEqual(8);
    for (let g = 1; g <= 120; g++) expect(def.defis[0].tirer(creerRng(g)).indices[1]).not.toMatch(/est suivie de/);
    expect(def.defis[2].tirer(creerRng(1)).titre).toMatch(/ions hydronium/);
    const sc = scenarioDefi("rincage", "hcl5", 30);
    expect(sc.etat.tableau[0].causes).toEqual(["rincage"]);
    expect(ETAPES_TP).toHaveLength(9);
  });
});
