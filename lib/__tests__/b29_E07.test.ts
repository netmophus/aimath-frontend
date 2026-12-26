import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, fois, plus, pt, relationBarycentrique, relationFondamentale, vec, type PP, type Pt } from "@/lib/barycentre29/moteur";
import { add, div, estNul, mul, q, somme } from "@/lib/barycentre29/rationnel";
import { MAX_POINTS_B29 } from "@/lib/barycentre29/registre";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E07");

function tirage(r: () => number) {
  const n = entierEntre(r, 2, MAX_POINTS_B29);
  return { pts: Array.from({ length: n }, () => ({ P: pt(entierEntre(r, -7, 7), entierEntre(r, -7, 7)), a: q(entierEntre(r, -8, 8), entierEntre(r, 1, 4)) })) };
}

describe("E07 : barycentre de n points", () => {
  it("exemples déterministes", async () => {
    const { SPEC, analyser } = await charger();
    const [quatre, cinq, , nul, deux, somNulle] = SPEC.exemples.map((e) => analyser(e.p));
    expect(quatre.G).not.toBeNull();
    expect(cinq.G && egalPt(cinq.G, pt(q(1, 5), q(4, 5)))).toBe(true);
    expect(nul.G && egalPt(nul.G, pt(0, 0))).toBe(true);
    expect(deux.G && egalPt(deux.G, pt(-2, q(3, 2)))).toBe(true);
    expect(somNulle.G).toBeNull();
    expect(somNulle.type).not.toBe("unique");
    expect(estNul(somNulle.S)).toBe(true);
    for (const e of SPEC.exemples) expect(e.p.pts.length).toBeLessThanOrEqual(MAX_POINTS_B29);
  });

  it("200 tirages : relation barycentrique, formule, relation fondamentale, G inchangé par les opérations licites", async () => {
    const { analyser, systeme } = await charger();
    const r = generateur(707);
    let avecG = 0;
    for (let i = 0; i < 200; i++) {
      const p = tirage(r);
      const a = analyser(p);
      const ps = systeme(p);
      expect(estNul(a.S)).toBe(a.G === null);
      if (a.G === null) {
        expect(relationBarycentrique(ps)).toBeNull();
        expect(barycentre(ps).type).not.toBe("unique");
        continue;
      }
      avecG++;
      expect(egalPt(a.G, pt(div(a.Nx, a.S), div(a.Ny, a.S)))).toBe(true);
      expect(relationBarycentrique(ps)?.nul).toBe(true);
      const M = pt(entierEntre(r, -9, 9), entierEntre(r, -9, 9));
      expect(relationFondamentale(ps, M)?.egaux).toBe(true);
      // Ordre des points sans effet.
      const inverse = analyser({ pts: [...p.pts].reverse() }).G;
      expect(inverse && egalPt(inverse, a.G)).toBe(true);
      // Un point de coefficient nul n'influence pas G.
      const plusNul = analyser({ pts: [...p.pts, { P: M, a: q(0) }] }).G;
      expect(plusNul && egalPt(plusNul, a.G)).toBe(true);
      // Ajouter G lui-même avec un coefficient quelconque (somme non nulle) ne change pas G.
      const beta = q(entierEntre(r, 1, 5));
      if (!estNul(add(a.S, beta))) {
        const avecG2 = analyser({ pts: [...p.pts, { P: a.G, a: beta }] }).G;
        expect(avecG2 && egalPt(avecG2, a.G)).toBe(true);
      }
      // Homogénéité.
      const k = q(entierEntre(r, -5, 5), entierEntre(r, 1, 3));
      if (!estNul(k)) {
        const g2 = analyser({ pts: p.pts.map((x) => ({ ...x, a: mul(k, x.a) })) }).G;
        expect(g2 && egalPt(g2, a.G)).toBe(true);
      }
      expect(a.positifs + a.negatifs + a.nuls).toBe(p.pts.length);
    }
    expect(avecG).toBeGreaterThan(150);
  });

  it("l'isobarycentre est la moyenne des coordonnées", async () => {
    const { analyser } = await charger();
    const r = generateur(31);
    for (let i = 0; i < 200; i++) {
      const n = entierEntre(r, 2, MAX_POINTS_B29);
      const pts = Array.from({ length: n }, () => ({ P: pt(entierEntre(r, -9, 9), entierEntre(r, -9, 9)), a: q(1) }));
      const G = analyser({ pts }).G as Pt;
      expect(egalPt(G, pt(div(somme(pts.map((x) => x.P.x)), q(n)), div(somme(pts.map((x) => x.P.y)), q(n))))).toBe(true);
      const ps: PP[] = pts.map((x, k) => ({ nom: `P${k}`, ...x.P, a: x.a }));
      const v = ps.reduce((acc: Pt, x) => plus(acc, fois(x.a, vec(G, x))), pt(0, 0));
      expect(egalPt(v, pt(0, 0))).toBe(true);
    }
  });

  it("la fiche est complète", async () => {
    const { SPEC } = await charger();
    expect(SPEC.id).toBe("n-points");
    expect(SPEC.guidees).toHaveLength(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
  });
});
