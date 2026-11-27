import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { EXEMPLES_COMPLEXES } from "@/lib/laboComplexes";
import { cx, enDegres, enRadians, modC } from "@/lib/complexes";
import {
  PRESETS_PUISSANCES,
  VITESSES,
  comportementPuissances,
  presetPuissances,
  produitPolaire,
  quotientPolaire,
  vecteurAnime,
} from "@/lib/rotationsPolaire";
import LaboComplexes from "@/components/labo-complexes/LaboComplexes";
import Moivre from "@/components/labo-moivre/Moivre";

const MAUVAIS = /NaN|Infinity|undefined|\[object/;

describe("produit en forme polaire", () => {
  it("exemple initial : 2∠30° × 2∠45° = 4∠75° (5π/12)", () => {
    const p = produitPolaire(2, enRadians(30), 2, enRadians(45));
    expect(p.module).toBe(4);
    expect(enDegres(p.argBrut)).toBeCloseTo(75, 12);
    expect(p.argBrut).toBeCloseTo((5 * Math.PI) / 12, 12);
    expect(p.argPrincipal).toBeCloseTo((5 * Math.PI) / 12, 12);
    expect(modC(p.z)).toBeCloseTo(4, 12);
  });
  it("l'argument principal est ramené dans ]−π, π] (160° + 100° = 260° ≡ −100°)", () => {
    const p = produitPolaire(1, enRadians(160), 1, enRadians(100));
    expect(enDegres(p.argBrut)).toBeCloseTo(260, 9);
    expect(enDegres(p.argPrincipal as number)).toBeCloseTo(-100, 9);
  });
  it("un facteur nul donne un produit nul, sans argument", () => {
    const p = produitPolaire(0, 1, 3, 2);
    expect(p.module).toBe(0);
    expect(p.argPrincipal).toBeNull();
    expect(p.z).toEqual(cx(0, 0));
  });
});

describe("quotient en forme polaire", () => {
  it("4∠75° ÷ 2∠45° = 2∠30°", () => {
    const q = quotientPolaire(4, enRadians(75), 2, enRadians(45));
    expect(q.ok).toBe(true);
    if (!q.ok) return;
    expect(q.module).toBe(2);
    expect(enDegres(q.argBrut)).toBeCloseTo(30, 12);
  });
  it("(−1+i)/(1+i) = i : module 1, argument π/2", () => {
    const q = quotientPolaire(Math.SQRT2, (3 * Math.PI) / 4, Math.SQRT2, Math.PI / 4);
    expect(q.ok).toBe(true);
    if (!q.ok) return;
    expect(q.z.re).toBeCloseTo(0, 12);
    expect(q.z.im).toBeCloseTo(1, 12);
  });
  it("division par zéro refusée : jamais de NaN ni d'Infinity", () => {
    const q = quotientPolaire(2, 1, 0, 0.5);
    expect(q).toEqual({ ok: false, raison: "denominateur-nul" });
  });
  it("numérateur nul : résultat nul, argument indéfini", () => {
    const q = quotientPolaire(0, 1, 2, 0.5);
    expect(q.ok).toBe(true);
    if (!q.ok) return;
    expect(q.module).toBe(0);
    expect(q.argPrincipal).toBeNull();
    expect(q.z).toEqual(cx(0, 0));
  });
  it("le quotient annule le produit : (z₁z₂)/z₂ = z₁", () => {
    const p = produitPolaire(1.5, 0.7, 2.5, -1.2);
    const q = quotientPolaire(p.module, p.argBrut, 2.5, -1.2);
    expect(q.ok).toBe(true);
    if (!q.ok) return;
    expect(q.module).toBeCloseTo(1.5, 12);
    expect(q.argBrut).toBeCloseTo(0.7, 12);
  });
});

describe("animation du produit et du quotient", () => {
  it("t = 0 : z₁ ; t = 1 : le résultat ; au milieu : module et angle intermédiaires", () => {
    const alpha = enRadians(30);
    const p = produitPolaire(2, alpha, 2, enRadians(45));
    const debut = vecteurAnime(0, 2, alpha, p.module, p.argBrut);
    const fin = vecteurAnime(1, 2, alpha, p.module, p.argBrut);
    const milieu = vecteurAnime(0.5, 2, alpha, p.module, p.argBrut);
    expect(debut.module).toBe(2);
    expect(debut.angle).toBeCloseTo(alpha, 12);
    expect(fin.module).toBe(4);
    expect(fin.z.re).toBeCloseTo(p.z.re, 12);
    expect(fin.z.im).toBeCloseTo(p.z.im, 12);
    expect(milieu.module).toBe(3);
    expect(milieu.angle).toBeCloseTo(enRadians(52.5), 12);
  });
  it("t hors de [0, 1] est borné ; résultat nul : point en O sans NaN", () => {
    expect(vecteurAnime(-3, 2, 0, 4, 1).module).toBe(2);
    expect(vecteurAnime(7, 2, 0, 4, 1).module).toBe(4);
    const nul = vecteurAnime(1, 2, 0, 0, 1);
    expect(nul.z).toEqual(cx(0, 0));
    expect(Number.isNaN(nul.angle)).toBe(false);
  });
  it("trois vitesses, de la plus lente à la plus rapide", () => {
    expect(VITESSES.map((v) => v.id)).toEqual(["lente", "normale", "rapide"]);
    expect(VITESSES[0].dureeMs).toBeGreaterThan(VITESSES[1].dureeMs);
    expect(VITESSES[1].dureeMs).toBeGreaterThan(VITESSES[2].dureeMs);
  });
});

describe("puissances : comportements et exemples", () => {
  it("r = 1 reste sur le cercle, r < 1 se rapproche, r > 1 s'éloigne, r = 0 est nul", () => {
    expect(comportementPuissances(1)).toBe("cercle");
    expect(comportementPuissances(1 + 1e-12)).toBe("cercle");
    expect(comportementPuissances(0.8)).toBe("rapproche");
    expect(comportementPuissances(1.2)).toBe("eloigne");
    expect(comportementPuissances(0)).toBe("nul");
  });
  it("les six exemples prédéfinis correspondent aux identifiants de la directive « exemple: »", () => {
    expect(PRESETS_PUISSANCES).toHaveLength(6);
    for (const p of PRESETS_PUISSANCES) {
      expect(EXEMPLES_COMPLEXES.rotations).toContain(p.id);
      expect(presetPuissances(p.id)).toBe(p);
    }
    expect(presetPuissances("produit")).toBeUndefined();
    expect(presetPuissances(undefined)).toBeUndefined();
  });
  it("valeurs demandées : i, 1+i, π/3, π/4, spirales", () => {
    expect(presetPuissances("moivre-i")).toMatchObject({ r: 1, thetaDeg: 90, n: 8 });
    expect(presetPuissances("moivre-1+i")?.r).toBeCloseTo(Math.SQRT2, 12);
    expect(presetPuissances("rotation-pi/3")).toMatchObject({ r: 1, thetaDeg: 60, n: 6 });
    expect(presetPuissances("rotation-pi/4")).toMatchObject({ r: 1, thetaDeg: 45, n: 8 });
    expect(presetPuissances("spirale-convergente")).toMatchObject({ r: 0.8, thetaDeg: 40, n: 10 });
    expect(presetPuissances("spirale-divergente")).toMatchObject({ r: 1.2, thetaDeg: 40, n: 10 });
  });
});

describe("rendu de l'onglet Rotations (rendu serveur)", () => {
  const rendre = (exemple?: string) => renderToStaticMarkup(createElement(LaboComplexes, { data: { onglet: "rotations", ...(exemple ? { exemple } : {}) } }));

  it("sans exemple : produit 2∠30° × 2∠45°, quatre modes, animation, vitesse et radians", () => {
    const html = rendre();
    expect(html).not.toMatch(MAUVAIS);
    for (const libelle of ["Produit z₁z₂", "Quotient z₁/z₂", "Puissances zⁿ", "Rotation de centre A"]) expect(html).toContain(libelle);
    expect(html).toContain("Animer le produit");
    expect(html).toContain("Vitesse");
    expect(html).toContain("Lente");
    expect(html).toContain("Rapide");
    expect(html).toContain("Réinitialiser");
    expect(html).toContain("Lancer un défi");
    expect(html).toContain("radians"); // les résultats sont donnés en degrés ET en radians
    expect(html).toContain("75");
  });
  it("tous les exemples se rendent sans valeur invalide", () => {
    for (const id of EXEMPLES_COMPLEXES.rotations) {
      const html = rendre(id);
      expect(html, id).not.toMatch(MAUVAIS);
      expect(html, id).toContain("Réinitialiser");
      expect(html, id).toContain("Lancer un défi");
    }
  });
  it("quotient : mode quotient ouvert avec 4∠75° ÷ 2∠45° = 2∠30°", () => {
    const html = rendre("quotient");
    expect(html).toContain("Animer le quotient");
    expect(html).toContain("4∠75° ÷ 2∠45°");
    expect(html).toContain("Essayer ÷ 0");
    expect(html).not.toContain("Division impossible"); // z₂ ≠ 0 : aucun message d'erreur
  });
  it("exemples de puissances : Moivre complet (étape suivante, vitesse, six exemples, comportement)", () => {
    for (const p of PRESETS_PUISSANCES) {
      const html = rendre(p.id);
      expect(html, p.id).toContain("Vitesse de l&#x27;animation");
      expect(html, p.id).toContain("Exemples prédéfinis");
      for (const q of PRESETS_PUISSANCES) expect(html, `${p.id} / ${q.id}`).toContain(q.libelle);
    }
    expect(rendre("moivre-i")).toContain("cercle unité");
    expect(rendre("spirale-convergente")).toContain("se rapprochent de l&#x27;origine");
    expect(rendre("spirale-divergente")).toContain("s&#x27;éloignent de l&#x27;origine");
  });
  it("rotation-de-centre ouvre le mode centre", () => {
    expect(rendre("rotation-de-centre")).toContain("Déplace A (le centre)");
  });
  it("le laboratoire Moivre/Euler autonome reste inchangé par défaut (pas de commandes supplémentaires)", () => {
    const html = renderToStaticMarkup(createElement(Moivre));
    expect(html).not.toMatch(MAUVAIS);
    expect(html).toContain("Exemple guidé : z = 1 + i, n = 8");
    expect(html).toContain("Animer la puissance");
    expect(html).not.toContain("Vitesse de l&#x27;animation");
    expect(html).not.toContain("Exemples prédéfinis");
    expect(html).not.toContain("Spirale convergente");
  });
});
