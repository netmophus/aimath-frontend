import { describe, expect, it } from "vitest";

import {
  ENSEMBLES,
  EXEMPLES_SG,
  chercherViolation,
  comparerSG,
  dansMZ,
  elementLePlusProche,
  elementsDans,
  estSousGroupeFenetre,
  etapesContreExemple,
  etapesTest,
  genererDefiSG,
  inclus,
  lireElement,
  verifierDefiSG,
} from "@/lib/laboArith/sousgroupes";

describe("sous-groupes de Z", () => {
  it("appartenance à mZ, y compris négatifs et m = 0", () => {
    expect(dansMZ(3, -9)).toBe(true);
    expect(dansMZ(3, -10)).toBe(false);
    expect(dansMZ(0, 0)).toBe(true);
    expect(dansMZ(0, 4)).toBe(false);
    expect(elementsDans(4, 12)).toEqual([-12, -8, -4, 0, 4, 8, 12]);
    expect(elementsDans(0, 5)).toEqual([0]);
  });
  it("clic : plus proche élément", () => {
    expect(elementLePlusProche(5, 12)).toBe(10);
    expect(elementLePlusProche(5, -8)).toBe(-10);
    expect(elementLePlusProche(0, 7)).toBe(0);
  });
  it("lecture d'un élément avec messages", () => {
    expect(lireElement("−9", 3, "x")).toEqual({ ok: true, valeur: -9 });
    const bad = lireElement("10", 3, "x");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.erreur).toContain("n'est pas dans 3ℤ");
    expect(lireElement("100", 3, "x").ok).toBe(false);
    expect(lireElement("a", 3, "x").ok).toBe(false);
  });
  it("mℤ est stable : tous les résultats du test sont dans mℤ (m 0..12, x et y multiples)", () => {
    for (let m = 0; m <= 12; m++) {
      for (const kx of [-5, -1, 0, 2, 4]) {
        for (const ky of [-3, 0, 1, 5]) {
          const x = m * kx;
          const y = m * ky;
          const e = etapesTest(m, x, y);
          expect(e).toHaveLength(6);
          expect(e[2].position).toBe(x + y);
          expect(e[3].position).toBe(x - y);
          expect(e[4].position).toBe(-x);
          for (const s of e) if (s.verifie !== undefined) expect(s.verifie).toBe(true);
        }
      }
    }
  });
  it("contre-exemples : violations minimales calculées", () => {
    const get = (id: string) => ENSEMBLES.find((e) => e.id === id)!.appartient;
    expect(chercherViolation(get("naturels"))).toMatchObject({ critere: "oppose", x: 1, resultat: -1 });
    expect(chercherViolation(get("zero-2plus"))).toMatchObject({ critere: "oppose", x: 2, resultat: -2 });
    const u = chercherViolation(get("union"))!;
    expect(u.critere).toBe("somme");
    expect(get("union")(u.x) && get("union")(u.y) && !get("union")(u.x + u.y)).toBe(true);
    expect(chercherViolation(get("impairs"))).toMatchObject({ critere: "zero" });
    expect(chercherViolation((n) => dansMZ(6, n))).toBeNull();
  });
  it("étapes de contre-exemple se terminent hors de l'ensemble", () => {
    for (const e of ENSEMBLES) {
      const et = etapesContreExemple(e);
      expect(et.length).toBeGreaterThanOrEqual(2);
      expect(et[et.length - 1].verifie).toBe(false);
    }
  });
  it("inclusion : mℤ ⊂ m'ℤ ⇔ m' | m, vérifié sur des éléments", () => {
    for (let m = 0; m <= 12; m++) {
      for (let mp = 0; mp <= 12; mp++) {
        const direct = elementsDans(m, 60).every((v) => dansMZ(mp, v));
        expect(inclus(m, mp)).toBe(direct);
      }
    }
    expect(comparerSG(6, 3).inclus).toBe(true);
    expect(comparerSG(3, 6).contreExemple).toBe(3);
    expect(comparerSG(0, 5).inclus).toBe(true);
  });
  it("exemples valides", () => {
    for (const p of EXEMPLES_SG) if (p.mode === "test") expect(lireElement(String(p.x), p.m, "x").ok && lireElement(String(p.y), p.m, "y").ok).toBe(true);
  });
  it("défis : 4 genres, reproductibles, correction calculée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiSG(g);
      genres.add(d.genre);
      expect(genererDefiSG(g)).toEqual(d);
      expect(verifierDefiSG(d, d.attendu).ok).toBe(true);
      expect(verifierDefiSG(d, d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : String(Number(d.attendu) + 1)).ok).toBe(false);
    }
    expect(genres.size).toBe(4);
    expect(estSousGroupeFenetre((n) => dansMZ(4, n))).toBe(true);
  });
});
