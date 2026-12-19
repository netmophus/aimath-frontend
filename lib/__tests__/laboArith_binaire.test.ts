import { describe, expect, it } from "vitest";

import {
  appliquerOperation,
  bitsDe,
  divisionsSuccessives,
  etapesConversion,
  genererDefiBinaire,
  lireDecimal,
  nbBitsNecessaires,
  normaliserBinaire,
  poidsBits,
  sommePuissances,
  valeurDeBits,
  verifierDefiBinaire,
} from "@/lib/laboArith/binaire";

describe("bits et puissances", () => {
  it("aller-retour valeur ↔ bits", () => {
    for (let v = 0; v < 300; v += 7) expect(valeurDeBits(bitsDe(v, 16))).toBe(v);
    expect(bitsDe(173, 8)).toEqual([1, 0, 1, 0, 1, 1, 0, 1]);
    expect(poidsBits(8)).toEqual([128, 64, 32, 16, 8, 4, 2, 1]);
  });
  it("somme explicite", () => {
    expect(sommePuissances(bitsDe(173, 8)).tex).toBe("128+32+8+4+1 = 173");
    expect(sommePuissances(bitsDe(0, 4)).tex).toBe("0 = 0");
  });
  it("nombre de bits", () => {
    expect([0, 1, 2, 255, 256].map(nbBitsNecessaires)).toEqual([1, 1, 2, 8, 9]);
  });
});

describe("saisie", () => {
  it("décimal tolérant et borné", () => {
    expect(lireDecimal(" 45 ", 8)).toEqual({ ok: true, valeur: 45 });
    expect(lireDecimal("256", 8).ok).toBe(false);
    expect(lireDecimal("−3", 8).ok).toBe(false);
    expect(lireDecimal("", 8).ok).toBe(false);
    expect(lireDecimal("abc", 8).ok).toBe(false);
  });
  it("binaire normalisé", () => {
    expect(normaliserBinaire("0001 0110")).toBe("10110");
    expect(normaliserBinaire("101_2")).toBe("101");
    expect(normaliserBinaire("0")).toBe("0");
    expect(normaliserBinaire("12")).toBeNull();
  });
});

describe("divisions successives", () => {
  it("13 = 1101_2, restes lus de bas en haut", () => {
    const d = divisionsSuccessives(13);
    expect(d.map((x) => x.reste)).toEqual([1, 0, 1, 1]);
    expect(d.every((x) => x.dividende === 2 * x.quotient + x.reste)).toBe(true);
    const e = etapesConversion(13);
    expect(e).toHaveLength(5);
    expect(e[4].tex).toBe("13 = 1101_2");
    expect(e[4].lecture).toBe(true);
  });
  it("0 et puissances de 2", () => {
    expect(etapesConversion(0)[1].tex).toBe("0 = 0_2");
    for (let v = 0; v < 600; v++) {
      const restes = divisionsSuccessives(v).map((x) => x.reste).reverse().join("");
      expect(restes).toBe(v.toString(2));
    }
  });
});

describe("opérations", () => {
  it("+1 et −1", () => {
    expect(appliquerOperation(7, 8, "plus1").valeur).toBe(8);
    expect(appliquerOperation(255, 8, "plus1")).toMatchObject({ valeur: 0, debordement: true });
    expect(appliquerOperation(8, 8, "moins1").valeur).toBe(7);
    expect(appliquerOperation(0, 8, "moins1")).toMatchObject({ valeur: 0, inchange: true });
  });
  it("×2 et ÷2", () => {
    expect(appliquerOperation(13, 8, "fois2")).toMatchObject({ valeur: 26, debordement: false });
    expect(appliquerOperation(200, 8, "fois2")).toMatchObject({ valeur: 144, debordement: true });
    expect(appliquerOperation(13, 8, "div2").valeur).toBe(6);
  });
});

describe("défis calculés", () => {
  it("la bonne réponse est acceptée pour toutes les graines", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiBinaire(g);
      const rep = d.type === "texte" || d.type === "nombre" || d.type === "choix" ? d.attendu : "";
      expect(verifierDefiBinaire(d, rep).ok).toBe(true);
      expect(verifierDefiBinaire(d, d.type === "choix" ? "zzz" : "999999").ok).toBe(false);
    }
  });
  it("au moins trois types", () => {
    expect(new Set(Array.from({ length: 10 }, (_, i) => genererDefiBinaire(i + 1).genre)).size).toBeGreaterThanOrEqual(3);
  });
  it("reproductible", () => {
    expect(genererDefiBinaire(5)).toEqual(genererDefiBinaire(5));
  });
});
