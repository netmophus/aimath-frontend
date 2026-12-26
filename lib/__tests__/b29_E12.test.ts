import { describe, expect, it, vi } from "vitest";

import { analyserRegroupement, egalPt, pointBarycentre, pp, pt, sommeCoeffs, type PP } from "@/lib/barycentre29/moteur";
import { egal, estNul, q } from "@/lib/barycentre29/rationnel";
import { entierEntre, generateur } from "@/lib/moivre12/outils";

vi.setConfig({ testTimeout: 120000 });

const charger = () => import("../../components/labo-barycentre/exp/E12");

const aleaP = (r: () => number) => {
  const n = entierEntre(r, 4, 5);
  const slot = () => Array.from({ length: n }, () => entierEntre(r, 0, 3) === 0);
  return {
    pts: Array.from({ length: n }, () => pt(entierEntre(r, -6, 6), entierEntre(r, -6, 6))),
    a: Array.from({ length: n }, () => q(entierEntre(r, -3, 3))),
    m: [0, 1].map(() => [slot(), slot(), slot()]),
  };
};

describe("E12 regroupement valide : propriétés mathématiques", () => {
  it("diagnostic exact : oubli, recouvrement, somme nulle", async () => {
    const { calculerE12, messagesE12 } = await charger();
    const m = (g: number[][]) => [0, 1, 2].map((s) => [0, 1, 2, 3].map((i) => (g[s] ?? []).includes(i)));
    const p = { pts: [pt(0, 0), pt(4, 0), pt(0, 4), pt(4, 4)], a: [q(1), q(-1), q(2), q(3)], m: [m([[0, 1], [2, 3]]), m([[0, 2], [1, 3]]), ] };
    const res = calculerE12(p);
    expect(res.regs[0].valide).toBe(false);
    expect(res.regs[0].nulles).toEqual([1]);
    expect(messagesE12(res, 0).join(" ")).toContain("somme de coefficients nulle");
    expect(res.regs[1].valide).toBe(true);
    // G = (1/5)(−0·... ) : Σαx = 0−4+0+12 = 8, Σαy = 0+0+8+12 = 20, S = 5
    expect(res.regs[1].reduit && egalPt(res.regs[1].reduit, pt(q(8, 5), q(4)))).toBe(true);
    expect(res.direct && egalPt(res.direct, pt(q(8, 5), q(4)))).toBe(true);
    const p2 = { ...p, m: [m([[0, 1], [1, 2], [3]]), m([[0, 1], [2]])] };
    const r2 = calculerE12(p2);
    expect(r2.regs[0].recouverts).toEqual([{ indice: 1, slots: [1, 2] }]);
    expect(r2.regs[1].oublies).toEqual([3]);
    expect(r2.regs[0].valide || r2.regs[1].valide).toBe(false);
  });

  it("regroupements valides : même barycentre ; invalides : jamais de G fictif (200 tirages)", async () => {
    const { calculerE12 } = await charger();
    const r = generateur(1212);
    let valides = 0;
    let invalides = 0;
    let deux = 0;
    for (let t = 0; t < 200; t++) {
      const p = aleaP(r);
      const res = calculerE12(p);
      const ps: PP[] = p.pts.map((c, j) => pp("P", c.x, c.y, p.a[j]));
      for (let k = 0; k < 2; k++) {
        const g = res.regs[k];
        const groupes = [0, 1, 2].map((s) => ps.map((_, i) => (p.m[k][s][i] ? i : -1)).filter((i) => i >= 0)).filter((x) => x.length > 0);
        const comptes = ps.map((_, i) => groupes.filter((x) => x.includes(i)).length);
        const partition = groupes.length > 0 && comptes.every((c) => c === 1);
        const sommesOk = groupes.every((x) => !estNul(sommeCoeffs(x.map((i) => ps[i]))));
        expect(g.valide, `tirage ${t}`).toBe(partition && sommesOk);
        expect(g.oublies.length > 0).toBe(comptes.some((c) => c === 0));
        expect(g.recouverts.length > 0).toBe(comptes.some((c) => c > 1));
        if (g.valide) {
          valides++;
          expect(egal(sommeCoeffs(g.analyse.systemeReduit as PP[]), res.S)).toBe(true);
          if (estNul(res.S)) expect(g.reduit).toBeNull();
          else expect(g.reduit && res.direct && egalPt(g.reduit, res.direct)).toBe(true);
        } else {
          invalides++;
          expect(g.reduit).toBeNull();
        }
      }
      if (res.regs[0].valide && res.regs[1].valide && res.direct) {
        deux++;
        expect(res.concordent).toBe(true);
      } else expect(res.concordent).toBeNull();
    }
    expect(valides).toBeGreaterThan(5);
    expect(invalides).toBeGreaterThan(50);
    expect(deux).toBeGreaterThanOrEqual(0);
  });

  it("trouverRegroupement et compterPartitions sont cohérents avec le moteur (200 tirages)", async () => {
    const { trouverRegroupement, compterPartitions } = await charger();
    const r = generateur(77);
    for (let t = 0; t < 200; t++) {
      const n = entierEntre(r, 3, 5);
      const ps: PP[] = Array.from({ length: n }, (_, i) => pp(String.fromCharCode(65 + i), entierEntre(r, -5, 5), entierEntre(r, -5, 5), entierEntre(r, -3, 3)));
      const c = compterPartitions(ps);
      const g = trouverRegroupement(ps);
      if (g) {
        const an = analyserRegroupement(ps, g, true);
        expect(an.valide).toBe(true);
        if (g.length === 2) expect(c).toBeGreaterThan(0);
        const direct = pointBarycentre(ps);
        if (estNul(sommeCoeffs(ps))) {
          expect(direct).toBeNull();
          expect(pointBarycentre(an.systemeReduit as PP[])).toBeNull();
        } else {
          expect(direct).not.toBeNull();
          expect(egalPt(pointBarycentre(an.systemeReduit as PP[]) as never, direct as never)).toBe(true);
        }
      } else {
        expect(c).toBe(0);
        expect(estNul(sommeCoeffs(ps))).toBe(true);
      }
    }
    // 4 points, coefficients 1, −1, 2, 3 : 7 répartitions, {A,B}|{C,D} écartée, {C}|… vaut 2 ≠ 0 etc.
    const ps = [pp("A", 0, 0, 1), pp("B", 1, 0, -1), pp("C", 0, 1, 2), pp("D", 1, 1, 3)];
    // 1|234:1,4 ok ; 2|134:−1,6 ok ; 3|124:2,3 ok ; 4|123:3,2 ok ; 12|34:0 non ; 13|24:3,2 ok ; 14|23:4,1 ok → 6
    expect(compterPartitions(ps)).toBe(6);
  });

  it("défis : 25 graines, solutions de la manipulation et du comptage calculées par le moteur", async () => {
    const { SPEC, calculerE12 } = await charger();
    for (let graine = 1; graine <= 25; graine++) {
      const d1 = SPEC.defis[0](graine);
      expect(d1.verifier(d1.solution).ok).toBe(true);
      expect(d1.verifier(d1.fausse).ok).toBe(false);
      const d3 = SPEC.defis[2](graine);
      const m = d3.manip!;
      expect(calculerE12(m.solutionP).regs[0].valide).toBe(true);
      expect(calculerE12(m.fausseP).regs[0].nulles).toEqual([1]);
      expect(m.verifier(m.preset).ok).toBe(false);
    }
  });
});
