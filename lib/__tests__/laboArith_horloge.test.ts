import { describe, expect, it } from "vitest";

import { genererDefiHorloge, lireEntierHorloge, lireModule, planCumul, planDeux, planDouze, quotient, reste, verifierDefiHorloge } from "@/lib/laboArith/horloge";

describe("reste et quotient", () => {
  it("restes dans [0, n−1], division euclidienne exacte", () => {
    for (let n = 2; n <= 24; n++)
      for (let x = -80; x <= 80; x++) {
        expect(reste(x, n)).toBeGreaterThanOrEqual(0);
        expect(reste(x, n)).toBeLessThan(n);
        expect(n * quotient(x, n) + reste(x, n)).toBe(x);
      }
  });
});

describe("saisies", () => {
  it("module 2 à 24", () => {
    expect(lireModule("12")).toEqual({ ok: true, valeur: 12 });
    expect(lireModule("1").ok).toBe(false);
    expect(lireModule("25").ok).toBe(false);
    expect(lireModule("x").ok).toBe(false);
  });
  it("entier relatif tolérant", () => {
    expect(lireEntierHorloge("− 5")).toEqual({ ok: true, valeur: -5 });
    expect(lireEntierHorloge("1000").ok).toBe(false);
  });
});

describe("plans", () => {
  it("cumul : position, tours, trace", () => {
    const p = planCumul(7, 0, [5, 5, 5]);
    expect(p).toHaveLength(4);
    expect(p.map((e) => e.reste)).toEqual([0, 5, 3, 1]);
    expect(p[3].total).toBe(15);
    expect(p[3].quotient).toBe(2);
    expect(p[3].trace).toEqual([0, 5, 3, 1]);
  });
  it("cumul : recul vers les négatifs", () => {
    const p = planCumul(8, 3, [-5]);
    expect(p[1].total).toBe(-2);
    expect(p[1].reste).toBe(6);
    expect(p[1].quotient).toBe(-1);
    expect(p[1].explication).toContain("repasse");
  });
  it("deux heures", () => {
    const p = planDeux(10, 7, 8);
    expect(p).toHaveLength(3);
    expect(p[2]).toMatchObject({ reste: 5, quotient: 1, total: 15 });
    expect(p[2].aiguilles.map((a) => a.id)).toEqual(["h1", "h2", "res"]);
  });
  it("9 h + 5 h = 2 h", () => {
    const p = planDouze(9, 5);
    expect(p[2].reste).toBe(2);
    expect(p[2].explication).toContain("2 h");
    expect(planDouze(3, -5)[2].reste).toBe(10);
    expect(planDouze(12, 0)[0].reste).toBe(0);
  });
});

describe("défis", () => {
  it("la bonne réponse est acceptée, une fausse refusée", () => {
    for (let g = 1; g <= 80; g++) {
      const d = genererDefiHorloge(g);
      expect(verifierDefiHorloge(d, d.attendu).ok).toBe(true);
      expect(verifierDefiHorloge(d, d.type === "choix" ? "zzz" : "-77").ok).toBe(false);
    }
  });
  it("au moins trois types", () => {
    expect(new Set(Array.from({ length: 12 }, (_, i) => genererDefiHorloge(i + 1).genre)).size).toBeGreaterThanOrEqual(3);
  });
});
