import { describe, expect, it } from "vitest";

import {
  EXEMPLES_CYCLES,
  analyserCycle,
  etapesCycles,
  genererDefiCycles,
  lireBase,
  lireGrandExposant,
  lireModuloCycles,
  puissanceModulaire,
  reduireExposant,
  restesPuissances,
  verifierDefiCycles,
} from "@/lib/laboArith/cycles";

describe("cycles des puissances", () => {
  it("2 modulo 7 : période 3 sans partie préparatoire", () => {
    const c = analyserCycle(2, 7);
    expect(c.debut).toBe(0);
    expect(c.periode).toBe(3);
    expect(restesPuissances(2, 7, 6)).toEqual([1, 2, 4, 1, 2, 4, 1]);
  });
  it("2 modulo 12 : partie préparatoire 2, période 2", () => {
    const c = analyserCycle(2, 12);
    expect(c.debut).toBe(2);
    expect(c.periode).toBe(2);
  });
  it("base négative et nulle", () => {
    expect(restesPuissances(-2, 9, 3)).toEqual([1, 7, 4, 1]);
    const z = analyserCycle(0, 5);
    expect(z.debut).toBe(1);
    expect(z.periode).toBe(1);
  });
  it("la réduction de l'exposant donne le même reste que l'exponentiation exacte", () => {
    for (let n = 2; n <= 60; n += 1) {
      for (const a of [-7, 0, 2, 3, 6, 10, 13]) {
        for (const N of ["0", "1", "5", "77", "1000", "123456789012345678"].map((s) => BigInt(s))) {
          expect(reduireExposant(a, n, N).resultat).toBe(puissanceModulaire(a, N, n));
        }
      }
    }
  });
  it("étapes : un reste par exposant, détection à la répétition", () => {
    const e = etapesCycles(3, 10, 10);
    expect(e).toHaveLength(11);
    expect(e[4].detecte).toBe(true);
    expect(e[3].detecte).toBe(false);
    expect(e[4].ici).toBe(true);
  });
  it("lectures tolérantes", () => {
    expect(lireBase("− 12")).toEqual({ ok: true, valeur: -12 });
    expect(lireBase("abc").ok).toBe(false);
    expect(lireModuloCycles("1").ok).toBe(false);
    expect(lireModuloCycles("60").ok).toBe(true);
    expect(lireGrandExposant("2 025")).toEqual({ ok: true, valeur: BigInt(2025) });
    expect(lireGrandExposant("-3").ok).toBe(false);
  });
  it("exemples cohérents", () => {
    for (const e of EXEMPLES_CYCLES) expect(e.k).toBeLessThanOrEqual(60);
  });
  it("défis : correction calculée, 4 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiCycles(g);
      genres.add(d.genre);
      expect(verifierDefiCycles(d, d.attendu).ok).toBe(true);
      expect(verifierDefiCycles(d, String(Number(d.attendu) + 1)).ok).toBe(false);
      expect(verifierDefiCycles(d, "x").saisieInvalide).toBe(true);
    }
    expect(genres.size).toBe(4);
  });
});
