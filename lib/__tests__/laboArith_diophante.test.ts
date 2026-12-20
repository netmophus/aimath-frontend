import { describe, expect, it } from "vitest";

import {
  EXEMPLES_DIO,
  construireEtapes,
  genererDefiDio,
  intervalleK,
  lireCoefficient,
  listeAdmissibles,
  point,
  pointsDansFenetre,
  pointsProches,
  resoudre,
  texInegalites,
  verifierDefiDio,
  type Contrainte,
} from "@/lib/laboArith/diophante";
import { egcd, lireCouple, pgcd } from "@/lib/laboArith/entiersC";

const aucune: Contrainte = { type: "aucune" };
const nat: Contrainte = { type: "naturels" };

describe("équation de Diophante ax + by = c", () => {
  it("Euclide étendu : au + bv = d pour tous les signes", () => {
    for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) {
      const { d, u, v } = egcd(a, b);
      expect(d).toBe(pgcd(a, b));
      expect(a * u + b * v).toBe(d);
    }
  });
  it("a = b = 0 est refusé", () => {
    expect(resoudre(0, 0, 3)).toBeNull();
  });
  it("toutes les solutions annoncées vérifient l'équation, y compris signes et cas nuls", () => {
    for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) {
      if (a === 0 && b === 0) continue;
      for (const c of [-20, -7, 0, 1, 6, 12, 35]) {
        const s = resoudre(a, b, c)!;
        expect(s.divise).toBe(c % s.d === 0);
        if (s.divise) {
          for (let k = -4; k <= 4; k++) {
            const p = point(s, k);
            expect(a * p.x + b * p.y + 0).toBe(c);
          }
        } else expect(s.particuliere).toBeNull();
      }
    }
  });
  it("3x + 2y = 12 : solution normalisée, pas (2 ; −3)", () => {
    const s = resoudre(3, 2, 12)!;
    expect(s.d).toBe(1);
    expect([s.sx, s.sy]).toEqual([2, -3]);
    expect(s.particuliere!.x0).toBeGreaterThanOrEqual(0);
    expect(s.particuliere!.x0).toBeLessThan(2);
  });
  it("6x + 9y = 5 : pas de solution, points proches à écart 1", () => {
    const s = resoudre(6, 9, 5)!;
    expect(s.divise).toBe(false);
    const pp = pointsProches(s, { cx: 0, cy: 0, r: 5 });
    expect(pp.length).toBeGreaterThan(0);
    for (const p of pp) expect(Math.abs(6 * p.x + 9 * p.y - 5)).toBe(1);
  });
  it("intervalle de k : comparé à l'énumération brute dans ℕ² et dans des intervalles", () => {
    for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) {
      if (a === 0 && b === 0) continue;
      for (const c of [-12, 0, 5, 24, 60]) {
        const s = resoudre(a, b, c)!;
        const cs: Contrainte[] = [nat, { type: "positifs" }, { type: "intervalles", xmin: -3, xmax: 8, ymin: -2, ymax: 10 }];
        for (const con of cs) {
          const lo = con.type === "naturels" ? [0, 0] : con.type === "positifs" ? [1, 1] : [-3, -2];
          const hi = con.type === "intervalles" ? [8, 10] : [Infinity, Infinity];
          let attendu = 0;
          for (let x = lo[0]; x <= Math.min(hi[0], 70); x++) for (let y = lo[1]; y <= Math.min(hi[1], 70); y++) if (a * x + b * y === c) attendu++;
          const I = intervalleK(s, con);
          const borne = con.type === "intervalles" || (a * b > 0 && c * a >= 0);
          if (borne || I.nombre === 0) expect(I.nombre).toBe(attendu);
          for (const q of listeAdmissibles(s, con, 15)) {
            expect(a * q.x + b * q.y + 0).toBe(c);
            expect(q.x).toBeGreaterThanOrEqual(lo[0]);
            expect(q.y).toBeGreaterThanOrEqual(lo[1]);
          }
        }
      }
    }
  }, 60000);
  it("7x + 11y = 100 dans ℕ² : une seule solution (8 ; 4)", () => {
    const s = resoudre(7, 11, 100)!;
    expect(intervalleK(s, nat).nombre).toBe(1);
    expect(listeAdmissibles(s, nat).map((q) => [q.x, q.y])).toEqual([[8, 4]]);
  });
  it("20x + 15y = 1000 dans ℕ² : 17 solutions", () => {
    const s = resoudre(20, 15, 1000)!;
    expect(intervalleK(s, nat).nombre).toBe(17);
  });
  it("points dans la fenêtre et étapes", () => {
    const s = resoudre(5, 7, 1)!;
    for (const p of pointsDansFenetre(s, { cx: 0, cy: 0, r: 20 })) {
      expect(5 * p.x + 7 * p.y).toBe(1);
      expect(Math.abs(p.x)).toBeLessThanOrEqual(20);
    }
    expect(construireEtapes(s, aucune).length).toBe(6);
    expect(construireEtapes(s, nat).length).toBe(7);
    expect(construireEtapes(resoudre(6, 9, 5)!, aucune).length).toBe(3);
    expect(texInegalites(resoudre(3, 2, 12)!, nat)!.k).toContain("\\leqslant");
  });
  it("exemples prédéfinis cohérents et lecture bornée", () => {
    expect(EXEMPLES_DIO.length).toBeGreaterThanOrEqual(3);
    expect(lireCoefficient("−12", "a")).toEqual({ ok: true, valeur: -12 });
    expect(lireCoefficient("10000", "a").ok).toBe(false);
    expect(lireCoefficient("x", "a").ok).toBe(false);
    expect(lireCouple("( -3 ; 4 )")).toEqual({ x: -3, y: 4 });
    expect(lireCouple("3")).toBeNull();
  });
  it("défis : correction calculée, réponse juste acceptée, fausse refusée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiDio(g);
      genres.add(d.genre);
      expect(genererDefiDio(g)).toEqual(d);
      if (d.type === "choix") {
        expect(verifierDefiDio(d, d.attenduChoix!).ok).toBe(true);
        expect(verifierDefiDio(d, d.attenduChoix === "Oui" ? "Non" : "Oui").ok).toBe(false);
      } else if (d.type === "nombre") {
        expect(verifierDefiDio(d, String(d.attenduNombre)).ok).toBe(true);
        expect(verifierDefiDio(d, String(d.attenduNombre! + 1)).ok).toBe(false);
      } else {
        const s = resoudre(d.a, d.b, d.c)!;
        const p = point(s, 5);
        expect(verifierDefiDio(d, `${p.x} ; ${p.y}`).ok).toBe(true);
        expect(verifierDefiDio(d, `${p.x + 1} ; ${p.y}`).ok).toBe(false);
        expect(verifierDefiDio(d, "abc").saisieInvalide).toBe(true);
        if (d.donnee) expect(verifierDefiDio(d, `${d.donnee.x} ; ${d.donnee.y}`).ok).toBe(false);
      }
    }
    expect(genres.size).toBe(4);
  });
});
