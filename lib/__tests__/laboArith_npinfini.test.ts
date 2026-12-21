import { describe, expect, it } from "vitest";

import {
  EXEMPLES_INFINI,
  GENRES_INFINI,
  MAX_PRODUIT,
  PREMIERS_INFINI,
  construire,
  etapesInfini,
  factoriser,
  genererDefiInfini,
  lireSelection,
  presetInfini,
  verifierDefiInfini,
} from "@/lib/laboArith/npinfini";

const N_DE = (liste: number[]) => construire(liste).N;
const plusPetit = (liste: number[]) => {
  const f = factoriser(N_DE(liste));
  return f.statut === "ok" ? f.plusPetit : -1;
};

describe("Infinité des nombres premiers (Euclide)", () => {
  it("références : plus petit diviseur premier de N", () => {
    expect(plusPetit([2])).toBe(3);
    expect(plusPetit([2, 3])).toBe(7);
    expect(plusPetit([2, 3, 5])).toBe(31);
    expect(plusPetit([2, 3, 5, 7])).toBe(211);
    expect(plusPetit([2, 3, 5, 7, 11])).toBe(2311);
    expect(plusPetit([2, 3, 5, 7, 11, 13])).toBe(59);
  });
  it("2311 est premier ; 30031 = 59 × 509 ; 211 est premier", () => {
    const f = factoriser(N_DE([2, 3, 5, 7, 11]));
    expect(f).toMatchObject({ statut: "ok", premier: true });
    expect(N_DE([2, 3, 5, 7, 11])).toBe(BigInt(2311));
    const g = factoriser(N_DE([2, 3, 5, 7, 11, 13]));
    expect(N_DE([2, 3, 5, 7, 11, 13])).toBe(BigInt(30031));
    expect(g).toMatchObject({ statut: "ok", premier: false, facteurs: [{ p: 59, e: 1 }, { p: 509, e: 1 }] });
    expect(factoriser(BigInt(211))).toMatchObject({ premier: true });
  });
  it("tous les restes de N par les premiers choisis valent 1 (balayage de sous-ensembles)", () => {
    const p = PREMIERS_INFINI.slice(0, 8);
    for (let masque = 1; masque < 256; masque++) {
      const liste = p.filter((_, i) => (masque >> i) & 1);
      const c = construire(liste);
      expect(c.restes.every((r) => r.reste === BigInt(1))).toBe(true);
      const f = factoriser(c.N);
      if (f.statut === "ok") expect(liste.includes(f.plusPetit)).toBe(false);
    }
  });
  it("lecture de la sélection : 1 à 8 premiers, valeurs < 50, produit borné", () => {
    expect(lireSelection([]).ok).toBe(false);
    expect(lireSelection([2, 3]).ok).toBe(true);
    expect(lireSelection([3, 2, 3])).toEqual({ ok: true, liste: [2, 3] });
    expect(lireSelection([2, 3, 5, 7, 11, 13, 17, 19, 23]).ok).toBe(false);
    expect(lireSelection([4]).ok).toBe(false);
    expect(lireSelection([53]).ok).toBe(false);
    const huit = lireSelection(PREMIERS_INFINI.slice(-8));
    expect(huit.ok).toBe(true);
    expect(construire(PREMIERS_INFINI.slice(-8)).produit < MAX_PRODUIT).toBe(true);
  });
  it("factorisation plafonnée : N > 10^12 refusé avec message", () => {
    const grand = construire([19, 23, 29, 31, 37, 41, 43, 47]);
    expect(grand.N > BigInt("1000000000000")).toBe(true);
    const f = factoriser(grand.N);
    expect(f.statut).toBe("trop");
    if (f.statut === "trop") expect(f.raison).toContain("trop longue");
    expect(factoriser(BigInt("999999999989")).statut).toBe("ok");
    expect(factoriser(BigInt(1)).statut).toBe("trop");
  });
  it("étapes : liste, produit, N, restes, diviseur, conclusion", () => {
    const e = etapesInfini([2, 3, 5, 7, 11, 13]);
    expect(e.map((x) => x.niveau)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(e[2].explication).toContain("30031");
    expect(e[4].explication).toContain("59 × 509");
    expect(e[4].explication).toContain("pas nécessairement premier");
    const t = etapesInfini([19, 23, 29, 31, 37, 41, 43, 47]);
    expect(t[4].explication).toContain("trop longue");
    expect(etapesInfini([2, 3, 5, 7, 11])[4].explication).toContain("premier");
  });
  it("exemples", () => {
    expect(EXEMPLES_INFINI.length).toBeGreaterThanOrEqual(3);
    for (const ex of EXEMPLES_INFINI) expect(lireSelection(ex.liste).ok).toBe(true);
    expect(presetInfini("i13").liste).toEqual([2, 3, 5, 7, 11, 13]);
  });
  it("défis : 4 genres, reproductibles, bonne réponse acceptée, fausse refusée (40 graines)", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiInfini(g);
      genres.add(d.genre);
      expect(genererDefiInfini(g)).toEqual(d);
      expect(verifierDefiInfini(d, d.attendu).ok).toBe(true);
      expect(verifierDefiInfini(d, d.type === "choix" ? (d.attendu === "Oui" ? "Non" : "Oui") : d.genre === "premierQ" ? "1" : String(BigInt(d.attendu) + BigInt(1))).ok).toBe(false);
      expect(d.explication.length).toBeGreaterThan(10);
    }
    expect(genres.size).toBe(GENRES_INFINI.length);
    const q = genererDefiInfini(3);
    expect(q.genre).toBe("premierQ");
    // tout diviseur premier convient, pas un diviseur composé ni un premier de la liste
    expect(verifierDefiInfini(q, q.liste[0].toString()).ok).toBe(false);
    expect(verifierDefiInfini(q, "x").saisieInvalide).toBe(true);
  });
  it("défi premierOuNon : les deux réponses apparaissent", () => {
    const reps = new Set<string>();
    for (let g = 4; g <= 400; g += 4) reps.add(genererDefiInfini(g).attendu);
    expect(reps.size).toBe(2);
  });
});
