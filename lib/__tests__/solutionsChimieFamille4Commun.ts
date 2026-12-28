/** Aide de test partagée par les expériences 13 à 15 (pas un fichier de test). */
import { expect } from "vitest";
import katex from "katex";
import type { Defi, ExperienceDef } from "@/lib/solutionsChimie/types";
import { creerRng } from "@/lib/solutionsChimie/rng";

export const INTERDITS = /(évident|trivial|immédiat|clairement|directement|il est (clair|facile)|aussitôt|\bnous\b|\bvous\b|Brönsted|tampon|pOH|\bKa\b|\bpKa\b|dilu|neutralisation|titrage|dosage|Kohlrausch|oxonium|acide fort|base forte|NaN|Infinity|undefined)/i;

export function chaines(x: unknown, out: string[] = []): string[] {
  if (typeof x === "string") out.push(x);
  else if (Array.isArray(x)) x.forEach((y) => chaines(y, out));
  else if (x && typeof x === "object") Object.values(x as object).forEach((y) => chaines(y, out));
  return out;
}

export function controleTextes(textes: string[]) {
  for (const t of textes) {
    expect((t.match(/(?<!\\)\$/g) ?? []).length % 2, `$ impairs : ${t.slice(0, 80)}`).toBe(0);
    expect(t, `mot interdit : ${t.slice(0, 80)}`).not.toMatch(INTERDITS);
    const segs = [...t.matchAll(/(?<!\\)\$([^$]+?)(?<!\\)\$/g)].map((m) => m[1]);
    for (const s of segs) {
      expect(() => katex.renderToString(s, { throwOnError: true, strict: "ignore" }), `KaTeX : ${s}`).not.toThrow();
    }
  }
}

export function controleGeneral<E>(def: ExperienceDef<E>, graines = 200): Array<Defi<E>> {
  expect(def.etapes.length).toBeGreaterThanOrEqual(5);
  for (const et of def.etapes) for (const c of [et.titre, et.quoi, et.pourquoi, et.propriete, et.resultat]) expect(c.trim().length).toBeGreaterThan(0);
  expect(def.guidees).toHaveLength(3);
  for (const g of def.guidees) {
    for (const c of [g.situation, g.manipulation, g.verification, g.explication, g.conclusion, g.prediction.question]) expect(c.trim().length).toBeGreaterThan(0);
    expect(g.prediction.bonne).toBeGreaterThanOrEqual(0);
    expect(g.prediction.bonne).toBeLessThan(g.prediction.choix.length);
    expect(g.observation({ ...def.defaut, ...g.depart }).trim().length).toBeGreaterThan(0);
  }
  expect(def.defis.map((d) => d.niveau).sort()).toEqual(["application", "decouverte", "raisonnement"]);
  const tous: Array<Defi<E>> = [];
  for (const gen of def.defis) {
    for (let g = 1; g <= graines; g++) {
      const d = gen.tirer(creerRng(g));
      expect(d.niveau).toBe(gen.niveau);
      expect(d.indices.length).toBeGreaterThanOrEqual(2);
      expect(d.correction.trim().length).toBeGreaterThan(0);
      tous.push(d);
    }
  }
  const textes = [...chaines({ ...def, Scene: 0, Controles: 0 }), ...tous.slice(0, 600).flatMap((d) => chaines(d)),
    ...def.guidees.map((g) => g.observation({ ...def.defaut, ...g.depart })), def.guidees.map((g) => g.observation(def.defaut)).join(" ")];
  controleTextes([...new Set(textes)]);
  return tous;
}
