/** Contrat des 18 expériences du laboratoire « Réaction acide-base ». LAB_EXPS="1,2" limite aux expériences citées. */
import { describe, expect, it } from "vitest";

import { CHARGEURS } from "@/components/labo-reaction-acide-base/chargeurs";
import { EXPERIENCES, FAMILLES } from "@/components/labo-reaction-acide-base/registre";
import { LaboReactionSyntaxeError, SQUELETTE_LABO_REACTION, contientLaboReaction, parserBlocLaboReaction } from "@/lib/laboReactionAcideBase";
import { CONFIGS, INDICATEURS, construire, dosage, indicateursConvenables, jugerPoints, pH, pente, virage, volumeAuPH, volumeEquivalent } from "@/lib/reactionAcideBase/labo";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import { creerRng } from "@/lib/solutionsChimie/rng";

const DEMANDEES = process.env.LAB_EXPS ? process.env.LAB_EXPS.split(",").map(Number) : EXPERIENCES.map((x) => x.num);
const SALE = /NaN|Infinity|undefined|\[object/;
const propre = (t: string) => {
  expect(t.trim().length).toBeGreaterThan(0);
  expect(t).not.toMatch(SALE);
  expect((t.match(/\$/g) ?? []).length % 2).toBe(0);
};

describe("outils du laboratoire", () => {
  it("parse le bloc et détecte les doublons", () => {
    expect(parserBlocLaboReaction("experience: 15\nmode: defis")).toEqual({ experience: 15, mode: "defis" });
    expect(parserBlocLaboReaction("")).toEqual({ experience: 1, mode: "explorer" });
    for (const s of ["experience: 19", "mode: x", "autre: 1", "experience"]) expect(() => parserBlocLaboReaction(s)).toThrow(LaboReactionSyntaxeError);
    expect(contientLaboReaction(SQUELETTE_LABO_REACTION)).toBe(true);
    expect(contientLaboReaction("texte")).toBe(false);
  });
  it("a un registre complet et unique", () => {
    expect(EXPERIENCES.map((x) => x.num)).toEqual(Array.from({ length: 18 }, (_, k) => k + 1));
    for (const f of FAMILLES) expect(EXPERIENCES.filter((x) => x.famille === f.id)).toHaveLength(3);
  });
  it("trouve volumes et virages cohérents avec le moteur", () => {
    for (const c of CONFIGS) {
      const d = dosage(c);
      const VE = volumeEquivalent(d);
      expect(pH(d, volumeAuPH(d, 7)!)).toBeCloseTo(7, 6);
      for (const i of INDICATEURS) {
        const z = virage(d, i.id);
        if (z.debut !== null && z.fin !== null) expect(z.debut).toBeLessThanOrEqual(z.fin);
      }
      expect(indicateursConvenables(d).length).toBeGreaterThan(0);
      expect(VE).toBeCloseTo(20, 9);
    }
    expect(indicateursConvenables(dosage("fort-fort")).sort()).toEqual(["bbt", "phenol", "rouge"]);
    expect(indicateursConvenables(dosage("faible-forte"))).toEqual(["phenol"]);
    expect(indicateursConvenables(dosage("faible-fort"))).toEqual(["rouge"]);
  });
  it("accepte une construction soignée et refuse les mauvaises, sans la recaler", () => {
    for (const c of CONFIGS) {
      const d = dosage(c);
      const VE = volumeEquivalent(d);
      const s = c === "faible-fort" ? -1 : 1;
      // Deux contacts de même pente, dans les coudes.
      const cible = s * pente(d, VE - 1);
      let a = VE + 0.01, b = VE + 5;
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (s * pente(d, m) > cible) a = m; else b = m; }
      const bonne = { v1: VE - 1, v2: a, m1: pente(d, VE - 1), m2: pente(d, a), f: 0.5 };
      const r = construire(d, bonne);
      expect(r.controles.filter((x) => !x.ok)).toEqual([]);
      expect(r.ecartVe!).toBeLessThan(0.3);
      expect(construire(d, { ...bonne, f: 0.8 }).valide).toBe(false);
      expect(construire(d, { ...bonne, m2: bonne.m2 * 2 }).valide).toBe(false);
      expect(construire(d, { ...bonne, v2: VE - 3 }).valide).toBe(false);
      // Contacts sur les paliers, puis dans la partie quasi verticale : droites exactes mais contacts mal choisis.
      for (const ecart of [3, 0.2, 0.1]) {
        const mauvaise = { v1: VE - ecart, v2: VE + ecart, m1: pente(d, VE - ecart), m2: pente(d, VE + ecart), f: 0.5 };
        expect(construire(d, mauvaise).valide, `${c} ±${ecart}`).toBe(false);
      }
    }
  });
  it("juge les points d'une courbe construite", () => {
    const d = dosage("faible-forte");
    const vs = [0, 4, 8, 12, 16, 18.5, 19.5, 20, 20.5, 21.5, 24, 28];
    expect(jugerPoints(d, vs.map((v) => ({ v, pH: Math.round(pH(d, v) * 10) / 10 }))).valide).toBe(true);
    expect(jugerPoints(d, vs.map((v) => ({ v, pH: pH(d, v) + 1 }))).valide).toBe(false);
    expect(jugerPoints(d, vs.slice(0, 4).map((v) => ({ v, pH: pH(d, v) }))).valide).toBe(false);
  });
});

