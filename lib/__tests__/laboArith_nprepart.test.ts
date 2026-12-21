import { describe, expect, it } from "vitest";

import {
  BORNE_MAX,
  EXEMPLES_REPART,
  analyserIntervalle,
  criblerSegment,
  decaler,
  genererDefiRepart,
  intervalleDepuis,
  lireIntervalle,
  nSurLn,
  piDe,
  pointsEscalier,
  presetRepart,
  verifierDefiRepart,
  zoomer,
} from "@/lib/laboArith/nprepart";
import { estPremier } from "@/lib/premiers";

describe("nprepart : répartition des nombres premiers", () => {
  it("références : 25 premiers < 100, π(100) = 25, π(1000) = 168", () => {
    const an = analyserIntervalle(1, 100);
    expect(an.nbPremiers).toBe(25);
    expect(piDe(100)).toBe(25);
    expect(piDe(1000)).toBe(168);
    expect(piDe(100000)).toBe(9592);
    expect(piDe(1)).toBe(0);
  });
  it("jumeaux < 100 et plus grand écart", () => {
    const an = analyserIntervalle(1, 100);
    expect(an.jumeaux).toEqual([[3, 5], [5, 7], [11, 13], [17, 19], [29, 31], [41, 43], [59, 61], [71, 73]]);
    expect(an.plusGrandEcart).toEqual({ de: 89, vers: 97, ecart: 8 });
  });
  it("1 est ni premier ni composé ; compte et proportion cohérents", () => {
    const an = analyserIntervalle(1, 10);
    expect(an.cases[0].type).toBe("unite");
    expect(an.nbPremiers).toBe(4);
    expect(an.nbComposes).toBe(5);
    expect(an.proportion).toBeCloseTo(0.4, 10);
    expect(an.cases.find((c) => c.n === 9)?.plusPetitDiviseur).toBe(3);
  });
  it("le crible segmenté coïncide avec le test par divisions", () => {
    for (const [a, b] of [[1, 300], [1000, 1299], [99701, 100000], [7, 7], [90, 96]]) {
      const est = criblerSegment(a, b);
      for (let n = a; n <= b; n++) expect(est[n - a]).toBe(estPremier(n));
    }
  });
  it("lecture de l'intervalle : bornes et largeur", () => {
    expect(lireIntervalle("1", "100")).toEqual({ ok: true, a: 1, b: 100 });
    expect(lireIntervalle(" 1 000", "1 100").ok).toBe(true);
    expect(lireIntervalle("0", "10").ok).toBe(false);
    expect(lireIntervalle("5", "1").ok).toBe(false);
    expect(lireIntervalle("1", "301").ok).toBe(false);
    expect(lireIntervalle("1", "300").ok).toBe(true);
    expect(lireIntervalle("99900", "100001").ok).toBe(false);
    expect(lireIntervalle("abc", "10").ok).toBe(false);
    expect(lireIntervalle("2,5", "10").ok).toBe(false);
  });
  it("zoom et déplacement restent dans les bornes", () => {
    const z = zoomer(1, 100, "plus");
    expect(z.b - z.a + 1).toBe(50);
    const m = zoomer(1, 200, "moins");
    expect(m.b - m.a + 1).toBe(300);
    expect(zoomer(1, 10, "plus").b - zoomer(1, 10, "plus").a + 1).toBe(10);
    expect(decaler(1, 100, -1)).toEqual({ a: 1, b: 100 });
    expect(decaler(1, 100, 1)).toEqual({ a: 51, b: 150 });
    expect(decaler(99901, 100000, 1).b).toBe(BORNE_MAX);
    expect(intervalleDepuis(100000, 50)).toEqual({ a: 99951, b: 100000 });
  });
  it("courbe en escalier : croissante et finit en π(n)", () => {
    for (const n of [100, 1000, 5000, 100000]) {
      const { points } = pointsEscalier(n);
      for (let i = 1; i < points.length; i++) {
        expect(points[i].x).toBeGreaterThanOrEqual(points[i - 1].x);
        expect(points[i].y).toBeGreaterThanOrEqual(points[i - 1].y);
      }
      expect(points[points.length - 1]).toEqual({ x: n, y: piDe(n) });
    }
    expect(pointsEscalier(1000).exacte).toBe(true);
    expect(pointsEscalier(2000).exacte).toBe(false);
  });
  it("n / ln n : ordre de grandeur", () => {
    expect(nSurLn(1000)).toBeCloseTo(144.76, 1);
    expect(nSurLn(1)).toBe(0);
    expect(piDe(1000)).toBeGreaterThan(nSurLn(1000));
  });
  it("exemples prédéfinis valides", () => {
    for (const e of EXEMPLES_REPART) {
      expect(lireIntervalle(String(e.a), String(e.b)).ok).toBe(true);
      expect(presetRepart(e.id)).toBe(e);
    }
    expect(EXEMPLES_REPART.length).toBeGreaterThanOrEqual(3);
    expect(presetRepart("inconnu")).toBe(EXEMPLES_REPART[0]);
    expect(analyserIntervalle(1320, 1370).plusGrandEcart?.ecart).toBe(34);
  });
  it("défis : 40 graines, bonne réponse acceptée, fausse refusée, 4 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiRepart(g);
      genres.add(d.genre);
      expect(genererDefiRepart(g)).toEqual(d);
      expect(d.explication.length).toBeGreaterThan(5);
      expect(d.indice.length).toBeGreaterThan(5);
      expect(d.b - d.a + 1).toBeLessThanOrEqual(d.genre === "pi" ? 5000 : 300);
      expect(verifierDefiRepart(d, ` ${d.reponse} `).ok).toBe(true);
      expect(verifierDefiRepart(d, String(d.reponse + 1)).ok).toBe(false);
      expect(verifierDefiRepart(d, "abc").saisieInvalide).toBe(true);
    }
    expect(genres.size).toBe(4);
  });
});
