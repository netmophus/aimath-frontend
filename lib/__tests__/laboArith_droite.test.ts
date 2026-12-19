import { describe, expect, it } from "vitest";

import { creerAlea } from "@/lib/laboArith/alea";
import {
  EXEMPLES_DROITE,
  borneAxe,
  comparer,
  construireEtapes,
  genererDefiDroite,
  lireNombreDroite,
  pasEtiquettes,
  sautsJusqua,
  verifierDefiDroite,
  type ModeDroite,
} from "@/lib/laboArith/droite";

describe("alea reproductible", () => {
  it("même graine, même suite ; bornes respectées", () => {
    const a = creerAlea(7);
    const b = creerAlea(7);
    for (let i = 0; i < 20; i++) expect(a.entier(-5, 5)).toBe(b.entier(-5, 5));
    const c = creerAlea(8);
    for (let i = 0; i < 200; i++) {
      const v = c.entierSauf(-3, 3, 0);
      expect(v).not.toBe(0);
      expect(v).toBeGreaterThanOrEqual(-3);
      expect(v).toBeLessThanOrEqual(3);
    }
  });
});

describe("saisie tolérante", () => {
  it("accepte − et -, espaces et +", () => {
    expect(lireNombreDroite("−7")).toEqual({ ok: true, valeur: -7 });
    expect(lireNombreDroite(" - 7 ")).toEqual({ ok: true, valeur: -7 });
    expect(lireNombreDroite("+12")).toEqual({ ok: true, valeur: 12 });
  });
  it("refuse proprement", () => {
    for (const t of ["", "abc", "3,5", "51", "-51"]) expect(lireNombreDroite(t).ok).toBe(false);
  });
});

describe("opérations par sauts", () => {
  const fin = (m: ModeDroite, a: number, b: number) => {
    const p = construireEtapes(m, a, b);
    if (!p.ok) throw new Error(p.erreur);
    return p;
  };
  it("somme, différence", () => {
    for (let a = -20; a <= 20; a += 7) {
      for (let b = -20; b <= 20; b += 6) {
        expect(fin("somme", a, b).resultat).toBe(a + b);
        expect(fin("somme", a, b).etapes.at(-1)!.position).toBe(a + b);
        expect(fin("difference", a, b).resultat).toBe(a - b);
        expect(fin("difference", a, b).etapes.at(-1)!.position).toBe(a - b);
      }
    }
  });
  it("produit : |b| sauts de a, sens selon le signe de b", () => {
    const p = fin("produit", 3, -4);
    expect(p.resultat).toBe(-12);
    expect(p.etapes.length).toBe(5);
    expect(p.etapes.map((e) => e.position)).toEqual([0, -3, -6, -9, -12]);
    expect(fin("produit", -3, -4).etapes.at(-1)!.position).toBe(12);
    expect(fin("produit", 0, 9).resultat).toBe(0);
  });
  it("produit : échange des rôles si |b| > 12, et refus au-delà de 100", () => {
    const p = fin("produit", 2, -40);
    expect(p.resultat).toBe(-80);
    expect(p.etapes.length).toBe(3);
    expect(p.etapes.at(-1)!.position).toBe(-80);
    const e = construireEtapes("produit", 20, 20);
    expect(e.ok).toBe(false);
  });
  it("opposé, valeur absolue, comparaison", () => {
    expect(fin("oppose", 7, 0).resultat).toBe(-7);
    expect(fin("absolue", -9, 0).resultat).toBe(9);
    expect(comparer(-6, -2)).toMatchObject({ relation: "<", distance: 4 });
    expect(comparer(5, 5)).toMatchObject({ relation: "=", distance: 0 });
    expect(comparer(3, -2).relation).toBe(">");
  });
  it("exemples prédéfinis valides et axe adapté", () => {
    expect(EXEMPLES_DROITE.length).toBeGreaterThanOrEqual(3);
    for (const x of EXEMPLES_DROITE) expect(construireEtapes(x.mode, x.a, x.b).ok).toBe(true);
    expect(borneAxe(fin("somme", 1, 2).etapes)).toBe(20);
    expect(borneAxe(fin("produit", 9, 9).etapes)).toBeGreaterThanOrEqual(85);
    expect(sautsJusqua(fin("produit", 3, 4).etapes, 2).length).toBe(2);
    expect(pasEtiquettes(13, 28)).toBe(5);
  });
});

describe("défis", () => {
  it("génération reproductible, correction calculée, au moins 3 genres", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 60; g++) {
      const d = genererDefiDroite(g);
      expect(genererDefiDroite(g)).toEqual(d);
      genres.add(d.genre);
      expect(verifierDefiDroite(d, d.attendu).ok).toBe(true);
      if (d.type === "nombre") {
        expect(verifierDefiDroite(d, String(Number(d.attendu) + 1)).ok).toBe(false);
        expect(verifierDefiDroite(d, d.attendu.replace("-", "−")).ok).toBe(true);
        expect(verifierDefiDroite(d, "xyz").saisieInvalide).toBe(true);
      } else {
        expect(d.choix).toContain(d.attendu);
        expect(verifierDefiDroite(d, "").saisieInvalide).toBe(true);
      }
    }
    expect(genres.size).toBeGreaterThanOrEqual(6);
  });
  it("somme : la réponse attendue est bien a + b", () => {
    for (let g = 1; g <= 200; g++) {
      const d = genererDefiDroite(g);
      if (d.genre !== "somme") continue;
      const m = d.enonce.match(/\$(-?\d+)\$ sur la droite graduée, puis fait un saut de \$\(?(-?\d+)\)?\$/);
      expect(m).not.toBeNull();
      expect(String(Number(m![1]) + Number(m![2]))).toBe(d.attendu);
    }
  });
});
