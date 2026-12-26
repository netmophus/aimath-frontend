import { vi } from "vitest";

vi.setConfig({ testTimeout: 120000 });
import { describe, expect, it } from "vitest";

import { barycentre, pp, positionT, vec, fois, plus, pt } from "@/lib/barycentre29/moteur";
import { add, cmp, egal, estNul, mul, q, signe, sub, UN, type Q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

const charger = () => import("../../components/labo-barycentre/exp/E03");

function tirage(r: () => number) {
  const demi = (a: number, b: number) => q(entierEntre(r, 2 * a, 2 * b), 2);
  return { a: demi(-10, 10), b: demi(-10, 10), alpha: demi(-8, 8), beta: demi(-8, 8) };
}

describe("E03 position selon les signes : propriétés mathématiques", () => {
  it("cinq situations sur des exemples déterministes", async () => {
    const { analyserSignes } = await charger();
    const c = (alpha: number, beta: number) => analyserSignes({ a: q(-4), b: q(4), alpha: q(alpha), beta: q(beta) });
    expect(c(3, -1).pos).toBe("avant-A");
    expect(c(1, 0).pos).toBe("en-A");
    expect(c(2, 1).pos).toBe("entre");
    expect(c(0, 2).pos).toBe("en-B");
    expect(c(-1, 3).pos).toBe("apres-B");
    expect(c(-2, -1).pos).toBe("entre");
    expect(c(2, -2).pos).toBe("indefinie");
    expect(c(2, -2).g).toBeNull();
  });

  it("200 tirages : G = barycentre, relation, signes contraires <=> extérieur, t invariant par homothétie", async () => {
    const { analyserSignes } = await charger();
    const r = generateur(3301);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = tirage(r);
      const an = analyserSignes(p);
      if (estNul(add(p.alpha, p.beta))) {
        expect(an.g).toBeNull();
        expect(an.pos).toBe("indefinie");
        continue;
      }
      vus++;
      const b = barycentre([pp("A", p.a, 0, p.alpha), pp("B", p.b, 0, p.beta)]);
      expect(b.type).toBe("unique");
      if (b.type === "unique") expect(egal(b.G.x, an.g as Q)).toBe(true);
      // AG = t AB
      const g = an.g as Q;
      expect(egal(sub(g, p.a), mul(an.t as Q, sub(p.b, p.a)))).toBe(true);
      // relation barycentrique
      expect(estNul(add(an.rel!.alphaGA, an.rel!.betaGB))).toBe(true);
      expect(estNul(add(mul(p.alpha, sub(p.a, g)), mul(p.beta, sub(p.b, g))))).toBe(true);
      // classification
      const t = an.t as Q;
      expect(an.pos).toBe(positionT(t));
      if (signe(p.alpha) * signe(p.beta) > 0) expect(an.pos).toBe("entre");
      if (signe(p.alpha) * signe(p.beta) < 0) expect(["avant-A", "apres-B"]).toContain(an.pos);
      if (estNul(p.alpha)) expect(an.pos).toBe("en-B");
      if (estNul(p.beta)) expect(an.pos).toBe("en-A");
      // extérieur du côté du coefficient de plus grande valeur absolue
      if (signe(p.alpha) * signe(p.beta) < 0) {
        const plusGrandA = cmp(mul(p.alpha, p.alpha), mul(p.beta, p.beta)) > 0;
        expect(an.pos).toBe(plusGrandA ? "avant-A" : "apres-B");
      }
      // homothétie de rapport -3 : même t
      const k = q(-3);
      expect(egal(analyserSignes({ ...p, alpha: mul(k, p.alpha), beta: mul(k, p.beta) }).t as Q, t)).toBe(true);
      // bornes : 0 <= t <= 1 sssi pas à l'extérieur
      const dedans = signe(t) >= 0 && cmp(t, UN) <= 0;
      expect(dedans).toBe(an.pos === "entre" || an.pos === "en-A" || an.pos === "en-B");
      // point recalculé par le moteur
      const gp = plus(pt(p.a, 0), fois(t, vec(pt(p.a, 0), pt(p.b, 0))));
      expect(egal(gp.x, g)).toBe(true);
    }
    expect(vus).toBeGreaterThan(150);
  });

  it("défis : 25 graines, manipulations juste et fausse", async () => {
    const { SPEC, analyserSignes } = await charger();
    expect(SPEC.id).toBe("position-signes");
    for (let g = 1; g <= 25; g++) {
      for (const gen of SPEC.defis) {
        const d = gen(g);
        if (d.manip) {
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
          expect(analyserSignes(d.manip.solutionP).g).not.toBeNull();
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
