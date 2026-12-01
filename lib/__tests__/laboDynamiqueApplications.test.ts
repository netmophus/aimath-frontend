import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { LaboDynamiqueSyntaxeError, parserBlocDynamique } from "@/lib/laboDynamique";
import { ASCENSEUR_DEFAUT, CHARIOT_DEFAUT, PENDULE_APP_DEFAUT, VIRAGE_APP_DEFAUT, bilanPendule } from "@/lib/dynamiqueApplications";
import { ATWOOD_DEFAUT, MONTE_DEFAUT, PENDULE_DEFAUT, VIRAGE_DEFAUT } from "@/lib/dynamique";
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

describe("compatibilité : sans « version: enrichie », comportement historique", () => {
  it("les onglets historiques ne portent aucun paramètre enrichi", () => {
    for (const o of ["monte-charge", "atwood", "virage", "pendule", "plan", "sphere"]) {
      const d = lab(`onglet: ${o}`);
      expect(d.kind).toBe("labo");
      expect("enrichi" in d).toBe(false);
    }
  });
  it("les paramètres historiques conservent leurs valeurs par défaut", () => {
    expect(ATWOOD_DEFAUT.m1).toBeGreaterThan(0);
    expect(MONTE_DEFAUT).toBeDefined();
    expect(VIRAGE_DEFAUT).toBeDefined();
    expect(PENDULE_DEFAUT).toBeDefined();
  });
  it("blocs dédiés historiques inchangés", () => {
    expect(parserBlocDynamique("machine-atwood", "").kind).toBe("atwood");
    expect(parserBlocDynamique("pendule-conique", "").kind).toBe("pendule");
    expect(parserBlocDynamique("monte-charge", "").kind).toBe("monte-charge");
    expect(parserBlocDynamique("vehicule-virage", "").kind).toBe("virage");
  });
  it("les clés enrichies sont refusées sans version", () => {
    expect(erreur("onglet: atwood\nconfiguration: chariot")).toContain("version: enrichie");
    expect(erreur("onglet: monte-charge\nsens: montee")).toContain("version: enrichie");
  });
  it("version refusée hors applications", () => {
    expect(erreur("onglet: plan\nversion: enrichie")).toContain("version");
  });
});

describe("applications enrichies : analyse", () => {
  it("ascenseur : défauts et scénario de descente", () => {
    const d = lab("onglet: monte-charge\nversion: enrichie\nsens: descente\nmasse: 70\nacceleration: 2");
    if (!("enrichi" in d)) throw new Error("non enrichi");
    expect(d.initialApp.ascenseur).toMatchObject({ m: 70, a: 2, sens: -1 });
    const def = lab("onglet: monte-charge\nversion: enrichie");
    if (!("enrichi" in def)) throw new Error("non enrichi");
    expect(def.initialApp.ascenseur).toMatchObject({ m: ASCENSEUR_DEFAUT.m, sens: 1 });
  });
  it("ascenseur : accélération au-delà de g refusée", () => {
    expect(erreur("onglet: monte-charge\nversion: enrichie\nacceleration: 12")).toContain("gravite");
  });
  it("poulies : configuration chariot, frottement cohérent", () => {
    const d = lab("onglet: atwood\nversion: enrichie\nconfiguration: chariot\nadherence: 0.5\nglissement: 0.3");
    if (!("enrichi" in d)) throw new Error("non enrichi");
    expect(d.initialApp.poulies).toBe("chariot");
    expect(d.initialApp.chariot).toMatchObject({ mus: 0.5, muk: 0.3 });
    expect(d.initialApp.chariot?.m1).toBe(CHARIOT_DEFAUT.m1);
  });
  it("poulies : μc > μs refusé", () => {
    expect(erreur("onglet: atwood\nversion: enrichie\nconfiguration: chariot\nadherence: 0.2\nglissement: 0.4")).toContain("μc");
  });
  it("virage : km/h converti en m/s, double saisie refusée", () => {
    const d = lab("onglet: virage\nversion: enrichie\nvitesseKmh: 72");
    if (!("enrichi" in d)) throw new Error("non enrichi");
    expect(d.initialApp["virage-app"]?.v).toBeCloseTo(20, 9);
    expect(d.initialApp["virage-app"]?.R).toBe(VIRAGE_APP_DEFAUT.R);
    expect(erreur("onglet: virage\nversion: enrichie\nvitesse: 20\nvitesseKmh: 72")).toContain("OU");
  });
  it("pendule : omega converti en angle cohérent, angle + omega refusés, ω trop faible refusée", () => {
    const d = lab("onglet: pendule\nversion: enrichie\nlongueur: 0.5\nomega: 6");
    if (!("enrichi" in d)) throw new Error("non enrichi");
    const p = d.initialApp["pendule-app"]!;
    expect(bilanPendule(p).omega).toBeCloseTo(6, 6);
    expect(erreur("onglet: pendule\nversion: enrichie\nangle: 30\nomega: 6")).toContain("OU");
    expect(erreur("onglet: pendule\nversion: enrichie\nlongueur: 0.5\nomega: 3")).toContain("omega");
    expect(PENDULE_APP_DEFAUT.alpha).toBeGreaterThan(0);
  });
  it("pendule : angles 0° et 90° exclus", () => {
    expect(() => lab("onglet: pendule\nversion: enrichie\nangle: 0")).toThrow();
    expect(() => lab("onglet: pendule\nversion: enrichie\nangle: 90")).toThrow();
  });
});

describe("rendu des expériences enrichies", () => {
  const rendre = (src: string) => renderToStaticMarkup(createElement(LaboDynamiqueBloc, { langage: "labo-dynamique", source: src }));
  for (const o of ["monte-charge", "atwood", "virage", "pendule"]) {
    it(`${o} enrichi : rendu sans erreur ni NaN`, () => {
      const html = rendre(`onglet: ${o}\nversion: enrichie`);
      expect(html).not.toContain("non affichable");
      expect(html).not.toMatch(/NaN|Infinity/);
      expect(html).toContain("Expériences du laboratoire de dynamique");
    });
  }
  it("chariot enrichi : rendu sans NaN", () => {
    const html = rendre("onglet: atwood\nversion: enrichie\nconfiguration: chariot");
    expect(html).toContain("Chariot et masse suspendue");
    expect(html).not.toMatch(/NaN|Infinity/);
  });
  it("virage au-delà de la limite : message d'arrêt", () => {
    const html = rendre("onglet: virage\nversion: enrichie\nvitesseKmh: 150\nrayon: 30");
    expect(html).toContain("adhérence est insuffisante");
    expect(html).not.toMatch(/NaN|Infinity/);
  });
  it("sans version, le monte-charge historique est rendu (pas d'ascenseur enrichi)", () => {
    const html = rendre("onglet: monte-charge");
    expect(html).not.toContain("poids apparent");
  });
});
