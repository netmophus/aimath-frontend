/**
 * Logique pure de l'expérience « PGCD et PPCM par facteurs premiers » (aucun React).
 * a et b sont des entiers de 2 à 99999 ; les produits restent très en dessous de 2^53.
 */

import { creerAlea } from "./alea";
import { lireEntier } from "@/lib/arithmetique";

export const F_MIN = 2;
export const F_MAX = 99999;

export type LectureF = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante d'un entier de 2 à 99999. */
export function lireNombreF(texte: string): LectureF {
  const l = lireEntier(texte.replace(/[\s  ]/g, ""), 12);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (v < F_MIN || v > F_MAX) return { ok: false, erreur: `Choisis un entier entre ${F_MIN} et ${F_MAX}.` };
  return { ok: true, valeur: v };
}

export interface Facteur {
  p: number;
  e: number;
}

/** Décomposition en facteurs premiers (n ≥ 2), premiers croissants. */
export function decomposer(n: number): Facteur[] {
  const r: Facteur[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e > 0) r.push({ p, e });
  }
  if (m > 1) r.push({ p: m, e: 1 });
  return r;
}

export const valeurDe = (f: readonly Facteur[]): number => f.reduce((s, x) => s * x.p ** x.e, 1);

export const exposantDe = (f: readonly Facteur[], p: number): number => f.find((x) => x.p === p)?.e ?? 0;

/** Écriture KaTeX : 2^{3}\times 3^{2}\times 5 (exposant 1 omis ; "1" si vide). */
export function texDecomposition(f: readonly Facteur[]): string {
  if (f.length === 0) return "1";
  return f.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^{${x.e}}`)).join("\\times ");
}

export interface LigneComparaison {
  p: number;
  ea: number;
  eb: number;
  min: number;
  max: number;
}

export interface AnalyseFacteurs {
  a: number;
  b: number;
  fa: Facteur[];
  fb: Facteur[];
  lignes: LigneComparaison[];
  pgcd: number;
  ppcm: number;
  /** PGCD × PPCM = a × b */
  verifie: boolean;
}

export function analyser(a: number, b: number): AnalyseFacteurs {
  const fa = decomposer(a);
  const fb = decomposer(b);
  const premiers = [...new Set([...fa.map((x) => x.p), ...fb.map((x) => x.p)])].sort((x, y) => x - y);
  const lignes = premiers.map((p) => {
    const ea = exposantDe(fa, p);
    const eb = exposantDe(fb, p);
    return { p, ea, eb, min: Math.min(ea, eb), max: Math.max(ea, eb) };
  });
  const pgcd = lignes.reduce((s, l) => s * l.p ** l.min, 1);
  const ppcm = lignes.reduce((s, l) => s * l.p ** l.max, 1);
  return { a, b, fa, fb, lignes, pgcd, ppcm, verifie: pgcd * ppcm === a * b };
}

export interface EtapeFacteurs {
  /** Nombre de nombres premiers déjà comparés. */
  compares: number;
  /** a décomposé ? b décomposé ? */
  montreA: boolean;
  montreB: boolean;
  montrePgcd: boolean;
  montrePpcm: boolean;
  tex: string;
  explication: string;
}

const produitTex = (ls: LigneComparaison[], cle: "min" | "max") => {
  const t = ls.filter((l) => l[cle] > 0).map((l) => (l[cle] === 1 ? `${l.p}` : `${l.p}^{${l[cle]}}`));
  return t.length === 0 ? "1" : t.join("\\times ");
};

/** Étapes : décomposer a, décomposer b, comparer prime par prime, PGCD, PPCM, vérification. */
export function etapesFacteurs(a: number, b: number): EtapeFacteurs[] {
  const an = analyser(a, b);
  const m = an.lignes.length;
  const base = { compares: 0, montreA: false, montreB: false, montrePgcd: false, montrePpcm: false };
  const etapes: EtapeFacteurs[] = [
    {
      ...base,
      montreA: true,
      tex: `${a}=${texDecomposition(an.fa)}`,
      explication: `On décompose ${a} en facteurs premiers : ${a} = ${an.fa.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^${x.e}`)).join(" × ")}. Chaque brique est un facteur premier.`,
    },
    {
      ...base,
      montreA: true,
      montreB: true,
      tex: `${b}=${texDecomposition(an.fb)}`,
      explication: `On décompose ${b} : ${b} = ${an.fb.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^${x.e}`)).join(" × ")}.`,
    },
  ];
  an.lignes.forEach((l, i) => {
    etapes.push({
      ...base,
      montreA: true,
      montreB: true,
      compares: i + 1,
      tex: `${l.p}\\ :\\ \\min(${l.ea},${l.eb})=${l.min}\\qquad \\max(${l.ea},${l.eb})=${l.max}`,
      explication: `Nombre premier ${l.p} : exposant ${l.ea} dans ${a}, exposant ${l.eb} dans ${b}. Le plus petit (${l.min}) ira dans le PGCD, le plus grand (${l.max}) dans le PPCM.${l.min === 0 ? ` Comme ${l.p} manque dans l'un des deux nombres, il n'est pas dans le PGCD.` : ""}`,
    });
  });
  const tous = { ...base, montreA: true, montreB: true, compares: m };
  etapes.push({
    ...tous,
    montrePgcd: true,
    tex: `\\mathrm{PGCD}(${a},${b})=${produitTex(an.lignes, "min")}=${an.pgcd}`,
    explication: `PGCD : on garde chaque nombre premier avec son plus petit exposant (facteurs communs seulement). PGCD = ${an.pgcd}.`,
  });
  etapes.push({
    ...tous,
    montrePgcd: true,
    montrePpcm: true,
    tex: `\\mathrm{PPCM}(${a},${b})=${produitTex(an.lignes, "max")}=${an.ppcm}`,
    explication: `PPCM : on garde chaque nombre premier avec son plus grand exposant (tous les facteurs). PPCM = ${an.ppcm}.`,
  });
  etapes.push({
    ...tous,
    montrePgcd: true,
    montrePpcm: true,
    tex: `${an.pgcd}\\times ${an.ppcm}=${an.pgcd * an.ppcm}\\qquad ${a}\\times ${b}=${a * b}`,
    explication: `Vérification : PGCD × PPCM = ${an.pgcd} × ${an.ppcm} = ${an.pgcd * an.ppcm} et a × b = ${a * b}. ${an.verifie ? "Les deux produits sont égaux (min + max = somme des exposants)." : "Les deux produits devraient être égaux : vérifie le calcul."}`,
  });
  return etapes;
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetFacteurs {
  id: string;
  libelle: string;
  a: number;
  b: number;
}

export const EXEMPLES_FACTEURS: readonly PresetFacteurs[] = [
  { id: "f72", libelle: "72 et 120", a: 72, b: 120 },
  { id: "f360", libelle: "360 et 756", a: 360, b: 756 },
  { id: "f84", libelle: "84 et 90", a: 84, b: 90 },
  { id: "f17", libelle: "17 et 19 (premiers entre eux)", a: 17, b: 19 },
  { id: "f64", libelle: "64 et 48", a: 64, b: 48 },
];

export function presetFacteurs(id: string | undefined): PresetFacteurs {
  return EXEMPLES_FACTEURS.find((e) => e.id === id) ?? EXEMPLES_FACTEURS[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreFacteurs = "pgcd" | "ppcm" | "exposant" | "manquant";

export interface DefiFacteurs {
  genre: GenreFacteurs;
  type: "nombre";
  enonce: string;
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreFacteurs[] = ["pgcd", "ppcm", "exposant", "manquant"];
const PREMIERS = [2, 3, 5, 7, 11, 13] as const;

const polynome = (f: Array<[number, number | "x"]>) => f.map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`)).join("\\times ");

