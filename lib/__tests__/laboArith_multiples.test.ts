import { describe, expect, it } from "vitest";

import {
  EXEMPLES_MULTIPLES,
  communsJusque,
  construireEtapes,
  evenements,
  genererDefiMultiples,
  lectureCommuns,
  lireReponseEntier,
  multiplesJusque,
  pasGraduations,
  plusPetitCommun,
  verifierDefiMultiples,
} from "@/lib/laboArith/multiples";

describe("multiples et intersections", () => {
  it("multiples et communs", () => {
    expect(multiplesJusque(4, 20)).toEqual([4, 8, 12, 16, 20]);
    expect(communsJusque(4, 6, 48)).toEqual([12, 24, 36, 48]);
    expect(communsJusque(3, 5, 14)).toEqual([]);
    expect(plusPetitCommun(4, 6)).toBe(12);
    expect(plusPetitCommun(7, 8)).toBe(56);
    expect(plusPetitCommun(5, 10)).toBe(10);
  });
  it("les multiples communs sont les multiples du plus petit (toutes paires 2..30)", () => {
    for (let a = 2; a <= 30; a++) for (let b = 2; b <= 30; b++) expect(lectureCommuns(a, b, 200).multiplesDuPlusPetit).toBe(true);
  });
  it("événements ordonnés, communs marqués", () => {
    const ev = evenements(4, 6, 24);
    expect(ev.map((e) => e.valeur)).toEqual([4, 6, 8, 12, 16, 18, 20, 24]);
    expect(ev.filter((e) => e.deA && e.deB).map((e) => e.valeur)).toEqual([12, 24]);
  });
  it("étapes : vide, un événement par étape, lecture finale", () => {
    const e = construireEtapes(4, 6, 24);
    expect(e).toHaveLength(8 + 2);
    expect(e[0].nb).toBe(0);
    expect(e[e.length - 1].explication).toContain("multiples de 12");
    expect(e.find((x) => x.explication.includes("plus petit multiple commun"))?.tex).toContain("12");
    expect(construireEtapes(7, 8, 30)[construireEtapes(7, 8, 30).length - 1].explication).toContain("Augmente");
  });
  it("exemples valides", () => {
    for (const p of EXEMPLES_MULTIPLES) {
      expect(p.a).toBeGreaterThanOrEqual(2);
      expect(construireEtapes(p.a, p.b, p.N).length).toBeGreaterThan(2);
    }
  });
  it("graduations", () => {
    expect(pasGraduations(30)).toBe(1);
    expect(pasGraduations(3)).toBe(10);
  });
  it("lecture tolérante", () => {
    expect(lireReponseEntier(" −12 ")).toEqual({ ok: true, valeur: -12 });
    expect(lireReponseEntier("abc").ok).toBe(false);
  });
  it("défis : correction calculée, 4 genres, reproductibles", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiMultiples(g);
      genres.add(d.genre);
      expect(genererDefiMultiples(g)).toEqual(d);
      expect(verifierDefiMultiples(d, d.attendu).ok).toBe(true);
      expect(verifierDefiMultiples(d, d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : String(Number(d.attendu) + 1)).ok).toBe(false);
    }
    expect(genres.size).toBe(4);
    expect(verifierDefiMultiples(genererDefiMultiples(2), "").saisieInvalide).toBe(true);
  });
  it("défi plusPetit : valeur vérifiée indépendamment", () => {
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiMultiples(g);
      if (d.genre !== "plusPetit") continue;
      const [a, b] = [...d.enonce.matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));
      let v = 1;
      while (v % a !== 0 || v % b !== 0) v++;
      expect(String(v)).toBe(d.attendu);
    }
  });
});
