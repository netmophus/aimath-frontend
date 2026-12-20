import { describe, expect, it } from "vitest";

import {
  EXEMPLES_BEZOUT,
  estCoupleBezout,
  etapesEtendu,
  etapesRemontee,
  genererDefiBezout,
  lireBorne,
  lireCouple,
  pgcdNb,
  solutionBezout,
  solutionK,
  tableauEtendu,
  verifierDefiBezout,
} from "@/lib/laboArith/bezout";

describe("Bézout", () => {
  it("lecture bornée et tolérante", () => {
    expect(lireBorne(" −15 ")).toEqual({ ok: true, valeur: -15 });
    expect(lireBorne("-9999").ok).toBe(true);
    expect(lireBorne("10000").ok).toBe(false);
    expect(lireBorne("abc").ok).toBe(false);
  });
  it("a·u + b·v = PGCD pour tous les couples, signes compris", () => {
    for (let a = -40; a <= 40; a++)
      for (let b = -40; b <= 40; b++) {
        if (a === 0 && b === 0) continue;
        const s = solutionBezout(a, b);
        expect(s.d).toBe(pgcdNb(a, b));
        expect(a * s.u + b * s.v).toBe(s.d);
      }
  });
  it("chaque ligne du tableau vérifie r = A u + B v", () => {
    for (const [a, b] of [[240, 46], [1071, 462], [35, 18], [0, 7], [9, 0], [-15, 6]]) {
      const A = Math.abs(a), B = Math.abs(b);
      for (const l of tableauEtendu(a, b)) expect(A * l.u + B * l.v).toBe(l.r);
    }
  });
  it("exemples classiques", () => {
    expect(solutionBezout(240, 46)).toMatchObject({ d: 2, u: -9, v: 47 });
    expect(solutionBezout(35, 18).d).toBe(1);
  });
  it("autres solutions (u + k b/d ; v − k a/d)", () => {
    for (const p of EXEMPLES_BEZOUT)
      for (let k = -5; k <= 5; k++) {
        const { u, v } = solutionK(p.a, p.b, k);
        expect(estCoupleBezout(p.a, p.b, u, v)).toBe(true);
      }
  });
  it("étapes des deux méthodes non vides, dernières étapes cohérentes", () => {
    for (const p of [...EXEMPLES_BEZOUT, { a: 7, b: 0 }, { a: 0, b: -5 }, { a: 12, b: 36 }]) {
      const r = etapesRemontee(p.a, p.b);
      const e = etapesEtendu(p.a, p.b);
      expect(r.length).toBeGreaterThan(1);
      expect(e.length).toBeGreaterThan(1);
      expect(r[r.length - 1].tex).toContain(String(pgcdNb(p.a, p.b)));
    }
  });
  it("lecture d'un couple", () => {
    expect(lireCouple("(3 ; -5)")).toEqual({ ok: true, u: 3, v: -5 });
    expect(lireCouple("3, −5")).toEqual({ ok: true, u: 3, v: -5 });
    expect(lireCouple("3").ok).toBe(false);
  });
  it("défis : 4 genres, reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiBezout(g);
      genres.add(d.genre);
      expect(genererDefiBezout(g)).toEqual(d);
      const s = solutionBezout(d.a, d.b);
      if (d.genre === "couple") expect(verifierDefiBezout(d, `${s.u} ; ${s.v}`).ok).toBe(true);
      if (d.genre === "couple") expect(verifierDefiBezout(d, `${s.u + 1} ; ${s.v}`).ok).toBe(false);
      if (d.genre === "autre") {
        const k = solutionK(d.a, d.b, 1);
        expect(verifierDefiBezout(d, `${k.u} ; ${k.v}`).ok).toBe(true);
        expect(verifierDefiBezout(d, `${d.donne!.u} ; ${d.donne!.v}`).ok).toBe(false);
      }
      if (d.genre === "estBezout") {
        const oui = estCoupleBezout(d.a, d.b, d.donne!.u, d.donne!.v);
        expect(verifierDefiBezout(d, oui ? "Oui" : "Non").ok).toBe(true);
        expect(verifierDefiBezout(d, oui ? "Non" : "Oui").ok).toBe(false);
      }
      if (d.genre === "complete") {
        const v = (s.d - d.a * d.donne!.u) / d.b;
        expect(verifierDefiBezout(d, String(v)).ok).toBe(true);
        expect(verifierDefiBezout(d, String(v + 1)).ok).toBe(false);
      }
    }
    expect(genres.size).toBe(4);
  });
});
