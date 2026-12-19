import { describe, expect, it } from "vitest";

import { analyserLargeur, ecrireEnBase, groupesDe4, lireValeurBase, parserBlocBases } from "../bases";
import { chiffrerCesar, dechiffrerCesar, decalageInverse, detailCesar, lecturesPossibles, parserBlocCesar } from "../cesar";
import { calculerCle, estNormalise, parserBlocCle, verifierNombre } from "../cle";
import { calculerExpmod, cycleExact, parserBlocExpmod, puissanceDeDix, valeurExacte } from "../expmod";
import { SimSyntaxeError, puissanceModulaire } from "../simArith";

describe("cesar", () => {
  it("valeurs par défaut et directives", () => {
    expect(parserBlocCesar("")).toEqual({ message: "BONJOUR NIGER", decalage: 3, mode: "chiffrer" });
    expect(parserBlocCesar("message: Salut: toi\ndecalage: 25\nmode: DECHIFFRER")).toEqual({ message: "Salut: toi", decalage: 25, mode: "dechiffrer" });
  });
  it("erreurs", () => {
    expect(() => parserBlocCesar("decalage: 26")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCesar("decalage: -1")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCesar("mode: autre")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCesar("couleur: rouge")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCesar(`message: ${"a".repeat(201)}`)).toThrow(SimSyntaxeError);
    expect(() => parserBlocCesar(`message: ${"a".repeat(200)}`)).not.toThrow();
  });
  it("chiffrement de référence", () => {
    expect(chiffrerCesar("BONJOUR NIGER", 3)).toBe("ERQMRXU QLJHU");
    expect(chiffrerCesar("xyz XYZ", 3)).toBe("abc ABC");
    expect(chiffrerCesar("Été à Niamey, 2026 !", 1)).toBe("Fuf b Ojbnfz, 2026 !");
    expect(chiffrerCesar("abc", 0)).toBe("abc");
    expect(chiffrerCesar("abc", 29)).toBe("def");
  });
  it("déchiffrement = chiffrement avec 26 − k", () => {
    expect(decalageInverse(3)).toBe(23);
    expect(decalageInverse(0)).toBe(0);
    expect(dechiffrerCesar("ERQMRXU QLJHU", 3)).toBe("BONJOUR NIGER");
    for (let k = 0; k < 26; k++) expect(dechiffrerCesar(chiffrerCesar("Hello, World", k), k)).toBe("Hello, World");
  });
  it("détail et 26 lectures", () => {
    const d = detailCesar("BONJOUR NIGER", 3);
    expect(d).toHaveLength(10);
    expect(d[0]).toEqual({ lettre: "B", nombre: 1, decale: 4, resultat: "E" });
    expect(d[9]).toEqual({ lettre: "G", nombre: 6, decale: 9, resultat: "J" });
    expect(detailCesar("1 2 !", 3)).toEqual([]);
    const l = lecturesPossibles("ERQMRXU");
    expect(l).toHaveLength(26);
    expect(l[3].texte).toBe("BONJOUR");
  });
});

describe("bases", () => {
  it("défauts et erreurs", () => {
    expect(parserBlocBases("")).toEqual({ valeur: "45", base: 10, bits: 8 });
    expect(() => parserBlocBases("base: 8")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("bits: 64")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("base: 2\nvaleur: 102")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("base: 10\nvaleur: 12A")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("base: 16\nvaleur: FG")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("valeur: -4")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("valeur: 18446744073709551616")).toThrow(SimSyntaxeError);
    expect(() => parserBlocBases("valeur: 18446744073709551615")).not.toThrow();
  });
  it("conversions", () => {
    const v = lireValeurBase("45", 10);
    expect(v.ok && ecrireEnBase(v.valeur, 2)).toBe("101101");
    expect(v.ok && ecrireEnBase(v.valeur, 16)).toBe("2D");
    const h = lireValeurBase("ff", 16);
    expect(h.ok && h.valeur).toBe(BigInt(255));
    const b = lireValeurBase("1111 1111", 2);
    expect(b.ok && b.valeur).toBe(BigInt(255));
    expect(lireValeurBase("", 10).ok).toBe(false);
  });
  it("groupes de 4 bits", () => {
    expect(groupesDe4(BigInt(45))).toEqual(["0010", "1101"]);
    expect(groupesDe4(BigInt(0))).toEqual(["0000"]);
    expect(groupesDe4(BigInt(5), 8)).toEqual(["0000", "0101"]);
  });
  it("plage et dépassement", () => {
    expect(analyserLargeur(BigInt(255), 8)).toEqual({ max: BigInt(255), depasse: false, stocke: BigInt(255) });
    expect(analyserLargeur(BigInt(256), 8)).toEqual({ max: BigInt(255), depasse: true, stocke: BigInt(0) });
    expect(analyserLargeur(BigInt(300), 8).stocke).toBe(BigInt(44));
    expect(analyserLargeur(BigInt(65535), 16).depasse).toBe(false);
    expect(analyserLargeur(BigInt("4294967296"), 32).depasse).toBe(true);
  });
});

