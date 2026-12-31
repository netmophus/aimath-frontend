import { describe, expect, it } from "vitest";

import { COUPLES, INDICATEURS, BASES_FORTES } from "@/lib/couplesAcideBase/donnees";
import { HorsDomaine, abondance, acideFaible, acideFort, baseFaible, baseForte, controles, eauPure, fractions, selAcide, selBasique, teinte, type Solution } from "@/lib/couplesAcideBase/moteur";
import { sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import { LaboCouplesSyntaxeError, parserBlocLaboCouples, contientLaboCouples, SQUELETTE_LABO_COUPLES } from "@/lib/laboCouplesAcideBase";
import { verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { CHARGEURS } from "@/components/labo-couples-acide-base/chargeurs";
import { EXPERIENCES, FAMILLES, OBJECTIFS } from "@/components/labo-couples-acide-base/registre";

const CONCENTRATIONS = [1e-7, 1e-6, 1e-5, 1e-3, 2.5e-2, 0.1, 1];
function saine(s: Solution) {
  for (const v of [s.h, s.oh, s.pH, s.acide, s.base, s.spectateur, s.alpha]) expect(Number.isFinite(v)).toBe(true);
  for (const v of [s.h, s.oh, s.acide, s.base, s.spectateur]) expect(v).toBeGreaterThanOrEqual(0);
  expect(s.alpha).toBeGreaterThanOrEqual(0);
  expect(s.alpha).toBeLessThanOrEqual(1);
  const c = controles(s);
  for (const e of Object.values(c)) expect(e).toBeLessThan(1e-6);
}

describe("moteur couples acide-base", () => {
  it("vérifie matière, électroneutralité, Ke et Ka sur toute la grille", () => {
    saine(eauPure());
    for (const C of CONCENTRATIONS) {
      saine(acideFort(C));
      saine(baseForte(C));
      for (const c of COUPLES) {
        saine(acideFaible(C, c.pKa));
        saine(baseFaible(C, c.pKa));
        saine(selAcide(C, c.pKa));
        saine(selBasique(C, c.pKa));
      }
    }
    saine(baseForte(1e-2, 2, 1e-2));
  });
  it("garde les solutions très diluées du bon côté de la neutralité", () => {
    expect(acideFort(1e-7).pH).toBeLessThan(7);
    expect(acideFort(1e-7).pH).toBeGreaterThan(6.7);
    expect(baseForte(1e-7).pH).toBeGreaterThan(7);
    expect(eauPure().pH).toBeCloseTo(7, 10);
  });
  it("retrouve des valeurs connues", () => {
    expect(acideFaible(8e-3, 4.2).pH).toBeCloseTo(3.17, 2);
    expect(baseFaible(5e-3, 10.66).pH).toBeCloseTo(11.11, 2);
    expect(selBasique(7e-2, 4.76).pH).toBeCloseTo(8.8, 2);
    expect(selAcide(7e-2, 9.25).pH).toBeCloseTo(5.2, 2);
    expect(acideFort(1e-3).pH).toBeCloseTo(3, 6);
    expect(baseForte(1e-4, 2).pH).toBeCloseTo(10.301, 3);
  });
  it("refuse les données hors domaine", () => {
    for (const x of [0, -1, NaN, Infinity, 2]) expect(() => acideFort(x)).toThrow(HorsDomaine);
    expect(() => acideFaible(1e-2, 20)).toThrow(HorsDomaine);
    const chaux = BASES_FORTES.find((b) => b.nOH === 2)!;
    expect(() => baseForte(0.1, 2, chaux.cMax)).toThrow(HorsDomaine);
  });
  it("calcule fractions, abondance et teintes", () => {
    for (let pH = 0; pH <= 14; pH += 0.25) {
      const f = fractions(pH, 4.76);
      expect(f.acide + f.base).toBeCloseTo(1, 12);
      expect(f.acide).toBeGreaterThanOrEqual(0);
    }
    expect(fractions(4.76, 4.76).acide).toBeCloseTo(0.5, 12);
    expect(abondance(1e-2, 5e-2)).toBe("majoritaire");
    expect(abondance(1e-4, 5e-2)).toBe("minoritaire");
    expect(abondance(1e-12, 5e-2)).toBe("ultra-minoritaire");
    const bbt = INDICATEURS.find((i) => i.id === "bbt")!;
    expect([teinte(3, bbt).couleur, teinte(7, bbt).couleur, teinte(9, bbt).couleur]).toEqual(["jaune", "vert", "bleu"]);
  });
  it("écrit les nombres sans NaN", () => {
    expect(texNb(6.8e-4)).toBe("6{,}8\\cdot10^{-4}");
    expect(sciTxt(1.5e-11)).toBe("1,5·10⁻¹¹");
    expect(texNb(NaN)).toContain("—");
  });
});

describe("bloc Markdown", () => {
  it("lit le bloc et refuse les valeurs inconnues", () => {
    expect(parserBlocLaboCouples("experience: 7\nmode: defis")).toEqual({ experience: 7, mode: "defis" });
    expect(parserBlocLaboCouples("")).toEqual({ experience: 1, mode: "explorer" });
    for (const x of ["experience: 19", "mode: x", "autre: 1", "rien"]) expect(() => parserBlocLaboCouples(x)).toThrow(LaboCouplesSyntaxeError);
    expect(contientLaboCouples(SQUELETTE_LABO_COUPLES)).toBe(true);
  });
});

const mauvais = /NaN|Infinity|undefined|\[object/;

describe("registre et contenus des 18 expériences", () => {
  it("a 6 familles, 18 expériences et couvre les 13 objectifs", () => {
    expect(FAMILLES).toHaveLength(6);
    expect(EXPERIENCES.map((x) => x.num)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(FAMILLES.map((f) => EXPERIENCES.filter((x) => x.famille === f.id).length)).toEqual([3, 3, 3, 4, 3, 2]);
    const couverts = new Set(EXPERIENCES.flatMap((x) => x.objectifs));
    expect([...couverts].sort((a, b) => a - b)).toEqual(Object.keys(OBJECTIFS).map(Number));
  });

  for (const x of EXPERIENCES) {
    it(`expérience ${x.num} : étapes, 4 activités et 6 défis valides`, async () => {
      const def = (await CHARGEURS[x.num]()).default;
      expect(def.num).toBe(x.num);
      expect(def.objectifs).toEqual(x.objectifs);
      expect(def.etapes.length).toBeGreaterThanOrEqual(4);
      expect(JSON.stringify(def.etapes)).not.toMatch(mauvais);
      expect(def.guidees).toHaveLength(4);
      for (const g of def.guidees) {
        for (const q of [g.prediction, g.exploitation]) {
          expect(q.choix.length).toBeGreaterThanOrEqual(2);
          expect(q.bonne).toBeGreaterThanOrEqual(0);
          expect(q.bonne).toBeLessThan(q.choix.length);
          expect(new Set(q.choix).size).toBe(q.choix.length);
        }
        const depart = { ...def.defaut, ...g.depart };
        if (g.manipulee) expect(g.manipulee(depart), `${g.id} déjà faite au départ`).toBe(false);
        expect(g.observation(depart)).not.toMatch(mauvais);
      }
      expect(def.defis.map((d) => d.niveau).sort()).toEqual(["application", "application", "decouverte", "decouverte", "raisonnement", "raisonnement"]);
      expect(new Set(def.defis.map((d) => d.id)).size).toBe(6);
      for (const gen of def.defis) {
        for (let graine = 1; graine <= 60; graine++) {
          const d = gen.tirer(creerRng(graine * 7919));
          expect(JSON.stringify(d), `${gen.id} graine ${graine}`).not.toMatch(mauvais);
          expect(d.indices.length).toBeGreaterThanOrEqual(2);
          expect(d.correction.length).toBeGreaterThan(20);
          if (d.saisie === "nombre") {
            expect(Number.isFinite(d.nombre!.attendu), gen.id).toBe(true);
            const saisi = d.nombre!.attendu.toPrecision(4).replace(".", ",");
            expect(verifierNombre(d, saisi).etat, `${gen.id} ${saisi}`).toBe("juste");
            expect(verifierNombre(d, "abc").etat).toBe("invalide");
          } else if (d.saisie === "choix") {
            expect(d.choix!.bonne).toBeGreaterThanOrEqual(0);
            expect(d.choix!.bonne).toBeLessThan(d.choix!.options.length);
            expect(new Set(d.choix!.options).size, `${gen.id} graine ${graine} options en double`).toBe(d.choix!.options.length);
          } else {
            expect(d.etat!.cible({ ...def.defaut, ...(d.etat!.depart ?? {}) }), `${gen.id} déjà réussi`).toBe(false);
          }
        }
      }
    });
  }
});
