/**
 * Logique pure de l'expérience « Premiers entre eux » (aucun React) : grille de couples (a ; b),
 * a en ligne et b en colonne, entiers de n0 à n0+N−1 avec 1 ⩽ n0 ⩽ 500 et 6 ⩽ N ⩽ 24.
 * La grille commence à 1 : PGCD(a ; 0) = a (tout entier divise 0), donc 0 est laissé de côté.
 */

import { creerAlea } from "./alea";
import { lireBorne, pgcdNb } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const TAILLE_MIN = 6;
export const TAILLE_MAX = 24;
export const N0_MIN = 1;
export const N0_MAX = 500;
/** Borne des entiers étudiés hors grille (défis). */
export const BORNE_RECHERCHE = 9999;

export type LectureCop = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit le premier entier n0 de la plage (de 1 à 500). */
export function lireN0(texte: string): LectureCop {
  const l = lireBorne(texte, N0_MAX);
  if (!l.ok) return { ok: false, erreur: `Choisis un entier entre ${N0_MIN} et ${N0_MAX}.` };
  if (l.valeur < N0_MIN) return { ok: false, erreur: `La grille commence à ${N0_MIN} : PGCD(a ; 0) = a, donc 0 est laissé de côté.` };
  return l;
}

/** Ramène la taille dans [6, 24]. */
export const borneTaille = (t: number): number => Math.max(TAILLE_MIN, Math.min(TAILLE_MAX, Math.round(Number.isFinite(t) ? t : TAILLE_MIN)));

export const pgcd = pgcdNb;

export function estPremier(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** Diviseurs positifs de n ⩾ 1, dans l'ordre croissant. */
export function diviseurs(n: number): number[] {
  const r: number[] = [];
  if (!Number.isInteger(n) || n < 1) return r;
  for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d);
  return r;
}

export const diviseursCommuns = (a: number, b: number): number[] => {
  const g = pgcd(a, b);
  return g === 0 ? [] : diviseurs(g);
};

export type CategorieCase = "diagonale" | "premiers" | "non-premiers";

/** Catégorie d'une case : la diagonale a = b prime sur les deux autres. */
export const categorieCase = (a: number, b: number): CategorieCase => (a === b ? "diagonale" : pgcd(a, b) === 1 ? "premiers" : "non-premiers");

/** Indice de teinte (0 à 4) selon le PGCD : 1, 2, 3, 4, 5 et plus. */
export const teinteDuPgcd = (g: number): number => Math.max(1, Math.min(5, g)) - 1;
export const LIBELLES_TEINTES: readonly string[] = ["PGCD = 1", "PGCD = 2", "PGCD = 3", "PGCD = 4", "PGCD ⩾ 5"];

export interface AnalyseCouple {
  a: number;
  b: number;
  pgcd: number;
  premiersEntreEux: boolean;
  premierA: boolean;
  premierB: boolean;
  diviseursA: number[];
  diviseursB: number[];
  communs: number[];
  justification: string;
  /** Phrase sur le contraste « premier » / « premiers entre eux ». */
  remarque: string;
}

const liste = (xs: number[]) => xs.join(" ; ");

export function analyseCouple(a: number, b: number): AnalyseCouple {
  const g = pgcd(a, b);
  const communs = diviseursCommuns(a, b);
  const premiersEntreEux = g === 1;
  const premierA = estPremier(a);
  const premierB = estPremier(b);
  let justification: string;
  if (premiersEntreEux) {
    justification = a === b
      ? `1 est le seul diviseur de 1 : le seul diviseur commun de ${a} et ${b} est 1, donc premiers entre eux.`
      : `1 est le seul diviseur commun de ${a} et ${b}, donc premiers entre eux.`;
  } else {
    const autres = communs.filter((d) => d > 1);
    justification = `${g} divise à la fois ${a} et ${b}${autres.length > 1 ? ` (diviseurs communs autres que 1 : ${liste(autres)})` : ""}, donc ils ne sont pas premiers entre eux : PGCD(${a} ; ${b}) = ${g}.`;
  }
  let remarque: string;
  if (premierA && premierB) {
    remarque = a === b ? `${a} et ${b} sont premiers, mais ce n'est pas le même nombre vu deux fois : PGCD = ${g}, donc pas premiers entre eux.` : `${a} et ${b} sont deux nombres premiers distincts : ils sont toujours premiers entre eux.`;
  } else if (!premierA && !premierB && premiersEntreEux) {
    remarque = `Aucun des deux n'est premier, et pourtant ils sont premiers entre eux.`;
  } else if ((premierA || premierB) && !premiersEntreEux) {
    const p = premierA ? a : b;
    remarque = `${p} est premier, mais PGCD = ${g} : ils ne sont pas premiers entre eux.`;
  } else if (!premierA && !premierB) {
    remarque = `Aucun des deux n'est premier, et ils ne sont pas premiers entre eux (PGCD = ${g}).`;
  } else {
    remarque = `Un seul des deux est premier, et ils sont premiers entre eux (PGCD = 1).`;
  }
  return { a, b, pgcd: g, premiersEntreEux, premierA, premierB, diviseursA: diviseurs(a), diviseursB: diviseurs(b), communs, justification, remarque };
}

