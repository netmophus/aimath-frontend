import { describe, expect, it, vi } from "vitest";

import { barycentre, egalPt, fois, membreGauche, plus, pp, pt, relationBarycentrique, vecteurOG, vec, type PP } from "@/lib/barycentre29/moteur";
import { add, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("@/components/labo-barycentre/exp/E09");
const aleaP = (r: () => number) => ({
  A: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  B: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  C: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  a: q(entierEntre(r, -4, 4)),
  b: q(entierEntre(r, -4, 4)),
  c: q(entierEntre(r, -4, 4)),
  Op: pt(entierEntre(r, -8, 8), entierEntre(r, -8, 8)),
});
const sys = (p: ReturnType<typeof aleaP>): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

describe("E09 existence et unicité : propriétés mathématiques", () => {
  it("G construit depuis une origine quelconque est indépendant de l'origine et vérifie la relation (200 tirages)", async () => {
    const { calculerE09 } = await charger();
    const r = generateur(909);
    let vus = 0;
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const res = calculerE09(p);
      const S = add(add(p.a, p.b), p.c);
      if (estNul(S)) {
        expect(res.G).toBeNull();
        expect(res.memePoint).toBeNull();
        res.lignes.forEach((l) => expect(l.og).toBeNull());
        continue;
      }
      vus++;
      expect(res.memePoint).toBe(true);
      const b = barycentre(sys(p));
      expect(b.type).toBe("unique");
      if (b.type === "unique") expect(egalPt(res.G!, b.G)).toBe(true);
      const rel = relationBarycentrique(sys(p));
      expect(rel?.nul).toBe(true);
      // OG = (1/S) Σ α OA depuis une origine O' quelconque
      const O2 = pt(entierEntre(r, -9, 9), entierEntre(r, -9, 9));
      expect(egalPt(plus(O2, vecteurOG(sys(p), O2)!), res.G!)).toBe(true);
    }
    expect(vus).toBeGreaterThan(100);
  });

  it("changement d'origine : Σ α ΩAᵢ = S·ΩO′ + Σ α O′Aᵢ ; unicité : S·GG′ = 0 force G = G′ (200 tirages)", () => {
    const r = generateur(910);
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const ps = sys(p);
      const S = add(add(p.a, p.b), p.c);
      const Om = pt(entierEntre(r, -9, 9), entierEntre(r, -9, 9));
      const gauche = membreGauche(ps, Om);
      const droite = plus(fois(S, vec(Om, p.Op)), membreGauche(ps, p.Op));
      expect(egalPt(gauche, droite)).toBe(true);
      if (!estNul(S)) {
        // deux points convenant : la différence S·GG′ est nulle, donc G′ = G
        const G = vecteurOG(ps, p.Op)!;
        const Gp = plus(p.Op, G);
        const Gpp = plus(Om, vecteurOG(ps, Om)!);
        expect(egalPt(Gp, Gpp)).toBe(true);
        expect(egalPt(fois(S, vec(Gp, Gpp)), pt(0, 0))).toBe(true);
      }
    }
  });

  it("exemples, défis et manipulation cohérents avec le moteur", async () => {
    const { SPEC, calculerE09 } = await charger();
    expect(calculerE09(SPEC.exemples[0].p).memePoint).toBe(true);
    expect(calculerE09(SPEC.exemples[3].p).G).toBeNull();
    for (const gen of SPEC.defis) {
      for (let g = 1; g <= 25; g++) {
        const d = gen(g);
        expect(d.enonce).not.toMatch(/NaN|undefined|Infinity/);
        if (d.manip) {
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
          const res = calculerE09(d.manip.solutionP);
          expect(egalPt(res.G!, d.manip.solutionP.Op)).toBe(true);
        }
      }
    }
  });
});
