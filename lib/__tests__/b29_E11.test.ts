import { describe, expect, it, vi } from "vitest";

import { analyserRegroupement, egalPt, memeBarycentre, pointBarycentre, pp, pt, sommeCoeffs, type PP } from "@/lib/barycentre29/moteur";
import { egal, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E11");

const aleaP = (r: () => number) => {
  const n = entierEntre(r, 4, 6);
  return {
    pts: Array.from({ length: n }, () => pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6))),
    a: Array.from({ length: n }, () => q(entierEntre(r, -4, 4), entierEntre(r, 1, 3))),
    g: Array.from({ length: n }, () => entierEntre(r, 0, 2)),
  };
};

describe("E11 associativité : propriétés mathématiques", () => {
  it("exemple déterministe : bar{(A,1),(B,2),(C,3)} par regroupement de A et B", async () => {
    const { calculerE11 } = await charger();
    const res = calculerE11({ pts: [pt(0, 0), pt(3, 0), pt(0, 6), pt(6, 6)], a: [q(1), q(2), q(3), q(0)], g: [1, 1, 0, 0] });
    // G1 = bar{(A,1),(B,2)} = (2 ; 0), coefficient 3 ; G = bar{(G1,3),(C,3),(D,0)} = (1 ; 3)
    expect(res.analyse.valide).toBe(true);
    expect(res.analyse.partiels).toHaveLength(1);
    const h = res.analyse.partiels[0].pointPondere;
    expect(egal(h.x, q(2)) && egal(h.y, q(0)) && egal(h.a, q(3))).toBe(true);
    expect(res.reduit && egalPt(res.reduit, pt(1, 3))).toBe(true);
    expect(res.meme).toBe(true);
  });

  it("regroupement valide : G par regroupement = G direct (200 tirages)", async () => {
    const { calculerE11 } = await charger();
    const r = generateur(1111);
    let valides = 0;
    let invalides = 0;
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const res = calculerE11(p);
      const ps: PP[] = p.pts.map((c, j) => pp("P", c.x, c.y, p.a[j]));
      expect(egal(res.S, sommeCoeffs(ps))).toBe(true);
      const groupes = [1, 2].map((k) => p.g.map((x, j) => (x === k ? j : -1)).filter((j) => j >= 0)).filter((g) => g.length > 0);
      const sommesNonNulles = groupes.every((g) => !estNul(sommeCoeffs(g.map((j) => ps[j]))));
      expect(res.analyse.valide).toBe(sommesNonNulles);
      if (!sommesNonNulles) {
        invalides++;
        expect(res.reduit).toBeNull();
        expect(res.meme).toBeNull();
        continue;
      }
      valides++;
      // Somme conservée par le système réduit.
      expect(egal(sommeCoeffs(res.analyse.systemeReduit as PP[]), res.S)).toBe(true);
      if (estNul(res.S)) {
        expect(res.direct).toBeNull();
        expect(res.reduit).toBeNull();
      } else {
        expect(res.direct).not.toBeNull();
        expect(res.reduit).not.toBeNull();
        expect(res.meme).toBe(true);
        expect(egalPt(res.reduit as never, pointBarycentre(ps) as never)).toBe(true);
        expect(memeBarycentre(ps, groupes)).toBe(true);
      }
    }
    expect(valides).toBeGreaterThan(20);
    expect(invalides).toBeGreaterThan(5);
  });

  it("un groupe de somme nulle est refusé, jamais de barycentre fictif", async () => {
    const { calculerE11 } = await charger();
    const res = calculerE11({ pts: [pt(0, 0), pt(2, 0), pt(1, 4), pt(5, 5)], a: [q(2), q(-2), q(1), q(3)], g: [1, 1, 0, 0] });
    expect(res.analyse.valide).toBe(false);
    expect(res.analyse.problemes[0].type).toBe("somme-nulle");
    expect(res.reduit).toBeNull();
    const ok = analyserRegroupement(res.ps, [[0, 2], [1, 3]]);
    expect(ok.valide).toBe(true);
  });

  it("somme totale nulle : pas de G, ni direct ni réduit", async () => {
    const { calculerE11, SPEC } = await charger();
    const ex = SPEC.exemples.find((e) => e.libelle.includes("somme totale nulle"));
    expect(ex).toBeDefined();
    const res = calculerE11(ex!.p);
    expect(res.analyse.valide).toBe(true);
    expect(res.direct).toBeNull();
    expect(res.reduit).toBeNull();
  });

  it("défis : 25 graines, solution calculée par le moteur", async () => {
    const { SPEC, calculerE11 } = await charger();
    for (let graine = 1; graine <= 25; graine++) {
      const d2 = SPEC.defis[1](graine);
      expect(d2.verifier(d2.solution).ok).toBe(true);
      const d3 = SPEC.defis[2](graine);
      expect(d3.manip).toBeDefined();
      const res = calculerE11(d3.manip!.solutionP);
      expect(res.analyse.valide).toBe(true);
      expect(calculerE11(d3.manip!.fausseP).analyse.valide).toBe(false);
    }
  });
});
