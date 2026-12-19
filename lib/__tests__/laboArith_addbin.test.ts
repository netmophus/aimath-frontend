import { describe, expect, it } from "vitest";

import { additionner, etapesAddition, genererDefiAdd, lireBinaire, verifierDefiAdd } from "@/lib/laboArith/addbin";

describe("lecture binaire", () => {
  it("accepte, refuse", () => {
    expect(lireBinaire("0111", 4)).toEqual({ ok: true, valeur: 7 });
    expect(lireBinaire(" 1 0 1 ", 4)).toEqual({ ok: true, valeur: 5 });
    expect(lireBinaire("10101", 4).ok).toBe(false);
    expect(lireBinaire("12", 4).ok).toBe(false);
    expect(lireBinaire("", 4).ok).toBe(false);
  });
});

describe("addition posée", () => {
  it("résultat exact pour tous les couples de 4 bits", () => {
    for (let a = 0; a < 16; a++)
      for (let b = 0; b < 16; b++) {
        const r = additionner(a, b, 4);
        const v = r.bitsResultat.reduce((s, bit, i) => s + bit * 2 ** i, 0);
        expect(v).toBe(a + b);
        expect(r.valeurSurN).toBe((a + b) % 16);
        expect(r.depassement).toBe(a + b > 15);
      }
  });
  it("retenues en chaîne 0111 + 0001", () => {
    const r = additionner(7, 1, 4);
    expect(r.colonnes.map((c) => c.retenueSortante)).toEqual([1, 1, 1, 0]);
    expect(r.nbRetenues).toBe(3);
    expect(r.colonnes[0].tex).toBe("1+1+0 = 10_2");
    expect(r.colonnes[0].explication).toContain("on écrit 0");
    expect(r.colonnes[0].explication).toContain("on retient 1");
  });
  it("dépassement 255 + 1 sur 8 bits", () => {
    const r = additionner(255, 1, 8);
    expect(r.depassement).toBe(true);
    expect(r.valeur).toBe(256);
    expect(r.valeurSurN).toBe(0);
    const e = etapesAddition(r);
    expect(e).toHaveLength(10);
    expect(e[9].texte).toContain("2^8");
  });
});

describe("défis", () => {
  it("la bonne réponse est acceptée", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiAdd(g);
      expect(verifierDefiAdd(d, d.attendu).ok).toBe(true);
      expect(verifierDefiAdd(d, d.type === "choix" ? "zzz" : "9999").ok).toBe(false);
    }
  });
  it("au moins trois types", () => {
    expect(new Set(Array.from({ length: 10 }, (_, i) => genererDefiAdd(i + 1).genre)).size).toBeGreaterThanOrEqual(3);
  });
});
