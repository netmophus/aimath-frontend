import { describe, expect, it } from "vitest";

import {
  NB_TYPES_CRIBLE,
  colonnesGrille,
  construireCrible,
  essaiSelection,
  genererDefiCrible,
  indiceEtape,
  lireBorneCrible,
  plusPetitFacteur,
  pourquoiCarre,
  premierCourant,
  verifierDefiCrible,
} from "@/lib/laboArith/npcrible";
import { estPremier } from "@/lib/premiers";

describe("npcrible : crible d'Ératosthène", () => {
  it("bornes et grille", () => {
    expect(lireBorneCrible(100).ok).toBe(true);
    expect(lireBorneCrible(19).ok).toBe(false);
    expect(lireBorneCrible(401).ok).toBe(false);
    expect(lireBorneCrible(50.5).ok).toBe(false);
    expect(colonnesGrille(100)).toBe(10);
    expect(colonnesGrille(400)).toBe(20);
    expect(colonnesGrille(20)).toBe(5);
  });
  it("N = 100 : 25 premiers, étapes 2, 3, 5, 7, arrêt à 11", () => {
    const h = construireCrible(100);
    expect(h.crible.premiers.length).toBe(25);
    expect(h.crible.etapes.map((e) => e.p)).toEqual([2, 3, 5, 7]);
    expect(h.etapes.length).toBe(2 + 3 * 4 + 1);
    const fin = h.etats[h.etats.length - 1];
    for (let k = 2; k <= 100; k++) expect(fin[k] === "premier").toBe(estPremier(k));
    expect(fin[1]).toBe("exclu");
    expect(h.etapes[h.etapes.length - 1].texte).toContain("11² = 121 > 100");
  });
  it("les états : sélection, en cours, composé, premier", () => {
    const h = construireCrible(100);
    const s = indiceEtape(h, "selection", 2);
    const m = indiceEtape(h, "marquer", 2);
    const e = indiceEtape(h, "eliminer", 2);
    expect(h.etats[s][2]).toBe("selection");
    expect(h.etats[m][4]).toBe("enCours");
    expect(h.etats[m][6]).toBe("enCours");
    expect(h.etats[m][3]).toBe("non");
    expect(h.etats[e][4]).toBe("compose");
    expect(h.etats[e][2]).toBe("premier");
    // 7 : première élimination nouvelle à 49
    const m7 = indiceEtape(h, "marquer", 7);
    expect(h.etats[m7][49]).toBe("enCours");
    expect(h.etats[m7][14]).toBe("compose");
  });
  it("à tout moment aucun premier n'est éliminé", () => {
    for (const N of [20, 37, 100, 400]) {
      const h = construireCrible(N);
      for (const et of h.etats) for (let k = 2; k <= N; k++) if (estPremier(k)) expect(["compose"]).not.toContain(et[k]);
    }
  });
  it("plus petit facteur et pourquoi p²", () => {
    expect(plusPetitFacteur(91)).toBe(7);
    expect(plusPetitFacteur(97)).toBe(97);
    expect(pourquoiCarre(7)).toContain("49");
    expect(pourquoiCarre(7)).toContain("6×7 = 42");
  });
  it("sélection manuelle : accepté ssi plus petit non éliminé", () => {
    const h = construireCrible(100);
    const apres2 = indiceEtape(h, "eliminer", 2);
    expect(premierCourant(h, apres2)).toBe(2);
    const bon = essaiSelection(h, apres2, 3);
    expect(bon.accepte).toBe(true);
    expect(bon.cible).toBe(indiceEtape(h, "selection", 3));
    const saut = essaiSelection(h, apres2, 5);
    expect(saut.accepte).toBe(false);
    expect(saut.message).toContain("3");
    const elimine = essaiSelection(h, apres2, 6);
    expect(elimine.accepte).toBe(false);
    expect(elimine.message).toContain("multiple de 2");
    expect(essaiSelection(h, apres2, 4).message).toContain("multiple de 2");
    expect(essaiSelection(h, apres2, 1).accepte).toBe(false);
    expect(essaiSelection(h, 0, 2).accepte).toBe(true);
    const apres7 = indiceEtape(h, "eliminer", 7);
    const arret = essaiSelection(h, apres7, 11);
    expect(arret.accepte).toBe(true);
    expect(arret.cible).toBe(h.etapes.length - 1);
    expect(essaiSelection(h, h.etapes.length - 1, 11).accepte).toBe(false);
  });
  it("défis : 40 graines, bonne réponse acceptée, fausse refusée", () => {
    const genres = new Set<string>();
    for (let g = 1; g <= 40; g++) {
      const d = genererDefiCrible(g);
      genres.add(d.genre);
      expect(genererDefiCrible(g)).toEqual(d);
      expect(verifierDefiCrible(d, ` ${d.attendu} `).ok).toBe(true);
      expect(verifierDefiCrible(d, String(d.attendu + 1)).ok).toBe(false);
      expect(d.explication.length).toBeGreaterThan(10);
    }
    expect(genres.size).toBe(NB_TYPES_CRIBLE);
    expect(verifierDefiCrible(genererDefiCrible(1), "x").saisieInvalide).toBe(true);
  });
});
