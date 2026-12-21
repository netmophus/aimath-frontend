import { describe, expect, it } from "vitest";
import { scinderEnonceEtCorrige } from "../scinderExamen";
import { decouperCorrige, extraireCorriges, extraireSujets } from "../sujetsExamen";

const TEXTE = [
  "Intro", "", "## Sujet 1 — Connaissances", "", "**Durée indicative :** 2 h · **Note maximale :** 20 points · **Niveau :** accessible", "", "### Exercice 1 — A (4 points)", "", "Q1",
  "", "## Sujet 2 — Synthèse", "", "**Durée indicative :** 2 h · **Note maximale :** 20 points", "", "### Exercice 1 — B (4 points)", "", "Q2",
  "", "## Corrigé du sujet 1", "", "#### Exercice 1 — A", "", "R1", "", "#### Bilan", "", "B1",
  "", "## Corrigé du sujet 2", "", "#### Exercice 1 — B", "", "R2",
].join("\n");

describe("sujets d'examen multiples", () => {
  const { enonce, corrige } = scinderEnonceEtCorrige(TEXTE);
  it("le serveur ne garde que les énoncés avant le premier corrigé", () => {
    expect(enonce).not.toContain("R1");
    expect(enonce).toContain("Q2");
  });
  it("extrait deux sujets et leurs métadonnées", () => {
    const r = extraireSujets(enonce);
    expect(r.introduction).toBe("Intro");
    expect(r.sujets.map((s) => [s.numero, s.titre])).toEqual([[1, "Connaissances"], [2, "Synthèse"]]);
    expect(r.sujets[0].meta).toEqual({ duree: "2 h", note: "20 points", niveau: "accessible" });
    expect(r.sujets[0].contenu).not.toContain("Q2");
  });
  it("sépare les corrigés et découpe par exercice", () => {
    const c = extraireCorriges(corrige ?? "");
    expect(c[1]).toContain("R1");
    expect(c[1]).not.toContain("R2");
    expect(c[2]).toContain("R2");
    expect(decouperCorrige(c[1]).map((p) => p.titre)).toEqual(["Exercice 1 — A", "Bilan"]);
  });
  it("ancien format sans « Sujet N » : aucun sujet", () => {
    expect(extraireSujets("## Énoncé\n\nx").sujets).toEqual([]);
  });
});
