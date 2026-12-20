import { describe, expect, it } from "vitest";

import {
  EXEMPLES_SYNCHRO,
  coincidenceExiste,
  coincidences,
  cycle,
  genererDefiSynchro,
  horizonConseille,
  instantsLecture,
  nombreCoincidences,
  pgcd,
  ppcm,
  premiereCoincidence,
  verifierDefiSynchro,
} from "@/lib/laboArith/synchro";

describe("synchronisation et PPCM", () => {
  it("PPCM = pq / PGCD et première coïncidence (t0 = 0) pour toutes les périodes 1..60", () => {
    for (let p = 1; p <= 60; p++)
      for (let q = 1; q <= 60; q++) {
        expect(ppcm(p, q) * pgcd(p, q)).toBe(p * q);
        expect(premiereCoincidence(p, q, 0)).toBe(ppcm(p, q));
      }
  });
  it("coïncidences = multiples communs (t0 = 0)", () => {
    expect(coincidences(4, 6, 0, 50)).toEqual([12, 24, 36, 48]);
    expect(nombreCoincidences(4, 6, 50)).toBe(4);
    expect(coincidences(5, 7, 0, 100)).toEqual([35, 70]);
    expect(coincidences(8, 24, 0, 100)).toEqual([24, 48, 72, 96]);
  });
  it("cycle : tours de chaque événement", () => {
    expect(cycle(4, 6)).toEqual({ ppcm: 12, pgcd: 2, toursP: 3, toursQ: 2 });
    expect(cycle(5, 7)).toEqual({ ppcm: 35, pgcd: 1, toursP: 7, toursQ: 5 });
  });
  it("décalage t0 : existence ssi PGCD divise t0, vérifiée par énumération", () => {
    for (let p = 1; p <= 15; p++)
      for (let q = 1; q <= 15; q++)
        for (let t0 = 0; t0 <= 20; t0++) {
          const liste = coincidences(p, q, t0, p * q + 25);
          expect(coincidenceExiste(p, q, t0)).toBe(liste.length > 0 || (t0 === 0));
          const premiere = premiereCoincidence(p, q, t0);
          if (coincidenceExiste(p, q, t0)) expect(premiere).toBe(liste[0]);
          else expect(premiere).toBeNull();
        }
    expect(premiereCoincidence(4, 6, 1)).toBeNull();
    expect(premiereCoincidence(4, 6, 2)).toBe(8);
  });
  it("instants de lecture et horizon", () => {
    expect(instantsLecture(4, 6, 0, 30)).toEqual([0, 12, 24, 30]);
    expect(instantsLecture(4, 6, 0, 24)).toEqual([0, 12, 24]);
    expect(horizonConseille(4, 6)).toBe(24);
    expect(horizonConseille(59, 60)).toBe(360);
    expect(horizonConseille(1, 1)).toBe(12);
    for (const e of EXEMPLES_SYNCHRO) expect(premiereCoincidence(e.p, e.q, e.t0)).toBe(ppcm(e.p, e.q));
  });
  it("défis calculés, reproductibles, 4 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 100; g++) {
      const d = genererDefiSynchro(g);
      genres.add(d.genre);
      expect(genererDefiSynchro(g)).toEqual(d);
      expect(verifierDefiSynchro(d, d.attendu).ok).toBe(true);
      expect(verifierDefiSynchro(d, d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : String(Number(d.attendu) + 1)).ok).toBe(false);
      if (d.genre === "compter") {
        const m = d.enonce.match(/\$(\d+)\$ s et toutes les \$(\d+)\$ s.*instant \$(\d+)\$ s/)!;
        expect(String(coincidences(Number(m[1]), Number(m[2]), 0, Number(m[3])).length)).toBe(d.attendu);
      }
      if (d.genre === "apres") {
        const m = d.enonce.match(/\$(\d+)\$ jours et tous les \$(\d+)\$ jours.*jour \$(\d+)\$/)!;
        const [p, q, D] = [Number(m[1]), Number(m[2]), Number(m[3])];
        let t = D;
        while (!(t % p === 0 && t % q === 0)) t++;
        expect(String(t)).toBe(d.attendu);
      }
      if (d.genre === "existence") {
        const m = d.enonce.match(/\$0, (\d+), .*\$(\d+), (\d+)/)!;
        const p = Number(m[1]);
        const t0 = Number(m[2]);
        const q = Number(m[3]) - t0;
        expect(coincidenceExiste(p, q, t0) ? "Oui" : "Non").toBe(d.attendu);
      }
    }
    expect(genres.size).toBe(4);
  });
});
