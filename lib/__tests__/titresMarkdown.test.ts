import { createElement } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import CarteSection from "../../components/eleve/CarteSection";
import CarteCorrigeExamen from "../../components/eleve/CarteCorrigeExamen";
import RenduMarkdown from "../../components/RenduMarkdown";
import { decouperSections } from "../decouperSections";
import { scinderEnonceEtCorrige } from "../scinderExamen";

const CSS = readFileSync(join(process.cwd(), "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const md = (contenu: string) => renderToStaticMarkup(createElement(RenduMarkdown, { contenu }));
const texte = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

/** Déclarations CSS de la règle `.rendu-markdown <sel>` (sélecteur seul ou en liste). */
function regle(sel: string): string {
  const cible = new RegExp(`^\\.rendu-markdown ${sel}$`);
  const corps: string[] = [];
  for (const bloc of CSS.split("}")) {
    const [selecteurs, declarations] = bloc.split("{");
    if (declarations === undefined) continue;
    if (selecteurs.split(",").some((s) => cible.test(s.trim()))) corps.push(declarations);
  }
  expect(corps.length, `règle .rendu-markdown ${sel}`).toBeGreaterThan(0);
  return corps.join(";");
}
const decl = (corps: string, prop: string) => corps.match(new RegExp(`(?:^|;|\\s)${prop}\\s*:\\s*([^;]+)`))?.[1].trim();
const em = (v: string | undefined) => Number(v!.replace("em", ""));

describe("styles des titres Markdown (app/globals.css)", () => {
  const h = (n: number) => regle(`h${n}`);
  it("définit une règle pour chacun des six niveaux", () => {
    for (let n = 1; n <= 6; n++) expect(h(n).length).toBeGreaterThan(10);
  });
  it("garde une hiérarchie de tailles strictement décroissante de H1 à H6", () => {
    const tailles = [1, 2, 3, 4, 5, 6].map((n) => em(decl(h(n), "font-size")));
    for (let i = 1; i < tailles.length; i++) expect(tailles[i]).toBeLessThan(tailles[i - 1]);
    expect(tailles[3]).toBeGreaterThanOrEqual(1.05);
    expect(tailles[5]).toBeLessThanOrEqual(0.95);
  });
  it("H4 : bleu de la charte, gras, marges 1,1 em / 0,4 em, sans fond, bordure ni trait", () => {
    const c = h(4);
    expect(decl(c, "color")).toBe("var(--color-fh-bleu)");
    expect(Number(decl(c, "font-weight"))).toBeGreaterThanOrEqual(650);
    expect(em(decl(c, "margin-top"))).toBeGreaterThanOrEqual(1);
    expect(em(decl(c, "margin-top"))).toBeLessThanOrEqual(1.2);
    expect(decl(c, "margin-bottom")).toBe("0.4em");
    expect(c).not.toMatch(/background|border|outline|box-shadow/);
  });
  it("H5 : couleur du texte, graisse 600, marges 0,8 em / 0,35 em", () => {
    const c = h(5);
    expect(decl(c, "color")).toBe("var(--color-fh-ardoise)");
    expect(decl(c, "font-weight")).toBe("600");
    expect(decl(c, "margin-top")).toBe("0.8em");
    expect(decl(c, "margin-bottom")).toBe("0.35em");
    expect(c).not.toMatch(/background|border|outline|box-shadow/);
  });
  it("H6 : italique, graisse 600, couleur secondaire dérivée de la charte, marges 0,7 em / 0,3 em", () => {
    const c = h(6);
    expect(decl(c, "font-style")).toBe("italic");
    expect(decl(c, "font-weight")).toBe("600");
    expect(decl(c, "color")).toMatch(/var\(--color-fh-ardoise\)/);
    expect(decl(c, "margin-top")).toBe("0.7em");
    expect(decl(c, "margin-bottom")).toBe("0.3em");
    expect(c).not.toMatch(/background|border|outline|box-shadow/);
  });
  it("n'introduit aucune couleur codée en dur dans les règles H4 à H6", () => {
    for (const n of [4, 5, 6]) expect(h(n)).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(/);
  });
  it("annule la marge haute d'un titre H4 à H6 placé en tête de bloc (début de carte)", () => {
    expect(CSS).toMatch(/\.rendu-markdown > h4:first-child/);
  });
});

describe("rendu Markdown des titres H1 à H6", () => {
  it("produit les six éléments de titre correspondants, contenu conservé", () => {
    const html = md("# Un\n\n## Deux\n\n### Trois\n\n#### A. Quatre\n\n##### a) Cinq\n\n###### Six\n\nTexte.");
    for (let n = 1; n <= 6; n++) expect(html).toMatch(new RegExp(`<h${n}[ >]`));
    expect(texte(html)).toContain("A. Quatre");
    expect(texte(html)).toContain("a) Cinq");
  });
  it("garde les formules KaTeX dans les titres H4 à H6", () => {
    const html = md("#### A. Vitesse $v=\\frac{dx}{dt}$\n\n##### a) Cas $a_N=\\frac{v^2}{R}$\n\n###### Note $\\vec{a}$");
    expect(html.match(/<h4[^>]*>[\s\S]*?class="katex"[\s\S]*?<\/h4>/)).not.toBeNull();
    expect(html.match(/<h5[^>]*>[\s\S]*?class="katex"[\s\S]*?<\/h5>/)).not.toBeNull();
    expect(html.match(/<h6[^>]*>[\s\S]*?class="katex"[\s\S]*?<\/h6>/)).not.toBeNull();
    expect(html).not.toContain("katex-error");
  });
  it("ne casse ni les listes, ni les tableaux, ni les images légendées", () => {
    const html = md("#### Titre\n\n- a\n- b\n\n| x | y |\n|---|---|\n| 1 | 2 |\n\n![alt](/images/a.svg \"Figure 1 : L\")");
    expect(html).toContain("<ul>");
    expect(html).toContain("<table");
    expect(html).toContain("Figure 1 : L");
  });
});

describe("découpage des sections et titres H4–H6", () => {
  const source = "Intro\n\n## Section\ntexte\n\n### 1.1 Carte\n#### A. Sous-section\nx\n##### a) Étape\ny\n###### Note\nz\n\n### 1.2 Suivante\nw";
  it("ne coupe qu'aux niveaux 2 et 3 et garde H4, H5 et H6 dans la carte", () => {
    const s = decouperSections(source);
    expect(s.map((x) => x.titre)).toEqual([null, "Section", "1.1 Carte", "1.2 Suivante"]);
    expect(s[2].contenu).toBe("#### A. Sous-section\nx\n##### a) Étape\ny\n###### Note\nz");
  });
  it("ne traite pas un titre H1 comme une coupure", () => {
    expect(decouperSections("# Titre\n\ntexte")).toEqual([{ titre: null, contenu: "# Titre\n\ntexte" }]);
  });
  it("laisse les titres H4–H6 du corrigé intacts dans le sujet d'examen", () => {
    const { enonce, corrige } = scinderEnonceEtCorrige("### Exercice 1\ntexte\n\n#### Corrigé\n##### a) Réponse\nok");
    expect(enonce + (corrige ?? "")).toContain("##### a) Réponse");
  });
});

describe("accessibilité des cartes pédagogiques", () => {
  const carte = (titre: string, contenu = "Texte de la carte.") => renderToStaticMarkup(createElement(CarteSection, { titre, contenu }));
  const entete = (html: string) => html.match(/<div role="heading" aria-level="3"[^>]*>([\s\S]*?<\/div>)<\/div>/);
  it("rend le titre de la carte comme un titre accessible de niveau 3 (role heading)", () => {
    const m = entete(carte("1.1 Rappel : masse et centre d'inertie"));
    expect(m).not.toBeNull();
    expect(texte(m![1]).replace("&#x27;", "'")).toContain("Rappel : masse et centre d'inertie");
  });
  it("inclut le numéro de section dans le nom accessible, une seule fois", () => {
    const nom = texte(entete(carte("1.1 Rappel : masse"))![1]);
    expect(nom).toMatch(/^1\.1 ?Rappel : masse$/);
    expect(nom.match(/1\.1/g)).toHaveLength(1);
    // le numéro n'est plus masqué aux technologies d'assistance
    expect(entete(carte("1.1 Rappel : masse"))![1]).not.toMatch(/aria-hidden="true"[^>]*>1\.1/);
    expect(entete(carte("1.1 Rappel : masse"))![1]).toContain("1.1");
  });
  it("sépare le numéro du titre par un espace dans le nom accessible", () => {
    expect(entete(carte("3.2 Définition"))![0]).toContain('>3.2</span><span class="sr-only"> </span>');
  });
  it("garde un titre h3 pour une carte sans numéro, avec une icône décorative masquée", () => {
    const html = carte("Démonstration 1 — Vitesse");
    expect(texte(entete(html)![1])).toBe("Démonstration 1 — Vitesse");
    expect(entete(html)![1]).toMatch(/aria-hidden="true"/);
  });
  it("conserve une formule KaTeX dans le titre de carte", () => {
    const html = carte("2.1 Vitesse $v^2$");
    expect(entete(html)![1]).toContain('class="katex"');
    expect(html).not.toContain("katex-error");
  });
  it("conserve l'habillage : pastille numérotée, section en carte, contenu rendu", () => {
    const html = carte("1.1 Rappel", "Contenu **gras**");
    expect(html).toContain("<section");
    expect(html).toContain("rounded-3xl");
    expect(html).toMatch(/rounded-2xl[^>]*>1\.1</);
    expect(html).toContain("<strong>gras</strong>");
  });
  it("carte « Corrigé » : titre h3 et bouton natif « Voir le corrigé » (clavier : Entrée / Espace)", () => {
    const html = renderToStaticMarkup(createElement(CarteCorrigeExamen, { contenu: "Réponse." }));
    expect(html).toMatch(/<h3[^>]*>\s*Corrigé\s*<\/h3>/);
    expect(html).toMatch(/<button type="button"[^>]*>[\s\S]*Voir le corrigé/);
    expect(html).toContain('aria-hidden="true"');
  });
});
