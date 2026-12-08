import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LaboMci, { ONGLETS_MCI } from "@/components/labo-dynamique/LaboMci";
import LaboDynamiqueBloc from "@/components/labo-dynamique/LaboDynamiqueBloc";

const rendre = (el: React.ReactElement) => renderToStaticMarkup(el);

describe("parcours de la leçon Mouvement du centre d'inertie (rendu serveur)", () => {
  it("rend chacune des huit simulations sans erreur KaTeX ni texte technique", () => {
    expect(ONGLETS_MCI).toHaveLength(8);
    for (const o of ONGLETS_MCI) {
      const h = rendre(React.createElement(LaboMci, { onglet: o }));
      expect(h).toContain("Laboratoire de mécanique");
      expect(h).not.toContain("katex-error");
      expect(h).not.toContain("undefined");
      expect(h).not.toContain("NaN");
    }
  });
  it("les résultats initiaux de référence sont affichés", () => {
    const txt = (o: (typeof ONGLETS_MCI)[number]) => rendre(React.createElement(LaboMci, { onglet: o })).replace(/<[^>]+>/g, " ");
    expect(txt("monte-charge")).toContain("6000");
    expect(txt("sphere")).toContain("42,83");
    expect(txt("centre-inertie")).toContain("2,8");
    expect(txt("virage")).toContain("78,9");
  });
  it("le bloc labo-dynamique accepte « parcours » et refuse les valeurs inconnues", () => {
    const ok = rendre(React.createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: "parcours: mouvement-centre-inertie\nonglet: sphere" }));
    expect(ok).toContain("Glissement sur une sphère");
    expect(rendre(React.createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: "parcours: autre" }))).toContain("Parcours inconnu");
    expect(rendre(React.createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: "parcours: mouvement-centre-inertie\nonglet: xyz" }))).toContain("Simulation inconnue");
  });
  it("non-régression : les blocs existants (leçons 26, 69, 70) s'affichent comme avant", () => {
    expect(rendre(React.createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: "onglet: plan" }))).toContain("Laboratoire de dynamique");
    expect(rendre(React.createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: "onglet: force-masse" }))).toContain("Laboratoire de dynamique");
    expect(rendre(React.createElement(LaboDynamiqueBloc, { langage: "monte-charge", source: "" }))).toContain("Monte-charge");
    const choc = rendre(React.createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: "onglet: quantite-mouvement" }));
    expect(choc).toContain("Laboratoire de dynamique");
  });
});
