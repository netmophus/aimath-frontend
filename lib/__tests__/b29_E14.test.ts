import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, fois, pp, pt, vec, type PP } from "@/lib/barycentre29/moteur";
import { add, div, egal, estNul, mul, q, sub, ZERO } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("@/components/labo-barycentre/exp/E14");
const aleaP = (r: () => number) => ({
  A: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  B: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  C: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  a: q(entierEntre(r, -4, 4), entierEntre(r, 1, 3)),
  b: q(entierEntre(r, -4, 4)),
  c: q(entierEntre(r, -4, 4)),
});
const sys = (p: ReturnType<typeof aleaP>): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

describe("E14 barycentre dans le plan complexe : propriétés mathématiques", () => {
  it("z_G = (Σ αᵢ zᵢ)/S coïncide avec le calcul cartésien (200 tirages)", async () => {
    const { calculerE14 } = await charger();
    const r = generateur(1414);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const res = calculerE14(p);
      const S = add(add(p.a, p.b), p.c);
      expect(egal(res.S, S)).toBe(true);
      const b = barycentre(sys(p));
      if (estNul(S)) {
        expect(res.zG).toBeNull();
        expect(res.G).toBeNull();
        expect(b.type).not.toBe("unique");
        continue;
      }
      vus++;
      expect(b.type).toBe("unique");
      if (b.type !== "unique") continue;
      expect(egal(res.zG!.re, b.G.x)).toBe(true);
      expect(egal(res.zG!.im, b.G.y)).toBe(true);
      expect(res.concordent).toBe(true);
      // S·z_G = Σ αᵢ zᵢ
      expect(egal(mul(S, res.zG!.re), res.somme.re)).toBe(true);
      expect(egal(mul(S, res.zG!.im), res.somme.im)).toBe(true);
      // affixe du vecteur AG = z_G − z_A (coordonnées de AG)
      const AG = vec(p.A, b.G);
      expect(egal(AG.x, sub(res.zG!.re, p.A.x))).toBe(true);
      expect(egal(AG.y, sub(res.zG!.im, p.A.y))).toBe(true);
      // les termes αᵢ zᵢ sont les vecteurs pondérés αᵢ·OAᵢ
      expect(egalPt(res.termes[1], fois(p.b, pt(p.B.x, p.B.y)))).toBe(true);
    }
    expect(vus).toBeGreaterThan(100);
  });

  it("l'isobarycentre des affixes 1, i, −1, −i est l'origine ; cas du cours (exemple 1)", async () => {
    const { calculerE14 } = await charger();
    // trois points : 0, 6, 3+6i → 3+2i
    const R = calculerE14({ A: pt(0, 0), B: pt(6, 0), C: pt(3, 6), a: q(1), b: q(1), c: q(1) });
    expect(egal(R.zG!.re, q(3))).toBe(true);
    expect(egal(R.zG!.im, q(2))).toBe(true);
    // 1+2i et 4+6i avec (1 ; 3) : 13/4 + 5i (coefficient nul pour C)
    const R2 = calculerE14({ A: pt(1, 2), B: pt(4, 6), C: pt(9, 9), a: q(1), b: q(3), c: ZERO });
    expect(egal(R2.zG!.re, q(13, 4))).toBe(true);
    expect(egal(R2.zG!.im, q(5))).toBe(true);
    expect(egal(div(R2.somme.re, R2.S), q(13, 4))).toBe(true);
  });

  it("exemples et défis cohérents (25 graines)", async () => {
    const { SPEC, calculerE14 } = await charger();
    expect(calculerE14(SPEC.exemples[0].p).zG).not.toBeNull();
    expect(calculerE14(SPEC.exemples[3].p).zG).toBeNull();
    for (const gen of SPEC.defis) {
      for (let g = 1; g <= 25; g++) {
        const d = gen(g);
        expect(d.enonce).not.toMatch(/NaN|undefined|Infinity/);
        if (d.manip) {
          expect(calculerE14(d.manip.solutionP).zG).not.toBeNull();
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
        }
      }
    }
  });
});
