import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { ThemeEleve } from "@/lib/eleveApi";
import ChapitresTheme, { titreChapitreRedondant } from "../ChapitresTheme";
import ProgrammeThemes from "../ProgrammeThemes";
import { iconePourTheme } from "../iconeTheme";
import { IDENTITES } from "@/components/eleve/accueil/matieres";
import { Atom, Cog, Zap } from "lucide-react";

const notion = (id: number, titre: string, publiee: boolean, gratuite: boolean | null = null) => ({
  id, titre, ordre: id, a_lecon_publiee: publiee, lecon_id: publiee ? id * 10 : null, lecon_est_gratuite: publiee ? gratuite : null,
});
const theme: ThemeEleve = {
  id: 1, titre: "Mécanique", volume_horaire: null, ordre: 1,
  chapitres: [
    { id: 1, titre: "Oscillateurs mécaniques", ordre: 1, notions: [notion(1, "Oscillateurs mécaniques", true, false)] },
    { id: 2, titre: "Gravitation", ordre: 2, notions: [notion(2, "Loi de Newton", true, true), notion(3, "Satellites", false)] },
  ],
};

describe("tiroir des chapitres", () => {
  it("n'affiche pas deux fois le titre d'un chapitre à leçon unique de même titre", () => {
    expect(titreChapitreRedondant(theme.chapitres[0])).toBe(true);
    expect(titreChapitreRedondant(theme.chapitres[1])).toBe(false);
    const html = renderToStaticMarkup(createElement(ChapitresTheme, { theme, idsTelecharges: new Set<number>(), abonnementActif: false }));
    expect(html.match(/Oscillateurs mécaniques/g)?.length).toBe(2); // 1 × aria-label de section + 1 × titre de la leçon, aucun <h3> en double
    expect(html.match(/<h3/g)?.length).toBe(1); // seul « Gravitation » a un titre de chapitre
    expect(html).toContain("Gravitation");
  });

  it("badges sous le titre, leçons publiées seules cliquables", () => {
    const html = renderToStaticMarkup(createElement(ChapitresTheme, { theme, idsTelecharges: new Set<number>(), abonnementActif: false }));
    expect(html).toContain("Premium");
    expect(html).toContain("Gratuit");
    expect(html).toContain("Disponible");
    expect(html).toContain('href="/eleve/lecons/10"');
    expect(html).toContain('href="/eleve/lecons/20"');
    expect(html).not.toContain('href="/eleve/lecons/30"'); // non publiée : jamais un lien
    expect(html).toContain("À venir");
  });

  it("cartes de thèmes : compteurs réels et carte entièrement cliquable", () => {
    const html = renderToStaticMarkup(
      createElement(ProgrammeThemes, { themes: [theme], identite: IDENTITES.physique, idsTelecharges: new Set<number>(), abonnementActif: false, matiere: "Physique-Chimie", classe: "Terminale D" }),
    );
    expect(html).toContain("2 chapitres · 2 leçons");
    expect(html.match(/<button/g)?.length).toBeGreaterThanOrEqual(1);
    expect(html).not.toContain("Loi de Newton"); // le détail n'apparaît que dans le tiroir ouvert
  });

  it("icône adaptée au thème, repli sur la matière", () => {
    expect(iconePourTheme("Mécanique", Atom)).toBe(Cog);
    expect(iconePourTheme("Électricité", Atom)).toBe(Zap);
    expect(iconePourTheme("Sujet inconnu", Atom)).toBe(Atom);
  });
});
