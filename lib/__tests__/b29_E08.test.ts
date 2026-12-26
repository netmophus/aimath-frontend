import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, membreGauche, pp, pt, sommeCoeffs, vec, fois, type PP } from "@/lib/barycentre29/moteur";
import { add, egal, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("@/components/labo-barycentre/exp/E08");
const aleaP = (r: () => number, somme: "libre" | "nulle") => {
  const a = entierEntre(r, -4, 4);
  const b = entierEntre(r, -4, 4);
  const c = somme === "nulle" ? -(a + b) : entierEntre(r, -4, 4);
  return {
    A: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
    B: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
    C: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
    a: q(a),
    b: q(b),
    c: q(c),
    M: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  };
};
const sys = (p: ReturnType<typeof aleaP>): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

describe("E08 somme nulle : propriétés mathématiques", () => {
  it("exemples : les trois situations sont bien classées", async () => {
    const { SPEC, calculerE08 } = await charger();
    const sit = SPEC.exemples.map((e) => calculerE08(e.p).situation);
    expect(sit.slice(0, 3)).toEqual(["unique", "constant-non-nul", "constant-nul"]);
    expect(sit[3]).toBe("constant-nul");
    for (const e of SPEC.exemples) {
      const r = calculerE08(e.p);
      if (r.situation !== "unique") expect(r.G).toBeNull();
    }
  });

  it("S = 0 : le vecteur Σ αᵢ·MAᵢ ne dépend pas de M (200 tirages)", async () => {
    const { calculerE08 } = await charger();
    const r = generateur(808);
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r, "nulle");
      const M2 = pt(entierEntre(r, -9, 9), entierEntre(r, -9, 9));
      expect(estNul(sommeCoeffs(sys(p)))).toBe(true);
      expect(egalPt(membreGauche(sys(p), p.M), membreGauche(sys(p), M2))).toBe(true);
      const res = calculerE08(p);
      expect(res.G).toBeNull();
      expect(res.situation).not.toBe("unique");
      expect(egalPt(res.v, res.vO)).toBe(true);
      expect(egalPt(res.v, res.vRef)).toBe(true);
      expect(res.situation === "constant-nul").toBe(estNul(res.v.x) && estNul(res.v.y));
    }
  });

  it("S ≠ 0 : G unique, somme = S·MG, nulle exactement en G (200 tirages)", async () => {
    const { calculerE08 } = await charger();
    const r = generateur(809);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r, "libre");
      const S = add(add(p.a, p.b), p.c);
      const res = calculerE08(p);
      if (estNul(S)) {
        expect(res.G).toBeNull();
        continue;
      }
      vus++;
      expect(res.situation).toBe("unique");
      const G = res.G!;
      expect(egal(res.S, S)).toBe(true);
      expect(egalPt(res.v, fois(S, vec(p.M, G)))).toBe(true);
      const enG = membreGauche(sys(p), G);
      expect(estNul(enG.x) && estNul(enG.y)).toBe(true);
      const b = barycentre(sys(p));
      expect(b.type).toBe("unique");
    }
    expect(vus).toBeGreaterThan(100);
  });

  it("défis : 25 graines, énoncés sans NaN, manipulation cohérente avec le moteur", async () => {
    const { SPEC, calculerE08 } = await charger();
    for (const gen of SPEC.defis) {
      for (let g = 1; g <= 25; g++) {
        const d = gen(g);
        expect(d.enonce).not.toMatch(/NaN|undefined|Infinity/);
        if (d.manip) {
          expect(calculerE08(d.manip.solutionP).situation).toBe("constant-nul");
          expect(calculerE08(d.manip.fausseP).situation).toBe("constant-non-nul");
        }
      }
    }
  });
});
