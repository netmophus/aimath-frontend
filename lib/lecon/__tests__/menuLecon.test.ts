import { describe, expect, it } from "vitest";

import { matiereCourte } from "@/lib/contexteLecon";
import { RUBRIQUES_ORDRE, estTitreObjectifs, rubriqueEffective, sansTitreObjectifs } from "@/lib/lecon/rubriques";
import { rubriqueActive } from "@/lib/navEleve";
import { MENU_RUBRIQUES } from "@/components/eleve/teintesLecon";

describe("menu des rubriques de la leçon", () => {
  it("sept entrées, dans l'ordre, avec les libellés demandés", () => {
    expect(RUBRIQUES_ORDRE.map((id) => MENU_RUBRIQUES[id].libelle)).toStrictEqual([
      "Pourquoi",
      "Cours",
      "Démo",
      "Simuler",
      "Exercices",
      "Examen",
      "Approfondir",
    ]);
  });
  it("couleurs distinctes et icônes toutes définies", () => {
    const couleurs = RUBRIQUES_ORDRE.map((id) => MENU_RUBRIQUES[id].couleur);
    expect(new Set(couleurs).size).toBe(7);
    for (const id of RUBRIQUES_ORDRE) expect(MENU_RUBRIQUES[id].icone).toBeTruthy();
  });
  it("les identifiants techniques ne changent pas", () => {
    expect([...RUBRIQUES_ORDRE]).toStrictEqual(["pourquoi", "cours", "demonstrations", "simuler", "exercices", "examen", "plus_loin"]);
  });
  it("rubriqueEffective : une rubrique demandée inconnue retombe sur « cours » (le menu n'en présélectionne aucune)", () => {
    expect(rubriqueEffective(RUBRIQUES_ORDRE, "examen")).toBe("examen");
    expect(rubriqueEffective(["cours"], "examen")).toBe("cours");
  });
});

describe("Maths et objectifs", () => {
  it("matiereCourte", () => {
    expect(matiereCourte("Mathématiques")).toBe("Maths");
    expect(matiereCourte("mathematiques")).toBe("Maths");
    expect(matiereCourte("Physique-Chimie")).toBe("Physique-Chimie");
    expect(matiereCourte("Mathématiques appliquées")).toBe("Mathématiques appliquées");
  });
  it("sansTitreObjectifs retire un titre répété en première ligne, sinon rien", () => {
    expect(sansTitreObjectifs("## Objectifs du chapitre\n\n- savoir A")).toBe("- savoir A");
    expect(sansTitreObjectifs("**Objectifs**\n- savoir A")).toBe("- savoir A");
    expect(sansTitreObjectifs("Objectifs :\n- savoir A")).toBe("- savoir A");
    expect(sansTitreObjectifs("- savoir A\n- savoir B")).toBe("- savoir A\n- savoir B");
    expect(sansTitreObjectifs("Les objectifs de ce chapitre sont…")).toBe("Les objectifs de ce chapitre sont…");
  });
  it("estTitreObjectifs", () => {
    expect(estTitreObjectifs("Objectifs")).toBe(true);
    expect(estTitreObjectifs("Objectifs du chapitre")).toBe(true);
    expect(estTitreObjectifs("**Objectifs du chapitre**")).toBe(true);
    expect(estTitreObjectifs("Objectifs et méthodes")).toBe(false);
    expect(estTitreObjectifs("Cours")).toBe(false);
  });
});

describe("barre de navigation basse : l'état actif suit la page réelle", () => {
  it("leçons et programmes → Cours ; accueil, abonnement, aide, profil", () => {
    expect(rubriqueActive("/eleve")).toBe("accueil");
    expect(rubriqueActive("/eleve/lecons/12")).toBe("cours");
    expect(rubriqueActive("/eleve/programmes/3")).toBe("cours");
    expect(rubriqueActive("/eleve/abonnement")).toBe("abonnement");
    expect(rubriqueActive("/eleve/aide/nouvelle")).toBe("aide");
    expect(rubriqueActive("/eleve/profil")).toBe("profil");
    expect(rubriqueActive("/eleve/aidexyz")).toBeNull();
  });
});
