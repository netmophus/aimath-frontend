import { describe, expect, it, vi } from "vitest";
import katex from "katex";

import { EXPERIENCES_R16 } from "@/lib/resolution16/registre";
/* eslint-disable @typescript-eslint/no-explicit-any */
// Les 16 modules d'expérience sont lourds à importer : délai large pour la suite complète exécutée en parallèle.
vi.setConfig({ testTimeout: 60000 });
import type { ExperienceSpec } from "@/components/labo-moivre/lab12/types";

// Chaque expérience exporte sa spécification (SPEC) ; les modules sont importés tels quels.
const MODULES: Record<string, () => Promise<{ SPEC: ExperienceSpec<any> }>> = Object.fromEntries(
  EXPERIENCES_R16.map((e) => [e.id, () => import(`../../components/labo-resolution/exp/E${String(e.numero).padStart(2, "0")}.tsx`)]),
);

/** Toutes les formules d'un texte (entre « $ ») doivent compiler en KaTeX sans erreur. */
function verifierTexte(t: string, ou: string) {
  expect((t.match(/\$/g) ?? []).length % 2, `$ non appariés (${ou}) : ${t}`).toBe(0);
  for (const m of t.split(/\$([^$]+)\$/).filter((_, i) => i % 2 === 1)) {
    expect(() => katex.renderToString(m, { throwOnError: true }), `KaTeX (${ou}) : ${m}`).not.toThrow();
  }
  expect(t, `texte parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|\[object/);
  verifierCharte(t, ou);
}
/** Charte FAHIMTA : mots interdits, tutoiement, doubles signes mal écrits. */
function verifierCharte(t: string, ou: string) {
  expect(t, `mot interdit (${ou}) : ${t}`).not.toMatch(/évident|trivial|imméd|clairement|directement|il est facile de voir|il est clair que|aussitôt|\bnous\b|\bvous\b|\\operatorname/i);
  expect(t, `double signe (${ou}) : ${t}`).not.toMatch(/--|\+-|-\+/);
}
function verifierTex(t: string, ou: string) {
  expect(() => katex.renderToString(t, { throwOnError: true }), `KaTeX (${ou}) : ${t}`).not.toThrow();
  expect(t, `TeX parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|e-\d\d/);
}

describe("laboratoire Résoudre dans ℂ : ensemble", () => {
  it("16 expériences, 4 familles, objectifs officiels renseignés", () => {
    expect(EXPERIENCES_R16).toHaveLength(16);
    expect(new Set(EXPERIENCES_R16.map((e) => e.famille)).size).toBe(4);
    for (const e of EXPERIENCES_R16) expect(["O1", "O2", "O1 et O2"]).toContain(e.objectif);
  });
  it("au moins 48 défis, 3 au minimum par expérience", async () => {
    let total = 0;
    for (const e of EXPERIENCES_R16) {
      const { SPEC } = await MODULES[e.id]();
      expect(SPEC.defis.length, e.id).toBeGreaterThanOrEqual(3);
      total += SPEC.defis.length;
    }
    expect(total).toBeGreaterThanOrEqual(48);
  });
});

describe.each(EXPERIENCES_R16.map((e) => e.id))("expérience %s", (id) => {
  it("expose une spécification complète (quatre modes)", async () => {
    const { SPEC } = await MODULES[id]();
    expect(SPEC.id).toBe(id);
    expect(SPEC.guidees.length).toBeGreaterThanOrEqual(1);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
    expect(SPEC.exemples.length).toBeGreaterThanOrEqual(2);
    verifierTexte(SPEC.objectif, "objectif");
    expect(SPEC.decouvrir, "mode Découvrir").toBeDefined();
    const d = SPEC.decouvrir!;
    for (const t of [d.notion, d.situation, d.conclusion, ...d.observer]) verifierTexte(t, "découvrir");
    expect(d.observer.length).toBeGreaterThanOrEqual(2);
  });
  it("étapes : trois questions renseignées, formules valides, 5 étapes au moins", async () => {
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
      }
    });
    for (let i = 1; i < niveaux.length; i++) expect(niveaux[i]).toBeGreaterThanOrEqual(niveaux[i - 1]);
  });
});
