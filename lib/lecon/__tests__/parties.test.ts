import { describe, expect, it } from "vitest";
import { decouperParties, extraitDePartie, numeroDePartie, raccourcir, titreSansNumero } from "../parties";

const TEXTE = [
  "Introduction libre.",
  "",
  "## I. Premier titre",
  "",
  "### Objectif",
  "Texte objectif.",
  "",
  "### Énoncé à démontrer",
  "Soit $a$ un entier. Alors $a\\mid a$.",
  "",
  "```labo-arith",
  "## pas un titre",
  "```",
  "",
  "## II. Deuxième",
  "Corps.",
].join("\r\n");

describe("decouperParties", () => {
  it("coupe sur les ## hors blocs de code, avec introduction sans titre", () => {
    const p = decouperParties(TEXTE);
    expect(p.map((x) => x.titre)).toEqual([null, "I. Premier titre", "II. Deuxième"]);
    expect(p[1].contenu).toContain("```labo-arith\n## pas un titre\n```");
    expect(p[1].contenu).toContain("### Énoncé à démontrer");
    expect(p[1].contenu).not.toContain("## I.");
  });
  it("renvoie une seule partie sans titre pour un texte sans ##, et [] pour un texte vide", () => {
    expect(decouperParties("### A\nx\n### B\ny")).toHaveLength(1);
    expect(decouperParties("   ")).toEqual([]);
  });
  it("l'extrait prend le paragraphe de la sous-section « Énoncé » et garde ses formules", () => {
    const p = decouperParties(TEXTE);
    expect(p[1].extrait).toBe("Soit $a$ un entier. Alors $a\\mid a$.");
  });
});

describe("outils", () => {
  it("raccourcir ne laisse jamais une formule ouverte", () => {
    const r = raccourcir("mot ".repeat(40) + "$x+y$ fin " + "z".repeat(50), 165);
    expect((r.match(/\$/g) ?? []).length % 2).toBe(0);
  });
  it("numéro et titre", () => {
    expect(numeroDePartie("Démonstration 12. Bézout")).toBe("12");
    expect(numeroDePartie("IV. Multiples")).toBe("IV");
    expect(numeroDePartie("Sans numéro")).toBeNull();
    expect(titreSansNumero("Démonstration 12. Bézout")).toBe("Bézout");
    expect(titreSansNumero("IV. Multiples")).toBe("Multiples");
  });
  it("extraitDePartie sans sous-section prend le premier paragraphe", () => {
    expect(extraitDePartie(["", "Un paragraphe assez long pour compter.", "", "Autre."])).toBe("Un paragraphe assez long pour compter.");
  });
});

describe("extrait et glossaire", () => {
  it("remplace les marqueurs [[slug|texte]] par leur texte", () => {
    expect(extraitDePartie(["Les [[diviseur-commun|diviseurs communs]] de [[pgcd]] sont utiles ici."])).toBe("Les diviseurs communs de pgcd sont utiles ici.");
  });
});
