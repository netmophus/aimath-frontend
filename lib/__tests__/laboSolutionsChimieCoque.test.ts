import { describe, expect, it } from "vitest";

import { LaboSolutionsChimieSyntaxeError, contientLaboSolutionsChimie, parserBlocLaboSolutionsChimie } from "@/lib/laboSolutionsChimie";
import { verifierChoix, verifierEtat, verifierNombre } from "@/lib/solutionsChimie/defis";
import type { Defi } from "@/lib/solutionsChimie/types";
import { EXPERIENCES, FAMILLES, NUMEROS, experiencesDe, familleDe } from "@/components/labo-solutions-chimie/registre";
import { borneEtape, dureeEtape, estDerniere, etapePrecedente, etapeSuivante, etatEtape } from "@/components/labo-solutions-chimie/stepper";
import { CHARGEURS } from "@/components/labo-solutions-chimie/chargeurs";

describe("parseur labo-solutions-chimie", () => {
  it("valeurs par défaut", () => {
    expect(parserBlocLaboSolutionsChimie("")).toEqual({ experience: 1, mode: "explorer" });
    expect(parserBlocLaboSolutionsChimie("\n# commentaire\n\n")).toEqual({ experience: 1, mode: "explorer" });
  });
  it("valeurs valides", () => {
    expect(parserBlocLaboSolutionsChimie("experience: 18\nmode: defis")).toEqual({ experience: 18, mode: "defis" });
    expect(parserBlocLaboSolutionsChimie("  Mode : Guidee \r\nexperience: 7")).toEqual({ experience: 7, mode: "guidee" });
    for (const m of ["explorer", "comprendre", "guidee", "defis"]) expect(parserBlocLaboSolutionsChimie(`mode: ${m}`).mode).toBe(m);
  });
  it("erreurs en français", () => {
    for (const s of ["experience: 0", "experience: 19", "experience: abc", "experience: 2,5", "mode: lent", "hello", "autre: 1"]) {
      expect(() => parserBlocLaboSolutionsChimie(s)).toThrow(LaboSolutionsChimieSyntaxeError);
    }
    expect(() => parserBlocLaboSolutionsChimie("experience: 19")).toThrow(/1 à 18/);
    expect(() => parserBlocLaboSolutionsChimie("mode: lent")).toThrow(/Mode inconnu/);
  });
  it("détection du bloc", () => {
    expect(contientLaboSolutionsChimie("a\n```labo-solutions-chimie\n```")).toBe(true);
    expect(contientLaboSolutionsChimie("```labo-champ-electrique")).toBe(false);
  });
});

const defiNombre = (extra: Partial<Defi<unknown>> = {}): Defi<unknown> => ({
  id: "t", niveau: "application", titre: "t", consigne: "c", donnees: [], saisie: "nombre", nombre: { attendu: 0.02 }, indices: [], correction: "", ...extra,
});

