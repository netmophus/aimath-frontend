import { describe, expect, it } from "vitest";

import {
  CHOIX_CLASSES,
  EXEMPLES_PARFAITS,
  TEXTE_ZERO,
  classeDe,
  construire,
  depuisEntier,
  estParfaite,
  etapesParfait,
  genererDefiParfait,
  grilleCarre,
  lireAutrePremier,
  multiplicateurOrdre,
  ordresParfaits,
  presetParfaits,
  racineOrdre,
  verifierDefiParfait,
} from "@/lib/laboArith/npparfaits";
import { facteursPremiers, multiplicateurMinimal } from "@/lib/premiers";

const F = (n: number) => facteursPremiers(n);

describe("npparfaits : critère des exposants", () => {
  it("valeurs de référence", () => {
    expect(estParfaite(F(144), 2)).toBe(true);
    expect(estParfaite(F(144), 3)).toBe(false);
    expect(estParfaite(F(216), 3)).toBe(true);
    expect(estParfaite(F(216), 2)).toBe(false);
    expect(ordresParfaits(F(64))).toEqual([2, 3, 6]);
    expect(racineOrdre(F(64), 6)).toBe(BigInt(2));
    expect(racineOrdre(F(144), 2)).toBe(BigInt(12));
    expect(racineOrdre(F(216), 3)).toBe(BigInt(6));
    expect(racineOrdre(F(72), 2)).toBeNull();
    expect(ordresParfaits(F(1))).toEqual([2, 3, 4, 5, 6, 7, 8]);
  });
  it("le critère coïncide avec le test direct par racine entière (n ≤ 5000)", () => {
    for (let n = 1; n <= 5000; n++) {
      const f = F(n);
      for (let k = 2; k <= 8; k++) {
        const r = Math.round(n ** (1 / k));
        const direct = [r - 1, r, r + 1].some((x) => x >= 1 && x ** k === n);
        expect(estParfaite(f, k)).toBe(direct);
      }
    }
  });
});

describe("npparfaits : multiplier", () => {
  it("références 72 et 1800", () => {
    expect(multiplicateurOrdre(F(72), 2).k).toBe(BigInt(2));
    expect(multiplicateurOrdre(F(72), 2).produit).toBe(BigInt(144));
    expect(multiplicateurOrdre(F(72), 3).k).toBe(BigInt(3));
    expect(multiplicateurOrdre(F(72), 3).produit).toBe(BigInt(216));
    expect(multiplicateurOrdre(F(1800), 2).k).toBe(BigInt(2));
    expect(multiplicateurOrdre(F(1800), 2).produit).toBe(BigInt(3600));
    expect(multiplicateurOrdre(F(1800), 3).k).toBe(BigInt(15));
    expect(multiplicateurOrdre(F(1800), 3).produit).toBe(BigInt(27000));
  });
  it("minimalité : k est le plus petit (balayage) et accord avec multiplicateurMinimal", () => {
    for (let n = 1; n <= 200; n++) {
      for (const m of [2, 3, 4] as const) {
        const mu = multiplicateurOrdre(F(n), m);
        expect(estParfaite(facteursPremiers(Number(mu.produit)), m)).toBe(true);
        if (Number(mu.k) <= 500) for (let k = 1; k < Number(mu.k); k++) expect(estParfaite(facteursPremiers(n * k), m)).toBe(false);
        if (m !== 4) expect(mu.k).toBe(multiplicateurMinimal(n, m).k);
      }
    }
  });
});

