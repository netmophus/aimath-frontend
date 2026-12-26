import { describe, expect, it, vi } from "vitest";

import { egalPt, pp, pt, relationBarycentrique, sommeCoeffs, vecteurPondere, O } from "@/lib/barycentre29/moteur";
import { add, div, egal, estNul, mul, q, somme } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E13");

const aleaP = (r: () => number) => {
  const n = entierEntre(r, 2, 6);
  return {
    pts: Array.from({ length: n }, () => pt(q(entierEntre(r, -20, 20), entierEntre(r, 1, 4)), q(entierEntre(r, -20, 20), entierEntre(r, 1, 4)))),
    a: Array.from({ length: n }, () => q(entierEntre(r, -5, 5), entierEntre(r, 1, 3))),
  };
};

describe("E13 coordonnées du barycentre : propriétés mathématiques", () => {
  it("exemple déterministe : A(-2;1)×1, B(4;3)×2, C(1;-3)×1 donne G(7/4 ; 1)", async () => {
    const { calculerE13 } = await charger();
    const res = calculerE13({ pts: [pt(-2, 1), pt(4, 3), pt(1, -3)], a: [q(1), q(2), q(1)] });
    expect(res.S).toEqual(q(4));
    expect(res.sx).toEqual(q(7));
    expect(res.sy).toEqual(q(4));
    expect(res.G && egalPt(res.G, pt(q(7, 4), q(1)))).toBe(true);
  });

  it("formules x_G = Σαx/S, y_G = Σαy/S et relation Σα·GA = 0 (200 tirages)", async () => {
    const { calculerE13 } = await charger();
    const r = generateur(1313);
    let definis = 0;
    let nuls = 0;
    for (let t = 0; t < 200; t++) {
      const p = aleaP(r);
      const res = calculerE13(p);
      const S = somme(p.a);
      expect(egal(res.S, S)).toBe(true);
      expect(egal(res.sx, somme(p.pts.map((c, i) => mul(p.a[i], c.x))))).toBe(true);
      expect(egal(res.sy, somme(p.pts.map((c, i) => mul(p.a[i], c.y))))).toBe(true);
      res.lignes.forEach((l, i) => {
        expect(egal(l.ax, mul(p.a[i], p.pts[i].x))).toBe(true);
        expect(egal(l.ay, mul(p.a[i], p.pts[i].y))).toBe(true);
      });
      if (estNul(S)) {
        nuls++;
        expect(res.G).toBeNull();
        continue;
      }
      definis++;
      const G = res.G!;
      expect(egal(G.x, div(res.sx, S))).toBe(true);
      expect(egal(G.y, div(res.sy, S))).toBe(true);
      // Relation barycentrique : Σ αᵢ·GAᵢ = 0.
      const rel = relationBarycentrique(res.ps);
      expect(rel?.nul).toBe(true);
      // Indépendance de l'origine : S·OG = Σ αᵢ·OAᵢ.
      const v = vecteurPondere(res.ps, O);
      expect(egal(mul(S, G.x), v.x)).toBe(true);
      expect(egal(mul(S, G.y), v.y)).toBe(true);
      // Homogénéité : multiplier tous les coefficients par un facteur non nul ne change pas G.
      const k = q(entierEntre(r, 1, 5), entierEntre(r, 1, 3));
      const res2 = calculerE13({ pts: p.pts, a: p.a.map((x) => mul(k, x)) });
      expect(res2.G && egalPt(res2.G, G)).toBe(true);
    }
    expect(definis).toBeGreaterThan(150);
    expect(nuls).toBeGreaterThanOrEqual(0);
  });

  it("somme nulle : jamais de G, coefficient nul sans influence", async () => {
    const { calculerE13 } = await charger();
    const res = calculerE13({ pts: [pt(1, 2), pt(5, 4), pt(2, -3)], a: [q(2), q(-3), q(1)] });
    expect(res.S).toEqual(q(0));
    expect(res.G).toBeNull();
    const base = calculerE13({ pts: [pt(-3, 1), pt(3, 5), pt(6, -4)], a: [q(2), q(3), q(0)] });
    const bouge = calculerE13({ pts: [pt(-3, 1), pt(3, 5), pt(-10, 9)], a: [q(2), q(3), q(0)] });
    expect(base.G && bouge.G && egalPt(base.G, bouge.G)).toBe(true);
    expect(base.G && egalPt(base.G, pt(q(3, 5), q(17, 5)))).toBe(true);
    expect(egal(add(q(0), sommeCoeffs([pp("A", 0, 0, 1)])), q(1))).toBe(true);
  });

  it("défis : 25 graines, solutions et manipulation calculées par le moteur", async () => {
    const { SPEC, calculerE13 } = await charger();
    for (let graine = 1; graine <= 25; graine++) {
      const d3 = SPEC.defis[2](graine);
      const m = d3.manip!;
      expect(m.verifier(m.solutionP).ok, `graine ${graine}`).toBe(true);
      expect(m.verifier(m.fausseP).ok).toBe(false);
      expect(m.verifier(m.preset).ok).toBe(false);
      expect(calculerE13(m.solutionP).G).not.toBeNull();
      // A modifié ou coefficient changé : refusé.
      expect(m.verifier({ ...m.solutionP, a: [q(2), q(2)] }).ok).toBe(false);
      for (const i of [0, 1]) {
        const d = SPEC.defis[i](graine);
        expect(d.verifier(d.solution).ok).toBe(true);
        expect(d.verifier(d.fausse).ok).toBe(false);
      }
    }
  });
});