describe("cle", () => {
  it("EAN-13 de référence", () => {
    const c = calculerCle("ean13", "400638133393");
    expect(c.ok && c.calcul.somme).toBe(89);
    expect(c.ok && c.calcul.cle).toBe("1");
    const v = verifierNombre("ean13", "4006381333931");
    expect(v.ok && v.valide).toBe(true);
    const f = verifierNombre("ean13", "4006381333932");
    expect(f.ok && f.valide).toBe(false);
    expect(verifierNombre("ean13", "40063813339").ok).toBe(false);
  });
  it("Luhn de référence", () => {
    const c = calculerCle("luhn", "7992739871");
    expect(c.ok && c.calcul.somme).toBe(67);
    expect(c.ok && c.calcul.cle).toBe("3");
    const v = verifierNombre("luhn", "79927398713");
    expect(v.ok && v.valide).toBe(true);
    const f = verifierNombre("luhn", "79927398710");
    expect(f.ok && f.valide).toBe(false);
    const un = calculerCle("luhn", "0");
    expect(un.ok && un.calcul.cle).toBe("0");
  });
  it("clé pédagogique, X pour 10", () => {
    const c = calculerCle("pedagogique", "12345678");
    expect(c.ok && c.calcul.somme).toBe(204);
    expect(c.ok && c.calcul.cle).toBe("6");
    const x = calculerCle("pedagogique", "19"); // 1 + 18 = 19 ; 19 mod 11 = 8
    expect(x.ok && x.calcul.cle).toBe("8");
    const dix = calculerCle("pedagogique", "73"); // 7 + 6 = 13 -> 2
    expect(dix.ok).toBe(true);
    const x10 = calculerCle("pedagogique", "5"); // 5
    expect(x10.ok && x10.calcul.cle).toBe("5");
    const t = calculerCle("pedagogique", "101"); // 1+0+3 = 4
    expect(t.ok && t.calcul.cle).toBe("4");
    const reel = calculerCle("pedagogique", "28"); // 2 + 16 = 18 -> 7
    expect(reel.ok && reel.calcul.cle).toBe("7");
    const dixV = calculerCle("pedagogique", "46"); // 4 + 12 = 16 -> 5
    expect(dixV.ok && dixV.calcul.cle).toBe("5");
    const cleX = calculerCle("pedagogique", "082"); // 0 + 16 + 6 = 22 -> 0
    expect(cleX.ok && cleX.calcul.cle).toBe("0");
    const vrai = calculerCle("pedagogique", "9"); // 9
    expect(vrai.ok && vrai.calcul.cle).toBe("9");
    const x2 = calculerCle("pedagogique", "55"); // 5 + 10 = 15 -> 4
    expect(x2.ok && x2.calcul.cle).toBe("4");
    const v10 = calculerCle("pedagogique", "208"); // 2+0+24 = 26 -> 4
    expect(v10.ok && v10.calcul.cle).toBe("4");
    const exact10 = calculerCle("pedagogique", "64"); // 6 + 8 = 14 -> 3
    expect(exact10.ok && exact10.calcul.cle).toBe("3");
    const dixReste = calculerCle("pedagogique", "10"); // 1 + 0 = 1
    expect(dixReste.ok && dixReste.calcul.cle).toBe("1");
    const w = calculerCle("pedagogique", "91"); // 9 + 2 = 11 -> 0
    expect(w.ok && w.calcul.cle).toBe("0");
    const y = calculerCle("pedagogique", "39"); // 3 + 18 = 21 -> 10 -> X
    expect(y.ok && y.calcul.cle).toBe("X");
    const verifX = verifierNombre("pedagogique", "39X");
    expect(verifX.ok && verifX.valide).toBe(true);
  });
  it("normalisation, parsing et erreurs", () => {
    expect(estNormalise("ean13")).toBe(true);
    expect(estNormalise("luhn")).toBe(true);
    expect(estNormalise("pedagogique")).toBe(false);
    expect(parserBlocCle("")).toEqual({ type: "ean13", nombre: "400638133393", verifier: undefined });
    expect(parserBlocCle("type: luhn").nombre).toBe("7992739871");
    expect(parserBlocCle("verifier: 4006381333931").verifier).toBe("4006381333931");
    expect(() => parserBlocCle("type: iban")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCle("nombre: 12345")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCle("nombre: 40063813339a")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCle("type: luhn\nnombre: ")).toThrow(SimSyntaxeError);
    expect(() => parserBlocCle("verifier: 12")).toThrow(SimSyntaxeError);
  });
});

