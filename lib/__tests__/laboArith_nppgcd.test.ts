import { describe, expect, it } from "vitest";

import { pgcd as pgcdBig, ppcm as ppcmBig } from "@/lib/arithmetique";
import {
  EXEMPLES_PGCD,
  GENRES_PGCD,
  analyseDeuxEntiers,
  analyserN,
  changerExposant,
  contreExemple3,
  etapesN,
  genererDefiPgcd,
  lireEntiersPgcd,
  premiersAffiches,
  presetPgcd,
  verifierDefiPgcd,
} from "@/lib/laboArith/nppgcd";

describe("PGCD et PPCM par les exposants", () => {
  it("référence : 360 et 84", () => {
    const a = analyserN([360, 84]);
    expect(a.pgcd).toBe(12);
    expect(a.ppcm).toBe(2520);
    expect(a.produitPgcdPpcm).toBe(30240);
    expect(a.produit).toBe(30240);
    expect(a.relationVraie).toBe(true);
    expect(a.lignes.map((l) => [l.p, l.exps, l.min, l.max])).toEqual([
      [2, [3, 2], 2, 3],
      [3, [2, 1], 1, 2],
      [5, [1, 0], 0, 1],
      [7, [0, 1], 0, 1],
    ]);
    expect(a.lignes.filter((l) => l.commun).map((l) => l.p)).toEqual([2, 3]);
  });
  it("référence : trois entiers 12, 18, 30", () => {
    const a = analyserN([12, 18, 30]);
    expect(a.pgcd).toBe(6);
    expect(a.ppcm).toBe(180);
    expect(a.relationVraie).toBe(false);
  });
  it("contre-exemple 2, 2, 2 : PGCD 2, PPCM 2, produit 8", () => {
    const c = contreExemple3();
    expect([c.pgcd, c.ppcm, c.produit, c.produitPgcdPpcm]).toEqual([2, 2, 8, 4]);
    expect(c.relationVraie).toBe(false);
  });
  it("la relation vaut pour deux entiers (balayage) et coïncide avec le PGCD/PPCM exacts", () => {
    for (let a = 2; a <= 90; a += 1)
      for (let b = 2; b <= 90; b += 3) {
        const an = analyserN([a, b]);
        expect(an.relationVraie).toBe(true);
        expect(BigInt(an.pgcd)).toBe(pgcdBig(BigInt(a), BigInt(b)));
        expect(BigInt(an.ppcm)).toBe(ppcmBig(BigInt(a), BigInt(b)));
        expect(analyseDeuxEntiers(a, b).pgcd).toBe(an.pgcd);
      }
  });
  it("trois entiers : PGCD/PPCM par min/max égaux aux calculs itérés", () => {
    for (const [a, b, c] of [[12, 18, 30], [8, 20, 28], [99999, 33333, 3], [49, 14, 21]]) {
      const an = analyserN([a, b, c]);
      const g = pgcdBig(pgcdBig(BigInt(a), BigInt(b)), BigInt(c));
      const m = ppcmBig(ppcmBig(BigInt(a), BigInt(b)), BigInt(c));
      expect(BigInt(an.pgcd)).toBe(g);
      expect(BigInt(an.ppcm)).toBe(m);
    }
  });
  it("lecture : bornes 2 à 99999, messages d'erreur par champ", () => {
    expect(lireEntiersPgcd(["360", "84"], 2)).toEqual({ ok: true, valeurs: [360, 84] });
    const r = lireEntiersPgcd(["1", "100000", "x"], 3);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.erreurs).toHaveLength(3);
    expect(lireEntiersPgcd(["12", "18", "zz"], 2).ok).toBe(true);
  });
  it("changerExposant respecte les bornes", () => {
    expect(changerExposant(360, 2, 1)).toBe(720);
    expect(changerExposant(360, 7, -1)).toBeNull();
    expect(changerExposant(2, 2, -1)).toBeNull();
    expect(changerExposant(99999, 2, 1)).toBeNull();
    expect(changerExposant(12, 3, -1)).toBe(4);
  });
  it("premiers affichés : 2, 3, 5, 7 et ceux qui apparaissent", () => {
    expect(premiersAffiches([17, 19])).toEqual([2, 3, 5, 7, 17, 19]);
  });
  it("étapes : 2 nombres → relation vérifiée ; 3 nombres → mise en garde", () => {
    const e2 = etapesN([360, 84]);
    expect(e2[e2.length - 1].explication).toContain("30240");
    expect(e2[e2.length - 1].montreRelation).toBe(true);
    const e3 = etapesN([12, 18, 30]);
    expect(e3[e3.length - 1].explication).toContain("pas vraie en général");
    expect(e3[e3.length - 1].explication).toContain("Contre-exemple avec 2, 2, 2");
    expect(e3.length).toBe(3 + 3 + 3);
  });
  it("exemples prédéfinis", () => {
    expect(EXEMPLES_PGCD.length).toBeGreaterThanOrEqual(3);
    expect(presetPgcd("p12-18-30").valeurs).toEqual([12, 18, 30]);
    expect(presetPgcd("inconnu")).toBe(EXEMPLES_PGCD[0]);
  });
  it("défis : 5 genres, reproductibles, bonne réponse acceptée, fausse refusée (40 graines)", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiPgcd(g);
      genres.add(d.genre);
      expect(genererDefiPgcd(g)).toEqual(d);
      expect(verifierDefiPgcd(d, d.type === "choix" ? d.attendu : ` ${d.attendu} `).ok).toBe(true);
      const faux = d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : String(Number(d.attendu) + 1);
      expect(verifierDefiPgcd(d, faux).ok).toBe(false);
      expect(d.explication.length).toBeGreaterThan(10);
      expect(d.indice.length).toBeGreaterThan(5);
    }
    expect(genres.size).toBe(GENRES_PGCD.length);
    expect(verifierDefiPgcd(genererDefiPgcd(1), "abc").saisieInvalide).toBe(true);
  });
});
