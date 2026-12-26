import { describe, expect, it, vi } from "vitest";

import { barycentre, centreGravite, droite, egalPt, fois, intersection, medianes, milieu, pp, pt, triangleNonDegenere, vec } from "@/lib/barycentre29/moteur";
import { q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E06");

describe("E06 : centre de gravité du triangle", () => {
  it("exemples : nature des triangles et G", async () => {
    const { SPEC, analyserTriangle } = await charger();
    const nat = SPEC.exemples.map((e) => analyserTriangle(e.p).nature);
    expect(nat).toEqual(["acutangle", "rectangle", "isocele", "isocele", "obtusangle", "degenere"]);
    const rect = analyserTriangle(SPEC.exemples[1].p);
    expect(egalPt(rect.G, pt(q(-4, 3), q(0)))).toBe(true);
    expect(analyserTriangle(SPEC.exemples[5].p).nonDegenere).toBe(false);
  });

  it("200 tirages : concours des médianes en G, AG = 2/3 AI, G = isobarycentre", async () => {
    const { analyserTriangle } = await charger();
    const r = generateur(606);
    let nonDeg = 0;
    for (let i = 0; i < 200; i++) {
      const A = pt(entierEntre(r, -8, 8), entierEntre(r, -8, 8));
      const B = pt(entierEntre(r, -8, 8), entierEntre(r, -8, 8));
      const C = pt(entierEntre(r, -8, 8), entierEntre(r, -8, 8));
      const an = analyserTriangle({ A, B, C });
      const b = barycentre([pp("A", A.x, A.y, 1), pp("B", B.x, B.y, 1), pp("C", C.x, C.y, 1)]);
      expect(b.type).toBe("unique");
      if (b.type === "unique") expect(egalPt(b.G, an.G)).toBe(true);
      expect(egalPt(an.G, centreGravite(A, B, C))).toBe(true);
      expect(an.deuxTiers).toBe(true);
      const [mA, mB, mC] = medianes(A, B, C);
      expect(egalPt(an.I, milieu(B, C))).toBe(true);
      for (const m of [mA, mB, mC]) expect(egalPt(vec(m.sommet, an.G), fois(q(2, 3), vec(m.sommet, m.milieuOppose)))).toBe(true);
      expect(an.nonDegenere).toBe(triangleNonDegenere(A, B, C));
      if (an.nonDegenere) {
        nonDeg++;
        const inter = intersection(droite(A, an.I), droite(B, an.J));
        expect(inter.type).toBe("point");
        if (inter.type === "point") {
          expect(egalPt(inter.M, an.G)).toBe(true);
          const sur3 = intersection(droite(A, an.I), droite(C, an.K));
          expect(sur3.type === "point" && egalPt(sur3.M, an.G)).toBe(true);
        }
        expect(an.nature).not.toBe("degenere");
      } else {
        expect(an.nature).toBe("degenere");
      }
    }
    expect(nonDeg).toBeGreaterThan(150);
  });

  it("la fiche est complète", async () => {
    const { SPEC } = await charger();
    expect(SPEC.id).toBe("centre-gravite");
    expect(SPEC.guidees).toHaveLength(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
  });
});