export function genererDefiFacteurs(graine: number): DefiFacteurs {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "pgcd":
    case "ppcm": {
      const a = al.entier(12, 400);
      const b = al.entierSauf(12, 400, a);
      const an = analyser(a, b);
      const valeur = genre === "pgcd" ? an.pgcd : an.ppcm;
      const nom = genre === "pgcd" ? "PGCD" : "PPCM";
      return {
        genre,
        type: "nombre",
        enonce: `$${a}=${texDecomposition(an.fa)}$ et $${b}=${texDecomposition(an.fb)}$. Calcule $\\mathrm{${nom}}(${a},${b})$.`,
        indice: genre === "pgcd" ? "Pour chaque nombre premier, garde le plus petit exposant (0 s'il manque dans un des deux)." : "Pour chaque nombre premier, garde le plus grand exposant.",
        attendu: String(valeur),
        explication: `${an.lignes.map((l) => `${l.p} : exposants ${l.ea} et ${l.eb}, on garde ${genre === "pgcd" ? l.min : l.max}`).join(" ; ")}. ${nom} = ${valeur}.`,
      };
    }
    case "exposant": {
      const p = al.parmi(PREMIERS);
      const e = al.entier(1, p === 2 ? 5 : 3);
      const autres = PREMIERS.filter((x) => x !== p);
      const q = al.parmi(autres);
      const eq = al.entier(1, 2);
      const n = p ** e * q ** eq * (al.suivant() < 0.5 ? 1 : al.parmi(autres.filter((x) => x !== q)));
      const f = decomposer(n);
      return {
        genre,
        type: "nombre",
        enonce: `Dans la décomposition en facteurs premiers de $${n}$, quel est l'exposant du nombre premier $${p}$ ?`,
        indice: `Divise ${n} par ${p} autant de fois que possible et compte les divisions.`,
        attendu: String(exposantDe(f, p)),
        explication: `${n} = ${f.map((x) => (x.e === 1 ? `${x.p}` : `${x.p}^${x.e}`)).join(" × ")} : l'exposant de ${p} est ${exposantDe(f, p)}.`,
      };
    }
    case "manquant": {
      const [p, q] = [al.parmi([2, 3, 5]), 7];
      const ea = al.entier(1, 3);
      const eq = al.entier(1, 2);
      const x = ea + al.entier(1, 3);
      const fa: Facteur[] = [{ p, e: ea }, { p: q, e: eq }].sort((u, v) => u.p - v.p);
      const fb: Facteur[] = [{ p, e: x }, { p: q, e: Math.max(1, eq - 1) }].sort((u, v) => u.p - v.p);
      const a = valeurDe(fa);
      const b = valeurDe(fb);
      const an = analyser(a, b);
      return {
        genre,
        type: "nombre",
        enonce: `$${a}=${polynome(fa.map((f) => [f.p, f.e]))}$ et $b=${polynome(fb.map((f) => [f.p, f.p === p ? "x" : f.e]))}$ (avec $x>${ea}$). On sait que $\\mathrm{PPCM}(a,b)=${an.ppcm}$. Quelle est la valeur de $x$ ?`,
        indice: `Le PPCM garde le plus grand exposant de ${p} : comme x > ${ea}, c'est x. Décompose ${an.ppcm} pour lire l'exposant de ${p}.`,
        attendu: String(x),
        explication: `${an.ppcm} = ${decomposer(an.ppcm).map((f) => (f.e === 1 ? `${f.p}` : `${f.p}^${f.e}`)).join(" × ")}. Le PPCM contient ${p}^${exposantDe(decomposer(an.ppcm), p)} ; comme x > ${ea}, l'exposant du PPCM est x : x = ${x}.`,
      };
    }
  }
}

