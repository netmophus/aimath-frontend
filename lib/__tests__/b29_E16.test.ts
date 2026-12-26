import { describe, expect, it, vi } from "vitest";

import { alignes, barycentre, egalPt, fois, pp, pt, triangleNonDegenere, vec, type PP } from "@/lib/barycentre29/moteur";
import { add, div, egal, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("@/components/labo-barycentre/exp/E16");
const aleaP = (r: () => number) => ({
  A: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  B: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  C: pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6)),
  a: q(entierEntre(r, -4, 4)),
  b: q(entierEntre(r, -4, 4)),
  c: q(entierEntre(r, -4, 4)),
  g: entierEntre(r, 0, 2) as 0 | 1 | 2,
});
const sys = (p: ReturnType<typeof aleaP>): PP[] => [pp("A", p.A.x, p.A.y, p.a), pp("B", p.B.x, p.B.y, p.b), pp("C", p.C.x, p.C.y, p.c)];

describe("E16 alignement par le barycentre : propriétés mathématiques", () => {
  it("regroupement valide : CG = (Sp/S)·CI et points alignés (200 tirages)", async () => {
    const { calculerE16 } = await charger();
    const r = generateur(1616);
    const vus = { ok: 0, nul: 0, somme: 0, indef: 0 };
    for (let i = 0; i < 200; i++) {
      const p = aleaP(r);
      const res = calculerE16(p);
      const S = add(add(p.a, p.b), p.c);
      const b = barycentre(sys(p));
      const ch = res.choisi;
      if (estNul(S)) {
        vus.somme++;
        expect(res.G).toBeNull();
        expect(ch.statut).toBe("somme-nulle");
        expect(ch.k).toBeNull();
        continue;
      }
      expect(b.type).toBe("unique");
      expect(egalPt(res.G!, (b as { G: ReturnType<typeof pt> }).G)).toBe(true);
      // trois regroupements : si valide, G est sur chaque droite (tiers, H)
      for (const g of res.groupes) {
        if (g.H === null) {
          expect(estNul(g.Sp)).toBe(true);
          expect(g.k).toBeNull();
          continue;
        }
        expect(g.relation).toBe(true);
        expect(g.alignes).toBe(true);
        expect(egalPt(vec(g.tiers, res.G!), fois(div(g.Sp, S), vec(g.tiers, g.H)))).toBe(true);
        expect(alignes(g.tiers, g.H, res.G!)).toBe(true);
      }
      if (ch.statut === "groupe-nul") vus.nul++;
      else if (ch.statut === "droite-indefinie") {
        vus.indef++;
        expect(egalPt(ch.H!, ch.tiers)).toBe(true);
      } else {
        vus.ok++;
        expect(ch.droiteDefinie).toBe(true);
      }
    }
    expect(vus.ok).toBeGreaterThan(80);
    expect(vus.nul).toBeGreaterThan(5);
    expect(vus.somme).toBeGreaterThan(5);
  });

  it("exemple du cours : G(2 ; 3), J(3 ; 9/2), k = 2/3 ; cas limites signalés", async () => {
    const { SPEC, calculerE16 } = await charger();
    const R = calculerE16(SPEC.defaut);
    expect(egalPt(R.G!, pt(2, 3))).toBe(true);
    expect(egalPt(R.choisi.H!, pt(3, q(9, 2)))).toBe(true);
    expect(egal(R.choisi.k!, q(2, 3))).toBe(true);
    expect(triangleNonDegenere(SPEC.defaut.A, SPEC.defaut.B, SPEC.defaut.C)).toBe(true);
    const statuts = SPEC.exemples.map((e) => calculerE16(e.p).choisi.statut);
    expect(statuts).toContain("groupe-nul");
    expect(statuts).toContain("droite-indefinie");
    expect(statuts).toContain("somme-nulle");
    expect(statuts[0]).toBe("ok");
  });

  it("défis cohérents (25 graines)", async () => {
    const { SPEC, calculerE16 } = await charger();
    for (const gen of SPEC.defis) {
      for (let g = 1; g <= 25; g++) {
        const d = gen(g);
        expect(d.enonce).not.toMatch(/NaN|undefined|Infinity/);
        if (d.manip) {
          const bon = calculerE16(d.manip.solutionP);
          expect(egal(bon.groupes[0].k!, q(1, 2))).toBe(true);
          expect(bon.groupes[0].droiteDefinie).toBe(true);
          expect(d.manip.verifier(d.manip.solutionP).ok).toBe(true);
          expect(d.manip.verifier(d.manip.fausseP).ok).toBe(false);
        }
      }
    }
  });
});