export interface Grille {
  n0: number;
  taille: number;
  /** pgcd[i][j] = PGCD(n0 + i ; n0 + j). */
  pgcd: number[][];
}

export function construireGrille(n0: number, taille: number): Grille {
  const t = borneTaille(taille);
  const debut = Math.max(N0_MIN, Math.min(N0_MAX, Math.round(n0)));
  const m: number[][] = [];
  for (let i = 0; i < t; i++) {
    const ligne: number[] = [];
    for (let j = 0; j < t; j++) ligne.push(pgcd(debut + i, debut + j));
    m.push(ligne);
  }
  return { n0: debut, taille: t, pgcd: m };
}

export interface Comptage {
  total: number;
  premiersEntreEux: number;
  proportion: number;
}

/** Cases (diagonale comprise) dont le PGCD vaut 1. */
export function comptage(g: Grille): Comptage {
  let c = 0;
  for (const ligne of g.pgcd) for (const v of ligne) if (v === 1) c++;
  const total = g.taille * g.taille;
  return { total, premiersEntreEux: c, proportion: c / total };
}

/** Nombre de b de 1 à K premiers avec a. */
export function compterLigne(a: number, K: number): number {
  let c = 0;
  for (let b = 1; b <= K; b++) if (pgcd(a, b) === 1) c++;
  return c;
}

export const listeLigne = (a: number, K: number): number[] => {
  const r: number[] = [];
  for (let b = 1; b <= K; b++) if (pgcd(a, b) === 1) r.push(b);
  return r;
};

export interface ContreExemples {
  /** Premier couple a < b de la plage, aucun premier mais premiers entre eux. */
  aucunPremier: [number, number] | null;
  /** Premier couple a < b de la plage dont l'un est premier et PGCD > 1. */
  premierMaisPgcd: [number, number] | null;
}

/** Exemples contre-intuitifs repérés AUTOMATIQUEMENT dans la plage de la grille. */
export function contreExemples(g: Grille): ContreExemples {
  let aucunPremier: [number, number] | null = null;
  let premierMaisPgcd: [number, number] | null = null;
  for (let i = 0; i < g.taille; i++)
    for (let j = i + 1; j < g.taille; j++) {
      const a = g.n0 + i;
      const b = g.n0 + j;
      const v = g.pgcd[i][j];
      if (!aucunPremier && v === 1 && a >= 2 && !estPremier(a) && !estPremier(b)) aucunPremier = [a, b];
      if (!premierMaisPgcd && v > 1 && (estPremier(a) || estPremier(b))) premierMaisPgcd = [a, b];
    }
  return { aucunPremier, premierMaisPgcd };
}

// --- Exemples prédéfinis -----------------------------------------------------------------------------------

export interface PresetCop {
  id: string;
  libelle: string;
  n0: number;
  taille: number;
  /** Couple sélectionné (a en ligne, b en colonne). */
  a: number;
  b: number;
}

export const EXEMPLES_COPRIMES: readonly PresetCop[] = [
  { id: "grille-1-12", libelle: "Grille 1…12", n0: 1, taille: 12, a: 6, b: 9 },
  { id: "ligne-12", libelle: "Ligne a = 12", n0: 1, taille: 24, a: 12, b: 5 },
  { id: "c8-15", libelle: "(8 ; 15)", n0: 1, taille: 16, a: 8, b: 15 },
  { id: "c7-21", libelle: "(7 ; 21)", n0: 1, taille: 24, a: 7, b: 21 },
  { id: "c1-1", libelle: "(1 ; 1)", n0: 1, taille: 6, a: 1, b: 1 },
  { id: "plage-100", libelle: "Plage 100–111", n0: 100, taille: 12, a: 102, b: 105 },
];

