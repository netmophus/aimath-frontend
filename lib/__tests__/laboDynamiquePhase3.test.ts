import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LaboDynamiqueSyntaxeError, ONGLETS_SOLIDE, parserBlocDynamique } from "@/lib/laboDynamique";
import { SPHERE_SOMMET } from "@/lib/dynamiqueSphereApp";
import { HORIZONTAL_DEFAUT, INCLINE_ENERGIE_DEFAUT } from "@/lib/dynamiqueEnergie";
import { activitesEnergie, activitesSphere } from "@/lib/dynamiquePhase3Activites";
import { SPHERE_DEFAUT } from "@/lib/dynamique";
import LaboDynamiqueBloc from "@/components/labo-dynamique/LaboDynamiqueBloc";

const lab = (src: string) => parserBlocDynamique("labo-dynamique", src);
const erreur = (src: string) => {
  try {
    lab(src);
  } catch (e) {
    expect(e).toBeInstanceOf(LaboDynamiqueSyntaxeError);
    return (e as Error).message;
  }
  throw new Error("aucune erreur levée");
};
const rendre = (src: string) => renderToStaticMarkup(createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: src }));

describe("sphère : compatibilité et mode enrichi", () => {
  it("sans version, la sphère historique est inchangée", () => {
    const d = lab("onglet: sphere");
    expect(d.kind).toBe("labo");
    expect("enrichi" in d).toBe(false);
    expect(parserBlocDynamique("solide-sphere", "").kind).toBe("sphere");
    const s = parserBlocDynamique("solide-sphere", "");
    if (s.kind !== "sphere") throw new Error();
    expect(s.params).toEqual(SPHERE_DEFAUT);
    expect(erreur("onglet: sphere\nangleInitial: 30")).toContain("Directive inconnue");
  });
  it("version: enrichie : défaut = départ du sommet avec petite perturbation", () => {
    const d = lab("onglet: sphere\nversion: enrichie");
    if (!("enrichi" in d)) throw new Error("non enrichi");
    expect(d.initialApp["sphere-app"]).toEqual(SPHERE_SOMMET);
  });
  it("paramètres et conditions inadmissibles", () => {
    const d = lab("onglet: sphere\nversion: enrichie\nangleInitial: 20\nvitesse: 2\nrayon: 3");
    if (!("enrichi" in d)) throw new Error("non enrichi");
    expect(d.initialApp["sphere-app"]).toMatchObject({ theta0: 20, v0: 2, R: 3 });
    expect(erreur("onglet: sphere\nversion: enrichie\nangleInitial: 0\nvitesse: 0")).toContain("équilibre instable");
    expect(erreur("onglet: sphere\nversion: enrichie\nangleInitial: 95")).toContain("angleInitial");
  });
  it("rendu : contact impossible signalé, aucune réaction négative, pas de NaN", () => {
    const html = rendre("onglet: sphere\nversion: enrichie\nangleInitial: 10\nvitesse: 8");
    expect(html).toContain("Contact impossible dès le départ");
    expect(html).not.toMatch(/NaN|Infinity/);
    const normal = rendre("onglet: sphere\nversion: enrichie");
    expect(normal).toContain("approfondissement");
    expect(normal).not.toMatch(/NaN|Infinity/);
  });
});

describe("énergie cinétique : analyse et rendu", () => {
  it("l'onglet energie-cinetique est une tuile du laboratoire étendu", () => {
    expect(ONGLETS_SOLIDE).toContain("energie-cinetique");
    const d = lab("onglet: energie-cinetique");
    expect(d.kind).toBe("labo");
    if (!("initial" in d)) throw new Error();
    expect(d.onglet).toBe("energie-cinetique");
  });
  it("configurations et paramètres", () => {
    const h = lab("onglet: energie-cinetique\nconfiguration: horizontal\nforce: 10\nangleForce: 30\nmasse: 3");
    if (!("initial" in h)) throw new Error();
    expect(h.initial?.["energie-cinetique"]?.horizontal).toMatchObject({ F: 10, beta: 30, m: 3 });
    const i = lab("onglet: energie-cinetique\nconfiguration: incline\nadherence: 0.4\nglissement: 0.3\nlongueur: 12");
    if (!("initial" in i)) throw new Error();
    expect(i.initial?.["energie-cinetique"]?.incline).toMatchObject({ mus: 0.4, muk: 0.3, L: 12, alpha: INCLINE_ENERGIE_DEFAUT.alpha });
    const c = lab("onglet: energie-cinetique\nconfiguration: circulaire\nrayon: 3\nvitesse: 5");
    if (!("initial" in c)) throw new Error();
    expect(c.initial?.["energie-cinetique"]?.circulaire).toMatchObject({ R: 3, v: 5 });
    expect(HORIZONTAL_DEFAUT.d).toBeGreaterThan(0);
  });
  it("erreurs explicites", () => {
    expect(erreur("onglet: energie-cinetique\nconfiguration: spirale")).toContain("configuration");
    expect(erreur("onglet: energie-cinetique\nforce: 100\nangleForce: 60")).toContain("R_N");
    expect(erreur("onglet: energie-cinetique\nconfiguration: incline\nadherence: 0.2\nglissement: 0.4")).toContain("μc");
    expect(erreur("onglet: energie-cinetique\nconfiguration: circulaire\nvitesse: 0")).toContain("vitesse");
    expect(erreur("onglet: energie-cinetique\nversion: enrichie")).toContain("version");
  });
  for (const conf of ["horizontal", "incline", "circulaire"]) {
    it(`rendu ${conf} : écart nul, pas de NaN`, () => {
      const html = rendre(`onglet: energie-cinetique\nconfiguration: ${conf}`);
      expect(html).not.toContain("non affichable");
      expect(html).not.toMatch(/NaN|Infinity/);
      expect(html).toContain("Diagramme énergétique en cascade");
      expect(html).toContain("Expériences du laboratoire de dynamique");
    });
  }
});

describe("activités guidées de la phase 3", () => {
  it("quatre activités sur la sphère, six sur l'énergie, avec objectif, conclusion et questions", () => {
    expect(activitesSphere()).toHaveLength(4);
    expect(activitesEnergie()).toHaveLength(6);
    for (const a of [...activitesSphere(), ...activitesEnergie()]) {
      expect(a.objectif.length).toBeGreaterThan(10);
      expect(a.conclusion.length).toBeGreaterThan(20);
      expect(a.consigne.length).toBeGreaterThan(10);
      expect(a.questions.length).toBeGreaterThan(0);
      for (const q of a.questions) {
        if (q.type === "nombre") expect(Number.isFinite(q.attendu)).toBe(true);
      }
    }
  });
});

describe("dix tuiles dans le laboratoire étendu", () => {
  it("le rendu contient les dix expériences", () => {
    const html = rendre("onglet: force-masse");
    for (const nom of ["Force &amp; masse", "Plan incliné", "Collisions", "Solide rigide", "Ascenseur", "Poulies", "Virage", "Pendule", "Sphère", "Énergie cinétique"]) {
      expect(html).toContain(nom);
    }
  });
});
