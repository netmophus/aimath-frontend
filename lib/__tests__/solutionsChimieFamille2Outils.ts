/** Outils communs aux tests des expériences 6 à 9 (laboratoire « Solutions aqueuses »). Ce fichier n'est pas un test. */
import { expect } from "vitest";
import katex from "katex";

import type { Defi, ExperienceDef } from "@/lib/solutionsChimie/types";
import { creerRng } from "@/lib/solutionsChimie/rng";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Def = ExperienceDef<any>;

/** « NaN » isolé (et non le début de NaNO₃), undefined, Infinity. */
export const REG_NAN = /(?<![A-Za-z])NaN(?![A-Za-z])|undefined|Infinity/;
const INTERDITS = [
  /(?<![\p{L}])(évident|trivial|immédiat|clairement|directement|aussitôt)/iu,
  /(?<![\p{L}])(nous|vous)(?![\p{L}])/iu,
  /il est (clair|facile)/i,
];
const HORS_PROGRAMME = [/Brönsted/i, /tampon/i, /pOH/, /(?<![\p{L}])Ka(?![\p{L}])/u, /dilu/i, /neutralisation/i, /titrage/i, /dosage/i, /Kohlrausch/i, /oxonium/i, /acide fort/i, /base forte/i];

/** Nombre lu dans un texte KaTeX : « 0{,}25 » donne 0,25. */
export const nb = (s: string): number => Number(s.replace(/\{,\}/g, ".").replace(",", "."));

/** Toutes les chaînes d'un objet (récursif). */
export function chaines(x: unknown, sortie: string[] = []): string[] {
  if (typeof x === "string") sortie.push(x);
  else if (Array.isArray(x)) x.forEach((v) => chaines(v, sortie));
  else if (x && typeof x === "object") Object.values(x as Record<string, unknown>).forEach((v) => chaines(v, sortie));
  return sortie;
}

export function defisTires(def: Def, nbGraines = 200): Array<{ gen: Def["defis"][number]; d: Defi<unknown>; graine: number }> {
  const L: Array<{ gen: Def["defis"][number]; d: Defi<unknown>; graine: number }> = [];
  for (const gen of def.defis) for (let g = 1; g <= nbGraines; g++) L.push({ gen, d: gen.tirer(creerRng(g)), graine: g });
  return L;
}

/** Vérifie les textes : paire de `$`, mots interdits, hors programme, NaN/undefined, formules KaTeX compilables. */
export function verifierTextes(textes: string[]): void {
  const vus = new Set<string>();
  for (const t of textes) {
    if (vus.has(t)) continue;
    vus.add(t);
    expect(t, `NaN/undefined dans : ${t}`).not.toMatch(REG_NAN);
    expect(((t.match(/(?<!\\)\$/g) ?? []).length) % 2, `nombre impair de $ dans : ${t}`).toBe(0);
    for (const r of INTERDITS) expect(t, `mot interdit dans : ${t}`).not.toMatch(r);
    for (const r of HORS_PROGRAMME) expect(t, `hors programme dans : ${t}`).not.toMatch(r);
    for (const m of t.matchAll(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g)) {
      expect(() => katex.renderToString(m[1], { throwOnError: true, strict: () => "ignore" }), `KaTeX : ${m[1]}`).not.toThrow();
    }
  }
}

/** Contrôles structurels communs (b), (d) et textes statiques. */
export function verifierStructure(def: Def, num: number): void {
  expect(def.num).toBe(num);
  expect(def.famille).toBe("concentrations");
  expect(def.etapes.length).toBeGreaterThanOrEqual(5);
  for (const et of def.etapes) {
    for (const k of ["titre", "quoi", "pourquoi", "propriete", "resultat"] as const) expect(et[k].trim().length, `${k} vide`).toBeGreaterThan(0);
    expect(et.etat).toBeTruthy();
  }
  expect(def.guidees).toHaveLength(3);
  def.guidees.forEach((g: Def["guidees"][number], k: number) => {
    expect(g.id).toBe(`e0${num}-g${k + 1}`);
    for (const c of ["titre", "situation", "manipulation", "verification", "explication", "conclusion"] as const) expect(g[c].trim().length).toBeGreaterThan(0);
    expect(g.prediction.question.length).toBeGreaterThan(0);
    expect(g.prediction.choix.length).toBeGreaterThanOrEqual(2);
    expect(g.prediction.bonne).toBeGreaterThanOrEqual(0);
    expect(g.prediction.bonne).toBeLessThan(g.prediction.choix.length);
    for (const e of [def.defaut, { ...def.defaut, ...g.depart }]) {
      const o = g.observation(e);
      expect(o.length).toBeGreaterThan(5);
      expect(o).not.toMatch(REG_NAN);
    }
    // La manipulation demandée n'est pas déjà réalisée au départ.
    expect(g.manipulee?.({ ...def.defaut, ...g.depart }), "manipulation déjà faite au départ").toBe(false);
  });
  expect(def.defis).toHaveLength(3);
  expect(def.defis.map((g: Def["defis"][number]) => g.niveau).sort()).toEqual(["application", "decouverte", "raisonnement"]);
  def.defis.forEach((g: Def["defis"][number], k: number) => expect(g.id).toBe(`e0${num}-d${k + 1}`));
  verifierTextes(chaines([def.titre, def.resume, def.hypotheses, def.avertissement, def.etapes.map((e: Def["etapes"][number]) => [e.titre, e.quoi, e.pourquoi, e.propriete, e.resultat]),
    def.guidees.map((g: Def["guidees"][number]) => [g.titre, g.situation, g.manipulation, g.prediction.question, g.prediction.choix, g.verification, g.explication, g.conclusion, g.observation(def.defaut), g.observation({ ...def.defaut, ...g.depart })])]));
}

/** Contrôles communs sur 200 graines pour chaque défi. */
export function verifierDefisCommuns(def: Def): void {
  const tous = defisTires(def);
  const textes: string[] = [];
  for (const { gen, d } of tous) {
    expect(d.niveau).toBe(gen.niveau);
    expect(d.id).toBe(gen.id);
    expect(d.indices.length).toBeGreaterThanOrEqual(2);
    expect(d.indices.length).toBeLessThanOrEqual(4);
    expect(d.correction.trim().length).toBeGreaterThan(0);
    expect(d.donnees.length).toBeGreaterThan(0);
    expect(d.consigne.length).toBeGreaterThan(0);
    textes.push(d.titre, d.consigne, ...d.donnees, ...d.indices, d.correction, ...(d.choix?.options ?? []), d.nombre?.unite ?? "", ...(d.erreursTypiques ?? []).map((x) => x.message), d.etat?.consigneCommande ?? "");
    if (d.saisie === "nombre") {
      expect(d.nombre).toBeTruthy();
      expect(Number.isFinite(d.nombre!.attendu)).toBe(true);
      expect(d.nombre!.attendu).toBeGreaterThan(0);
    }
    if (d.saisie === "choix") {
      expect(d.choix!.bonne).toBeGreaterThanOrEqual(0);
      expect(d.choix!.bonne).toBeLessThan(d.choix!.options.length);
      expect(new Set(d.choix!.options).size).toBe(d.choix!.options.length);
    }
  }
  verifierTextes(textes);
}

/** Écrit un nombre comme le ferait un élève (virgule). */
export const saisieFr = (x: number) => String(Number(x.toPrecision(8))).replace(".", ",");
