import { describe, expect, it } from "vitest";

import {
  EXEMPLES_FACTEURS,
  analyser,
  decomposer,
  etapesFacteurs,
  genererDefiFacteurs,
  lireNombreF,
  valeurDe,
  verifierDefiFacteurs,
  exposantDe,
} from "@/lib/laboArith/facteurs";

const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));

describe("facteurs premiers", () => {
  it("décomposition", () => {
    expect(decomposer(360)).toEqual([{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }]);
    expect(decomposer(97)).toEqual([{ p: 97, e: 1 }]);
    expect(decomposer(99991)).toEqual([{ p: 99991, e: 1 }]);
    for (let n = 2; n <= 3000; n++) expect(valeurDe(decomposer(n))).toBe(n);
  });
  it("PGCD et PPCM par min / max (360, 756)", () => {
    const an = analyser(360, 756);
    expect(an.pgcd).toBe(36);
    expect(an.ppcm).toBe(7560);
    expect(an.verifie).toBe(true);
  });
  it("accord avec la référence et relation PGCD × PPCM = ab", () => {
    for (let a = 2; a <= 120; a++)
      for (let b = 2; b <= 120; b++) {
        const an = analyser(a, b);
        expect(an.pgcd).toBe(pgcd(a, b));
        expect(an.pgcd * an.ppcm).toBe(a * b);
      }
    const g = analyser(99999, 99991);
    expect(g.pgcd * g.ppcm).toBe(99999 * 99991);
  });
  it("premiers entre eux", () => {
    expect(analyser(17, 19).pgcd).toBe(1);
    expect(analyser(17, 19).ppcm).toBe(323);
    expect(analyser(64, 48).pgcd).toBe(16);
  });
  it("étapes : 2 + nb de premiers + 3", () => {
    for (const e of EXEMPLES_FACTEURS) expect(etapesFacteurs(e.a, e.b)).toHaveLength(2 + analyser(e.a, e.b).lignes.length + 3);
    const et = etapesFacteurs(84, 90);
    expect(et[et.length - 1].montrePpcm).toBe(true);
  });
  it("lecture", () => {
    expect(lireNombreF("360")).toEqual({ ok: true, valeur: 360 });
    expect(lireNombreF("1").ok).toBe(false);
    expect(lireNombreF("100000").ok).toBe(false);
    expect(lireNombreF("−5").ok).toBe(false);
    expect(lireNombreF("x").ok).toBe(false);
  });
  it("défis calculés et reproductibles", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 120; g++) {
      const d = genererDefiFacteurs(g);
      genres.add(d.genre);
      expect(genererDefiFacteurs(g)).toEqual(d);
      expect(verifierDefiFacteurs(d, d.attendu).ok).toBe(true);
      expect(verifierDefiFacteurs(d, String(Number(d.attendu) + 1)).ok).toBe(false);
      expect(verifierDefiFacteurs(d, "").saisieInvalide).toBe(true);
      if (d.genre === "exposant") {
        const m = d.enonce.match(/de \$(\d+)\$, quel est l'exposant du nombre premier \$(\d+)\$/)!;
        expect(String(exposantDe(decomposer(Number(m[1])), Number(m[2])))).toBe(d.attendu);
      }
      if (d.genre === "manquant") {
        const m = d.enonce.match(/PPCM\}\(a,b\)=(\d+)/)!;
        const p = Number(d.explication.match(/Le PPCM contient (\d+)\^/)![1]);
        expect(exposantDe(decomposer(Number(m[1])), p)).toBe(Number(d.attendu));
      }
    }
    expect(genres.size).toBe(4);
  });
});
