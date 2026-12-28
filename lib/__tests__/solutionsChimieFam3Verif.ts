/** Contrôles communs aux tests des expériences 10 à 12 (famille « Autoprotolyse et produit ionique »). Fichier d'aide, pas un test. */
import katex from "katex";
import { expect } from "vitest";

import type { Defi, ExperienceDef } from "@/lib/solutionsChimie/types";
import { creerRng } from "@/lib/solutionsChimie/rng";

const INTERDITS = /évident|trivial|immédiat|clairement|directement|aussitôt|\bnous\b|\bvous\b|il est clair|il est facile de voir/i;
const HORS_PROGRAMME = /Brönsted|Bronsted|tampon|pOH|\bKa\b|dilu|neutralisation|titrage|dosage|Kohlrausch|oxonium|acide fort|base forte/i;

/** Vérifie un lot de chaînes : parité des $, mots interdits, hors programme, NaN/undefined/Infinity, compilation KaTeX. */
const DEJA = new Set<string>();
export function verifierTextes(textes: string[], etiquette = ""): number {
  let formules = 0;
  for (const t of textes) {
    expect(typeof t, `${etiquette} type`).toBe("string");
    const nb = (t.match(/\$/g) ?? []).length;
    expect(nb % 2, `${etiquette} nombre de $ impair : ${t}`).toBe(0);
    expect(t, `${etiquette} mot interdit`).not.toMatch(INTERDITS);
    expect(t, `${etiquette} hors programme`).not.toMatch(HORS_PROGRAMME);
    expect(t, `${etiquette} NaN/undefined`).not.toMatch(/NaN|undefined|Infinity|\[object/);
    t.split("$").forEach((m, i) => {
      if (i % 2 === 1) {
        formules++;
        if (DEJA.has(m)) return;
        DEJA.add(m);
        expect(() => katex.renderToString(m, { throwOnError: true, strict: "ignore" }), `${etiquette} KaTeX : ${m}`).not.toThrow();
      }
    });
  }
  return formules;
}

/** Chaînes statiques d'une expérience (hors défis) ; les observations sont évaluées à l'état par défaut et à l'état de départ. */
export function textesStatiques<E>(def: ExperienceDef<E>): string[] {
  const l: string[] = [def.titre, def.resume, ...def.hypotheses];
  if (def.avertissement) l.push(def.avertissement);
  for (const et of def.etapes) l.push(et.titre, et.quoi, et.pourquoi, et.propriete, et.resultat);
  for (const g of def.guidees) {
    l.push(g.titre, g.situation, g.manipulation, g.prediction.question, ...g.prediction.choix, g.verification, g.explication, g.conclusion);
    l.push(g.observation(def.defaut), g.observation({ ...def.defaut, ...g.depart }));
  }
  return l;
}

/** Chaînes d'un défi instancié. */
export function textesDefi<E>(d: Defi<E>): string[] {
  const l = [d.titre, d.consigne, ...d.donnees, ...d.indices, d.correction];
  if (d.choix) l.push(...d.choix.options);
  if (d.nombre) l.push(d.nombre.unite ?? "", d.nombre.invite ?? "");
  for (const t of d.erreursTypiques ?? []) l.push(t.message);
  if (d.etat?.consigneCommande) l.push(d.etat.consigneCommande);
  return l;
}

/** Contrôles structurels communs (3 guidées, étapes, 3 défis de niveaux distincts) + parcours de 200 graines. */
export function controlesCommuns<E>(def: ExperienceDef<E>, num: number, parDefi?: (d: Defi<E>, indexDefi: number, graine: number) => void) {
  expect(def.num).toBe(num);
  expect(def.famille).toBe("autoprotolyse");
  expect(def.etapes.length).toBeGreaterThanOrEqual(5);
  for (const et of def.etapes) for (const c of [et.titre, et.quoi, et.pourquoi, et.propriete, et.resultat]) expect(c.trim().length).toBeGreaterThan(0);
  expect(def.guidees).toHaveLength(3);
  def.guidees.forEach((g, k) => {
    expect(g.id).toBe(`e${num}-g${k + 1}`);
    for (const c of [g.titre, g.situation, g.manipulation, g.prediction.question, g.verification, g.explication, g.conclusion]) expect(c.trim().length).toBeGreaterThan(0);
    expect(g.prediction.choix.length).toBeGreaterThanOrEqual(2);
    expect(g.prediction.bonne).toBeGreaterThanOrEqual(0);
    expect(g.prediction.bonne).toBeLessThan(g.prediction.choix.length);
    expect(g.observation({ ...def.defaut, ...g.depart }).trim().length).toBeGreaterThan(0);
    expect(g.observation(def.defaut).trim().length).toBeGreaterThan(0);
  });
  expect(def.defis).toHaveLength(3);
  expect(def.defis.map((g) => g.niveau).sort()).toEqual(["application", "decouverte", "raisonnement"]);
  verifierTextes(textesStatiques(def), `Exp${num}`);
  def.defis.forEach((g, i) => {
    expect(g.id).toBe(`e${num}-d${i + 1}`);
    for (let graine = 1; graine <= 200; graine++) {
      const d = g.tirer(creerRng(graine));
      expect(d.niveau).toBe(g.niveau);
      expect(d.indices.length).toBeGreaterThanOrEqual(2);
      expect(d.indices.length).toBeLessThanOrEqual(4);
      expect(d.correction.trim().length).toBeGreaterThan(0);
      verifierTextes(textesDefi(d), `Exp${num} défi ${i + 1} graine ${graine}`);
      if (d.saisie === "nombre") expect(Number.isFinite(d.nombre!.attendu)).toBe(true);
      parDefi?.(d, i, graine);
    }
  });
}