describe("npparfaits : lecture et grille", () => {
  it("construction : bornes exposants et produit", () => {
    expect(construire([4, 2, 0, 0], null, 0)).toEqual({ ok: true, f: [{ p: 2, e: 4 }, { p: 3, e: 2 }], n: 144 });
    expect(construire([13, 0, 0, 0], null, 0).ok).toBe(false);
    expect(construire([12, 12, 0, 0], null, 0).ok).toBe(false);
    expect(construire([0, 0, 0, 0], 11, 2)).toEqual({ ok: true, f: [{ p: 11, e: 2 }], n: 121 });
    expect(construire([0, 0, 0, 0], null, 0)).toEqual({ ok: true, f: [], n: 1 });
  });
  it("autre premier et entier de départ", () => {
    expect(lireAutrePremier("13")).toEqual({ ok: true, q: 13 });
    expect(lireAutrePremier("")).toEqual({ ok: true, q: null });
    expect(lireAutrePremier("15").ok).toBe(false);
    expect(lireAutrePremier("5").ok).toBe(false);
    expect(lireAutrePremier("x").ok).toBe(false);
    expect(depuisEntier(1800)).toEqual({ ok: true, exps: [3, 2, 2, 0], q: null, eq: 0 });
    expect(depuisEntier(22)).toEqual({ ok: true, exps: [1, 0, 0, 0], q: 11, eq: 1 });
    expect(depuisEntier(11 * 13).ok).toBe(false);
    expect(depuisEntier(2 ** 13).ok).toBe(false);
    expect(depuisEntier(0).ok).toBe(false);
  });
  it("grille r × r pour n ≤ 400", () => {
    expect(grilleCarre(144)).toEqual({ r: 12, reste: 0, parfait: true });
    expect(grilleCarre(72)).toEqual({ r: 8, reste: 8, parfait: false });
    expect(grilleCarre(401)).toBeNull();
  });
  it("zéro traité à part", () => {
    expect(TEXTE_ZERO.join(" ")).toContain("carré parfait et un cube parfait");
    expect(TEXTE_ZERO.join(" ")).toContain("pas de décomposition");
  });
  it("exemples et étapes", () => {
    for (const e of EXEMPLES_PARFAITS) {
      const c = construire(e.exps, null, 0);
      expect(c.ok).toBe(true);
      if (c.ok) expect(etapesParfait(c.f, e.ordre, e.multiplier).length).toBe(c.f.length + 1);
    }
    expect(presetParfaits("p64").ordre).toBe(6);
    expect(classeDe(F(64))).toBe(CHOIX_CLASSES[2]);
  });
});

describe("npparfaits : défis", () => {
  it("40 graines : bonne réponse acceptée, mauvaise refusée, 4 genres, corrections cohérentes", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiParfait(g);
      genres.add(d.genre);
      expect(genererDefiParfait(g)).toEqual(d);
      expect(verifierDefiParfait(d, d.bonne).ok).toBe(true);
      expect(verifierDefiParfait(d, ` ${d.bonne} `).ok).toBe(true);
      if (d.type === "nombre") {
        expect(verifierDefiParfait(d, String(Number(d.bonne) + 1)).ok).toBe(false);
        expect(verifierDefiParfait(d, "").saisieInvalide).toBe(true);
      } else {
        const autre = (d.choix ?? []).find((c) => c !== d.bonne) as string;
        expect(verifierDefiParfait(d, autre).ok).toBe(false);
      }
      if (d.genre === "multCarre" || d.genre === "multCube") {
        const m = d.genre === "multCarre" ? 2 : 3;
        const k = Number(d.bonne);
        expect(estParfaite(facteursPremiers(d.n * k), m)).toBe(true);
        for (let j = 1; j < k; j++) expect(estParfaite(facteursPremiers(d.n * j), m)).toBe(false);
      }
      if (d.genre === "racine") expect(Number(d.bonne) ** 2 === d.n || Number(d.bonne) ** 3 === d.n || Number(d.bonne) ** 4 === d.n || Number(d.bonne) ** 5 === d.n).toBe(true);
      expect(d.explication.length).toBeGreaterThan(10);
    }
    expect(genres.size).toBe(4);
  });
  it("les 4 classes apparaissent parmi les défis de classement", () => {
    const classes = new Set<string>();
    for (let g = 1; g <= 200; g += 4) classes.add(genererDefiParfait(g).bonne);
    expect(classes.size).toBe(4);
  });
});
