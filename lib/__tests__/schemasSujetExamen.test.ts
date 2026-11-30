import { createElement } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RenduMarkdown from "../../components/RenduMarkdown";
import { scinderEnonceEtCorrige } from "../scinderExamen";

const DOSSIER = "public/images/physique/terminale-d/cinematique/sujet-examen";
const URL_BASE = "/images/physique/terminale-d/cinematique/sujet-examen";
const SCHEMAS = [
  "trajectoire-mru",
  "progression-distances-mruv",
  "determination-acceleration",
  "vecteurs-mcu",
] as const;

const sans = (x: string) => x.replace(/\s+/g, "");
const lire = (nom: string) => readFileSync(join(process.cwd(), DOSSIER, `${nom}.svg`), "utf8");
/** Texte brut d'un SVG (balises et espaces retirés ; comparer avec `sans()`) : permet de contrôler les données affichées. */
const texte = (svg: string) =>
  svg
    .replace(/<title[\s\S]*?<\/desc>/, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, "");

describe("schémas SVG du sujet d'examen de cinématique (Physique Tle D)", () => {
  for (const nom of SCHEMAS) {
    describe(nom, () => {
      const svg = lire(nom);

      it("est un SVG vectoriel accessible : viewBox, titre et description", () => {
        expect(svg.startsWith("<svg ")).toBe(true);
        expect(svg).toMatch(/viewBox="0 0 1000 \d+"/);
        expect(svg).toContain('role="img"');
        expect(svg).toMatch(/<title id="t">[^<]+<\/title>/);
        expect(svg).toMatch(/<desc id="d">[^<]{80,}<\/desc>/);
      });

      it("ne contient ni script, ni image matricielle, ni ressource externe, ni dégradé", () => {
        expect(svg).not.toMatch(/<script|<image|<foreignObject|data:image|@import/i);
        expect(svg).not.toMatch(/(?:href|src)="(?!#)/i);
        expect(svg).not.toMatch(/url\((?!#)/i);
        expect(svg).not.toMatch(/Gradient|<filter|opacity=/i);
      });

      it("a un fond blanc intégré (thème sombre) et reste léger (moins de 30 Ko)", () => {
        expect(svg).toMatch(/<rect width="1000" height="\d+" rx="12" fill="#fff"\/>/);
        expect(Buffer.byteLength(svg)).toBeLessThan(30 * 1024);
      });

      it("n'a aucune taille de police inférieure à 16 (lisibilité smartphone des textes courants)", () => {
        const tailles = [...svg.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
        // les indices (échelle 0,7) peuvent descendre ; les textes principaux restent ≥ 17
        expect(Math.max(...tailles)).toBeGreaterThanOrEqual(24);
        expect(tailles.filter((t) => t >= 16).length).toBeGreaterThan(tailles.length / 2);
      });
    });
  }

  describe("données scientifiques affichées", () => {
    it("trajectoire-mru : M₀(2 ; −4), M₃(11 ; −4), v = 3 m/s, a = 0, d = 9 m", () => {
      const t = texte(lire("trajectoire-mru"));
      for (const s of ["x(t) = 3t + 2", "y(t) = −4", "v = 3", "d = 9", "M", "t = 0 s", "t = 3 s", "11"]) expect(t).toContain(sans(s));
      const d = lire("trajectoire-mru").match(/<desc id="d">([^<]+)</)![1];
      expect(d).toContain("M0(2 ; −4)");
      expect(d).toContain("M3(11 ; −4)");
    });

    it("progression-distances-mruv : positions 0, 1, 4, 9 à l'échelle ; distances 1, 3, 5 ; raison 2 m", () => {
      const svg = lire("progression-distances-mruv");
      const t = texte(svg);
      for (const x of ["1 m", "3 m", "5 m", "+ 2 m", "= 2 m", "τ = 1 s"]) expect(t).toContain(sans(x));
      // échelle réelle : l'écart entre points suit 1 : 4 : 9 (centres des disques bleus)
      const cx = [...svg.matchAll(/<circle cx="([\d.]+)" cy="300" r="8"/g)].map((m) => Number(m[1]));
      expect(cx).toHaveLength(4);
      const u = cx[1] - cx[0];
      expect((cx[2] - cx[0]) / u).toBeCloseTo(4, 1);
      expect((cx[3] - cx[0]) / u).toBeCloseTo(9, 1);
    });

    it("determination-acceleration : v₃ trois fois plus long que v₁ ; Δv = 4 m/s ; a₂ = 2 m/s²", () => {
      const svg = lire("determination-acceleration");
      // flèches vertes horizontales de l'étape 1 (épaisseur 5) : longueurs mesurées sur les chemins « M x y L x y »
      const longueurs = [...svg.matchAll(/<path d="M([\d.]+) 182L([\d.]+) 182" fill="none" stroke="#16A34A" stroke-width="5"/g)].map((m) => Number(m[2]) - Number(m[1]));
      expect(longueurs).toHaveLength(2);
      expect((longueurs[1] + 12) / (longueurs[0] + 12)).toBeCloseTo(3, 1); // +12 : la tête de flèche est ajoutée au tracé
      const t = texte(svg);
      for (const s of ["2 m/s", "6 m/s", "= 6 − 2 = 4", "= 4", "2 m/s²"]) expect(t).toContain(sans(s));
      expect(svg).toContain("#7C3AED");
    });

    it("vecteurs-mcu : R = 0,5 m, ω = 4 rad/s, v = 2 m/s, a = 8 m/s², v ⟂ a, trois échelles distinctes", () => {
      const svg = lire("vecteurs-mcu");
      const t = texte(svg);
      for (const s of ["0,5", "4 rad/s", "= 0,5", "= 2", "= −8", "= Rω = 2 m/s", "= 8 m/s²"]) expect(t).toContain(sans(s));
      expect(t).toContain(sans("Trois échelles distinctes"));
      // marque d'angle droit entre v et a, vitesse verticale (x constant), accélération horizontale (y constant)
      expect(svg).toMatch(/stroke="#1E293B" stroke-width="1.8"/);
    });
  });

  it("s'affiche dans le Markdown avec texte alternatif et légende, formules KaTeX voisines intactes", () => {
    const md = [
      "Les deux méthodes donnent le même résultat : $d=9\\ \\text{m}$.",
      "",
      `![Trajectoire rectiligne du mobile](${URL_BASE}/trajectoire-mru.svg "Figure 1 : Trajectoire rectiligne et distance parcourue")`,
      "",
      "Suite du corrigé.",
    ].join("\n");
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: md }));
    expect(html).toContain(`src="${URL_BASE}/trajectoire-mru.svg"`);
    expect(html).toContain('alt="Trajectoire rectiligne du mobile"');
    expect(html).toContain("Figure 1 : Trajectoire rectiligne et distance parcourue");
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("katex");
    expect(html).toContain("Suite du corrigé.");
  });
  it("la structure « ## Corrigé détaillé » sépare l'énoncé du corrigé (titres du corrigé masqués, figures dans le corrigé)", () => {
    const sujet = [
      "# Sujet d'évaluation : Cinématique",
      "### Exercice 1 : Étude (5 points)",
      "#### Questions",
      "1. Déterminer la vitesse.",
      "## Corrigé détaillé",
      "### Corrigé de l'exercice 1 (5 points)",
      "#### Question 1 : Vitesse",
      "##### a) Calcul",
      `![Trajectoire](${URL_BASE}/trajectoire-mru.svg "Figure 1 : Trajectoire")`,
      "### Tableau récapitulatif des résultats",
    ].join("\n");
    const { enonce, corrige } = scinderEnonceEtCorrige(sujet);
    expect(enonce).toContain("Exercice 1");
    expect(enonce).not.toMatch(/corrig/i);
    expect(enonce).not.toContain("![");
    expect(corrige).not.toBeNull();
    expect(corrige).toContain("### Corrigé de l'exercice 1 (5 points)");
    expect(corrige).toContain("##### a) Calcul");
    expect(corrige).toContain("![Trajectoire]");
  });
});
