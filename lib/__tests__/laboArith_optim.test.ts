import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ExpOptim from "@/components/labo-arith/ExpOptim";
import {
  EXEMPLES_OPTIM,
  PARAMS_DEFAUT,
  POINTS_MAX,
  compterAdmissibles,
  evaluerPoint,
  fenetre,
  genererDefiOptim,
  lireChamp,
  lireParamsOptim,
  reponseDefiOptim,
  resoudre,
  textesDepuis,
  verifierDefiOptim,
  familleSolutions,
  type ParamsOptim,
} from "@/lib/laboArith/optim";

const P = (o: Partial<ParamsOptim>): ParamsOptim => ({ ...PARAMS_DEFAUT, ...o });

/** Force brute indépendante : tous les (x, y) de 0 à 1000. */
function brute(p: ParamsOptim): Array<[number, number]> {
  const r: Array<[number, number]> = [];
  for (let x = 0; x <= 1000; x++)
    for (let y = 0; y <= 1000; y++) {
      const t = p.p * x + p.q * y;
      if (p.type === "egal" ? t !== p.B : t > p.B) continue;
      if (x < p.xmin || x > p.xmax || y < p.ymin || y > p.ymax || x + y > p.nmax) continue;
      r.push([x, y]);
    }
  return r;
}

