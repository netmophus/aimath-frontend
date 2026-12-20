import { describe, expect, it } from "vitest";

import {
  divisionsEuclide,
  etapesEuclide,
  fibonacci,
  genererDefiEuclide,
  geometrieEuclide,
  lireRelatifBorne,
  nombreCarresPavage,
  pgcdEuclide,
  verifierDefiEuclide,
  EXEMPLES_EUCLIDE,
} from "@/lib/laboArith/euclide";

const pgcdRef = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcdRef(b, a % b));

describe("algorithme d'Euclide", () => {
  it("divisions de 252 et 198", () => {
    expect(divisionsEuclide(252, 198)).toEqual([
      { dividende: 252, diviseur: 198, q: 1, r: 54 },
      { dividende: 198, diviseur: 54, q: 3, r: 36 },
      { dividende: 54, diviseur: 36, q: 1, r: 18 },
      { dividende: 36, diviseur: 18, q: 2, r: 0 },
    ]);
    expect(pgcdEuclide(252, 198)).toBe(18);
  });
  it("négatifs, nuls, premier plus petit", () => {
    expect(pgcdEuclide(-420, 156)).toBe(12);
    expect(pgcdEuclide(91, 0)).toBe(91);
    expect(pgcdEuclide(0, -7)).toBe(7);
    expect(divisionsEuclide(91, 0)).toEqual([]);
    expect(divisionsEuclide(12, 36)[0]).toEqual({ dividende: 12, diviseur: 36, q: 0, r: 12 });
    expect(pgcdEuclide(35, 18)).toBe(1);
  });
  it("accord avec le PGCD de référence (exhaustif sur un jeu)", () => {
    for (let a = -60; a <= 60; a++) for (let b = -60; b <= 60; b++) if (a !== 0 || b !== 0) expect(pgcdEuclide(a, b)).toBe(pgcdRef(a, b));
  });
  it("géométrie : aires, nombre de carrés, pavage", () => {
    for (const [a, b] of [[252, 198], [1071, 462], [35, 18], [12, 36], [-420, 156]]) {
      const g = geometrieEuclide(a, b);
      const aire = g.carres.reduce((s, c) => s + c.cote * c.cote, 0);
      expect(aire).toBe(Math.abs(a) * Math.abs(b));
      expect(g.carres.length).toBe(divisionsEuclide(g.largeur, g.hauteur).reduce((s, d) => s + d.q, 0));
      const d = pgcdEuclide(a, b);
      expect(nombreCarresPavage(a, b)).toBe((Math.abs(a) * Math.abs(b)) / (d * d));
      for (const c of g.carres) {
        expect(c.x + c.cote).toBeLessThanOrEqual(g.largeur);
        expect(c.y + c.cote).toBeLessThanOrEqual(g.hauteur);
      }
    }
    expect(geometrieEuclide(91, 0).carres).toEqual([]);
  });
  it("pire cas : Fibonacci consécutifs", () => {
    expect(fibonacci(13)).toBe(233);
    expect(divisionsEuclide(fibonacci(13), fibonacci(12))).toHaveLength(11);
    expect(divisionsEuclide(fibonacci(13), fibonacci(12)).slice(0, -1).every((d) => d.q === 1)).toBe(true);
  });
  it("étapes : une par division + introduction + pavage", () => {
    for (const e of EXEMPLES_EUCLIDE) {
      const et = etapesEuclide(e.a, e.b);
      expect(et).toHaveLength(divisionsEuclide(e.a, e.b).length + 2);
      expect(et[et.length - 1].pavage).toBe(true);
    }
  });
  it("lecture tolérante", () => {
    expect(lireRelatifBorne("−420")).toEqual({ ok: true, valeur: -420 });
    expect(lireRelatifBorne(" 1 2 ")).toEqual({ ok: true, valeur: 12 });
    expect(lireRelatifBorne("10000").ok).toBe(false);
    expect(lireRelatifBorne("abc").ok).toBe(false);
    expect(lireRelatifBorne("").ok).toBe(false);
  });
  it("défis : correction calculée, reproductible", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 80; g++) {
      const d = genererDefiEuclide(g);
      genres.add(d.genre);
      expect(genererDefiEuclide(g)).toEqual(d);
      expect(verifierDefiEuclide(d, d.attendu).ok).toBe(true);
      expect(verifierDefiEuclide(d, String(Number(d.attendu) + 1)).ok).toBe(false);
      expect(verifierDefiEuclide(d, "x").saisieInvalide).toBe(true);
      if (d.genre === "retrouverB") {
        const m = d.enonce.match(/\$(\d+)\$ par un entier \$b\$ donne le quotient \$(\d+)\$ et le reste \$(\d+)\$/);
        const [a, q, r] = [Number(m![1]), Number(m![2]), Number(m![3])];
        const b = Number(d.attendu);
        expect(b * q + r).toBe(a);
        expect(r).toBeLessThan(b);
      }
      if (d.genre === "pgcd") {
        const m = d.enonce.match(/\(([\d]+),([\d]+)\)/)!;
        expect(String(pgcdRef(Number(m[1]), Number(m[2])))).toBe(d.attendu);
      }
    }
    expect(genres.size).toBe(4);
  });
});