describe("expmod", () => {
  it("défauts et erreurs", () => {
    expect(parserBlocExpmod("")).toEqual({ base: 7, exposant: "2026", modulo: 100 });
    expect(() => parserBlocExpmod("modulo: 1")).toThrow(SimSyntaxeError);
    expect(() => parserBlocExpmod("modulo: 1000000001")).toThrow(SimSyntaxeError);
    expect(() => parserBlocExpmod("base: 1000001")).toThrow(SimSyntaxeError);
    expect(() => parserBlocExpmod("exposant: -2")).toThrow(SimSyntaxeError);
    expect(() => parserBlocExpmod("exposant: 1000000000000000001")).toThrow(SimSyntaxeError);
    expect(parserBlocExpmod("exposant: 1000000000000000000").exposant).toBe("1000000000000000000");
    expect(() => parserBlocExpmod("x: 1")).toThrow(SimSyntaxeError);
  });
  it("valeurs de référence", () => {
    expect(calculerExpmod(7, BigInt(2026), 100).resultat).toBe(BigInt(49));
    expect(calculerExpmod(3, BigInt(100), 7).resultat).toBe(BigInt(4));
    expect(calculerExpmod(2, BigInt(10), 1000).resultat).toBe(BigInt(24));
  });
  it("accord avec puissanceModulaire, bases négatives, N = 0 et 1", () => {
    for (const [a, N, n] of [[-7, 2026, 100], [-3, 5, 10], [0, 9, 13], [10, 0, 7], [5, 1, 3], [123456, 987654321, 999999937]] as const) {
      expect(calculerExpmod(a, BigInt(N), n).resultat).toBe(puissanceModulaire(BigInt(a), BigInt(N), BigInt(n)));
    }
    expect(calculerExpmod(-7, BigInt(3), 10).resultat).toBe(BigInt(7)); // (-343) mod 10 = 7
    expect(calculerExpmod(5, BigInt(0), 7)).toMatchObject({ lignes: [], resultat: BigInt(1), bits: "0" });
    expect(calculerExpmod(2, BigInt("1000000000000000000"), 1000000000).resultat).toBe(puissanceModulaire(BigInt(2), BigInt("1000000000000000000"), BigInt(1000000000)));
  });
  it("tableau de carrés successifs", () => {
    const c = calculerExpmod(3, BigInt(5), 7); // 101
    expect(c.bits).toBe("101");
    expect(c.lignes.map((l) => l.apres)).toEqual([BigInt(3), BigInt(2), BigInt(5)]);
    expect(c.lignes.map((l) => l.bit)).toEqual([1, 0, 1]);
  });
  it("cycle, puissances de dix et valeur exacte", () => {
    expect(cycleExact(7, 100)).toMatchObject({ prePeriode: 0, periode: 4 });
    expect(cycleExact(2, 10)).toMatchObject({ prePeriode: 1, periode: 4 });
    expect(cycleExact(2, 100_001)).toBeNull();
    expect(puissanceDeDix(1000)).toBe(3);
    expect(puissanceDeDix(10)).toBe(1);
    expect(puissanceDeDix(100_000_000)).toBe(8);
    expect(puissanceDeDix(50)).toBeNull();
    expect(puissanceDeDix(2)).toBeNull();
    expect(valeurExacte(2, BigInt(10))).toBe(BigInt(1024));
    expect(valeurExacte(-3, BigInt(3))).toBe(BigInt(-27));
    expect(valeurExacte(7, BigInt(31))).toBeNull();
    expect(valeurExacte(10000, BigInt(10))).toBeNull(); // 10^40 trop grand
  });
});
