import { describe, expect, it } from "vitest";

import { pgcdNb } from "@/lib/laboArith/bezout";
import {
  EXEMPLES_NPTABLES,
  GENRES_NPTABLES,
  MODULES_COMPARES,
  commentaireCase,
  diviseursDeZero,
  etiquettesCase,
  etiquettesEntete,
  expliquerInversibilite,
  genererDefiNpTables,
  inverse,
  lireModule,
  lignesSansUn,
  phraseCase,
  presetNpTables,
  synthese,
  verifierDefiNpTables,
} from "@/lib/laboArith/nptables";

describe("Tables de Z/nZ et corps", () => {
  it("références : Z/7Z, Z/6Z, Z/8Z, Z/5Z, Z/11Z", () => {
    const s7 = synthese(7);
    expect([s7.nbInversibles, s7.nbDiviseursZero, s7.corps]).toEqual([6, 0, true]);
    const s6 = synthese(6);
    expect(s6.invs).toEqual([1, 5]);
    expect(s6.diviseurs).toEqual([2, 3, 4]);
    expect(s6.corps).toBe(false);
    expect((2 * 3) % 6).toBe(0);
    expect((3 * 4) % 6).toBe(0);
    const s8 = synthese(8);
    expect(s8.invs).toEqual([1, 3, 5, 7]);
    expect((4 * 2) % 8).toBe(0);
    expect(inverse(5, 2)).toBe(3);
    expect(inverse(11, 3)).toBe(4);
    expect(inverse(11, 7)).toBe(8);
  });
  it("tableau de synthèse des modules 5, 6, 7, 8, 11", () => {
    expect(MODULES_COMPARES).toEqual([5, 6, 7, 8, 11]);
    expect(MODULES_COMPARES.map((n) => synthese(n).nbInversibles)).toEqual([4, 2, 6, 4, 10]);
    expect(MODULES_COMPARES.map((n) => synthese(n).nbDiviseursZero)).toEqual([0, 3, 0, 3, 0]);
    expect(MODULES_COMPARES.map((n) => synthese(n).corps)).toEqual([true, false, true, false, true]);
  });
  it("corps ⇔ aucun diviseur de zéro ⇔ n premier (n de 2 à 13) ; inversibles = PGCD(x, n) = 1", () => {
    for (let n = 2; n <= 13; n++) {
      const s = synthese(n);
      expect(s.corps).toBe(s.premier);
      expect(s.corps).toBe(s.nbDiviseursZero === 0);
      for (let x = 1; x < n; x++) expect(inverse(n, x) !== null).toBe(pgcdNb(x, n) === 1);
      expect(s.nbInversibles + s.nbDiviseursZero).toBe(n - 1);
      expect(lignesSansUn(n).length === 0).toBe(s.corps);
    }
  });
  it("chaque ligne non nulle de la table modulo p contient 1, via Bézout", () => {
    for (const p of [2, 3, 5, 7, 11, 13]) {
      for (let x = 1; x < p; x++) {
        const e = expliquerInversibilite(p, x);
        expect(e.inversible).toBe(true);
        expect(e.bezout && x * e.bezout.u + p * e.bezout.v).toBe(1);
        expect((x * (e.inverse as number)) % p).toBe(1);
      }
    }
    const e = expliquerInversibilite(6, 4);
    expect(e.inversible).toBe(false);
    expect(e.pgcd).toBe(2);
  });
  it("phrase de la case : 4 × 5 modulo 7", () => {
    expect(phraseCase("multiplication", 7, 4, 5)).toBe("4 × 5 = 20 = 2×7 + 6, donc 6");
    expect(phraseCase("addition", 6, 4, 5)).toBe("4 + 5 = 9 = 1×6 + 3, donc 3");
  });
  it("surbrillance : neutres, inverses, produits nuls, diviseurs de zéro", () => {
    expect(etiquettesCase("multiplication", 6, 2, 3)).toContain("nul");
    expect(etiquettesCase("multiplication", 6, 5, 5)).toContain("inverse");
    expect(etiquettesCase("multiplication", 6, 1, 4)).toContain("neutre");
    expect(etiquettesCase("multiplication", 6, 0, 4)).not.toContain("nul");
    expect(etiquettesCase("addition", 6, 2, 4)).toContain("oppose");
    expect(etiquettesCase("addition", 6, 0, 4)).toContain("neutre");
    expect(etiquettesEntete("multiplication", 6, 4)).toEqual(["diviseur"]);
    expect(etiquettesEntete("multiplication", 6, 5)).toEqual(["inverse"]);
    expect(etiquettesEntete("multiplication", 7, 1)).toEqual(["neutre", "inverse"]);
    expect(etiquettesEntete("addition", 7, 0)).toEqual(["neutre"]);
    // en n premier, aucune case « nul » hors lignes/colonnes de 0
    let nuls = 0;
    for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) nuls += etiquettesCase("multiplication", 7, i, j).includes("nul") ? 1 : 0;
    expect(nuls).toBe(0);
    expect(commentaireCase("multiplication", 6, 2, 3).join(" ")).toContain("diviseurs de zéro");
  });
  it("lecture du module et exemples", () => {
    expect(lireModule(2).ok).toBe(true);
    expect(lireModule(13).ok).toBe(true);
    expect(lireModule(14).ok).toBe(false);
    expect(lireModule(1).ok).toBe(false);
    expect(lireModule(4.5).ok).toBe(false);
    expect(EXEMPLES_NPTABLES.length).toBeGreaterThanOrEqual(3);
    expect(presetNpTables("t8").n).toBe(8);
    expect(diviseursDeZero(8).map((d) => d.x)).toEqual([2, 4, 6]);
  });
  it("défis : 5 genres, bonne réponse acceptée, fausse refusée (40 graines)", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiNpTables(g);
      genres.add(d.genre);
      expect(genererDefiNpTables(g)).toEqual(d);
      expect(verifierDefiNpTables(d, d.attendu).ok).toBe(true);
      const faux = d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : d.genre === "diviseur" || d.genre === "inverse" ? "0" : String(Number(d.attendu) + 1);
      expect(verifierDefiNpTables(d, faux).ok).toBe(false);
      expect(d.explication.length).toBeGreaterThan(10);
    }
    expect(genres.size).toBe(GENRES_NPTABLES.length);
    expect(verifierDefiNpTables(genererDefiNpTables(1), "ab").saisieInvalide).toBe(true);
  });
});
