import { describe, expect, it } from "vitest";

import {
  EXEMPLES_RSA,
  NB_TYPES_RSA,
  PREMIERS_RSA,
  bilanMessage,
  chiffrer,
  dechiffrer,
  etapesRsa,
  exposantsValides,
  factoriserParDivisions,
  genererCles,
  genererDefiRsa,
  lireMessage,
  motifRefusE,
  testerTousLesMessages,
  verifierDefiRsa,
  verifierPremiers,
} from "@/lib/laboArith/nprsa";

describe("nprsa : RSA pédagogique", () => {
  it("références p=5, q=11", () => {
    const c = genererCles(5, 11, 3)!;
    expect(c).toMatchObject({ n: 55, phi: 40, e: 3, d: 27 });
    expect((3 * 27) % 40).toBe(1);
    expect(8 ** 3).toBe(512);
    expect(chiffrer(8, 3, 55)).toBe(17);
    expect(dechiffrer(17, 27, 55)).toBe(8);
  });
  it("autres références", () => {
    expect(genererCles(3, 11, 3)).toMatchObject({ n: 33, phi: 20, d: 7 });
    expect(genererCles(61, 53, 17)).toMatchObject({ n: 3233, phi: 3120, d: 2753 });
  });
  it("choix de p, q et e : refus motivés", () => {
    expect(verifierPremiers(5, 5).ok).toBe(false);
    expect(verifierPremiers(4, 11).ok).toBe(false);
    expect(verifierPremiers(101, 3).ok).toBe(false);
    expect(verifierPremiers(2, 3).ok).toBe(false);
    expect(verifierPremiers(2, 5).ok).toBe(true);
    expect(verifierPremiers(97, 89).ok).toBe(true);
    expect(PREMIERS_RSA.length).toBe(25);
    expect(exposantsValides(40)).toEqual([3, 7, 9, 11, 13, 17, 19, 21, 23, 27, 29, 31, 33, 37, 39]);
    expect(motifRefusE(4, 40)).toContain("PGCD(4 ; 40) = 4");
    expect(motifRefusE(1, 40)).not.toBeNull();
    expect(motifRefusE(40, 40)).not.toBeNull();
    expect(motifRefusE(3, 40)).toBeNull();
    expect(genererCles(5, 11, 5)).toBeNull();
  });
  it("le déchiffrement fonctionne pour TOUS les messages 0..n−1, y compris p | m ou q | m", () => {
    for (const [p, q, e] of [[5, 11, 3], [3, 11, 7], [7, 13, 5], [2, 5, 3], [61, 53, 17], [89, 97, 5]] as const) {
      const c = genererCles(p, q, e)!;
      const t = testerTousLesMessages(c);
      expect(t.echecs).toEqual([]);
      expect(t.nonPremiersAvecN).toBe(p + q - 1);
      expect(t.reussisNonPremiers).toBe(p + q - 1);
    }
    const c = genererCles(5, 11, 3)!;
    for (const m of [0, 1, 5, 10, 11, 54, 55 - 1]) {
      const b = bilanMessage(m, c);
      expect(b.ok).toBe(true);
      expect(b.retrouve).toBe(m);
    }
    expect(bilanMessage(0, c).c).toBe(0);
    expect(bilanMessage(1, c).c).toBe(1);
    expect(bilanMessage(10, c).pgcdMn).toBe(5);
    expect(lireMessage("55", 55).ok).toBe(false);
    expect(lireMessage("54", 55).ok).toBe(true);
    expect(lireMessage("-1", 55).ok).toBe(false);
  });
  it("factorisation par divisions d'essai", () => {
    const f = factoriserParDivisions(55);
    expect(f.tests.map((t) => t.d)).toEqual([2, 3, 4, 5]);
    expect([f.facteur, f.cofacteur]).toEqual([5, 11]);
    expect(factoriserParDivisions(9409).facteur).toBe(97);
  });
  it("étapes : 8, pour chaque exemple", () => {
    for (const x of EXEMPLES_RSA) {
      const c = genererCles(x.p, x.q, x.e)!;
      const et = etapesRsa(c, x.m);
      expect(et.length).toBe(8);
      expect(et[7].tex).toContain("m'=m");
    }
  });
  it("défis : 5 types, bonne réponse acceptée, fausse refusée (40 graines)", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiRsa(g);
      genres.add(d.genre);
      expect(genererDefiRsa(g)).toEqual(d);
      expect(verifierDefiRsa(d, d.attendu).ok).toBe(true);
      const faux = d.type === "choix" ? (d.choix as string[]).find((c) => c !== d.attendu) as string : String(Number(d.attendu) + 1);
      expect(verifierDefiRsa(d, faux).ok).toBe(false);
      if (d.genre === "dechiffrer") {
        const c = genererCles(d.p, d.q, d.e)!;
        expect(dechiffrer(chiffrer(d.m, d.e, c.n), c.d, c.n)).toBe(d.m);
      }
    }
    expect(genres.size).toBe(NB_TYPES_RSA);
  });
});