export function presetCoprimes(id: string | undefined): PresetCop {
  return EXEMPLES_COPRIMES.find((e) => e.id === id) ?? EXEMPLES_COPRIMES[0];
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreCop = "couple" | "ligne" | "compose";

export interface DefiCop {
  niveau: 1 | 2 | 3;
  genre: GenreCop;
  type: "choix" | "nombre";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  b: number;
  /** Niveau 2 : borne K. Niveau 3 : inutilisé. */
  K: number;
  /** Niveau 3 : nombres de la liste. */
  liste: number[];
  explication: string;
}

/** Plus petit nombre non premier ⩾ 4 premier avec tous les nombres de la liste (null si hors borne). */
export function plusPetitCompose(liste: readonly number[]): number | null {
  for (let x = 4; x <= BORNE_RECHERCHE; x++) if (!estPremier(x) && liste.every((l) => pgcd(x, l) === 1)) return x;
  return null;
}

const POOL_LISTE = [2, 3, 5, 6, 7, 10, 11, 14, 15, 21];

export function genererDefiCoprimes(graine: number): DefiCop {
  const al = creerAlea(graine);
  const niveau = ((((Math.floor(graine) - 1) % 3) + 3) % 3 + 1) as 1 | 2 | 3;
  if (niveau === 1) {
    const veutPremiers = al.suivant() < 0.5;
    let a = al.entier(4, 60);
    let b = al.entier(4, 60);
    for (let i = 0; i < 400 && (a === b || (pgcd(a, b) === 1) !== veutPremiers); i++) {
      a = al.entier(4, 60);
      b = al.entier(4, 60);
    }
    const g = pgcd(a, b);
    return {
      niveau, genre: "couple", type: "choix", choix: ["Oui", "Non"], a, b, K: 0, liste: [],
      enonce: `Niveau 1 : les nombres $${a}$ et $${b}$ sont-ils premiers entre eux ?`,
      indice: `Cherche un diviseur commun autre que 1 : s'il en existe un, ils ne sont pas premiers entre eux.`,
      explication: g === 1 ? `PGCD(${a} ; ${b}) = 1 : oui, premiers entre eux.` : `${g} divise à la fois ${a} et ${b} : PGCD(${a} ; ${b}) = ${g}, donc non.`,
    };
  }
  if (niveau === 2) {
    const a = al.parmi([12, 18, 20, 24, 30, 36, 15, 14]);
    const K = al.parmi([20, 24, 30]);
    const l = listeLigne(a, K);
    return {
      niveau, genre: "ligne", type: "nombre", a, b: 0, K, liste: [],
      enonce: `Niveau 2 : sur la ligne $a = ${a}$, combien d'entiers $b$ de $1$ à $${K}$ sont premiers avec $${a}$ ?`,
      indice: `Élimine les multiples de chaque nombre premier qui divise ${a}.`,
      explication: `Les valeurs de b sont ${liste(l)} : ${l.length} cases.`,
    };
  }
  const nb = al.entier(2, 3);
  const choisis: number[] = [];
  while (choisis.length < nb) {
    const x = al.parmi(POOL_LISTE);
    if (!choisis.includes(x)) choisis.push(x);
  }
  choisis.sort((x, y) => x - y);
  const m = plusPetitCompose(choisis);
  return {
    niveau, genre: "compose", type: "nombre", a: 0, b: 0, K: 0, liste: choisis,
    enonce: `Niveau 3 : donne un nombre NON premier (au moins $4$) qui est premier avec chacun des nombres de la liste ${choisis.join(" ; ")}.`,
    indice: `Prends le carré d'un nombre premier qui ne divise aucun nombre de la liste.`,
    explication: `Par exemple ${m ?? "aucun"} : non premier, et son PGCD avec chaque nombre de la liste vaut 1. Il suffit qu'il n'ait aucun facteur premier en commun avec la liste.`,
  };
}

export function verifierDefiCoprimes(defi: DefiCop, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === (pgcd(defi.a, defi.b) === 1 ? "Oui" : "Non"), explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const x = l.valeur;
  if (defi.genre === "ligne") return { ok: x === compterLigne(defi.a, defi.K), explication: defi.explication };
  const bon = x >= 4 && x <= BORNE_RECHERCHE * 1000 && !estPremier(x) && defi.liste.every((v) => pgcd(x, v) === 1);
  return { ok: bon, explication: bon ? defi.explication : `${x} ne convient pas. ${defi.explication}` };
}

/** Lit un entier court pour les guides (espaces, virgule décimale tolérés) ; null si non numérique. */
export function lireEntierGuide(saisie: string): number | null {
  const t = saisie.replace(/[\s  ]/g, "").replace(",", ".");
  if (!/^-?\d{1,6}(\.0+)?$/.test(t)) return null;
  return Math.round(Number(t));
}
