/**
 * Tests du moteur des expériences 5 à 8 (lib/resolution16/secondDegre16.ts).
 * Valeurs de référence : fixtures16/secondDegre16.json, produit par le script SymPy secondDegre16_sympy.py
 * (scratchpad c10/sympy/) : solutions exactes, discriminants, factorisations redéveloppées, identité 4a(az²+bz+c)=(2az+b)²−Δ.
 */
import { describe, expect, it } from "vitest";
import katex from "katex";

import { cx, modC, mul, sub, type Cx } from "@/lib/complexes";
import { evaluerPolynome, polynomesEgaux, polynomeDepuisRacines } from "@/lib/equationsComplexes";
import fixtures from "./fixtures16/secondDegre16.json";
import {
  analyseReelle,
  ecartIdentite,
  ecartSelonFacteur,
  etapesConstruction,
  lireCoefficient,
  pointsParabole,
  polynomeHK,
  racinesHK,
  resoudreComplet,
  trinomeDepuisRacines,
  verifEnsemblePiege,
} from "@/lib/resolution16/secondDegre16";

const C = (v: number[]): Cx => ({ re: v[0], im: v[1] });
const proche = (u: Cx, v: Cx, tol = 1e-9) => modC(sub(u, v)) <= tol * Math.max(1, modC(v));

describe("resoudreComplet contre SymPy", () => {
  for (const [i, f] of fixtures.resolutions.entries()) {
    it(`cas ${i + 1} : Δ, solutions, multiplicités, nature`, () => {
      const r = resoudreComplet(C(f.a), C(f.b), C(f.c));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(proche(r.delta, C(f.delta), 1e-9), `Δ ${JSON.stringify(r.delta)} / ${JSON.stringify(f.delta)}`).toBe(true);
      expect(Math.abs(r.moduleDelta - f.absDelta)).toBeLessThanOrEqual(1e-9 * Math.max(1, f.absDelta));
      expect(r.double).toBe(f.double);
      expect(r.racines).toHaveLength(f.racines.length);
      r.racines.forEach((z, k) => {
        expect(proche(z, C(f.racines[k].z), 1e-6), `solution ${k}`).toBe(true);
        expect(r.multiplicites[k]).toBe(f.racines[k].mult);
      });
      // chaque solution annule le trinôme, la factorisation se redéveloppe
      const p = [C(f.a), C(f.b), C(f.c)];
      for (const v of r.verifications) expect(v.bilan.estRacine).toBe(true);
      const rac = r.double ? [r.racines[0], r.racines[0]] : r.racines;
      expect(polynomesEgaux(polynomeDepuisRacines(rac, C(f.a)), p, 1e-6)).toBe(true);
      // zPlus et zMoins sont les deux solutions (ou la même si Δ = 0)
      const lesDeux = [r.zPlus, r.zMoins];
      for (const z of r.racines) expect(lesDeux.some((u) => proche(u, z))).toBe(true);
      // nature de Δ sans comparaison de complexes non réels
      if (r.double) expect(r.nature).toBe("nul");
      else if (Math.abs(C(f.delta).im) > 1e-9) expect(r.nature).toBe("non-reel");
      else expect(r.nature).toBe(C(f.delta).re > 0 ? "reel-positif" : "reel-negatif");
      // somme et produit (Viète)
      expect(r.viete?.sommeOk).toBe(true);
      expect(r.viete?.produitOk).toBe(true);
      expect(proche(r.milieu, mul(cx(0.5), r.racines.length === 2 ? { re: r.racines[0].re + r.racines[1].re, im: r.racines[0].im + r.racines[1].im } : mul(cx(2), r.racines[0])), 1e-6)).toBe(true);
    });
  }
  it("refuse a = 0, coefficient infini ou géant (message en français, jamais NaN)", () => {
    for (const r of [resoudreComplet(cx(0), cx(1), cx(1)), resoudreComplet(cx(1), cx(Infinity), cx(1)), resoudreComplet(cx(1), cx(2e6), cx(1))]) {
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.erreur).not.toMatch(/NaN|undefined|Infinity/);
    }
    const zero = resoudreComplet(cx(0), cx(1), cx(1));
    if (!zero.ok) expect(zero.erreur).toContain("a ≠ 0");
  });
  it("détail de la méthode du cours (x² − y² = A, 2xy = B) cohérent avec δ", () => {
    const r = resoudreComplet(cx(1), cx(-3, -1), cx(4, 3));
    if (!r.ok) throw new Error("échec");
    expect(r.nature).toBe("non-reel");
    expect(r.detailRacine).not.toBeNull();
    expect(proche(r.racineDelta, cx(1, -3)) || proche(r.racineDelta, cx(-1, 3))).toBe(true);
    expect(proche(mul(r.racineDelta, r.racineDelta), r.delta)).toBe(true);
  });
});

