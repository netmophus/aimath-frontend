import { describe, expect, it } from "vitest";

import { rubriqueActive, rubriqueActiveLaterale } from "@/lib/navEleve";

describe("rubriqueActive : barre de navigation basse de l'élève", () => {
  it("Accueil : le tableau de bord /eleve (et non la page publique)", () => {
    expect(rubriqueActive("/eleve")).toBe("accueil");
    expect(rubriqueActive("/")).toBeNull();
  });

  it("Cours : programmes, leçons et résolution d'exercice (pas le tableau de bord)", () => {
    for (const p of ["/eleve/programmes/3", "/eleve/lecons/16", "/eleve/resoudre"]) {
      expect(rubriqueActive(p)).toBe("cours");
    }
  });

  it("Abonnement : abonnement et mes cartes", () => {
    expect(rubriqueActive("/eleve/abonnement")).toBe("abonnement");
    expect(rubriqueActive("/eleve/mes-cartes")).toBe("abonnement");
  });

  it("Aide et Profil", () => {
    expect(rubriqueActive("/eleve/aide")).toBe("aide");
    expect(rubriqueActive("/eleve/profil")).toBe("profil");
  });

  it("une seule rubrique active, et aucune pour une page inconnue ou un faux préfixe", () => {
    expect(rubriqueActive("/eleve/aidexyz")).toBeNull();
    expect(rubriqueActive("/eleve/resoudre-autre")).toBeNull();
    expect(rubriqueActive("/eleve/videos")).toBeNull();
  });
});

describe("rubriqueActiveLaterale : barre latérale de l'élève (ordinateur)", () => {
  it("Accueil n'est actif que sur le tableau de bord", () => {
    expect(rubriqueActiveLaterale("/eleve")).toBe("accueil");
    for (const p of ["/eleve/programmes/3", "/eleve/lecons/16", "/eleve/aide"]) {
      expect(rubriqueActiveLaterale(p)).not.toBe("accueil");
    }
  });

  it("Mes cours : programmes et leçons ; Résoudre et Hors-ligne ont leur propre entrée", () => {
    expect(rubriqueActiveLaterale("/eleve/programmes/3")).toBe("cours");
    expect(rubriqueActiveLaterale("/eleve/lecons/16")).toBe("cours");
    expect(rubriqueActiveLaterale("/eleve/resoudre")).toBe("resoudre");
    expect(rubriqueActiveLaterale("/eleve/telechargees")).toBe("hors-ligne");
  });

  it("Abonnement (avec mes cartes), Aide et Profil", () => {
    expect(rubriqueActiveLaterale("/eleve/abonnement")).toBe("abonnement");
    expect(rubriqueActiveLaterale("/eleve/mes-cartes")).toBe("abonnement");
    expect(rubriqueActiveLaterale("/eleve/aide/nouvelle")).toBe("aide");
    expect(rubriqueActiveLaterale("/eleve/profil")).toBe("profil");
  });

  it("aucune entrée active pour un faux préfixe ou une page inconnue", () => {
    expect(rubriqueActiveLaterale("/eleve/resoudre-autre")).toBeNull();
    expect(rubriqueActiveLaterale("/eleve/telechargeesxyz")).toBeNull();
    expect(rubriqueActiveLaterale("/")).toBeNull();
  });
});

describe("« Mes cours » : page de sélection des matières", () => {
  it("/eleve/cours, programmes et leçons activent « Cours » (barre basse) et « Mes cours » (barre latérale), jamais « Accueil »", () => {
    for (const chemin of ["/eleve/cours", "/eleve/programmes/3", "/eleve/lecons/197"]) {
      expect(rubriqueActive(chemin)).toBe("cours");
      expect(rubriqueActiveLaterale(chemin)).toBe("cours");
    }
  });
});