export function verifierDefiFacteurs(defi: DefiFacteurs, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}

// --- Arbre de décomposition et construction par l'élève ------------------------------------------------------

export interface NoeudArbre {
  /** Valeur du nœud (n, puis le reste de la division par le plus petit facteur premier). */
  n: number;
  /** Plus petit facteur premier extrait à ce niveau (feuille « premier »). */
  p: number;
  /** Quotient n / p (0 pour le dernier niveau où n est premier). */
  reste: number;
}

/** Arbre « en peigne » de n ≥ 2 : à chaque niveau on extrait le plus petit facteur premier. 72 → (2, 36) → (2, 18) → (2, 9) → (3, 3). */
export function arbreFacteurs(n: number): NoeudArbre[] {
  const out: NoeudArbre[] = [];
  let m = n;
  while (m > 1) {
    let p = 2;
    while (p * p <= m && m % p !== 0) p++;
    if (p * p > m) p = m;
    out.push({ n: m, p, reste: p === m ? 0 : m / p });
    m = p === m ? 1 : m / p;
  }
  return out;
}

export interface ChoixConstruction {
  /** Exposant choisi pour chaque nombre premier, dans l'ordre de `analyser(a, b).lignes`. */
  pgcd: number[];
  ppcm: number[];
}

export interface VerdictConstruction {
  ok: boolean;
  /** Valeur construite à partir des exposants choisis. */
  valeurPgcd: number;
  valeurPpcm: number;
  /** Nombres premiers dont l'exposant du PGCD / du PPCM est faux. */
  fautesPgcd: number[];
  fautesPpcm: number[];
}

/** Compare les exposants choisis par l'élève aux exposants minimaux (PGCD) et maximaux (PPCM). */
export function verifierConstruction(a: number, b: number, choix: ChoixConstruction): VerdictConstruction {
  const { lignes } = analyser(a, b);
  const fautesPgcd: number[] = [];
  const fautesPpcm: number[] = [];
  let valeurPgcd = 1;
  let valeurPpcm = 1;
  lignes.forEach((l, i) => {
    const g = choix.pgcd[i] ?? 0;
    const m = choix.ppcm[i] ?? 0;
    valeurPgcd *= l.p ** g;
    valeurPpcm *= l.p ** m;
    if (g !== l.min) fautesPgcd.push(l.p);
    if (m !== l.max) fautesPpcm.push(l.p);
  });
  return { ok: fautesPgcd.length === 0 && fautesPpcm.length === 0, valeurPgcd, valeurPpcm, fautesPgcd, fautesPpcm };
}
