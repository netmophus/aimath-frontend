import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import RenduMarkdown from "@/components/RenduMarkdown";
import LaboOscillateurs from "@/components/labo-oscillateurs/LaboOscillateurs";
import LaboOscillateursBloc from "@/components/labo-oscillateurs/LaboOscillateursBloc";
import { ONGLETS_OSCILLATEURS, parserBlocOscillateurs } from "@/lib/laboOscillateurs";

const rendre = (el: React.ReactElement) => renderToStaticMarkup(el);
const md = (contenu: string) => rendre(React.createElement(RenduMarkdown, { contenu }));
const bloc = (src: string) => "Texte avant.\n\n```labo-oscillateurs\n" + src + "\n```\n\nTexte après.";

describe("rendu du laboratoire des oscillateurs dans le vrai composant Markdown", () => {
  it.each(ONGLETS_OSCILLATEURS)("expérience « %s » : rendu sans erreur, NaN ni texte technique", (o) => {
    const h = md(bloc(`onglet: ${o}`));
    expect(h).toContain("Laboratoire des oscillateurs mécaniques");
    expect(h).toContain("Observer");
    expect(h).toContain("Comprendre");
    expect(h).toContain("S&#x27;exercer");
    expect(h).toContain("Texte avant.");
    expect(h).toContain("Texte après.");
    expect(h).not.toContain("katex-error");
    expect(h).not.toMatch(/NaN|undefined|Infinity/);
    expect(h).not.toContain("labo-oscillateurs");
    expect(h).not.toContain("onglet:");
  });
  it("la navigation compte huit tuiles et une seule est sélectionnée", () => {
    const h = md(bloc("onglet: energie"));
    const onglets = h.match(/role="tab"/g) ?? [];
    expect(onglets.length).toBeGreaterThanOrEqual(8);
    const nav = h.match(/<button[^>]*id="osc-onglet-[^"]*"[^>]*>/g) ?? [];
    expect(nav).toHaveLength(8);
    expect(nav.filter((b) => b.includes('aria-selected="true"'))).toHaveLength(1);
    expect(nav.find((b) => b.includes('aria-selected="true"'))).toContain("osc-onglet-energie");
    for (const libelle of ["Loi de Hooke", "Horizontal", "Vertical", "Conditions initiales", "Courbes x, v, a", "Énergie", "Associations", "Amortissement"]) expect(h).toContain(libelle);
    expect(h).not.toContain("overflow-x-auto overflow-y"); // pas de défilement horizontal du menu
  });
  it("un bloc invalide affiche un message lisible sans casser la page", () => {
    const h = md(bloc("onglet: hooke\nk: -3"));
    expect(h).toContain("non affichable");
    expect(h).toContain("raideur");
    expect(h).toContain("Texte après.");
    expect(md(bloc("onglet: nimporte"))).toContain("inconnue");
  });
  it("les paramètres du bloc sont pris en compte", () => {
    const h = rendre(React.createElement(LaboOscillateursBloc, { source: "onglet: horizontal\nm: 1\nk: 100\nx0: 0.1" })).replace(/<[^>]+>/g, " ");
    expect(h).toContain("0,628"); // T0 = 2π√(1/100)
    expect(h).toContain("10 rad/s");
  });
  it("amortissement : le régime est identifié dès l'affichage", () => {
    const h = rendre(React.createElement(LaboOscillateurs, { data: parserBlocOscillateurs("onglet: amortissement") })).replace(/<[^>]+>/g, " ");
    expect(h).toContain("Pseudo-périodique");
  });
  it("non-régression : les anciens simulateurs s'affichent toujours", () => {
    expect(md("```labo-dynamique\nonglet: plan\n```")).toContain("Laboratoire de dynamique");
    expect(md("```labo-pesanteur\nonglet: chute-libre\n```")).toContain("pesanteur");
    expect(md("Formule $x^2$ et **gras**")).toContain("katex");
  });
});