describe("analyseReelle (E05)", () => {
  it("trois cas : Δ > 0, Δ = 0, Δ < 0 ; sommet, intersections et valeur critique de c", () => {
    const deux = analyseReelle(1, -2, -3);
    const double = analyseReelle(4, -12, 9);
    const aucun = analyseReelle(1, 2, 5);
    if (!deux.ok || !double.ok || !aucun.ok) throw new Error("échec");
    expect(deux.cas).toBe("deux-reelles");
    expect(deux.intersections).toEqual([-1, 3]);
    expect(deux.sommet).toEqual({ x: 1, y: -4 });
    expect(double.cas).toBe("double");
    expect(double.intersections).toEqual([1.5]);
    expect(double.multiplicites).toEqual([2]);
    expect(aucun.cas).toBe("complexes");
    expect(aucun.intersections).toEqual([]);
    expect(aucun.racines).toEqual([{ re: -1, im: -2 }, { re: -1, im: 2 }]);
    expect(aucun.sommet).toEqual({ x: -1, y: 4 });
    // en faisant varier c : Δ passe de > 0 à = 0 puis < 0 exactement à c = b²/(4a)
    expect(deux.cCritique).toBe(1);
    expect(analyseReelle(1, -2, 0.5).ok && (analyseReelle(1, -2, 0.5) as { cas: string }).cas).toBe("deux-reelles");
    expect((analyseReelle(1, -2, 1) as { cas: string }).cas).toBe("double");
    expect((analyseReelle(1, -2, 1.5) as { cas: string }).cas).toBe("complexes");
  });
  it("a = 0 refusé pédagogiquement ; coefficients décimaux sans fausse racine double", () => {
    const r = analyseReelle(0, 2, 1);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erreur).toContain("a ≠ 0");
    expect((analyseReelle(0.1, 0.6, 0.9) as { cas: string }).cas).toBe("double");
    expect((analyseReelle(0.1, 0.6, 0.9000001) as { cas: string }).cas).toBe("complexes");
    expect(analyseReelle(1, 1e7, 1).ok).toBe(false);
  });
  it("points de la parabole : valeurs exactes", () => {
    const pts = pointsParabole(1, -2, -3, -1, 3, 4);
    expect(pts.map((p) => p.y)).toEqual([0, -3, -4, -3, 0]);
  });
});

