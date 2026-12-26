import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import katex from "katex";

import { EXPERIENCES_B29, FAMILLES_B29, fichierB29, libelleNiveauDefi } from "@/lib/barycentre29/registre";
import type { ExperienceSpec29 } from "@/components/labo-barycentre/types29";
/* eslint-disable @typescript-eslint/no-explicit-any */
// Les modules d'expérience sont lourds à importer : délai large pour la suite complète.
vi.setConfig({ testTimeout: 120000 });

const CHEMIN = (n: number) => new URL(`../../components/labo-barycentre/exp/${fichierB29(n)}.tsx`, import.meta.url);
const PRESENTES = EXPERIENCES_B29.filter((e) => existsSync(CHEMIN(e.numero)) && !readFileSync(CHEMIN(e.numero), "utf-8").startsWith("// STUB"));
const charger = (n: number) => import(`../../components/labo-barycentre/exp/${fichierB29(n)}.tsx`) as Promise<{ SPEC: ExperienceSpec29<any> }>;

function verifierTexte(t: string, ou: string) {
  expect((t.match(/\$/g) ?? []).length % 2, `$ non appariés (${ou}) : ${t}`).toBe(0);
  for (const m of t.split(/\$([^$]+)\$/).filter((_, i) => i % 2 === 1)) {
    expect(() => katex.renderToString(m, { throwOnError: true }), `KaTeX (${ou}) : ${m}`).not.toThrow();
  }
  expect(t, `texte parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|\[object/);
  expect(t, `mot interdit (${ou}) : ${t}`).not.toMatch(/évident|trivial|imméd|clairement|directement|il est facile de voir|il est clair que|aussitôt|\bnous\b|\bvous\b|\\operatorname/i);
  expect(t, `double signe (${ou}) : ${t}`).not.toMatch(/--|\+-|-\+/);
}
function verifierTex(t: string, ou: string) {
  expect(() => katex.renderToString(t, { throwOnError: true }), `KaTeX (${ou}) : ${t}`).not.toThrow();
  expect(t, `TeX parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|e-\d\d/);
}
function verifierHtml(html: string, ou: string) {
  expect(html, `rendu parasite (${ou})`).not.toMatch(/NaN|undefined|Infinity|\[object|katex-error/);
}

describe("laboratoire Barycentre de n points : ensemble", () => {
  it("18 expériences, 5 familles, matrice complète", () => {
    expect(EXPERIENCES_B29).toHaveLength(18);
    expect(FAMILLES_B29).toHaveLength(5);
    expect(new Set(EXPERIENCES_B29.map((e) => e.famille)).size).toBe(5);
    expect(new Set(EXPERIENCES_B29.map((e) => e.id)).size).toBe(18);
    for (const e of EXPERIENCES_B29) {
      expect(e.competences.length, e.id).toBeGreaterThan(0);
      expect(e.cours.length, e.id).toBeGreaterThan(0);
      expect(e.demos.length, e.id).toBeGreaterThan(0);
      expect(e.exercices.length, e.id).toBeGreaterThan(0);
      e.competences.forEach((c) => expect(c >= 1 && c <= 8).toBe(true));
      e.cours.forEach((c) => expect(c >= 1 && c <= 18).toBe(true));
      e.demos.forEach((c) => expect(c >= 1 && c <= 25).toBe(true));
      e.exercices.forEach((c) => expect(c >= 1 && c <= 30).toBe(true));
    }
    // Les huit compétences sont toutes couvertes.
    const couv = new Set(EXPERIENCES_B29.flatMap((e) => [...e.competences]));
    for (let c = 1; c <= 8; c++) expect(couv.has(c as 1), `compétence ${c}`).toBe(true);
  });
  it("les 18 modules d'expérience existent (recette finale)", () => {
    expect(PRESENTES.length, `modules présents : ${PRESENTES.map((e) => e.numero).join(",")}`).toBe(18);
  });
  it("au moins 54 défis et 54 activités guidées", async () => {
    let defis = 0;
    let guidees = 0;
    for (const e of PRESENTES) {
      const { SPEC } = await charger(e.numero);
      defis += SPEC.defis.length;
      guidees += SPEC.guidees.length;
    }
    if (PRESENTES.length === 18) {
      expect(defis).toBeGreaterThanOrEqual(54);
      expect(guidees).toBeGreaterThanOrEqual(54);
    }
  });
});

describe.each(PRESENTES.map((e) => [e.numero, e.id] as const))("expérience %i (%s)", (numero, id) => {
  it("spécification complète (quatre modes)", async () => {
    const { SPEC } = await charger(numero);
    expect(SPEC.id).toBe(id);
    expect(SPEC.guidees.length).toBeGreaterThanOrEqual(3);
    expect(SPEC.defis.length).toBeGreaterThanOrEqual(3);
    expect(SPEC.exemples.length).toBeGreaterThanOrEqual(3);
    verifierTexte(SPEC.objectif, "objectif");
    const d = SPEC.decouvrir;
    for (const t of [d.notion, d.situation, d.conclusion, ...d.observer]) verifierTexte(t, "comprendre");
    expect(d.observer.length).toBeGreaterThanOrEqual(2);
  });
  it("étapes : au moins 5, quatre questions renseignées, formules valides", async () => {
    const { SPEC } = await charger(numero);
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
  it("activités guidées : sept temps, prédiction juste acceptée, fausse refusée", async () => {
    const { SPEC } = await charger(numero);
    for (const g of SPEC.guidees) {
      for (const t of [g.titre, g.situation, g.manipulation, g.observation, g.prediction.enonce, g.explication, g.conclusion]) verifierTexte(t, g.titre);
      expect(g.prediction.verifier(g.prediction.solution).ok, `${g.titre} : solution refusée`).toBe(true);
      const mauvais = g.prediction.verifier(g.prediction.fausse);
      expect(mauvais.ok, `${g.titre} : fausse acceptée`).toBe(false);
      verifierTexte(mauvais.message, `${g.titre} message d'erreur`);
    }
  });
  it("défis : trois niveaux, solution acceptée, saisie fausse refusée, indices et correction (25 tirages)", async () => {
    const { SPEC } = await charger(numero);
    const niveaux = new Set<string>();
    SPEC.defis.forEach((gen, rang) => {
      for (let graine = 1; graine <= 25; graine++) {
        const d = gen(graine);
        const ou = `défi ${rang + 1} graine ${graine}`;
        if (graine === 1) niveaux.add(libelleNiveauDefi(d.niveau));
        verifierTexte(d.enonce, ou);
        verifierTexte(d.correction, `${ou} correction`);
        d.indices.forEach((x) => verifierTexte(x, `${ou} indice`));
        expect(d.indices.length, ou).toBeGreaterThanOrEqual(2);
        if (d.manip) {
          verifierTexte(d.manip.consigne, `${ou} consigne`);
          const bon = d.manip.verifier(d.manip.solutionP);
          expect(bon.ok, `${ou} : manipulation juste refusée (${bon.message})`).toBe(true);
          const mauvais = d.manip.verifier(d.manip.fausseP);
          expect(mauvais.ok, `${ou} : manipulation fausse acceptée`).toBe(false);
          verifierTexte(mauvais.message, `${ou} message d'erreur`);
        } else {
          const bon = d.verifier(d.solution);
          expect(bon.ok, `${ou} : solution « ${d.solution} » refusée (${bon.message})`).toBe(true);
          const mauvais = d.verifier(d.fausse);
          expect(mauvais.ok, `${ou} : « ${d.fausse} » acceptée`).toBe(false);
          verifierTexte(mauvais.message, `${ou} message d'erreur`);
          // La correction ne contient pas de réponse tapée à l'avance dans l'énoncé.
          expect(d.enonce.includes(d.solution) && d.solution.length > 3, `${ou} : l'énoncé contient la solution`).toBe(false);
        }
      }
    });
    expect([...niveaux].sort(), "les trois niveaux (Découverte, Application, Raisonnement)").toEqual(["Application", "Découverte", "Raisonnement"]);
  });
  it("rendu serveur : figure, commandes et lecture pour chaque configuration et chaque étape, sans NaN ni erreur", async () => {
    const { SPEC } = await charger(numero);
    const configs = [...SPEC.exemples.map((e) => e.p), SPEC.defaut, ...SPEC.guidees.map((g) => g.preset)];
    for (const p of configs) {
      verifierHtml(renderToStaticMarkup(createElement(SPEC.Vue, { p, setP: () => {}, etape: null })), "vue libre");
      verifierHtml(renderToStaticMarkup(createElement(SPEC.Controles, { p, setP: () => {} })), "contrôles");
      verifierHtml(renderToStaticMarkup(createElement(SPEC.Lecture, { p })), "lecture");
      const total = SPEC.etapes(p).length;
      for (let e = 0; e <= total; e++) verifierHtml(renderToStaticMarkup(createElement(SPEC.Vue, { p, setP: () => {}, etape: e })), `vue étape ${e}`);
    }
  });
});
