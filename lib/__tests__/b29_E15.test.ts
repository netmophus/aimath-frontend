import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, fois, membreGauche, pp, pt, relationFondamentale, vec, vecteurPondere, type PP } from "@/lib/barycentre29/moteur";
import { add, egal, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("@/components/labo-barycentre/exp/E15");
const aleaP = (r: () => number) => ({
  A: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  B: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  C: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  a: q(entierEntre(r, -4, 4), entierEntre(r, 1, 3)),
  b: q(entierEntre(r, -4, 4)),
  c: q(entierEntre(r, -4, 4)),
  M: pt(entierEntre(r, -10, 10), entierEntre(r, -10, 10)),
});
const sys = (p: ReturnType<typeof aleaP>): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

describe("E15 relation vectorielle fondamentale : propriétés mathématiques", () => {
  it("Σ αᵢ·MAᵢ = S·MG pour tout M quand S ≠ 0 (200 tirages)", async () => {
    const { calculerE15 } = await charger();
    const r = generateur(1515);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const res = calculerE15(p);
      const S = add(add(p.a, p.b), p.c);
      if (estNul(S)) {
        expect(res.G).toBeNull();
        expect(res.droit).toBeNull();
        expect(res.egaux).toBeNull();
        // vecteur constant : indépendant de M
        const autreM = pt(entierEntre(r, -10, 10), entierEntre(r, -10, 10));
        expect(egalPt(membreGauche(sys(p), autreM), res.gauche)).toBe(true);
        expect(egalPt(res.constant!, res.gauche)).toBe(true);
        continue;
      }
      vus++;
      expect(res.egaux).toBe(true);
      expect(egalPt(res.gauche, res.droit!)).toBe(true);
      expect(relationFondamentale(sys(p), p.M)!.egaux).toBe(true);
      // somme bout à bout = membre de gauche
      expect(egalPt(res.partielles[2], res.gauche)).toBe(true);
      // somme des termes
      const t = res.termes;
      expect(egalPt({ x: add(add(t[0].x, t[1].x), t[2].x), y: add(add(t[0].y, t[1].y), t[2].y) }, res.gauche)).toBe(true);
      // M = G : les deux membres sont nuls
      const G = (barycentre(sys(p)) as { G: ReturnType<typeof pt> }).G;
      const enG = calculerE15({ ...p, M: G });
      expect(estNul(enG.gauche.x) && estNul(enG.gauche.y)).toBe(true);
      expect(enG.egaux).toBe(true);
      // M = origine : S·OG = Σ αᵢ·OAᵢ
      expect(egalPt(fois(S, vec(pt(0, 0), G)), vecteurPondere(sys(p), pt(0, 0)))).toBe(true);
    }
    expect(vus).toBeGreaterThan(100);
  });

  it("exemples et défis cohérents (25 graines)", async () => {
    const { SPEC, calculerE15 } = await charger();
    expect(calculerE15(SPEC.exemples[0].p).egaux).toBe(true);
    const ex = calculerE15(SPEC.exemples[1].p);
    expect(estNul(ex.gauche.x) && estNul(ex.gauche.y)).toBe(true);
    expect(calculerE15(SPEC.exemples[3].p).G).toBeNull();
    // exemple 1 du cours : G(2 ; 3/2)
    expect(egal(calculerE15(SPEC.defaut).G!.y, q(3, 2))).toBe(true);
    for (const gen of SPEC.defis) {
      for (let g = 1; g <= 25; g++) {
        const d = gen(g);
        expect(d.enonce).not.toMatch(/NaN|undefined|Infinity/);
        if (d.manip) {
          expect(calculerE15(d.manip.solutionP).egaux).toBe(true);
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
        }
      }
    }
  });
});
