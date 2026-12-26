import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, multiplier, normaliser, pp, pt, sommeCoeffs, type PP } from "@/lib/barycentre29/moteur";
import { add, div, egal, estNul, mul, q, somme, UN } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("@/components/labo-barycentre/exp/E10");
const aleaP = (r: () => number) => ({
  A: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  B: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  C: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  a: q(entierEntre(r, -4, 4)),
  b: q(entierEntre(r, -4, 4)),
  c: q(entierEntre(r, -4, 4)),
  k: q(entierEntre(r, -6, 6), entierEntre(r, 1, 4)),
});
const sys = (p: ReturnType<typeof aleaP>): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

describe("E10 homogénéité et normalisation : propriétés mathématiques", () => {
  it("k ≠ 0 : G est inchangé, la somme est multipliée par k (200 tirages)", async () => {
    const { calculerE10 } = await charger();
    const r = generateur(1010);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const res = calculerE10(p);
      const S = add(add(p.a, p.b), p.c);
      expect(egal(res.S, S)).toBe(true);
      expect(egal(res.Sk, mul(p.k, S))).toBe(true);
      if (estNul(S)) {
        expect(res.G0).toBeNull();
        expect(res.Gk).toBeNull();
        expect(res.lambdas).toBeNull();
        continue;
      }
      if (estNul(p.k)) {
        expect(res.G0).not.toBeNull();
        expect(res.Gk).toBeNull();
        expect(res.lambdasK).toBeNull();
        expect(barycentre(multiplier(sys(p), p.k)).type).toBe("somme-nulle-constant-nul");
        continue;
      }
      vus++;
      expect(res.meme).toBe(true);
      expect(egalPt(res.G0!, res.Gk!)).toBe(true);
      // les coefficients normalisés ne dépendent pas de k
      expect(res.lambdas!.every((l, j) => egal(l, res.lambdasK![j]))).toBe(true);
    }
    expect(vus).toBeGreaterThan(100);
  });

  it("normalisation : Σ λᵢ = 1 et G inchangé ; k = 1/S normalise (200 tirages)", async () => {
    const { calculerE10 } = await charger();
    const r = generateur(1011);
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const S = add(add(p.a, p.b), p.c);
      if (estNul(S)) {
        expect(normaliser(sys(p))).toBeNull();
        continue;
      }
      const n = normaliser(sys(p))!;
      expect(egal(somme(n.map((x) => x.a)), UN)).toBe(true);
      const pk = { ...p, k: div(UN, S) };
      const res = calculerE10(pk);
      expect(egal(res.Sk, UN)).toBe(true);
      expect(egal(sommeCoeffs(multiplier(sys(p), pk.k)), UN)).toBe(true);
      expect(egalPt(res.G0!, res.Gk!)).toBe(true);
      expect(res.coefsK.every((c, j) => egal(c, n[j].a))).toBe(true);
    }
  });

  it("exemples et défis cohérents (k = 0 sans barycentre, manipulation, 25 graines)", async () => {
    const { SPEC, calculerE10 } = await charger();
    expect(calculerE10(SPEC.exemples[0].p).meme).toBe(true);
    expect(calculerE10(SPEC.exemples[1].p).meme).toBe(true);
    expect(calculerE10(SPEC.exemples[3].p).Gk).toBeNull();
    expect(calculerE10(SPEC.exemples[3].p).G0).not.toBeNull();
    for (const gen of SPEC.defis) {
      for (let g = 1; g <= 25; g++) {
        const d = gen(g);
        expect(d.enonce).not.toMatch(/NaN|undefined|Infinity/);
        if (d.manip) {
          const res = calculerE10(d.manip.solutionP);
          expect(egal(res.Sk, UN)).toBe(true);
          expect(egalPt(res.G0!, res.Gk!)).toBe(true);
        }
      }
    }
  });
});