describe("lireCoefficient (E06) : lecture tolérante et rigoureuse", () => {
  const ok: Array<[string, Cx]> = [
    ["2-3i", cx(2, -3)], ["2 − 3 i", cx(2, -3)], ["i", cx(0, 1)], ["-i", cx(0, -1)], ["-4i", cx(0, -4)], ["1/2", cx(0.5, 0)],
    ["3/2 + i", cx(1.5, 1)], ["1,5-2,5i", cx(1.5, -2.5)], ["I", cx(0, 1)], ["(1+i)", cx(1, 1)], ["i/2", cx(0, 0.5)], ["2*i", cx(0, 2)],
    ["√2+i", cx(Math.SQRT2, 1)], ["i√3", cx(0, Math.sqrt(3))], ["0", cx(0, 0)], ["-0i", cx(0, 0)],
  ];
  for (const [t, v] of ok) it(`accepte « ${t} »`, () => {
    const l = lireCoefficient(t);
    expect(l.ok).toBe(true);
    if (l.ok) expect(proche(l.valeur, v, 1e-12)).toBe(true);
  });
  const ko = ["", "  ", "j", "2+j", "i2", "2i3", "1+(2i)", "abc", "1/0", "2++3", "3-", "1 2", "1e9", "2000000", "ii", "1/2/3"];
  for (const t of ko) it(`refuse « ${t} » avec un message en français`, () => {
    const l = lireCoefficient(t);
    expect(l.ok, t).toBe(false);
    if (!l.ok) {
      expect(l.erreur.length).toBeGreaterThan(8);
      expect(l.erreur).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

describe("construction progressive (E07)", () => {
  it("l'identité 4a(az²+bz+c) = (2az+b)² − Δ est vérifiée numériquement (réels et complexes)", () => {
    for (const [a, b, c] of [[cx(1), cx(2), cx(-3)], [cx(2, 1), cx(-1, 3), cx(0.5, -4)], [cx(-3), cx(0), cx(7)]] as Cx[][])
      for (const z of [cx(0), cx(1.5, -2), cx(-10, 3)]) expect(ecartIdentite(a, b, c, z)).toBeLessThan(1e-13);
  });
  it("7 étapes, TeX valide, pas de NaN, cas Δ>0, Δ=0, Δ<0, complexes", () => {
    for (const [a, b, c] of [[1, -2, -3], [4, -12, 9], [1, 2, 5], [-2, 3, -5], [0.5, 1, 3]] as number[][]) {
      const et = etapesConstruction(cx(a), cx(b), cx(c));
      expect(et).not.toBeNull();
      expect(et).toHaveLength(7);
      for (const e of et!) for (const t of e.tex) {
        expect(() => katex.renderToString(t, { throwOnError: true }), t).not.toThrow();
        expect(t).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    expect(etapesConstruction(cx(0), cx(1), cx(1))).toBeNull();
    expect(etapesConstruction(cx(1, 1), cx(2, -1), cx(0, 3))).toHaveLength(7);
  });
});

describe("racine double et séparation (E08) contre SymPy", () => {
  for (const [i, f] of fixtures.hk.entries()) {
    it(`(z − h)² = k, cas ${i + 1}`, () => {
      const r = racinesHK(C(f.h), C(f.k));
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const attendues = f.racines.map(C);
      const zs = [r.z1, r.z2];
      // mêmes solutions, dans un ordre quelconque
      for (const z of attendues) expect(zs.some((u) => proche(u, z, 1e-9))).toBe(true);
      expect(proche(r.milieu, C(f.milieu), 1e-9)).toBe(true);
      expect(Math.abs(r.ecart - f.ecart)).toBeLessThanOrEqual(1e-9 * Math.max(1, f.ecart));
      // coefficients du développement et factorisation
      r.coeffs.forEach((c, j) => expect(proche(c, C(f.coeffs[j]), 1e-12)).toBe(true));
      expect(polynomesEgaux(polynomeHK(C(f.h), C(f.k)), r.coeffs)).toBe(true);
      expect(polynomesEgaux(polynomeDepuisRacines([r.z1, r.z2]), r.coeffs, 1e-9)).toBe(true);
      expect(r.double).toBe(modC(C(f.k)) === 0);
      // Δ = 0 ⇔ racine double : le discriminant du développement vaut 4k
      expect(proche(r.discriminant, mul(cx(4), C(f.k)))).toBe(true);
      for (const z of zs) expect(modC(evaluerPolynome(r.coeffs, z))).toBeLessThan(1e-9 * Math.max(1, modC(z) ** 2));
    });
  }
  it("k → 0 : les deux racines se rapprochent de h et se confondent exactement en k = 0", () => {
    const k = cx(4, 3);
    let precedent = Infinity;
    for (const s of [1, 0.5, 0.1, 0.01, 1e-6, 0]) {
      const ecart = ecartSelonFacteur(k, s);
      expect(ecart).toBeLessThanOrEqual(precedent);
      precedent = ecart;
      const r = racinesHK(cx(1, 1), mul(k, cx(s)));
      if (!r.ok) throw new Error("échec");
      expect(Math.abs(r.ecart - ecart)).toBeLessThan(1e-12);
    }
    const r0 = racinesHK(cx(1, 1), cx(0));
    if (!r0.ok) throw new Error("échec");
    expect(r0.double).toBe(true);
    expect(r0.z1).toEqual(r0.z2);
    expect(racinesHK(cx(0), cx(1e-14, 0)).ok && (racinesHK(cx(0), cx(1e-14, 0)) as { double: boolean }).double).toBe(true);
  });
  it("valeurs extrêmes refusées sans NaN", () => {
    const r = racinesHK(cx(2e6), cx(1));
    expect(r.ok).toBe(false);
    expect(racinesHK(cx(NaN), cx(1)).ok).toBe(false);
  });
});

describe("trinomeDepuisRacines et vérification avec piège de signe", () => {
  it("reconstruit [a ; −a(z₁+z₂) ; a·z₁z₂]", () => {
    const p = trinomeDepuisRacines(cx(2), cx(1, 2), cx(1, -2));
    expect(p[0]).toEqual(cx(2));
    expect(proche(p[1], cx(-4))).toBe(true);
    expect(proche(p[2], cx(10))).toBe(true);
  });
  it("signale l'erreur de signe sur −b", () => {
    const v = verifEnsemblePiege([cx(3, 2), cx(3, -2)], [cx(-3, 2), cx(-3, -2)], "SIGNE", "conseil", "ok");
    expect(v("3+2i ; 3-2i").ok).toBe(true);
    expect(v("3-2i ; 3+2i").ok).toBe(true);
    const faux = v("-3+2i ; -3-2i");
    expect(faux.ok).toBe(false);
    expect(faux.message).toBe("SIGNE");
    expect(v("5").ok).toBe(false);
    expect(v("").ok).toBe(false);
  });
});