for (const num of DEMANDEES) {
  describe(`expérience ${num}`, () => {
    it("respecte le contrat, ses activités et ses défis", { timeout: 60000 }, async () => {
      const def = (await CHARGEURS[num]()).default;
      const m = EXPERIENCES[num - 1];
      expect(def.num).toBe(num);
      expect(def.objectifs).toEqual(m.objectifs);
      expect(def.etapes.length).toBeGreaterThanOrEqual(4);
      for (const e of def.etapes) for (const t of [e.question, e.explication, e.conclusion, e.equation ?? "-", e.relation ?? "-"]) propre(t);
      expect(def.guidees).toHaveLength(4);
      expect(new Set(def.guidees.map((g) => g.id)).size).toBe(4);
      for (const g of def.guidees) {
        const depart = { ...def.defaut, ...g.depart };
        const fait = { ...depart, ...g.solution };
        expect(g.manipulee(depart), `${g.id} déjà faite au départ`).toBe(false);
        expect(g.manipulee(fait), `${g.id} solution refusée`).toBe(true);
        for (const t of [g.titre, g.situation, g.hypothese, g.manipulation, g.conclusion, g.prediction.question, g.exploitation.question, g.exploitation.explication, g.observation(fait), ...g.prediction.choix, ...g.exploitation.choix]) propre(t);
        for (const q of [g.prediction, g.exploitation]) {
          expect(q.choix.length).toBeGreaterThanOrEqual(3);
          expect(new Set(q.choix).size).toBe(q.choix.length);
          expect(q.bonne).toBeGreaterThanOrEqual(0);
          expect(q.bonne).toBeLessThan(q.choix.length);
        }
      }
      expect(def.defis).toHaveLength(6);
      expect(new Set(def.defis.map((d) => d.id)).size).toBe(6);
      for (const n of ["decouverte", "application", "raisonnement"]) expect(def.defis.filter((d) => d.niveau === n)).toHaveLength(2);
      for (const gen of def.defis) {
        const vus = new Set<string>();
        for (let graine = 1; graine <= 60; graine++) {
          const d = gen.tirer(creerRng(graine));
          expect(d).toEqual(expect.objectContaining({ id: gen.id, niveau: gen.niveau }));
          vus.add(JSON.stringify([d.consigne, d.donnees, d.choix, d.nombre, d.etat?.depart]));
          for (const t of [d.titre, d.consigne, d.correction, ...d.donnees, ...d.indices]) propre(t);
          expect(d.indices.length).toBeGreaterThanOrEqual(2);
          if (d.saisie === "nombre") {
            const n = d.nombre!;
            expect(Number.isFinite(n.attendu)).toBe(true);
            const marge = n.tolAbs ?? Math.abs(n.attendu) * (n.tolRel ?? 0.02);
            expect(marge).toBeGreaterThan(0);
            expect(marge, `${gen.id} tolérance trop large`).toBeLessThanOrEqual(Math.max(0.31, Math.abs(n.attendu) * 0.06));
            expect(verifierNombre(d as never, String(n.attendu).replace(".", ",")).etat).toBe("juste");
            expect(verifierNombre(d as never, String(n.attendu + 3 * marge)).etat).toBe("faux");
            expect(verifierNombre(d as never, "").etat).toBe("invalide");
          } else if (d.saisie === "choix") {
            const c = d.choix!;
            expect(new Set(c.options).size).toBe(c.options.length);
            expect(c.options.length).toBeGreaterThanOrEqual(3);
            c.options.forEach(propre);
            expect(verifierChoix(d as never, c.bonne).etat).toBe("juste");
            expect(verifierChoix(d as never, null).etat).toBe("invalide");
          } else {
            const e = { ...def.defaut, ...(d.etat!.depart ?? {}) };
            expect(verifierEtat(d as never, e as never).etat, `${gen.id} déjà résolu au départ`).toBe("faux");
            expect(verifierEtat(d as never, { ...e, ...d.etat!.solution } as never).etat, `${gen.id} solution refusée (graine ${graine})`).toBe("juste");
          }
        }
        expect(vus.size, `${gen.id} : le nouveau tirage ne change rien`).toBeGreaterThan(1);
      }
    });
  });
}
