/** Outils de contrôle partagés par les tests des expériences 16, 17 et 18 (fichier d'aide, pas un test). */
import katex from "katex";
import { expect } from "vitest";
import { creerRng } from "@/lib/solutionsChimie/rng";
import type { Defi, ExperienceDef, Niveau } from "@/lib/solutionsChimie/types";

const L = "[\\p{L}]";
const mot = (m: string) => new RegExp(`(?<!${L})(?:${m})(?!${L})`, "iu");
export const INTERDITS: RegExp[] = [
  mot("évident\\w*|trivial\\w*|immédiat\\w*|clairement|directement|aussitôt|nous|vous"),
  /il est (clair|facile) de voir/i,
  mot("Brönsted|tampon\\w*|pOH|Ka|dilu\\w*|dilution|neutralisation|titrage|dosage|Kohlrausch|oxonium|potable"),
  /acide fort|base forte/i,
];
export const MOTIFS_ABSENTS = /NaN|Infinity|undefined/;

export function toutesLesChainesFixes<E>(def: ExperienceDef<E>): string[] {
  const s: string[] = [def.titre, def.resume, ...def.hypotheses];
  if (def.avertissement) s.push(def.avertissement);
  for (const e of def.etapes) s.push(e.titre, e.quoi, e.pourquoi, e.propriete, e.resultat);
  for (const g of def.guidees) {
    s.push(g.titre, g.situation, g.manipulation, g.prediction.question, ...g.prediction.choix, g.verification, g.explication, g.conclusion);
  }
  return s;
}
export function chainesDefi<E>(d: Defi<E>): string[] {
  const s = [d.titre, d.consigne, ...d.donnees, ...d.indices, d.correction];
  if (d.choix) s.push(...d.choix.options);
  if (d.nombre?.unite) s.push(d.nombre.unite);
  for (const t of d.erreursTypiques ?? []) s.push(t.message);
  return s;
}

export function controlerTextes(chaines: string[]) {
  for (const t of chaines) {
    expect(typeof t).toBe("string");
    expect(t.trim().length).toBeGreaterThan(0);
    expect((t.match(/(?<!\\)\$/g) ?? []).length % 2, `nombre impair de $ dans : ${t}`).toBe(0);
    expect(MOTIFS_ABSENTS.test(t), `motif interdit dans : ${t}`).toBe(false);
    for (const re of INTERDITS) expect(re.test(t), `mot interdit ${re} dans : ${t}`).toBe(false);
    expect(/\bmol\/L\b/.test(t), `mol/L dans : ${t}`).toBe(false);
  }
}
export function controlerKatex(chaines: string[]) {
  let total = 0;
  for (const t of chaines) {
    for (const m of t.matchAll(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g)) {
      total++;
      katex.renderToString(m[1], { throwOnError: true, strict: () => "ignore" });
    }
  }
  return total;
}

export const NIVEAUX: Niveau[] = ["decouverte", "application", "raisonnement"];
export function controlerStructure<E>(def: ExperienceDef<E>, num: number) {
  expect(def.num).toBe(num);
  expect(def.famille).toBe("mesures");
  expect(def.guidees).toHaveLength(3);
  expect(def.defis).toHaveLength(3);
  expect(def.defis.map((d) => d.niveau)).toEqual(NIVEAUX);
  def.guidees.forEach((g, k) => expect(g.id).toBe(`e${num}-g${k + 1}`));
  def.defis.forEach((d, k) => expect(d.id).toBe(`e${num}-d${k + 1}`));
  expect(def.etapes.length).toBeGreaterThanOrEqual(5);
  for (const e of def.etapes) for (const c of [e.titre, e.quoi, e.pourquoi, e.propriete, e.resultat]) expect(c.trim().length).toBeGreaterThan(0);
  for (const g of def.guidees) {
    for (const c of [g.titre, g.situation, g.manipulation, g.verification, g.explication, g.conclusion, g.prediction.question]) expect(c.trim().length).toBeGreaterThan(0);
    expect(g.prediction.choix.length).toBeGreaterThanOrEqual(2);
    expect(g.prediction.bonne).toBeGreaterThanOrEqual(0);
    expect(g.prediction.bonne).toBeLessThan(g.prediction.choix.length);
    const obs = g.observation({ ...def.defaut, ...g.depart });
    expect(obs.trim().length).toBeGreaterThan(0);
    expect(MOTIFS_ABSENTS.test(obs)).toBe(false);
  }
  expect(typeof def.avertissement).toBe("string");
  expect(def.hypotheses.length).toBeGreaterThan(0);
}

/** Tire le défi `k` pour 250 graines et applique `test` à chaque tirage ; contrôle générique inclus. */
export function pourChaqueGraine<E>(def: ExperienceDef<E>, k: number, test: (d: Defi<E>, graine: number) => void, graines = 250) {
  const gen = def.defis[k];
  for (let g = 1; g <= graines; g++) {
    const d = gen.tirer(creerRng(g));
    expect(d.niveau).toBe(gen.niveau);
    expect(d.id).toBe(gen.id);
    expect(d.indices.length).toBeGreaterThanOrEqual(2);
    expect(d.indices.length).toBeLessThanOrEqual(4);
    expect(d.correction.trim().length).toBeGreaterThan(0);
    controlerTextes(chainesDefi(d));
    test(d, g);
  }
}
export const lire = (txt: string) => Number(txt.replace(",", "."));
