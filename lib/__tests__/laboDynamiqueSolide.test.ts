import { describe, expect, it } from "vitest";

import { LaboDynamiqueSyntaxeError, parserBlocDynamique } from "@/lib/laboDynamique";
import { activitesChoc, activitesForceMasse, activitesPlan, activitesSolide } from "@/lib/dynamiqueSolideActivites";

describe("bloc labo-dynamique : expériences du solide", () => {
  it("accepte les quatre nouveaux onglets sans paramètre", () => {
    for (const o of ["force-masse", "plan-frottement", "quantite-mouvement", "solide-rigide"]) {
      expect(parserBlocDynamique("labo-dynamique", `onglet: ${o}`)).toEqual({ kind: "labo", onglet: o });
    }
  });
  it("lit les paramètres en unités SI", () => {
    const d = parserBlocDynamique("labo-dynamique", "onglet: force-masse\nmasse: 5\nforce: 12");
    expect(d).toMatchObject({ kind: "labo", onglet: "force-masse", initial: { "force-masse": { m: 5, F: 12 } } });
  });
  it("refuse μk > μs avec un message français", () => {
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: plan-frottement\nadherence: 0.3\nglissement: 0.5")).toThrow(LaboDynamiqueSyntaxeError);
  });
  it("refuse une directive inconnue et les anciens onglets gardent leur comportement", () => {
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: plan\nmasse: 3")).toThrow(/Directive inconnue/);
    expect(() => parserBlocDynamique("labo-dynamique", "onglet: force-masse\nmasse: -1")).toThrow();
  });
  it("la séparation par ressort se déclenche avec energie", () => {
    const d = parserBlocDynamique("labo-dynamique", "onglet: quantite-mouvement\nenergie: 18\nmasse1: 4\nmasse2: 2\nvitesse1: 0");
    expect(d).toMatchObject({ initial: { "quantite-mouvement": { mode: "separation", E: 18 } } });
  });
});

describe("activités guidées", () => {
  it("chaque activité a au moins une question et des réglages", () => {
    const toutes = [...activitesForceMasse(), ...activitesPlan(), ...activitesChoc(), ...activitesSolide()];
    expect(toutes.length).toBeGreaterThanOrEqual(12);
    for (const a of toutes) {
      expect(a.questions.length).toBeGreaterThan(0);
      expect(a.consigne.length).toBeGreaterThan(5);
    }
  });
});
