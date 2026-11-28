import { describe, expect, it } from "vitest";

import { cx, enRadians, modC, sub, type Cx } from "@/lib/complexes";
import {
  analyser,
  appliquer,
  centreDe,
  composer,
  composition,
  depuisParametres,
  determiner,
  imageTriangle,
  mesuresSommet,
  niveauZoom,
  pointIntermediaire,
  translationIntermediaire,
} from "@/lib/similitudes";

const proche = (z: Cx, w: Cx, tol = 1e-9) => expect(modC(sub(z, w))).toBeLessThan(tol);

describe("depuisParametres et appliquer", () => {
  it("rotation de centre 1+i d'angle π/2 : 2+i ↦ 1+2i", () => {
    const s = depuisParametres({ centre: cx(1, 1), k: 1, theta: Math.PI / 2 });
    proche(appliquer(s, cx(2, 1)), cx(1, 2));
  });
  it("le centre est invariant et le rapport des distances vaut k", () => {
    const s = depuisParametres({ centre: cx(-2, 3), k: 2.5, theta: enRadians(37) });
    proche(appliquer(s, cx(-2, 3)), cx(-2, 3));
    const A = cx(1, 1);
    const B = cx(4, -2);
    const d = modC(sub(appliquer(s, B), appliquer(s, A))) / modC(sub(B, A));
    expect(d).toBeCloseTo(2.5, 12);
  });
  it("identité : k = 1, θ = 0 (et θ = 360°)", () => {
    for (const th of [0, enRadians(360), enRadians(-720)]) {
      const s = depuisParametres({ centre: cx(3, -1), k: 1, theta: th });
      expect(analyser(s)?.nature).toBe("identite");
      proche(appliquer(s, cx(5, 5)), cx(5, 5));
    }
  });
});

describe("analyser : nature", () => {
  it("identité", () => expect(analyser({ a: cx(1), b: cx(0) })?.nature).toBe("identite"));
  it("translation de vecteur b, sans centre", () => {
    const r = analyser({ a: cx(1), b: cx(2, -3) });
    expect(r?.nature).toBe("translation");
    expect(r?.vecteur).toEqual(cx(2, -3));
    expect(r?.centre).toBeNull();
    expect(centreDe({ a: cx(1), b: cx(2, -3) })).toBeNull();
  });
  it("rotation : |a| = 1, a ≠ 1, a non réel (a = i)", () => {
    const r = analyser({ a: cx(0, 1), b: cx(1, 0) });
    expect(r?.nature).toBe("rotation");
    expect(r?.angle).toBeCloseTo(Math.PI / 2, 12);
    proche(r?.centre as Cx, cx(0.5, 0.5));
  });
  it("homothétie : a réel ≠ 1", () => {
    const r = analyser({ a: cx(2), b: cx(-3, 4) });
    expect(r?.nature).toBe("homothetie");
    expect(r?.rapportAlgebrique).toBe(2);
    proche(r?.centre as Cx, cx(3, -4));
  });
  it("homothétie de rapport négatif : angle π, rapport positif k = |a|", () => {
    const r = analyser({ a: cx(-2), b: cx(0) });
    expect(r?.nature).toBe("homothetie");
    expect(r?.rapport).toBe(2);
    expect(r?.angle).toBe(Math.PI);
    expect(r?.symetrieCentrale).toBe(false);
  });
  it("a = −1 : symétrie centrale signalée (homothétie de rapport −1)", () => {
    const r = analyser({ a: cx(-1), b: cx(2, 2) });
    expect(r?.nature).toBe("homothetie");
    expect(r?.symetrieCentrale).toBe(true);
    proche(r?.centre as Cx, cx(1, 1));
  });
  it("similitude quelconque : a = 1 + i", () => {
    const r = analyser({ a: cx(1, 1), b: cx(0, 0) });
    expect(r?.nature).toBe("similitude");
    expect(r?.rapport).toBeCloseTo(Math.SQRT2, 12);
    expect(r?.angle).toBeCloseTo(Math.PI / 4, 12);
    proche(r?.centre as Cx, cx(0, 0));
  });
  it("a = 0 : pas une similitude ; coefficients non finis refusés", () => {
    expect(analyser({ a: cx(0), b: cx(1) })).toBeNull();
    expect(analyser({ a: cx(NaN), b: cx(1) })).toBeNull();
    expect(analyser({ a: cx(1), b: cx(Infinity) })).toBeNull();
  });
  it("tolérance : a = 1 + 1e-12 est encore l'identité (pas de centre aberrant)", () => {
    const r = analyser({ a: cx(1 + 1e-12, 0), b: cx(0, 0) });
    expect(r?.nature).toBe("identite");
  });
  it("a très proche de 1 mais réellement différent donne une homothétie de centre lointain, sans NaN", () => {
    const r = analyser({ a: cx(1.001), b: cx(1, 0) });
    expect(r?.nature).toBe("homothetie");
    expect(Number.isFinite((r?.centre as Cx).re)).toBe(true);
  });
});