describe("défis : verifierNombre", () => {
  it("virgule et notation scientifique", () => {
    expect(verifierNombre(defiNombre(), "0,02").etat).toBe("juste");
    expect(verifierNombre(defiNombre(), "2e-2").etat).toBe("juste");
    expect(verifierNombre(defiNombre(), "2×10^-2").etat).toBe("juste");
    expect(verifierNombre(defiNombre(), " 2,0 x10-2 ").etat).toBe("juste");
  });
  it("tolérances relative et absolue", () => {
    expect(verifierNombre(defiNombre(), "0,0203").etat).toBe("juste");
    expect(verifierNombre(defiNombre(), "0,03").etat).toBe("faux");
    expect(verifierNombre(defiNombre({ nombre: { attendu: 7, tolAbs: 0.1 } }), "7,08").etat).toBe("juste");
    expect(verifierNombre(defiNombre({ nombre: { attendu: 7, tolAbs: 0.1 } }), "7,2").etat).toBe("faux");
    expect(verifierNombre(defiNombre({ nombre: { attendu: 100, tolRel: 0.1 } }), "108").etat).toBe("juste");
  });
  it("erreur typique signalée", () => {
    const d = defiNombre({ erreursTypiques: [{ valeur: 0.01, message: "Coefficient oublié." }] });
    expect(verifierNombre(d, "0,01")).toEqual({ etat: "faux", message: "Coefficient oublié." });
    expect(verifierNombre(d, "5").message).toMatch(/Ce n'est pas/);
  });
  it("valeurs invalides", () => {
    for (const s of ["", "abc", "1,2,3", "1e999", "NaN", "Infinity"]) {
      const v = verifierNombre(defiNombre(), s);
      expect(v.etat).toBe("invalide");
      expect(v.message).not.toMatch(/NaN|Infinity|undefined/);
    }
    expect(verifierNombre(defiNombre({ nombre: undefined }), "1").etat).toBe("invalide");
  });
});

describe("défis : choix et état", () => {
  const d = defiNombre({ saisie: "choix", choix: { options: ["a", "b", "c"], bonne: 1 } });
  it("choix", () => {
    expect(verifierChoix(d, 1).etat).toBe("juste");
    expect(verifierChoix(d, 0).etat).toBe("faux");
    expect(verifierChoix(d, null).etat).toBe("invalide");
    expect(verifierChoix(d, 5).etat).toBe("invalide");
  });
  it("état", () => {
    const e = defiNombre({ saisie: "etat", etat: { cible: (x) => (x as { v: number }).v > 1 } });
    expect(verifierEtat(e, { v: 2 }).etat).toBe("juste");
    expect(verifierEtat(e, { v: 0 }).etat).toBe("faux");
  });
});

describe("stepper (fonctions pures)", () => {
  const etapes = [{ titre: "a", quoi: "", pourquoi: "", propriete: "", resultat: "" }, { titre: "b", quoi: "", pourquoi: "", propriete: "", resultat: "", etat: { x: 2 }, dureeMs: 1000 }];
  it("bornes et navigation", () => {
    expect(borneEtape(-3, 5)).toBe(0);
    expect(borneEtape(9, 5)).toBe(4);
    expect(borneEtape(NaN, 5)).toBe(0);
    expect(borneEtape(2, 0)).toBe(0);
    expect(etapeSuivante(4, 5)).toBe(4);
    expect(etapePrecedente(0, 5)).toBe(0);
    expect(etapeSuivante(1, 5)).toBe(2);
    expect(estDerniere(4, 5)).toBe(true);
    expect(estDerniere(3, 5)).toBe(false);
  });
  it("état de scène et durée", () => {
    expect(etatEtape({ x: 0, y: 1 }, etapes as never, 0)).toEqual({ x: 0, y: 1 });
    expect(etatEtape({ x: 0, y: 1 }, etapes as never, 1)).toEqual({ x: 2, y: 1 });
    expect(dureeEtape(etapes[0], 1)).toBe(4500);
    expect(dureeEtape(etapes[1] as never, 2)).toBe(500);
    expect(dureeEtape(undefined, 0.5)).toBe(9000);
  });
});

describe("registre", () => {
  it("18 expériences, numéros 1 à 18 exactement une fois", () => {
    expect(EXPERIENCES).toHaveLength(18);
    expect([...NUMEROS].sort((a, b) => a - b)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(Object.keys(CHARGEURS)).toHaveLength(18);
  });
  it("5 familles, plages cohérentes", () => {
    expect(FAMILLES.map((f) => [f.de, f.a])).toEqual([[1, 5], [6, 9], [10, 12], [13, 15], [16, 18]]);
    for (const f of FAMILLES) {
      expect(experiencesDe(f.id).map((x) => x.num)).toEqual(Array.from({ length: f.a - f.de + 1 }, (_, i) => f.de + i));
    }
    expect(familleDe(11).id).toBe("autoprotolyse");
  });
  it("titres courts (22 caractères au plus) et objectifs 1 à 8", () => {
    for (const x of EXPERIENCES) {
      expect(x.titre.length).toBeLessThanOrEqual(22);
      expect(x.objectifs.length).toBeGreaterThan(0);
      for (const o of x.objectifs) expect(o >= 1 && o <= 8).toBe(true);
    }
  });
});