describe("optimisation sous contraintes", () => {
  it("exemples du cahier des charges", () => {
    expect(resoudre(P({ p: 6, q: 4, B: 26, type: "egal" })).nbAdmissibles).toBe(2);
    expect(resoudre(P({ p: 6, q: 4, B: 26, type: "inf" })).nbAdmissibles).toBe(21);
    const sacs = resoudre(P({ p: 9, q: 4, B: 100, nmax: 20, critere: "maxGain", g1: 7, g2: 3 }));
    expect(sacs.liste.map((c) => [c.x, c.y])).toEqual([[8, 7], [4, 16]]);
    expect(sacs.optimum).toBe(77);
    const veh = resoudre(P({ p: 12, q: 5, B: 134, critere: "minSomme" }));
    expect(veh.optimum).toBe(17);
    expect(veh.optimaux).toEqual([{ x: 7, y: 10 }]);
    const imp = resoudre(P({ p: 6, q: 9, B: 100 }));
    expect(imp.nbAdmissibles).toBe(0);
    expect(imp.optimum).toBeNull();
    expect(imp.raison).toContain("PGCD(6 ; 9) = 3 ne divise pas B = 100");
  });
  it("ex æquo", () => {
    const r = resoudre(P({ p: 7, q: 7, B: 49 }));
    expect(r.nbAdmissibles).toBe(8);
    expect(r.nbOptimaux).toBe(8);
  });
  it("accord avec la force brute (nombre, optimum) sur une plage de paramètres", () => {
    const criteres = ["maxSomme", "minSomme", "minReste", "maxGain"] as const;
    let k = 0;
    for (let p = 1; p <= 13; p += 3)
      for (let q = 2; q <= 11; q += 3)
        for (const B of [0 + 1, 17, 40, 61])
          for (const type of ["egal", "inf"] as const) {
            const crit = criteres[k++ % 4];
            const prm = P({ p, q, B, type, critere: crit, g1: 5, g2: 2, xmax: k % 2 ? 4 : 999, ymin: k % 3 === 0 ? 1 : 0, nmax: k % 5 === 0 ? 6 : 999 });
            const b = brute(prm);
            const r = resoudre(prm);
            expect(r.nbAdmissibles).toBe(b.length);
            expect(compterAdmissibles(prm)).toBe(b.length);
            if (b.length > 0) {
              const vals = b.map(([x, y]) => (crit === "minReste" ? B - p * x - q * y : crit === "maxGain" ? 5 * x + 2 * y : x + y));
              const opt = crit === "maxSomme" || crit === "maxGain" ? Math.max(...vals) : Math.min(...vals);
              expect(r.optimum).toBe(opt);
              expect(r.nbOptimaux).toBe(vals.filter((v) => v === opt).length);
              expect(r.raison).toBeNull();
            } else expect(r.raison).toBeTruthy();
          }
  });
  it("égalité : existence ssi PGCD divise B (sans bornes, hors positivité)", () => {
    for (let p = 1; p <= 12; p++)
      for (let q = 1; q <= 12; q++) {
        const g = (function f(a: number, b: number): number { return b ? f(b, a % b) : a; })(p, q);
        const r = resoudre(P({ p, q, B: 100, type: "egal" }));
        if (100 % g !== 0) expect(r.nbAdmissibles).toBe(0);
      }
  });
  it("raisons : bornes incompatibles, minimum trop cher, solutions négatives", () => {
    expect(resoudre(P({ xmin: 5, xmax: 2 })).raison).toContain("incompatibles");
    expect(resoudre(P({ type: "inf", p: 5, q: 5, B: 20, xmin: 3, ymin: 3 })).raison).toContain("dépasse B");
    expect(resoudre(P({ p: 6, q: 9, B: 3, type: "egal" })).raison).toContain("x < 0 ou y < 0");
    expect(resoudre(P({ p: 6, q: 4, B: 26, type: "egal", xmin: 4 })).raison).toContain("aucun ne respecte");
  });
  it("évaluation d'un point et violations", () => {
    const e = evaluerPoint(P({ p: 6, q: 4, B: 26 }), 2, 2);
    expect(e.admissible).toBe(false);
    expect(e.violations).toHaveLength(1);
    expect(e.total).toBe(20);
    expect(evaluerPoint(P({ p: 6, q: 4, B: 26 }), 1, 5).admissible).toBe(true);
    expect(evaluerPoint(P({ type: "inf", xmax: 1 }), 3, 0).violations.some((v) => v.includes("x max"))).toBe(true);
  });
  it("famille de solutions", () => {
    const f = familleSolutions(P({ p: 6, q: 4, B: 26 }))!;
    expect(6 * f.x0 + 4 * f.y0).toBe(26);
    expect(6 * (f.x0 + f.dx) + 4 * (f.y0 - f.dy)).toBe(26);
    expect(familleSolutions(P({ p: 6, q: 9, B: 100 }))).toBeNull();
  });
  it("fenêtre d'affichage ≤ 1500 points", () => {
    expect(fenetre(10, 10, 5, 5).zoom).toBe(false);
    for (const [X, Y] of [[999, 999], [300, 150], [5, 900], [2000, 3]] as const) {
      const f = fenetre(X, Y, 10 ** 6, -4);
      if ((X + 1) * (Y + 1) > POINTS_MAX) expect(f.zoom).toBe(true);
      expect((f.wx + 1) * (f.wy + 1)).toBeLessThanOrEqual(POINTS_MAX);
      expect(f.x0 + f.wx).toBeLessThanOrEqual(X);
      expect(f.y0).toBeGreaterThanOrEqual(0);
    }
  });
  it("lecture des champs, valeurs absurdes bornées", () => {
    expect(lireChamp("0", "p").ok).toBe(false);
    expect(lireChamp("100", "p").ok).toBe(false);
    expect(lireChamp("", "B").ok).toBe(false);
    expect(lireChamp("abc", "xmin").ok).toBe(false);
    expect(lireChamp("−3", "xmin").ok).toBe(false);
    expect(lireChamp("99999999999999999999", "B").ok).toBe(false);
    expect(lireChamp("999", "B")).toEqual({ ok: true, valeur: 999 });
    const t = { ...textesDepuis(PARAMS_DEFAUT), p: "zz", B: "-5" };
    const l = lireParamsOptim(t, "egal", "maxSomme");
    expect(l.erreurs).toHaveLength(2);
    expect(l.params.p).toBe(PARAMS_DEFAUT.p);
  });
  it("cas extrêmes : grande région sans plantage", () => {
    const r = resoudre(P({ p: 1, q: 1, B: 999, type: "inf" }));
    expect(r.nbAdmissibles).toBe((1000 * 1001) / 2);
    expect(r.tronque).toBe(true);
    expect(r.optimum).toBe(999);
    expect(r.nbOptimaux).toBe(1000);
  });
  it("exemples prédéfinis cohérents", () => {
    expect(EXEMPLES_OPTIM.length).toBeGreaterThanOrEqual(5);
    for (const e of EXEMPLES_OPTIM) expect(resoudre(e.params).X).toBe(Math.floor(e.params.B / e.params.p));
    expect(resoudre(EXEMPLES_OPTIM.find((e) => e.id === "gain-40")!.params).nbAdmissibles).toBeGreaterThan(0);
  });
  it("défis : 3 niveaux, reproductibles, réponse calculée", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiOptim(g);
      expect(genererDefiOptim(g)).toEqual(d);
      expect(d.enonce.startsWith(`Niveau ${((g - 1) % 3) + 1}`)).toBe(true);
      const att = reponseDefiOptim(d);
      expect(verifierDefiOptim(d, String(att)).ok).toBe(true);
      expect(verifierDefiOptim(d, String(att + 1)).ok).toBe(false);
      expect(verifierDefiOptim(d, "abc").saisieInvalide).toBe(true);
      if (d.genre === "valeur") expect(resoudre(d.params).nbAdmissibles).toBeGreaterThan(0);
      if (d.genre !== "valeur") expect(att).toBe(brute(d.params).length);
    }
  });
  it("rendu statique sans exception", () => {
    for (const e of [undefined, ...EXEMPLES_OPTIM.map((x) => x.id)]) expect(renderToStaticMarkup(createElement(ExpOptim, { exemple: e }))).toContain("Optimisation");
  });
});
