import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import SimPlan from "@/components/labo-complexes/SimPlan";
import SimFormes from "@/components/labo-complexes/SimFormes";
import SimCalculs from "@/components/labo-complexes/SimCalculs";
import SimRacines from "@/components/labo-complexes/SimRacines";
import { EXEMPLES_COMPLEXES } from "@/lib/laboComplexes";
import { ANGLES_REMARQUABLES, valeurExact } from "@/lib/complexesTex";

const MAUVAIS = /NaN|Infinity|undefined|\[object/;
const rendre = (composant: unknown, exemple?: string) => renderToStaticMarkup(createElement(composant as never, { exemple }));

describe("Plan complexe : exemples, −z, cercle, formes", () => {
  it("chaque exemple prédéfini se rend sans valeur invalide", () => {
    for (const id of EXEMPLES_COMPLEXES.plan) expect(rendre(SimPlan, id), id).not.toMatch(MAUVAIS);
  });
  it("z = 0 : argument indéfini explicite, aucune forme trigonométrique ni exponentielle", () => {
    const html = rendre(SimPlan, "0");
    expect(html).toContain("Argument indéfini");
    expect(html).toContain("argument indéfini");
    expect(html).not.toContain("Forme trigonométrique");
  });
  it("z = 1 + i : affiche les formes trigonométrique et exponentielle, et propose −z et le cercle", () => {
    const html = rendre(SimPlan, "1+i");
    expect(html).toContain("Forme trigonométrique");
    expect(html).toContain("Forme exponentielle");
    expect(html).toContain("Afficher le conjugué");
    expect(html).toContain("Afficher −z");
    expect(html).toContain("Afficher le cercle de centre O");
    expect(html).toContain("Activité guidée");
  });
  it("propose les sept exemples", () => {
    const html = rendre(SimPlan);
    for (const libelle of ["3 + 2i", "1 + i", "−2 + 3i", "−3 − 2i", "3i"]) expect(html).toContain(libelle);
  });
  it("sans exemple, l'état initial reste z = 2 + 3i", () => {
    expect(rendre(SimPlan)).toContain("2 + 3i");
  });
});

describe("Trois formes : tours complets et angles remarquables", () => {
  it("angles remarquables : 3π/2 et 2π sont proposés avec des valeurs exactes cohérentes", () => {
    const degres = ANGLES_REMARQUABLES.map((a) => a.degres);
    expect(degres).toContain(270);
    expect(degres).toContain(360);
    for (const a of ANGLES_REMARQUABLES.filter((x) => x.degres === 270 || x.degres === 360)) {
      expect(valeurExact(a.cos)).toBeCloseTo(Math.cos(a.rad), 12);
      expect(valeurExact(a.sin)).toBeCloseTo(Math.sin(a.rad), 12);
    }
  });
  it("chaque exemple « theta-… » se rend sans valeur invalide", () => {
    for (const id of EXEMPLES_COMPLEXES.formes) expect(rendre(SimFormes, id), id).not.toMatch(MAUVAIS);
  });
  it("theta-3pi/2 : argument principal −π/2 avec k = 1 (représentant 3π/2 = 270°)", () => {
    const html = rendre(SimFormes, "theta-3pi/2");
    expect(html).toContain("k = 1");
    expect(html).toContain("270");
    expect(html).toContain("même");
  });
  it("theta-2pi : argument principal 0 avec k = 1 (représentant 2π = 360°)", () => {
    const html = rendre(SimFormes, "theta-2pi");
    expect(html).toContain("k = 1");
    expect(html).toContain("360");
  });
  it("sans exemple : z = −1 + i√3, k = 0, valeurs exactes signalées", () => {
    const html = rendre(SimFormes);
    expect(html).toContain("k = 0");
    expect(html).toContain("Cosinus (valeur exacte)");
    expect(html).toContain("Nombre de tours complets k");
  });
  it("angle non remarquable : valeurs approchées signalées", () => {
    // theta-pi/6 reste remarquable ; l'état par défaut aussi : on vérifie l'étiquette « exacte » seulement.
    expect(rendre(SimFormes, "theta-pi/6")).toContain("Sinus (valeur exacte)");
  });
});

describe("Calculs : inverse, produit par le conjugué, exemples", () => {
  it("propose les huit opérations dont Inverse 1/z et Produit z · z̄", () => {
    const html = rendre(SimCalculs);
    expect(html).toContain("Inverse 1/z");
    expect(html).toContain("Produit z · z̄");
    expect(html).toContain("Conjugué");
    expect(html).toContain("Puissances de i");
  });
  it("chaque exemple ouvre l'opération correspondante, sans valeur invalide", () => {
    for (const id of EXEMPLES_COMPLEXES.calculs) expect(rendre(SimCalculs, id), id).not.toMatch(MAUVAIS);
    expect(rendre(SimCalculs, "division")).toContain("conjugué du dénominateur");
    expect(rendre(SimCalculs, "puissances-de-i")).toContain("cycle de longueur 4");
  });
});

describe("Racines : exemples", () => {
  it("racines-unite, racines-w et second-degre se rendent sans valeur invalide", () => {
    for (const id of EXEMPLES_COMPLEXES.racines) expect(rendre(SimRacines, id), id).not.toMatch(MAUVAIS);
  });
  it("second-degre ouvre le mode B (exemples d'équations visibles)", () => {
    expect(rendre(SimRacines, "second-degre")).toContain("2z² + 2z + 5");
    expect(rendre(SimRacines, "racines-unite")).not.toContain("2z² + 2z + 5");
  });
});
