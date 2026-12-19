import { describe, expect, it } from "vitest";
import {
  EXEMPLES_DIVISION,
  divEucl,
  expliquerNegatif,
  fausseDivision,
  fenetreDivision,
  genererDefiDivision,
  lireEntierBorne,
  planDivision,
  sautsDivision,
  verifierDefiDivision,
} from "@/lib/laboArith/division";

describe("division euclidienne", () => {
  it("reste toujours dans [0, b-1] et a = bq + r", () => {
    for (let a = -99; a <= 99; a++)
      for (const b of [1, 2, 5, 7, 30]) {
        const { q, r } = divEucl(a, b);
        expect(r).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThan(b);
        expect(b * q + r).toBe(a);
      }
  });
  it("cas négatif : -17 par 5 donne q=-4, r=3", () => {
    expect(divEucl(-17, 5)).toEqual({ q: -4, r: 3 });
    expect(divEucl(-3, 8)).toEqual({ q: -1, r: 5 });
    expect(divEucl(-20, 5)).toEqual({ q: -4, r: 0 });
  });
  it("fausse division à reste négatif", () => {
    const f = fausseDivision(-17, 5);
    expect(f).toMatchObject({ q: -3, r: -2, interdite: true, q2: -4, r2: 3 });
    expect(fausseDivision(-20, 5).interdite).toBe(false);
    expect(fausseDivision(17, 5).interdite).toBe(false);
  });
  it("plan : positions successives, encadrement et bilan", () => {
    const p = planDivision(47, 6);
    expect(p.q).toBe(7);
    expect(p.r).toBe(5);
    const pos = p.etapes.map((e) => e.position);
    expect(pos.slice(0, 9)).toEqual([0, 6, 12, 18, 24, 30, 36, 42, 42]);
    expect(p.etapes.map((e) => e.phase).slice(-3)).toEqual(["encadre", "reste", "bilan"]);
    expect(p.etapes.at(-1)!.position).toBe(47);
    expect(sautsDivision(p, 3)).toHaveLength(3);
  });
  it("plan négatif : sauts vers la gauche", () => {
    const p = planDivision(-17, 5);
    expect(p.sens).toBe(-1);
    expect(p.etapes.filter((e) => e.phase === "saut").map((e) => e.position)).toEqual([-5, -10, -15, -20]);
    expect(p.etapes.find((e) => e.phase === "encadre")!.position).toBe(-20);
  });
  it("a < b : aucun saut, quotient 0", () => {
    const p = planDivision(3, 8);
    expect(p.q).toBe(0);
    expect(p.etapes.map((e) => e.phase)).toEqual(["depart", "encadre", "reste", "bilan"]);
  });
  it("les sauts sont regroupés quand |q| est grand", () => {
    const p = planDivision(99, 1);
    expect(p.groupe).toBe(10);
    expect(p.etapes.filter((e) => e.phase === "saut")).toHaveLength(10);
    expect(p.etapes.filter((e) => e.phase === "saut").at(-1)!.position).toBe(99);
  });
  it("fenêtre contient 0, a et les deux multiples", () => {
    for (const e of EXEMPLES_DIVISION) {
      const w = fenetreDivision(e.a, e.b);
      const { q } = divEucl(e.a, e.b);
      for (const v of [0, e.a, q * e.b, (q + 1) * e.b]) {
        expect(v).toBeGreaterThanOrEqual(w.lo);
        expect(v).toBeLessThanOrEqual(w.hi);
      }
    }
  });
  it("explication du cas négatif mentionne le multiple de gauche", () => {
    expect(expliquerNegatif(-17, 5)).toContain("−20");
  });
  it("lecture tolérante et bornes", () => {
    expect(lireEntierBorne("−17", -99, 99)).toEqual({ ok: true, valeur: -17 });
    expect(lireEntierBorne(" - 1 7 ", -99, 99)).toEqual({ ok: true, valeur: -17 });
    expect(lireEntierBorne("100", -99, 99).ok).toBe(false);
    expect(lireEntierBorne("x", -99, 99).ok).toBe(false);
    expect(lireEntierBorne("3,5", -99, 99).ok).toBe(false);
  });
  it("défis : reproductibles, variés, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiDivision(g);
      expect(genererDefiDivision(g)).toEqual(d);
      genres.add(d.genre);
      expect(verifierDefiDivision(d, d.attendu).ok).toBe(true);
      if (d.type === "nombre") expect(verifierDefiDivision(d, String(Number(d.attendu) + 1)).ok).toBe(false);
      else expect(verifierDefiDivision(d, d.attendu === "Oui" ? "Non" : "Oui").ok).toBe(false);
    }
    expect(genres.size).toBe(5);
    expect(verifierDefiDivision(genererDefiDivision(1), "zz").saisieInvalide).toBe(true);
  });
});
