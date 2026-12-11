import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RenduMarkdown from "../../components/RenduMarkdown";
import { estSvg } from "../../components/ImageAgrandissable";

const rendre = (contenu: string) => renderToStaticMarkup(createElement(RenduMarkdown, { contenu }));

describe("images dans le Markdown des leçons", () => {
  const md = 'Avant.\n\n![Paysage de l\'Aïr](/images/svt/alteration-sedimentation/air-massif-rocheux.webp "Les massifs rocheux sont transformés.")\n\nAprès.';

  it("rend l'image avec texte alternatif, chargement différé et légende visible", () => {
    const html = rendre(md);
    expect(html).toContain('src="/images/svt/alteration-sedimentation/air-massif-rocheux.webp"');
    expect(html).toContain("alt=\"Paysage de l&#x27;Aïr\"");
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("Les massifs rocheux sont transformés.");
  });

  it("reste dans le flux : pas de carrousel ni d'animation, et la vue agrandie n'est pas rendue avant le clic", () => {
    const html = rendre(md);
    expect(html).not.toMatch(/role="dialog"|animate|carousel/i);
  });

  it("l'image est agrandissable : un seul bouton accessible, avec le texte alternatif dans son nom", () => {
    const html = rendre(md);
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain("Agrandir la figure");
    expect(html).toContain("Paysage de l&#x27;Aïr");
  });

  it("proportions préservées (hauteur auto, object-contain) et jamais plus large que l'écran", () => {
    const html = rendre(md);
    expect(html).toContain("max-w-full");
    expect(html).toContain("h-auto");
    expect(html).toContain("object-contain");
  });

  it("HTML valide dans un paragraphe : aucun bloc (div, figure) à l'intérieur du <p>", () => {
    const html = rendre(md);
    const p = html.match(/<p>(?:(?!<\/p>)[\s\S])*<img(?:(?!<\/p>)[\s\S])*<\/p>/)?.[0] ?? "";
    expect(p).not.toBe("");
    expect(p).not.toMatch(/<div|<figure/);
  });

  it("le texte autour de l'image est conservé et sans légende l'image reste affichée", () => {
    const html = rendre("Texte A.\n\n![Un schéma](/images/x.webp)\n\nTexte B.");
    expect(html).toContain("Texte A.");
    expect(html).toContain("Texte B.");
    expect(html).toContain('alt="Un schéma"');
    expect(html).not.toContain("italic");
  });

  it("n'affecte pas les marqueurs de glossaire voisins", () => {
    const html = rendre("Le [[granite|granite sain]] est dur.\n\n![alt](/images/x.webp \"légende\")");
    expect(html).toContain("granite sain");
    expect(html).toContain("légende");
  });
});

/**
 * Régression « légende sans figure » : un SVG de cours n'a qu'un viewBox (pas de width/height) ; avec une largeur `auto`
 * dans le bouton d'agrandissement, il s'effondrait à 0 px. Un test qui ne vérifie que la légende passerait malgré tout :
 * ici on vérifie les classes qui donnent à l'image une vraie taille. La mesure réelle (dimensions visibles) se fait en
 * navigateur (voir _audit_illustrations/outils/diag-eau.mjs).
 */
describe("illustrations SVG dans le Markdown des leçons", () => {
  const legende = "La molécule d'eau est coudée (104,5°).";
  const svg = `![Molécule d'eau](/images/chimie/terminale-d/solutions-aqueuses/pourquoi/03-polarite-molecule-eau.svg "${legende}")`;

  it("reconnaît les SVG (avec ou sans paramètre d'URL) et pas les autres formats", () => {
    expect(estSvg("/images/a/b.svg")).toBe(true);
    expect(estSvg("/images/a/B.SVG?v=2")).toBe(true);
    for (const autre of ["/images/a.png", "/images/a.jpg", "/images/a.webp", "/images/svg/a.png"]) expect(estSvg(autre)).toBe(false);
  });

  it("un SVG est dans un bouton à largeur définie (sinon sa largeur retombe à 0) ; un raster garde un bouton ajusté", () => {
    const bouton = (h: string) => h.match(/<button[^>]*>/)?.[0] ?? "";
    expect(bouton(rendre(svg))).toMatch(/class="[^"]*(?<![-\w])w-full(?![-\w])[^"]*(?<![-\w])max-w-3xl(?![-\w])/);
    expect(bouton(rendre("![Figure](/images/x/figure.png)"))).not.toMatch(/class="[^"]*(?<![-\w])w-full(?![-\w])/);
    const img = rendre(svg).match(/<img[^>]*>/)?.[0] ?? "";
    expect(img).toContain("03-polarite-molecule-eau.svg");
    expect(img).toContain("h-auto");
    expect(img).toContain("bg-white");
  });

  it("la légende accompagne la figure : l'image est rendue ET légendée (la légende seule ne prouve rien)", () => {
    const html = rendre(svg);
    expect(html).toMatch(/<img[^>]*\.svg"/);
    expect(html).toContain("est coudée (104,5°)");
  });

  it.each([["png"], ["jpg"], ["jpeg"], ["webp"]])("une image %s garde sa taille naturelle (largeur auto, jamais agrandie)", (ext) => {
    const img = rendre(`![Figure](/images/x/figure.${ext} "Légende")`).match(/<img[^>]*>/)?.[0] ?? "";
    expect(img).toMatch(/class="[^"]*(?<![-\w])w-auto(?![-\w])/);
    expect(img).not.toMatch(/class="[^"]*(?<![-\w])w-full(?![-\w])/);
  });

  it("une image distante autorisée et une URL invalide sont rendues sans exception (le navigateur gère l'échec)", () => {
    expect(rendre("![Distante](https://example.org/figure.svg)")).toContain("https://example.org/figure.svg");
    expect(() => rendre("![Invalide](/images/inexistante/absente.svg \"Légende conservée\")")).not.toThrow();
    expect(rendre("![Invalide](/images/inexistante/absente.svg \"Légende conservée\")")).toContain("Légende conservée");
  });

  it("une figure placée dans un exercice, un corrigé ou un sujet d'examen passe par le même rendu", () => {
    for (const contenu of [`**Exercice 1.** Observe la figure.\n\n${svg}`, `**Corrigé.** Voir ci-dessous.\n\n${svg}`, `## Sujet d'examen\n\n${svg}`]) {
      expect(rendre(contenu)).toMatch(/<button[^>]*class="[^"]*(?<![-\w])w-full(?![-\w])/);
    }
  });
});
