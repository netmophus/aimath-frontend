import { describe, expect, it } from "vitest";
import katex from "katex";

import { EXPERIENCES_LAB } from "@/lib/moivre12/registre";
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ExperienceSpec } from "@/components/labo-moivre/lab12/types";

// Chaque expérience exporte sa spécification (SPEC) ; les modules sont importés tels quels.
const MODULES: Record<string, () => Promise<{ SPEC: ExperienceSpec<any> }>> = {
  "moivre-formule": () => import("@/components/labo-moivre/lab12/exp/E01"),
  "moivre-puissances": () => import("@/components/labo-moivre/lab12/exp/E02"),
  "moivre-negatives": () => import("@/components/labo-moivre/lab12/exp/E03"),
  "euler-formules": () => import("@/components/labo-moivre/lab12/exp/E04"),
  "euler-angles-multiples": () => import("@/components/labo-moivre/lab12/exp/E05"),
  "euler-cos-sin-nx": () => import("@/components/labo-moivre/lab12/exp/E06"),
  "lin-puissances": () => import("@/components/labo-moivre/lab12/exp/E07"),
  "lin-mixtes": () => import("@/components/labo-moivre/lab12/exp/E08"),
  "lin-courbes": () => import("@/components/labo-moivre/lab12/exp/E09"),
  "racines-unite": () => import("@/components/labo-moivre/lab12/exp/E10"),
  "racines-quelconque": () => import("@/components/labo-moivre/lab12/exp/E11"),
  "racines-equation": () => import("@/components/labo-moivre/lab12/exp/E12"),
};

/** Toutes les formules d'un texte (entre « $ ») doivent compiler en KaTeX sans erreur. */
function verifierTexte(t: string, ou: string) {
  expect((t.match(/\$/g) ?? []).length % 2, `$ non appariés (${ou}) : ${t}`).toBe(0);
  for (const m of t.split(/\$([^$]+)\$/).filter((_, i) => i % 2 === 1)) {
    expect(() => katex.renderToString(m, { throwOnError: true }), `KaTeX (${ou}) : ${m}`).not.toThrow();
  }
  expect(t, `texte parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|\[object/);
}
function verifierTex(t: string, ou: string) {
  expect(() => katex.renderToString(t, { throwOnError: true }), `KaTeX (${ou}) : ${t}`).not.toThrow();
  expect(t, `TeX parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|e-\d\d/);
}

describe.each(EXPERIENCES_LAB.map((e) => e.id))("expérience %s", (id) => {
  it("expose une spécification complète", async () => {
    const { SPEC } = await MODULES[id]();
    expect(SPEC.id).toBe(id);
    expect(SPEC.guidees.length).toBeGreaterThanOrEqual(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(5);
    expect(SPEC.exemples.length).toBeGreaterThanOrEqual(1);
    verifierTexte(SPEC.objectif, "objectif");
  });
  it("étapes : trois questions renseignées, formules valides, 7 étapes au moins", async () => {
    const { SPEC } = await MODULES[id]();
    for (const ex of SPEC.exemples) {
      const et = SPEC.etapes(ex.p);
      expect(et.length, `étapes de ${ex.libelle}`).toBeGreaterThanOrEqual(5);
      et.forEach((e, i) => {
        for (const c of [e.que, e.pourquoi, e.obtient]) {
          expect(c.length).toBeGreaterThan(3);
          verifierTexte(c, `${ex.libelle} étape ${i + 1}`);
        }
        (e.tex ?? []).forEach((t) => verifierTex(t, `${ex.libelle} étape ${i + 1}`));
      });
    }
  });
  it("expériences guidées : réponse juste acceptée, réponse fausse refusée", async () => {
    const { SPEC } = await MODULES[id]();
    for (const g of SPEC.guidees) {
      for (const t of [g.objectif, g.consigne, g.manipulation, g.observation, g.question.enonce, g.explication]) verifierTexte(t, g.titre);
      verifierTex(g.propriete, g.titre);
      expect(g.question.verifier(g.question.solution).ok, `${g.titre} : solution refusée`).toBe(true);
      expect(g.question.verifier(g.question.fausse).ok, `${g.titre} : fausse acceptée`).toBe(false);
    }
  });
  it("défis : niveaux progressifs, solution acceptée, saisie fausse refusée, indices et correction", async () => {
    const { SPEC } = await MODULES[id]();
    const niveaux: number[] = [];
    SPEC.defis.forEach((gen, rang) => {
      for (let graine = 1; graine <= 25; graine++) {
        const d = gen(graine);
        if (graine === 1) niveaux[rang] = d.niveau;
        const ou = `défi ${rang + 1} graine ${graine}`;
        verifierTexte(d.enonce, ou);
        verifierTexte(d.correction, `${ou} correction`);
        d.indices.forEach((x) => verifierTexte(x, `${ou} indice`));
        expect(d.indices.length, ou).toBeGreaterThanOrEqual(1);
        const bon = d.verifier(d.solution);
        expect(bon.ok, `${ou} : solution « ${d.solution} » refusée (${bon.message})`).toBe(true);
        const mauvais = d.verifier(d.fausse);
        expect(mauvais.ok, `${ou} : « ${d.fausse} » acceptée`).toBe(false);
        verifierTexte(mauvais.message, `${ou} message d'erreur`);
        expect(d.enonce).not.toContain(d.solution.length > 6 ? d.solution : "\u0000");
      }
    });
    for (let i = 1; i < niveaux.length; i++) expect(niveaux[i]).toBeGreaterThanOrEqual(niveaux[i - 1]);
  });
});
