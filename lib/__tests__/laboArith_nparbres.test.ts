import { describe, expect, it } from "vitest";

import {
  EXEMPLES_ARBRES,
  comparerArbres,
  composesRestants,
  construireAuto,
  couplesProposes,
  creerArbre,
  decomposerNoeud,
  etatArbre,
  genererDefiArbres,
  lireFacteurArbre,
  lireNombreArbre,
  placerArbre,
  presetArbres,
  suggestion,
  texPuissances,
  verifierDefiArbres,
} from "@/lib/laboArith/nparbres";
import { facteursPremiers } from "@/lib/premiers";

describe("nparbres : arbres de factorisation", () => {
  it("références : 360, 420, 1001", () => {
    expect(etatArbre(construireAuto(360, "petit")).facteurs).toEqual([{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }]);
    expect(texPuissances(etatArbre(construireAuto(420, "petit")).facteurs)).toBe("2^{2}\\times 3\\times 5\\times 7");
    expect(etatArbre(construireAuto(1001, "grand")).facteurs).toEqual([{ p: 7, e: 1 }, { p: 11, e: 1 }, { p: 13, e: 1 }]);
  });
  it("deux stratégies, deux arbres différents, même décomposition (tous n ≤ 3000)", () => {
    for (let n = 2; n <= 3000; n++) {
      const a = etatArbre(construireAuto(n, "petit"));
      const b = etatArbre(construireAuto(n, "milieu"));
      const c = etatArbre(construireAuto(n, "grand"));
      expect(a.termine && b.termine && c.termine).toBe(true);
      expect(a.facteurs).toEqual(b.facteurs);
      expect(a.facteurs).toEqual(c.facteurs);
      expect(a.facteurs).toEqual(facteursPremiers(n));
      expect(a.produit).toBe(BigInt(n));
    }
    expect(JSON.stringify(construireAuto(360, "petit"))).not.toBe(JSON.stringify(construireAuto(360, "milieu")));
  });
  it("validation des coupures avec messages clairs", () => {
    const t = creerArbre(84);
    expect(decomposerNoeud(t, "r", 6, 14).ok).toBe(true);
    const e1 = decomposerNoeud(t, "r", 1, 84);
    expect(e1.ok).toBe(false);
    expect(!e1.ok && e1.erreur).toContain("supérieurs ou égaux à 2");
    const e2 = decomposerNoeud(t, "r", 6, 15);
    expect(!e2.ok && e2.erreur).toContain("90");
    expect(decomposerNoeud(creerArbre(13), "r", 13, 1).ok).toBe(false);
  });
  it("état d'un arbre en cours : composés restants, premiers obtenus, produit invariant", () => {
    const r = decomposerNoeud(creerArbre(360), "r", 6, 60);
    if (!r.ok) throw new Error("coupure");
    const e = etatArbre(r.arbre);
    expect(e.composes.sort((a, b) => a - b)).toEqual([6, 60]);
    expect(e.premiers).toEqual([]);
    expect(e.termine).toBe(false);
    expect(e.produit).toBe(BigInt(360));
    expect(composesRestants(r.arbre).length).toBe(2);
    expect(suggestion(r.arbre)).toEqual({ id: "r0", a: 2, b: 3 });
  });
  it("couples proposés et lectures", () => {
    expect(couplesProposes(60)).toEqual([[2, 30], [3, 20], [4, 15], [5, 12], [6, 10]]);
    expect(couplesProposes(13)).toEqual([]);
    expect(lireNombreArbre("100000").ok).toBe(true);
    expect(lireNombreArbre("100001").ok).toBe(false);
    expect(lireNombreArbre("1").ok).toBe(false);
    expect(lireNombreArbre("a").ok).toBe(false);
    expect(lireFacteurArbre("0").ok).toBe(true);
  });
  it("comparaison de deux arbres", () => {
    const c = comparerArbres(construireAuto(360, "petit"), construireAuto(360, "milieu"));
    expect(c).toMatchObject({ deuxTermines: true, memes: true });
    const partiel = decomposerNoeud(creerArbre(360), "r", 6, 60);
    if (!partiel.ok) throw new Error("coupure");
    expect(comparerArbres(partiel.arbre, construireAuto(360, "petit")).deuxTermines).toBe(false);
  });
  it("mise en page : une position par nœud, feuilles distinctes", () => {
    const p = placerArbre(construireAuto(360, "petit"));
    expect(p.nbFeuilles).toBe(6);
    expect(p.noeuds.length).toBe(11);
    expect(p.liens.length).toBe(10);
    expect(new Set(p.noeuds.filter((n) => n.feuille).map((n) => n.x)).size).toBe(6);
    expect(placerArbre(creerArbre(7)).nbFeuilles).toBe(1);
  });
  it("exemples prédéfinis", () => {
    expect(EXEMPLES_ARBRES.map((e) => e.n)).toEqual([60, 84, 360, 420, 1001]);
    expect(presetArbres("a1001").n).toBe(1001);
    expect(presetArbres("zz").n).toBe(360);
  });
  it("défis : 4 genres, 40 graines, bonne réponse acceptée, fausse refusée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiArbres(g);
      genres.add(d.genre);
      expect(genererDefiArbres(g)).toEqual(d);
      expect(d.n).toBeLessThanOrEqual(100000);
      expect(d.explication.length).toBeGreaterThan(5);
      expect(verifierDefiArbres(d, d.reponse).ok).toBe(true);
      if (d.type === "nombre") expect(verifierDefiArbres(d, String(Number(d.reponse) + 1)).ok).toBe(false);
      if (d.type === "choix") expect(verifierDefiArbres(d, d.reponse === "Acceptée" ? "Refusée" : "Acceptée").ok).toBe(false);
      if (d.type === "texte") {
        expect(verifierDefiArbres(d, d.reponse.replace(/ × /g, " x ")).ok).toBe(true);
        expect(verifierDefiArbres(d, String(d.n)).ok).toBe(false);
      }
    }
    expect(genres.size).toBe(4);
  });
});
