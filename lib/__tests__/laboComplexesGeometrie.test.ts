import { describe, expect, it } from "vitest";

import { anglesTriangle, birapport, cx, enDegres, kCocyclicite, natureQuatrePoints, natureTriangle } from "@/lib/complexes";

describe("angles du triangle", () => {
  it("rectangle 3-4-5 : angle droit en A, somme 180°", () => {
    const t = anglesTriangle(cx(0, 0), cx(4, 0), cx(0, 3))!;
    expect(enDegres(t.A)).toBeCloseTo(90, 9);
    expect(enDegres(t.A + t.B + t.C)).toBeCloseTo(180, 9);
    expect(enDegres(t.B)).toBeCloseTo(36.8699, 3);
  });
  it("équilatéral : trois angles de 60°", () => {
    const t = anglesTriangle(cx(-2, -1), cx(2, -1), cx(0, -1 + 2 * Math.sqrt(3)))!;
    for (const v of [t.A, t.B, t.C]) expect(enDegres(v)).toBeCloseTo(60, 9);
    expect(natureTriangle(cx(-2, -1), cx(2, -1), cx(0, -1 + 2 * Math.sqrt(3))).equilateral).toBe(true);
  });
  it("points confondus : null", () => {
    expect(anglesTriangle(cx(1, 1), cx(1, 1), cx(3, 0))).toBeNull();
  });
});

describe("K et birapport", () => {
  const A = cx(3, 4), B = cx(-4, 3), C = cx(-3, -4), D = cx(4, -3);
  it("K = birapport (les deux écritures sont égales)", () => {
    const k = kCocyclicite(A, B, C, D)!;
    const q = birapport(A, B, C, D)!;
    expect(k.re).toBeCloseTo(q.re, 12);
    expect(k.im).toBeCloseTo(q.im, 12);
  });
  it("K = -1 pour 1, i, -1, -i (A=-1, B=1, C=i, D=-i)", () => {
    const k = kCocyclicite(cx(-1, 0), cx(1, 0), cx(0, 1), cx(0, -1))!;
    expect(k.re).toBeCloseTo(-1, 12);
    expect(Math.abs(k.im)).toBeLessThan(1e-12);
  });
  it("dénominateur nul : null", () => {
    expect(kCocyclicite(cx(0, 0), cx(1, 0), cx(0, 0), cx(2, 2))).toBeNull();
  });
});

describe("nature de quatre points", () => {
  it("cocycliques : 1, i, -1, -i et (3,4), (-4,3), (-3,-4), (4,-3)", () => {
    expect(natureQuatrePoints(cx(1, 0), cx(0, 1), cx(-1, 0), cx(0, -1)).type).toBe("cocycliques");
    expect(natureQuatrePoints(cx(3, 4), cx(-4, 3), cx(-3, -4), cx(4, -3)).type).toBe("cocycliques");
  });
  it("alignés (et non « cocycliques ») : 0, 1, 2, 3", () => {
    expect(natureQuatrePoints(cx(0, 0), cx(1, 0), cx(2, 0), cx(3, 0)).type).toBe("alignes");
  });
  it("ni cocycliques ni alignés : D hors du cercle, ou ABC alignés et D hors de la droite", () => {
    expect(natureQuatrePoints(cx(0, 0), cx(1, 0), cx(0, 1), cx(2, 2)).type).toBe("ni-cocycliques-ni-alignes");
    const n = natureQuatrePoints(cx(1, 1), cx(2, 3), cx(4, 7), cx(0, 0));
    expect(n.type).toBe("ni-cocycliques-ni-alignes");
    if (n.type === "ni-cocycliques-ni-alignes") expect(n.cercle).toBeNull();
  });
  it("points confondus : jamais de conclusion de cocyclicité", () => {
    expect(natureQuatrePoints(cx(1, 0), cx(0, 1), cx(-1, 0), cx(1, 0)).type).toBe("confondus");
    expect(natureQuatrePoints(cx(1, 0), cx(1, 0), cx(-1, 0), cx(0, -1)).type).toBe("confondus");
  });
  it("K réel ne suffit pas : quatre points alignés ont K réel mais ne sont pas classés cocycliques", () => {
    const k = kCocyclicite(cx(0, 0), cx(1, 1), cx(2, 2), cx(5, 5))!;
    expect(Math.abs(k.im)).toBeLessThan(1e-12);
    expect(natureQuatrePoints(cx(0, 0), cx(1, 1), cx(2, 2), cx(5, 5)).type).toBe("alignes");
  });
});
