import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ExpIrrigation from "@/components/labo-arith/ExpIrrigation";
import {
  EXEMPLES_IRRIGATION,
  chevauchements,
  compatibilite,
  demarragesSimultanes,
  demarragesSimultanesBrute,
  estActive,
  genererDefiIrrigation,
  instantsLecture,
  intervallesActifs,
  normaliser,
  nbActifs,
  ppcmTrois,
  resoudreDemarrages,
  verifierDefiIrrigation,
  type Parcelle,
} from "@/lib/laboArith/irrigation";
import { creerAlea } from "@/lib/laboArith/alea";

function tirer(al: ReturnType<typeof creerAlea>): Parcelle[] {
  return [0, 1, 2].map(() => {
    const p = al.entier(1, 48);
    return { p, d: al.entier(1, p), t0: al.entier(0, p - 1) };
  });
}

describe("irrigation intelligente", () => {
  it("normalisation et cas limites", () => {
    expect(normaliser({ p: 0, d: 99, t0: -3 })).toEqual({ p: 1, d: 1, t0: 0 });
    expect(normaliser({ p: 100, d: 0, t0: 99 })).toEqual({ p: 48, d: 1, t0: 47 });
    expect(normaliser({ p: Number.NaN, d: 5, t0: 5 })).toEqual({ p: 1, d: 1, t0: 0 });
  });
  it("PPCM 120 sans décalage", () => {
    const ps = EXEMPLES_IRRIGATION[0].parcelles;
    expect(resoudreDemarrages(ps, [0, 1, 2])).toEqual({ existe: true, premier: 0, periode: 120 });
    expect(demarragesSimultanes(ps, 240).filter((x) => x.qui.length === 3).map((x) => x.t)).toEqual([0, 120, 240]);
  });
  it("4 et 6 décalés : aucun", () => {
    const ps = EXEMPLES_IRRIGATION[2].parcelles;
    expect(demarragesSimultanes(ps, 48)).toEqual([]);
    expect(compatibilite(ps, 0, 1).ok).toBe(false);
  });
  it("solveur = force brute (sous-ensembles) sur tirages", () => {
    const al = creerAlea(7);
    for (let n = 0; n < 400; n++) {
      const ps = tirer(al);
      const H = 240;
      for (const idx of [[0, 1], [0, 2], [1, 2], [0, 1, 2]]) {
        const s = resoudreDemarrages(ps, idx);
        const brute: number[] = [];
        for (let t = 0; t <= 6000; t++) if (idx.every((i) => t >= ps[i].t0 && (t - ps[i].t0) % ps[i].p === 0)) brute.push(t);
        if (!s.existe) expect(brute).toEqual([]);
        else if (s.premier !== null && s.premier + (s.periode ?? 0) > 6000) expect(brute.length === 0 || brute[0] === s.premier).toBe(true);
        else {
          expect(brute[0]).toBe(s.premier);
          if (brute.length > 1) expect(brute[1] - brute[0]).toBe(s.periode);
        }
      }
      expect(demarragesSimultanes(ps, H)).toEqual(demarragesSimultanesBrute(ps, H));
      const c = compatibilite(ps, 0, 1);
      expect(c.ok).toBe(resoudreDemarrages(ps, [0, 1]).existe);
    }
  });
  it("tous t0 égaux : multiples du PPCM", () => {
    const ps = [{ p: 6, d: 1, t0: 3 }, { p: 8, d: 1, t0: 3 }, { p: 10, d: 1, t0: 3 }];
    expect(resoudreDemarrages(ps, [0, 1, 2])).toEqual({ existe: true, premier: 3, periode: ppcmTrois(ps) });
  });
  it("chevauchements = force brute", () => {
    const al = creerAlea(11);
    for (let n = 0; n < 300; n++) {
      const ps = tirer(al);
      const H = al.entier(12, 240);
      const c = chevauchements(ps, H);
      let tot = 0;
      let tot3 = 0;
      for (let h = 0; h < H; h++) {
        const k = ps.filter((x) => estActive(x, h)).length;
        if (k >= 2) tot++;
        if (k === 3) tot3++;
      }
      expect(c.total).toBe(tot);
      expect(c.total3).toBe(tot3);
      expect(c.intervalles.reduce((a, i) => a + i.fin - i.debut, 0)).toBe(tot);
      for (const x of ps) {
        let nb = 0;
        for (const [a, b] of intervallesActifs(x, H)) nb += b - a;
        let brute = 0;
        for (let h = 0; h < H; h++) if (estActive(x, h)) brute++;
        expect(nb).toBe(brute);
      }
      expect(nbActifs(ps, 0)).toBeGreaterThanOrEqual(0);
    }
  });
  it("instants de lecture croissants, bornés", () => {
    for (const e of EXEMPLES_IRRIGATION) {
      const i = instantsLecture(e.parcelles, e.H);
      expect(i[0]).toBe(0);
      expect(i[i.length - 1]).toBe(e.H);
      expect([...i].sort((a, b) => a - b)).toEqual(i);
    }
  });
  it("défis : 3 niveaux, reproductibles, corrigés par calcul", () => {
    for (let g = 1; g <= 90; g++) {
      const d = genererDefiIrrigation(g);
      expect(d.enonce.startsWith(`Niveau ${((g - 1) % 3) + 1}`)).toBe(true);
      expect(genererDefiIrrigation(g)).toEqual(d);
      expect(verifierDefiIrrigation(d, d.attendu).ok).toBe(true);
      expect(verifierDefiIrrigation(d, String(Number(d.attendu) + 1)).ok).toBe(false);
      expect(verifierDefiIrrigation(d, "abc").saisieInvalide).toBe(true);
    }
  });
  it("défi niveau 3 : la réponse est un démarrage commun trouvé par force brute", () => {
    for (let g = 3; g <= 90; g += 3) {
      const d = genererDefiIrrigation(g);
      const nums = [...d.enonce.matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));
      const ps = [0, 1, 2].map((i) => ({ p: nums[2 * i], d: 1, t0: nums[2 * i + 1] }));
      let t = 0;
      while (!ps.every((x) => t >= x.t0 && (t - x.t0) % x.p === 0)) t++;
      expect(String(t)).toBe(d.attendu);
    }
  });
  it("rendu statique", () => {
    for (const e of [undefined, ...EXEMPLES_IRRIGATION.map((x) => x.id)]) {
      expect(renderToStaticMarkup(createElement(ExpIrrigation, { exemple: e })).length).toBeGreaterThan(500);
    }
  });
});
