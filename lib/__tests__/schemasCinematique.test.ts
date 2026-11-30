import { createElement } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RenduMarkdown from "../../components/RenduMarkdown";

const DOSSIER = "public/images/physique/terminale-d/cinematique/demonstrations";
const URL_BASE = "/images/physique/terminale-d/cinematique/demonstrations";
const SCHEMAS = [
  "abscisse-curviligne",
  "repere-frenet",
  "acceleration-retardation",
  "loi-galilee",
  "mouvement-circulaire",
  "variation-vitesse",
] as const;

const lire = (nom: string) => readFileSync(join(process.cwd(), DOSSIER, `${nom}.svg`), "utf8");

describe("schémas SVG de la cinématique (Physique Tle D, démonstrations)", () => {
  for (const nom of SCHEMAS) {
    describe(nom, () => {
      const svg = lire(nom);

      it("est un SVG vectoriel accessible : viewBox, titre et description", () => {
        expect(svg.startsWith("<svg ")).toBe(true);
        expect(svg).toMatch(/viewBox="0 0 1000 \d+"/);
        expect(svg).toContain('role="img"');
        expect(svg).toMatch(/<title id="t">[^<]+<\/title>/);
        expect(svg).toMatch(/<desc id="d">[^<]+<\/desc>/);
      });

      it("ne contient ni script, ni image matricielle, ni ressource externe", () => {
        expect(svg).not.toMatch(/<script|<image|<foreignObject|data:image|@import/i);
        expect(svg).not.toMatch(/(?:href|src)="(?!#)/i);
        expect(svg).not.toMatch(/url\((?!#)/i);
      });

      it("reste léger (moins de 25 Ko)", () => {
        expect(Buffer.byteLength(svg)).toBeLessThan(25 * 1024);
      });
    });
  }

  it("s'affiche dans le Markdown avec texte alternatif et légende, formules KaTeX voisines intactes", () => {
    const md = [
      "Avant la figure : $\\vec{a}=a_T\\vec{T}+a_N\\vec{N}$.",
      "",
      `![Décomposition du vecteur accélération dans le repère de Frenet](${URL_BASE}/repere-frenet.svg "Figure 2 : décomposition du vecteur accélération dans le repère de Frenet.")`,
      "",
      "Après la figure.",
    ].join("\n");
    const html = renderToStaticMarkup(createElement(RenduMarkdown, { contenu: md }));
    expect(html).toContain(`src="${URL_BASE}/repere-frenet.svg"`);
    expect(html).toContain('alt="Décomposition du vecteur accélération dans le repère de Frenet"');
    expect(html).toContain("Figure 2 : décomposition");
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("max-w-full");
    expect(html).toContain("katex");
    expect(html).toContain("Après la figure.");
  });
});