describe("determiner (A→A', B→B')", () => {
  it("A=0, B=1 ↦ A'=i, B'=1+i : a = 1, b = i : translation de vecteur i", () => {
    const d = determiner(cx(0), cx(1), cx(0, 1), cx(1, 1));
    expect(d.ok).toBe(true);
    if (d.ok) {
      expect(d.a).toEqual(cx(1));
      expect(d.b).toEqual(cx(0, 1));
      expect(d.analyse.nature).toBe("translation");
    }
  });
  it("rotation de centre O et d'angle π/2 : A=1, B=2 ↦ A'=i, B'=2i", () => {
    const d = determiner(cx(1), cx(2), cx(0, 1), cx(0, 2));
    expect(d.ok && d.analyse.nature).toBe("rotation");
    if (d.ok) proche(d.analyse.centre as Cx, cx(0, 0));
  });
  it("les images demandées sont bien atteintes", () => {
    const A = cx(1, 2);
    const B = cx(-3, 0.5);
    const Ap = cx(4, -1);
    const Bp = cx(2, 3);
    const d = determiner(A, B, Ap, Bp);
    expect(d.ok).toBe(true);
    if (d.ok) {
      proche(appliquer(d.similitude, A), Ap);
      proche(appliquer(d.similitude, B), Bp);
      expect(d.analyse.rapport).toBeCloseTo(modC(sub(Bp, Ap)) / modC(sub(B, A)), 12);
    }
  });
  it("A = B, A' ≠ B' : impossible, sans division par zéro", () => {
    const d = determiner(cx(1, 1), cx(1, 1), cx(0, 0), cx(1, 0));
    expect(d).toEqual({ ok: false, motif: "A-B-confondus-images-distinctes" });
  });
  it("A = B et A' = B' : indéterminé", () => {
    expect(determiner(cx(1), cx(1), cx(2), cx(2))).toEqual({ ok: false, motif: "A-B-confondus-images-confondues" });
  });
  it("A ≠ B, A' = B' : a = 0, refusé", () => {
    expect(determiner(cx(0), cx(1), cx(3, 3), cx(3, 3))).toEqual({ ok: false, motif: "images-confondues" });
  });
  it("jamais de NaN dans une détermination valide proche de la limite", () => {
    const d = determiner(cx(0), cx(1e-3), cx(5), cx(5, 1e-3));
    expect(d.ok).toBe(true);
    if (d.ok) expect(JSON.stringify(d.analyse)).not.toMatch(/NaN|null.*Infinity/);
  });
});

describe("composition", () => {
  it("rapports multipliés, angles additionnés modulo 2π", () => {
    const p1 = { centre: cx(0, 0), k: 2, theta: enRadians(100) };
    const p2 = { centre: cx(1, 1), k: 0.5, theta: enRadians(100) };
    const r = composition(p1, p2);
    expect(r?.rapport).toBe(1);
    expect(r?.analyse.rapport).toBeCloseTo(1, 12);
    expect(r?.sommeReduite).toBeCloseTo(enRadians(-160), 12);
    expect(r?.analyse.angle).toBeCloseTo(enRadians(-160), 12);
    expect(r?.analyse.nature).toBe("rotation");
  });
  it("deux rotations d'angles opposés, centres différents : translation", () => {
    const r = composition({ centre: cx(0, 0), k: 1, theta: Math.PI / 3 }, { centre: cx(2, 0), k: 1, theta: -Math.PI / 3 });
    expect(r?.analyse.nature).toBe("translation");
    expect(r?.analyse.centre).toBeNull();
  });
  it("une rotation puis sa réciproque (même centre) : identité", () => {
    const r = composition({ centre: cx(1, 2), k: 3, theta: 1 }, { centre: cx(1, 2), k: 1 / 3, theta: -1 });
    expect(r?.analyse.nature).toBe("identite");
  });
  it("composer(s1, s2) applique d'abord s1", () => {
    const s1 = depuisParametres({ centre: cx(0, 0), k: 2, theta: 0 });
    const s2 = depuisParametres({ centre: cx(0, 0), k: 1, theta: Math.PI / 2 });
    proche(appliquer(composer(s1, s2), cx(1, 0)), cx(0, 2));
  });
});

describe("figures et animation", () => {
  it("imageTriangle", () => {
    const t = imageTriangle({ a: cx(2), b: cx(1) }, [cx(0), cx(1), cx(0, 1)]);
    expect(t).toEqual([cx(1), cx(3), cx(1, 2)]);
  });
  it("pointIntermediaire : t=0 le point, t=1 l'image exacte, t=1/2 module √k", () => {
    const p = { centre: cx(0, 0), k: 4, theta: Math.PI };
    proche(pointIntermediaire(p, cx(1, 0), 0), cx(1, 0));
    proche(pointIntermediaire(p, cx(1, 0), 1), cx(-4, 0));
    const m = pointIntermediaire(p, cx(1, 0), 0.5);
    expect(modC(m)).toBeCloseTo(2, 12);
  });
  it("translationIntermediaire", () => proche(translationIntermediaire(cx(4, 2), cx(1, 1), 0.5), cx(3, 2)));
  it("mesuresSommet : rapport k et angle θ", () => {
    const p = { centre: cx(1, 1), k: 2, theta: enRadians(30) };
    const s = depuisParametres(p);
    const M = cx(3, 2);
    const m = mesuresSommet(p.centre, M, appliquer(s, M));
    expect(m.rapport).toBeCloseTo(2, 12);
    expect(m.angle).toBeCloseTo(enRadians(30), 12);
  });
  it("mesuresSommet : sommet au centre, angle indéfini (pas de NaN)", () => {
    const m = mesuresSommet(cx(1, 1), cx(1, 1), cx(1, 1));
    expect(m.angle).toBeNull();
    expect(m.rapport).toBeNull();
  });
});

describe("niveauZoom", () => {
  it("niveau minimal 6, puis paliers contenant tous les points avec marge", () => {
    expect(niveauZoom([cx(1, 1)])).toBe(6);
    expect(niveauZoom([cx(5.5, 0)])).toBe(8);
    expect(niveauZoom([cx(-9, 2)])).toBe(12);
    expect(niveauZoom([cx(0, 40)])).toBe(50);
  });
  it("ignore les points non finis et borne au dernier palier", () => {
    expect(niveauZoom([cx(NaN, 1), cx(2, 2)])).toBe(6);
    expect(niveauZoom([cx(1e9, 0)])).toBe(500);
  });
});
