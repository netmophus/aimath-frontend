import { describe, expect, it, vi } from "vitest";

import { barycentre, det, egalPt, fois, pt, relationBarycentrique, triangleNonDegenere, vec, type Pt } from "@/lib/barycentre29/moteur";
import { q, signe, somme, estNul, div, mul, add, type Q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E05");

function tirage(r: () => number) {
  const P = () => pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6));
  const c = () => q(entierEntre(r, -6, 6), entierEntre(r, 1, 3));
  return { A: P(), B: P(), C: P(), a: c(), b: c(), c: c() };
}

/** Position de G par un critère indépendant : signes des déterminants (côtés orientés), triangle non aplati. */
function positionParDeterminants(A: Pt, B: Pt, C: Pt, G: Pt): "interieur" | "sur-un-cote" | "sommet" | "exterieur" {
  const orient = signe(det(vec(A, B), vec(A, C)));
  const s = [det(vec(A, B), vec(A, G)), det(vec(B, C), vec(B, G)), det(vec(C, A), vec(C, G))].map((d) => signe(d) * orient);
  if (s.some((x) => x < 0)) return "exterieur";
  const nuls = s.filter((x) => x === 0).length;
  return nuls === 0 ? "interieur" : nuls === 1 ? "sur-un-cote" : "sommet";
}

describe("E05 : barycentre de trois points", () => {
  it("exemples déterministes", async () => {
    const { analyser, textePosition } = await charger();
    const g = analyser({ A: pt(-3, -1), B: pt(3, -1), C: pt(0, 5), a: q(1), b: q(1), c: q(1) });
    expect(g.G && egalPt(g.G, pt(0, 1))).toBe(true);
    expect(g.pos.type).toBe("interieur");
    const cote = analyser({ A: pt(-4, -2), B: pt(4, -2), C: pt(0, 4), a: q(1), b: q(3), c: q(0) });
    expect(cote.G && egalPt(cote.G, pt(2, -2))).toBe(true);
    expect(cote.pos.type).toBe("sur-un-cote");
    expect(textePosition(cote.pos)).toContain("[AB]");
    const neg = analyser({ A: pt(-3, 0), B: pt(3, 0), C: pt(0, 3), a: q(1), b: q(1), c: q(-1) });
    expect(neg.G && egalPt(neg.G, pt(0, -3))).toBe(true);
    expect(neg.pos.type).toBe("exterieur");
    const nulle = analyser({ A: pt(-3, 0), B: pt(3, 0), C: pt(0, 3), a: q(1), b: q(1), c: q(-2) });
    expect(nulle.G).toBeNull();
    expect(nulle.pos.type).toBe("sans-barycentre");
    const aplati = analyser({ A: pt(-3, -1), B: pt(0, 0), C: pt(3, 1), a: q(1), b: q(1), c: q(1) });
    expect(aplati.pos.type).toBe("degenere");
    expect(aplati.G).not.toBeNull();
  });

  it("200 tirages : relation barycentrique, formule des coordonnées, position cohérente", async () => {
    const { analyser, systeme } = await charger();
    const r = generateur(2905);
    for (let i = 0; i < 200; i++) {
      const p = tirage(r);
      const an = analyser(p);
      const S = somme([p.a, p.b, p.c]);
      expect(estNul(S)).toBe(an.G === null);
      if (an.G === null) {
        expect(an.pos.type === "sans-barycentre" || an.pos.type === "degenere").toBe(true);
        expect(relationBarycentrique(systeme(p))).toBeNull();
        continue;
      }
      const rel = relationBarycentrique(systeme(p));
      expect(rel?.nul).toBe(true);
      const xG = div(add(add(mul(p.a, p.A.x), mul(p.b, p.B.x)), mul(p.c, p.C.x)), S);
      const yG = div(add(add(mul(p.a, p.A.y), mul(p.b, p.B.y)), mul(p.c, p.C.y)), S);
      expect(egalPt(an.G, pt(xG, yG))).toBe(true);
      expect(an.triangle).toBe(triangleNonDegenere(p.A, p.B, p.C));
      if (!an.triangle) {
        expect(an.pos.type).toBe("degenere");
        continue;
      }
      expect(an.pos.type).toBe(positionParDeterminants(p.A, p.B, p.C, an.G));
      // Coefficients normalisés de somme 1 et AG = (β/S) AB + (γ/S) AC.
      if ("lambdas" in an.pos) {
        expect(Number(somme(an.pos.lambdas as Q[]).n)).toBe(1);
        const ag = vec(p.A, an.G);
        const attendu = { x: add(mul(an.pos.lambdas[1], vec(p.A, p.B).x), mul(an.pos.lambdas[2], vec(p.A, p.C).x)), y: add(mul(an.pos.lambdas[1], vec(p.A, p.B).y), mul(an.pos.lambdas[2], vec(p.A, p.C).y)) };
        expect(egalPt(ag, attendu)).toBe(true);
      }
    }
  });

  it("homogénéité et moteur : G inchangé si on multiplie les coefficients", async () => {
    const { analyser } = await charger();
    const r = generateur(77);
    for (let i = 0; i < 200; i++) {
      const p = tirage(r);
      const k = q(entierEntre(r, 1, 5), entierEntre(r, 1, 3));
      const g1 = analyser(p).G;
      const g2 = analyser({ ...p, a: mul(k, p.a), b: mul(k, p.b), c: mul(k, p.c) }).G;
      expect(g1 === null).toBe(g2 === null);
      if (g1 && g2) expect(egalPt(g1, g2)).toBe(true);
      expect(Number(fois(k, pt(1, 1)).x.n)).toBeGreaterThan(0);
      expect(barycentre([]).type).toBe("vide");
    }
  });

  it("la fiche est complète", async () => {
    const { SPEC } = await charger();
    expect(SPEC.id).toBe("trois-points");
    expect(SPEC.guidees).toHaveLength(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
  });
});
