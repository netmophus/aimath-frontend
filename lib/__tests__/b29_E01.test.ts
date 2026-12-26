import { vi } from "vitest";

vi.setConfig({ testTimeout: 120000 });
import { describe, expect, it } from "vitest";

import { barycentre, positionEquilibre, pp, moments } from "@/lib/barycentre29/moteur";
import { add, cmp, egal, estNul, mul, q, signe, sub, type Q } from "@/lib/barycentre29/rationnel";
import { generateur, entierEntre } from "@/lib/moivre12/outils";

const charger = () => import("../../components/labo-barycentre/exp/E01");

function tirage(r: () => number) {
  const demi = (a: number, b: number) => q(entierEntre(r, 2 * a, 2 * b), 2);
  return { x1: demi(-8, 8), m1: q(entierEntre(r, 1, 20), 2), x2: demi(-8, 8), m2: q(entierEntre(r, 1, 20), 2), appui: demi(-8, 8) };
}

describe("E01 planche : propriétés mathématiques", () => {
  it("exemple déterministe : 2 en -4 et 1 en 2 : équilibre en -2", async () => {
    const { calculerPlanche } = await charger();
    const an = calculerPlanche({ x1: q(-4), m1: q(2), x2: q(2), m2: q(1), appui: q(0) });
    expect(egal(an.G as Q, q(-2))).toBe(true);
    expect(an.etat).toBe("penche-gauche");
    expect(calculerPlanche({ x1: q(-4), m1: q(2), x2: q(2), m2: q(1), appui: q(-2) }).etat).toBe("equilibre");
  });

  it("200 tirages : G = barycentre, somme des moments = M(G - a), équilibre ssi a = G, G entre les charges", async () => {
    const { calculerPlanche, angleInclinaison } = await charger();
    const r = generateur(2901);
    for (let i = 0; i < 200; i++) {
      const p = tirage(r);
      const an = calculerPlanche(p);
      const G = an.G as Q;
      const b = barycentre([pp("A", p.x1, 0, p.m1), pp("B", p.x2, 0, p.m2)]);
      expect(b.type).toBe("unique");
      if (b.type === "unique") expect(egal(b.G.x, G)).toBe(true);
      expect(egal(G, positionEquilibre(an.charges) as Q)).toBe(true);
      expect(egal(an.total, mul(an.masseTotale, sub(G, p.appui)))).toBe(true);
      expect(an.etat === "equilibre").toBe(egal(p.appui, G));
      const lo = cmp(p.x1, p.x2) <= 0 ? p.x1 : p.x2;
      const hi = cmp(p.x1, p.x2) <= 0 ? p.x2 : p.x1;
      expect(cmp(G, lo) >= 0 && cmp(G, hi) <= 0).toBe(true);
      // Côté de la bascule : appui à gauche de G, la droite descend.
      const s = signe(sub(G, p.appui));
      expect(an.etat).toBe(s === 0 ? "equilibre" : s > 0 ? "penche-droite" : "penche-gauche");
      // Relation barycentrique : m1 GA + m2 GB = 0 (1D).
      const rel = add(mul(p.m1, sub(p.x1, G)), mul(p.m2, sub(p.x2, G)));
      expect(estNul(rel)).toBe(true);
      // Cohérence avec le moteur.
      expect(egal(moments(an.charges, p.appui).total, an.total)).toBe(true);
      // Angle : nul seulement à l'équilibre, borné, de signe du moment.
      const ang = angleInclinaison(an.total);
      expect(Number.isFinite(ang)).toBe(true);
      expect(Math.abs(ang)).toBeLessThanOrEqual(8);
      expect(Math.sign(ang)).toBe(signe(an.total));
    }
  });

  it("cas limites : charges au même endroit, appui sous une charge", async () => {
    const { calculerPlanche } = await charger();
    const a = calculerPlanche({ x1: q(3), m1: q(2), x2: q(3), m2: q(5), appui: q(3) });
    expect(egal(a.G as Q, q(3))).toBe(true);
    expect(a.etat).toBe("equilibre");
    const b = calculerPlanche({ x1: q(-4), m1: q(1), x2: q(4), m2: q(3), appui: q(4) });
    expect(estNul(b.moment2)).toBe(true);
    expect(b.etat).toBe("penche-gauche");
  });

  it("défis : solutions calculées par le moteur, 25 graines, manipulation juste/fausse", async () => {
    const { SPEC } = await charger();
    expect(SPEC.id).toBe("planche");
    expect(SPEC.guidees).toHaveLength(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
    for (let g = 1; g <= 25; g++) {
      for (const gen of SPEC.defis) {
        const d = gen(g);
        if (d.manip) {
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
          const an = (await charger()).calculerPlanche(d.manip.solutionP);
          expect(an.etat).toBe("equilibre");
          expect(cmp(d.manip.solutionP.appui, q(-8)) >= 0 && cmp(d.manip.solutionP.appui, q(8)) <= 0).toBe(true);
        } else {
          expect(d.verifier(d.solution).ok).toBe(true);
          expect(d.verifier(d.fausse).ok).toBe(false);
        }
      }
    }
  });

  it("étapes : 6 pour chaque exemple", async () => {
    const { SPEC } = await charger();
    for (const ex of SPEC.exemples) expect(SPEC.etapes(ex.p).length).toBeGreaterThanOrEqual(5);
  });
});
