import { describe, expect, it } from "vitest";
import type { TermeCatalogue } from "@/lib/eleveApi";
import { courtDepuisDefinition, extraireNotionsAssociees, grouperParFamille, grouperParInitiale, initiale, normaliser, rechercher, trierAlphabetique } from "../glossaire";

const t = (slug: string, terme: string, court = ""): TermeCatalogue => ({ slug, terme, court, propre: true });
const TERMES = [t("pgcd", "PGCD", "plus grand diviseur commun"), t("element-inversible", "Élément inversible", "partenaire de produit 1"), t("congruence", "Congruence", "même reste"), t("zzz", "Zèbre"), t("autre", "Autre terme")];

describe("recherche et tri", () => {
  it("normalise accents, casse et apostrophes", () => {
    expect(normaliser("Algorithme d’Euclide")).toBe("algorithme d euclide");
    expect(normaliser("Élément $\\mathbb{Z}$")).toBe("element z");
  });
  it("trie A–Z sans tenir compte des accents", () => {
    expect(trierAlphabetique(TERMES).map((x) => x.slug)).toEqual(["autre", "congruence", "element-inversible", "pgcd", "zzz"]);
  });
  it("recherche tous les mots, dans le terme ou l'accroche, sans accents", () => {
    expect(rechercher(TERMES, "element").map((x) => x.slug)).toEqual(["element-inversible"]);
    expect(rechercher(TERMES, "diviseur commun").map((x) => x.slug)).toEqual(["pgcd"]);
    expect(rechercher(TERMES, "diviseur inexistant")).toEqual([]);
    expect(rechercher(TERMES, "  ")).toHaveLength(5);
  });
  it("initiales : accents retirés, # pour le reste", () => {
    expect(initiale("Élément")).toBe("E");
    expect(initiale("ℤ/nℤ")).toBe("#");
    expect(grouperParInitiale(TERMES).map((g) => g.titre)).toEqual(["A", "C", "E", "P", "Z"]);
  });
});

describe("familles", () => {
  it("regroupe par famille pour la leçon 21 et range le reste dans « Autres termes »", () => {
    const g = grouperParFamille(21, [t("pgcd", "PGCD"), t("congruence", "Congruence"), t("inconnu", "Inconnu")]);
    expect(g?.map((x) => x.titre)).toEqual(["Divisibilité et PGCD", "Arithmétique modulaire", "Autres termes"]);
  });
  it("regroupe par famille pour la leçon 22 (nombres premiers dans ℤ)", () => {
    const g = grouperParFamille(22, [t("nombre-premier", "Nombre premier"), t("carre-parfait", "Carré parfait"), t("conjecture-goldbach", "Conjecture de Goldbach"), t("pgcd", "PGCD"), t("inconnu", "Inconnu")]);
    expect(g?.map((x) => x.titre)).toEqual(["Ensembles et nombres premiers", "Applications de la factorisation", "Raisonnements et approfondissements", "Autres termes"]);
    expect(g?.[1].termes.map((x) => x.slug)).toEqual(["carre-parfait", "pgcd"]);
  });
  it("regroupe par famille pour la leçon 23 (applications de la forme trigonométrique)", () => {
    const g = grouperParFamille(23, [t("formule-moivre", "Formule de Moivre"), t("forme-algebrique", "Forme algébrique"), t("polynome-tchebychev", "Polynôme de Tchebychev"), t("racine-n-ieme", "Racine n-ième"), t("inconnu", "Inconnu")]);
    expect(g?.map((x) => x.titre)).toEqual(["A. Nombres complexes et représentations", "B. Puissances et formule de Moivre", "F. Racines complexes", "Approfondissements facultatifs", "Autres termes"]);
  });
  it("renvoie null pour une leçon sans familles", () => {
    expect(grouperParFamille(999, TERMES)).toBeNull();
  });
});

describe("notions associées", () => {
  const DEF = "**Définition.** Texte.\n\n**Notions associées.** [[pgcd|PGCD]], [[theoreme-bezout|théorème de Bézout]].\n\n**Dans le cours.** Partie V.";
  it("extrait les boutons et retire le paragraphe de la définition", () => {
    const r = extraireNotionsAssociees(DEF);
    expect(r.notions).toEqual([{ slug: "pgcd", libelle: "PGCD" }, { slug: "theoreme-bezout", libelle: "théorème de Bézout" }]);
    expect(r.definition).not.toContain("Notions associées");
    expect(r.definition).toContain("**Dans le cours.** Partie V.");
  });
  it("laisse intacte une définition sans notions associées", () => {
    expect(extraireNotionsAssociees("**Définition.** x")).toEqual({ definition: "**Définition.** x", notions: [] });
  });
});

describe("courtDepuisDefinition", () => {
  it("prend le paragraphe « En clair »", () => {
    expect(courtDepuisDefinition("**Définition.** Long.\n\n**En clair.** Une [[pgcd|phrase]] simple.\n\n**Notation.** n")).toBe("Une phrase simple.");
  });
  it("coupe sans laisser de formule ouverte", () => {
    const c = courtDepuisDefinition("**En clair.** " + "mot ".repeat(50) + "$x+y$ fin", 100);
    expect((c.match(/\$/g) ?? []).length % 2).toBe(0);
  });
});
