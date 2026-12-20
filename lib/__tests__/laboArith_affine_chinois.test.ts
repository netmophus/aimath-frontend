import { describe, expect, it } from "vitest";

import { INVERSIBLES_26, chiffrerMessage, collisions, dechiffrerMessage, inverseMod26, inversibleMod26, nbImagesDistinctes, normaliserMessage, reste26 } from "@/lib/laboArith/affine";
import { classeJusquA, ppcmNb, resoudrePaire, resoudreSysteme, solutionsJusquA } from "@/lib/laboArith/chinois";

describe("chiffrement affine", () => {
  it("normalise le message (accents, espaces, ponctuation)", () => {
    expect(normaliserMessage("Dosso, mil & niébé !")).toBe("DOSSOMILNIEBE");
  });
  it("les 12 coefficients inversibles et leurs inverses", () => {
    expect(INVERSIBLES_26.map((x) => x.a)).toEqual([1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]);
    for (const { a, inverse } of INVERSIBLES_26) expect((a * inverse) % 26).toBe(1);
    expect(inverseMod26(7)).toBe(15);
    expect(inverseMod26(2)).toBeNull();
    expect(inversibleMod26(-3)).toBe(true); // −3 ≡ 23
  });
  it("chiffre puis déchiffre : identité pour tout a inversible et tout b", () => {
    const msg = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (const { a } of INVERSIBLES_26)
      for (let b = 0; b < 26; b++) {
        const c = chiffrerMessage(msg, a, b).map((l) => l.resultat).join("");
        expect(dechiffrerMessage(c, a, b)?.map((l) => l.resultat).join("")).toBe(msg);
      }
  });
  it("NIGER avec a = 7, b = 3 donne QHTFS", () => {
    expect(chiffrerMessage("NIGER", 7, 3).map((l) => l.resultat).join("")).toBe("QHTFS");
    expect(dechiffrerMessage("QHTFS", 7, 3)?.map((l) => l.resultat).join("")).toBe("NIGER");
  });
  it("collisions : aucune si a est inversible ; a = 2 donne 13 images, a = 13 deux images", () => {
    expect(collisions(7, 3)).toEqual([]);
    expect(nbImagesDistinctes(2, 0)).toBe(13);
    expect(collisions(2, 0)[0]).toEqual({ y: 0, antecedents: [0, 13] });
    expect(nbImagesDistinctes(13, 5)).toBe(2);
    expect(dechiffrerMessage("ABC", 2, 0)).toBeNull();
  });
  it("reste26 sur les négatifs", () => {
    expect(reste26(-1)).toBe(25);
  });
});

describe("restes chinois", () => {
  it("2 mod 3 et 3 mod 5 : 8 modulo 15", () => {
    const r = resoudrePaire({ m: 3, r: 2 }, { m: 5, r: 3 });
    expect(r).toMatchObject({ compatible: true, d: 1, ppcm: 15, x0: 8 });
  });
  it("trois congruences : 23 modulo 105", () => {
    expect(resoudreSysteme([{ m: 3, r: 2 }, { m: 5, r: 3 }, { m: 7, r: 2 }])).toEqual({ compatible: true, module: 105, x0: 23 });
  });
  it("modules non premiers entre eux : condition PGCD | r1 − r2, solution modulo le PPCM", () => {
    const ok = resoudrePaire({ m: 12, r: 5 }, { m: 18, r: 11 });
    expect(ok).toMatchObject({ compatible: true, d: 6, ppcm: 36, x0: 29 });
    expect(resoudrePaire({ m: 12, r: 5 }, { m: 18, r: 10 }).compatible).toBe(false);
  });
  it("accord avec la force brute sur toute une plage de couples de modules et de restes", () => {
    for (let m1 = 2; m1 <= 12; m1++)
      for (let m2 = 2; m2 <= 12; m2++)
        for (let r1 = 0; r1 < m1; r1++)
          for (let r2 = 0; r2 < m2; r2++) {
            const p = resoudrePaire({ m: m1, r: r1 }, { m: m2, r: r2 });
            const brut = solutionsJusquA([{ m: m1, r: r1 }, { m: m2, r: r2 }], ppcmNb(m1, m2) * 2);
            if (!p.compatible) expect(brut).toEqual([]);
            else expect(brut).toEqual([p.x0, (p.x0 as number) + p.ppcm]);
          }
  });
  it("classeJusquA", () => {
    expect(classeJusquA({ m: 5, r: 3 }, 20)).toEqual([3, 8, 13, 18]);
  });
});
