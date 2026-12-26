import { vi } from "vitest";

vi.setConfig({ testTimeout: 120000 });
import { describe, expect, it } from "vitest";

import { alignes, barycentre, colineaires, egalPt, fois, plus, pp, pt, vec, thales } from "@/lib/barycentre29/moteur";
import { add, egal, estNul, mul, q, signe, sub } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

const charger = () => import("../../components/labo-barycentre/exp/E04");

function tirage(r: () => number) {
  const demi = (a: number, b: number) => q(entierEntre(r, 2 * a, 2 * b), 2);
  return { A: pt(demi(-6, 6), demi(-6, 6)), B: pt(demi(-6, 6), demi(-6, 6)), alpha: demi(-8, 8), beta: demi(-8, 8) };
}

describe("E04 construction de Thalès : propriétés mathématiques", () => {
  it("exemple déterministe : α=2, β=1", async () => {
    const { construire } = await charger();
    const c = construire({ A: pt(-3, -1), B: pt(3, 2), alpha: q(2), beta: q(1) });
    expect(c).not.toBeNull();
    expect(egalPt(c!.th.G, pt(-1, 0))).toBe(true);
    expect(egal(c!.t, q(1, 3))).toBe(true);
    expect(c!.th.paralleles).toBe(true);
  });

  it("cas non construisibles : somme nulle, A = B", async () => {
    const { construire } = await charger();
    expect(construire({ A: pt(0, 0), B: pt(1, 1), alpha: q(2), beta: q(-2) })).toBeNull();
    expect(construire({ A: pt(1, 1), B: pt(1, 1), alpha: q(2), beta: q(1) })).toBeNull();
  });

  it("200 tirages : G de Thalès = barycentre, (QG) // (PB), AP = S u, AQ = β u, α GA + β GB = 0", async () => {
    const { construire } = await charger();
    const r = generateur(4401);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = tirage(r);
      const S = add(p.alpha, p.beta);
      const c = construire(p);
      if (estNul(S) || egalPt(p.A, p.B)) {
        expect(c).toBeNull();
        continue;
      }
      vus++;
      expect(c).not.toBeNull();
      const { th, u } = c!;
      const b = barycentre([pp("A", p.A.x, p.A.y, p.alpha), pp("B", p.B.x, p.B.y, p.beta)]);
      expect(b.type).toBe("unique");
      if (b.type === "unique") expect(egalPt(b.G, th.G)).toBe(true);
      // directions et longueurs reportées
      expect(egalPt(vec(p.A, th.P), fois(S, u))).toBe(true);
      expect(egalPt(vec(p.A, th.Q), fois(p.beta, u))).toBe(true);
      expect(colineaires(vec(p.A, p.B), u)).toBe(false);
      // P est sur la demi-droite : AP = |S| k u0 (même sens que u0)
      expect(egalPt(vec(p.A, th.P), fois(mul(q(signe(S)), mul(S, c!.k)), c!.u0))).toBe(true);
      // Thalès : (QG) // (PB) et G sur (AB)
      expect(alignes(p.A, p.B, th.G)).toBe(true);
      expect(estNul(sub(mul(vec(th.Q, th.G).x, vec(th.P, p.B).y), mul(vec(th.Q, th.G).y, vec(th.P, p.B).x)))).toBe(true);
      // AQ = t AP et AG = t AB
      expect(egalPt(vec(p.A, th.Q), fois(c!.t, vec(p.A, th.P)))).toBe(true);
      expect(egalPt(vec(p.A, th.G), fois(c!.t, vec(p.A, p.B)))).toBe(true);
      // relation vectorielle
      const rel = plus(fois(p.alpha, vec(th.G, p.A)), fois(p.beta, vec(th.G, p.B)));
      expect(estNul(rel.x) && estNul(rel.y)).toBe(true);
      // cohérence avec le moteur
      const m = thales(p.A, p.B, p.alpha, p.beta, u);
      expect(m && egalPt(m.G, th.G)).toBe(true);
    }
    expect(vus).toBeGreaterThan(150);
  });

  it("défis : 25 graines, manipulations juste et fausse, étapes", async () => {
    const { SPEC, construire } = await charger();
    expect(SPEC.id).toBe("construction-thales");
    for (let g = 1; g <= 25; g++) {
      for (const gen of SPEC.defis) {
        const d = gen(g);
        if (d.manip) {
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
          expect(construire(d.manip.solutionP)).not.toBeNull();
          expect(construire(d.manip.fausseP)).not.toBeNull();
        } else {
          expect(d.verifier(d.solution).ok).toBe(true);
          expect(d.verifier(d.fausse).ok).toBe(false);
        }
      }
    }
    expect(SPEC.guidees).toHaveLength(3);
    for (const ex of SPEC.exemples) expect(SPEC.etapes(ex.p).length).toBeGreaterThanOrEqual(5);
  });
});
