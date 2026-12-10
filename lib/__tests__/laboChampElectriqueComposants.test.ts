import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Acceleration from "@/components/labo-champ-electrique/Acceleration";
import Champ from "@/components/labo-champ-electrique/Champ";
import Deviation from "@/components/labo-champ-electrique/Deviation";
import Ecran from "@/components/labo-champ-electrique/Ecran";
import Force from "@/components/labo-champ-electrique/Force";
import Oscillographe from "@/components/labo-champ-electrique/Oscillographe";
import { fmtTex, type Preset } from "@/components/labo-champ-electrique/commun";
import { EXPERIENCES, type ModuleId } from "@/components/labo-champ-electrique/experiences";
import { QUESTIONS } from "@/components/labo-champ-electrique/questions";
import {
  LaboChampElectriqueSyntaxeError, ONGLETS_CHAMP, SQUELETTE_LABO_CHAMP_ELECTRIQUE, contientLaboChampElectrique, parserBlocLaboChampElectrique,
} from "@/lib/laboChampElectrique";

const COMPOSANTS = { champ: Champ, force: Force, acceleration: Acceleration, deviation: Deviation, ecran: Ecran, oscillographe: Oscillographe } as const;
const rendre = (m: ModuleId, init?: Preset) => renderToString(createElement(COMPOSANTS[m], { init }));
const brut = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#x27;|&#39;/g, " ").replace(/\s+/g, " ");

describe("directive labo-champ-electrique", () => {
  it("valeurs par défaut et onglets", () => {
    expect(parserBlocLaboChampElectrique("")).toEqual({ onglet: "champ", constantes: "exactes" });
    for (const o of ONGLETS_CHAMP) expect(parserBlocLaboChampElectrique(`onglet: ${o}`).onglet).toBe(o);
    expect(parserBlocLaboChampElectrique("onglet: ecran\nconstantes: ecole")).toEqual({ onglet: "ecran", constantes: "ecole" });
  });
  it("erreurs lisibles", () => {
    expect(() => parserBlocLaboChampElectrique("onglet: x")).toThrow(LaboChampElectriqueSyntaxeError);
    expect(() => parserBlocLaboChampElectrique("hello")).toThrow(LaboChampElectriqueSyntaxeError);
    expect(() => parserBlocLaboChampElectrique("autre: 1")).toThrow(LaboChampElectriqueSyntaxeError);
    expect(() => parserBlocLaboChampElectrique("constantes: zzz")).toThrow(LaboChampElectriqueSyntaxeError);
  });
  it("gabarit et détection de doublon", () => {
    expect(contientLaboChampElectrique(SQUELETTE_LABO_CHAMP_ELECTRIQUE)).toBe(true);
    expect(contientLaboChampElectrique("```labo-pesanteur\n```")).toBe(false);
  });
});

describe("banques d'expériences et de questions", () => {
  it("18 expériences (3 par module) et 24 questions (4 par module)", () => {
    expect(EXPERIENCES.length).toBe(18);
    expect(QUESTIONS.length).toBe(24);
    expect(EXPERIENCES.map((e) => e.n)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    for (const m of Object.keys(COMPOSANTS)) {
      expect(EXPERIENCES.filter((e) => e.module === m).length).toBe(3);
      expect(QUESTIONS.filter((q) => q.module === m).length).toBe(4);
    }
    for (const q of QUESTIONS) expect(q.bonne).toBeLessThan(q.choix.length);
  });
  it("chaque scénario de chaque expérience se rend sans erreur et sans NaN", () => {
    for (const e of EXPERIENCES) {
      for (const s of e.scenarios) {
        const h = rendre(e.module, s.preset);
        expect(h.length, `exp ${e.n}`).toBeGreaterThan(500);
        expect(brut(h), `exp ${e.n} ${s.libelle}`).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });
});

describe("rendu des modules (valeurs de cours)", () => {
  it("module 1 : 2000 V/m par défaut", () => expect(brut(rendre("champ"))).toMatch(/2\s?000/));
  it("module 4 : collision de l'expérience 12", () => {
    const t = brut(rendre("deviation", EXPERIENCES[11].scenarios[0].preset));
    expect(t).toContain("plaque basse");
    expect(t).toMatch(/Collision/);
  });
  it("module 5 : états de l'expérience 15", () => {
    const e = EXPERIENCES[14].scenarios;
    expect(brut(rendre("ecran", e[0].preset))).toContain("Écran atteint");
    expect(brut(rendre("ecran", e[2].preset))).toContain("Écran manqué");
    expect(brut(rendre("ecran", e[3].preset))).toMatch(/collision avec une plaque/i);
    expect(brut(rendre("ecran", e[4].preset))).toMatch(/collision avec une plaque/i);
  });
  it("module 6 : sujets TC et TD", () => {
    const tc = brut(rendre("oscillographe", EXPERIENCES[15].scenarios[0].preset));
    expect(tc).toMatch(/200 Hz/);
    expect(tc).toMatch(/5 ms/);
    const td = brut(rendre("oscillographe", EXPERIENCES[16].scenarios[0].preset));
    expect(td).toMatch(/50 Hz/);
    expect(td).toMatch(/20 ms/);
    expect(td).toMatch(/6 mm/);
  });
  it("module 3 : ion qui revient", () => {
    const t = brut(rendre("acceleration", EXPERIENCES[8].scenarios[0].preset));
    expect(t).toMatch(/repart en arrière/);
  });
  it("cas limites : particule personnalisée invalide, neutre, d minimal", () => {
    expect(brut(rendre("deviation", { part: "perso", m27: 0 }))).toMatch(/masse|invalide/i);
    expect(brut(rendre("ecran", { part: "neutron" }))).toMatch(/neutre/);
    expect(brut(rendre("acceleration", { part: "neutron", mode: "B" }))).toMatch(/neutre/);
    expect(brut(rendre("oscillographe", { type: "constant", cy: 0.1 }))).not.toMatch(/NaN/);
  });
});

describe("fmtTex (formules KaTeX)", () => {
  it("n'émet aucun caractère Unicode hors LaTeX", () => {
    for (const x of [2000, 12345.6, 1.87e7, -4e-5, 0.0123, 0]) expect(fmtTex(x)).toMatch(/^[0-9A-Za-z{},\\^.\-]+$/);
  });
  it("écrit l'espace fine, la virgule et la puissance de dix en LaTeX", () => {
    expect(fmtTex(2000)).toBe("2\\,000");
    expect(fmtTex(1.87e7)).toBe("1{,}87\\times10^{7}");
  });
});
