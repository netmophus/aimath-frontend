/** Contrôles communs aux tests des 18 expériences du laboratoire HCl/NaOH (structure, textes, KaTeX, défis). Ce fichier n'est pas un test. */
import katex from "katex";
import { expect, vi } from "vitest";

vi.setConfig({ testTimeout: 90000 });

import { creerRng } from "@/lib/solutionsChimie/rng";
import type { Defi, ExperienceDef } from "@/lib/solutionsChimie/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Def = ExperienceDef<any>;

export const MOTS_INTERDITS = /évident|trivial|immédiat|clairement|directement|aussitôt|il est clair|il est facile de voir|\bnous\b|\bvous\b/i;
export const HORS_PROGRAMME = /\bKa\b|\bpKa\b|pOH|tampon|neutralisation|titrage|dosage|équivalence|nivellement|prédominance|acide faible|base faible|oxonium|mol\/L|g\/L|HO⁻|\\simeq/i;
export const MAUVAIS_NOMBRES = /\bNaN\b|Infinity|undefined|\[object/;

export function verifierTexte(t: string, contexte: string) {
  expect(typeof t, contexte).toBe("string");
  expect(t.trim().length, `${contexte} : texte vide`).toBeGreaterThan(0);
  expect((t.match(/\$/g) ?? []).length % 2, `${contexte} : nombre impair de $ dans « ${t.slice(0, 80)} »`).toBe(0);
  expect(MOTS_INTERDITS.test(t), `${contexte} : mot interdit dans « ${t.slice(0, 80)} »`).toBe(false);
  expect(HORS_PROGRAMME.test(t), `${contexte} : mot hors programme dans « ${t.slice(0, 80)} »`).toBe(false);
  expect(MAUVAIS_NOMBRES.test(t), `${contexte} : NaN/undefined dans « ${t.slice(0, 80)} »`).toBe(false);
  t.split("$").forEach((m, i) => {
    if (i % 2 === 1) {
      try {
        katex.renderToString(m, { throwOnError: true, strict: () => "ignore" });
      } catch (err) {
        throw new Error(`${contexte} : formule KaTeX invalide « ${m} » (${String((err as Error).message).slice(0, 80)})`);
      }
    }
  });
}

/** Textes statiques de l'expérience (résumé, hypothèses, avertissement, étapes, guidées). */
export function verifierStructure(def: Def, numero: number) {
  expect(def.num).toBe(numero);
  verifierTexte(def.titre, "titre");
  verifierTexte(def.resume, "résumé");
  def.hypotheses.forEach((h, k) => verifierTexte(h, `hypothèse ${k}`));
  if (def.avertissement) verifierTexte(def.avertissement, "avertissement");

  expect(def.etapes.length).toBeGreaterThanOrEqual(6);
  def.etapes.forEach((et, k) => {
    for (const cle of ["titre", "quoi", "pourquoi", "propriete", "resultat"] as const) verifierTexte(et[cle], `étape ${k + 1} ${cle}`);
    expect(et.etat).toBeTruthy();
  });

  expect(def.guidees.length).toBeGreaterThanOrEqual(3);
  def.guidees.forEach((g, k) => {
    expect(g.id).toBe(`e${String(numero).padStart(2, "0")}-g${k + 1}`);
    for (const cle of ["titre", "situation", "manipulation", "verification", "explication", "conclusion"] as const) verifierTexte(g[cle], `guidée ${k + 1} ${cle}`);
    verifierTexte(g.prediction.question, `guidée ${k + 1} question`);
    expect(g.prediction.choix.length).toBeGreaterThanOrEqual(2);
    g.prediction.choix.forEach((c, j) => verifierTexte(c, `guidée ${k + 1} choix ${j}`));
    expect(g.prediction.bonne).toBeGreaterThanOrEqual(0);
    expect(g.prediction.bonne).toBeLessThan(g.prediction.choix.length);
    const depart = { ...def.defaut, ...g.depart };
    verifierTexte(g.observation(def.defaut), `guidée ${k + 1} observation(defaut)`);
    verifierTexte(g.observation(depart), `guidée ${k + 1} observation(depart)`);
    expect(typeof g.manipulee).toBe("function");
  });
  expect(def.defis.length).toBeGreaterThanOrEqual(4);
  for (const n of ["decouverte", "application", "raisonnement"]) expect(def.defis.some((d) => d.niveau === n), `niveau ${n}`).toBe(true);
  expect(new Set(def.defis.map((d) => d.id)).size).toBe(def.defis.length);
  def.defis.forEach((d, k) => expect(d.id).toBe(`e${String(numero).padStart(2, "0")}-d${k + 1}`));
  expect(def.objectifs.length).toBeGreaterThan(0);
  (def.exemples ?? []).forEach((x, k) => verifierTexte(x.titre, `exemple ${k + 1}`));
}

/** Parcourt N graines : textes valides, niveau conforme, indices, correction ; appelle `controleDefi` pour la vérification des réponses. */
export function parcourirDefis(def: Def, controleDefi: (d: Defi<unknown>, rang: number, graine: number) => void, graines = 120) {
  def.defis.forEach((gen, rang) => {
    for (let g = 1; g <= graines; g++) {
      const d: Defi<unknown> = gen.tirer(creerRng(g * 7919 + rang));
      const ctx = `défi ${rang + 1} graine ${g}`;
      expect(d.niveau, ctx).toBe(gen.niveau);
      expect(d.id, ctx).toBe(gen.id);
      verifierTexte(d.titre, `${ctx} titre`);
      verifierTexte(d.consigne, `${ctx} consigne`);
      d.donnees.forEach((x, k) => verifierTexte(x, `${ctx} donnée ${k}`));
      expect(d.indices.length, ctx).toBeGreaterThanOrEqual(2);
      expect(d.indices.length, ctx).toBeLessThanOrEqual(4);
      d.indices.forEach((x, k) => verifierTexte(x, `${ctx} indice ${k}`));
      verifierTexte(d.correction, `${ctx} correction`);
      d.erreursTypiques?.forEach((x, k) => verifierTexte(x.message, `${ctx} erreur typique ${k}`));
      if (d.saisie === "nombre") {
        expect(Number.isFinite(d.nombre?.attendu), ctx).toBe(true);
      } else if (d.saisie === "choix") {
        expect(d.choix, ctx).toBeTruthy();
        d.choix!.options.forEach((o, k) => verifierTexte(o, `${ctx} option ${k}`));
        expect(new Set(d.choix!.options).size, `${ctx} options distinctes`).toBe(d.choix!.options.length);
      } else {
        expect(d.etat, ctx).toBeTruthy();
      }
      controleDefi(d, rang, g);
    }
  });
}
