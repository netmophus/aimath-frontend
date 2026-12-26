import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, milieu, pp, pt, varignon } from "@/lib/barycentre29/moteur";
import { add, div, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E18");

describe("E18 : quadrilatère et milieux", () => {
  it("exemples : croisé, parallélogramme, confondus, alignés", async () => {
    const { SPEC, analyserQuadrilatere } = await charger();
    const an = SPEC.exemples.map((e) => analyserQuadrilatere(e.p));
    expect(an.map((a) => a.croise)).toEqual([false, false, true, false, false]);
    expect(an[1].diagonalesMemeMilieu).toBe(true);
    expect(an[0].diagonalesMemeMilieu).toBe(false);
    expect(an[3].v.sommetsConfondus).toBe(true);
    expect(an[4].aplati).toBe(true);
    expect(an[0].aplati).toBe(false);
    expect(egalPt(an[0].G, pt(q(-1, 4), q(-1, 4)))).toBe(false);
    for (const a of an) expect(a.v.milieuxCommuns).toBe(true);
    expect(an[1].v.parallelogrammeDesMilieux).toBe(true);
  });

  it("200 tirages : [PR], [QS], [UV] ont pour milieu l'isobarycentre ; PQRS parallélogramme", async () => {
    const { analyserQuadrilatere } = await charger();
    const r = generateur(1818);
    let croises = 0;
    let confondus = 0;
    for (let i = 0; i < 200; i++) {
      const [A, B, C, D] = [0, 1, 2, 3].map(() => pt(entierEntre(r, -5, 5), entierEntre(r, -5, 5)));
      const an = analyserQuadrilatere({ A, B, C, D });
      const b = barycentre([pp("A", A.x, A.y, 1), pp("B", B.x, B.y, 1), pp("C", C.x, C.y, 1), pp("D", D.x, D.y, 1)]);
      expect(b.type).toBe("unique");
      const G = b.type === "unique" ? b.G : A;
      expect(egalPt(milieu(an.P, an.R), G)).toBe(true);
      expect(egalPt(milieu(an.Q, an.S), G)).toBe(true);
      expect(egalPt(milieu(an.U, an.V), G)).toBe(true);
      expect(egalPt(an.G, G)).toBe(true);
      // formule directe des coordonnées
      expect(egalPt(G, { x: div(add(add(A.x, B.x), add(C.x, D.x)), q(4)), y: div(add(add(A.y, B.y), add(C.y, D.y)), q(4)) })).toBe(true);
      expect(an.v.milieuxCommuns).toBe(true);
      expect(an.v.parallelogrammeDesMilieux).toBe(true);
      expect(an.diagonalesMemeMilieu).toBe(egalPt(milieu(A, C), milieu(B, D)));
      if (an.croise) croises++;
      if (an.v.sommetsConfondus) confondus++;
      expect(egalPt(varignon(A, B, C, D).centre, G)).toBe(true);
    }
    expect(croises).toBeGreaterThan(10);
    expect(confondus).toBeGreaterThan(0);
  });

  it("défis : D = 4G − A − B − C, parallélogramme D = A + C − B (200 graines)", async () => {
    const { SPEC } = await charger();
    for (let g = 1; g <= 200; g++) {
      const d4 = SPEC.defis[3](g);
      expect(d4.verifier(d4.solution).ok).toBe(true);
      const d3 = SPEC.defis[2](g);
      expect(d3.manip!.verifier(d3.manip!.solutionP).ok).toBe(true);
      expect(d3.manip!.verifier(d3.manip!.fausseP).ok).toBe(false);
    }
  });

  it("la fiche est complète", async () => {
    const { SPEC } = await charger();
    expect(SPEC.id).toBe("quadrilatere");
    expect(SPEC.guidees).toHaveLength(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
  });
});
