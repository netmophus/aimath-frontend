/**
 * Logique pure de l'expérience « Multiples et intersections » (aucun React). Tous les entiers sont de petits `number`
 * exacts (a, b ≤ 30, borne N ≤ 200). On travaille avec les multiples POSITIFS non nuls ; 0 est multiple de tout nombre
 * mais n'est pas dessiné. Le vocabulaire reste celui de « multiple commun » : aucune notion de PPCM ou de PGCD.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const A_MIN = 2;
export const A_MAX = 30;
export const N_MIN = 10;
export const N_MAX = 200;

export type LectureNb = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante (espaces, « − » ou « - ») d'un entier saisi par l'élève, borné à ±999 999 (usage : défis de toutes les expériences de ce lot). */
export function lireReponseEntier(texte: string): LectureNb {
  const l = lireEntier(texte.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  return { ok: true, valeur: Number(l.valeur) };
}

/** Multiples positifs non nuls de a inférieurs ou égaux à N : a, 2a, 3a, … */
export function multiplesJusque(a: number, N: number): number[] {
  const r: number[] = [];
  for (let v = a; v <= N; v += a) r.push(v);
  return r;
}

/** Multiples communs (positifs) de a et b inférieurs ou égaux à N, dans l'ordre croissant. */
export function communsJusque(a: number, b: number, N: number): number[] {
  const r: number[] = [];
  for (let v = a; v <= N; v += a) if (v % b === 0) r.push(v);
  return r;
}

/** Plus petit multiple commun strictement positif de a et b (recherche directe parmi a, 2a, …, ba). */
export function plusPetitCommun(a: number, b: number): number {
  for (let k = 1; k <= b; k++) if ((k * a) % b === 0) return k * a;
  return a * b;
}

export interface EvenementMultiple {
  valeur: number;
  deA: boolean;
  deB: boolean;
}

/** Multiples de a ou de b jusqu'à N, par valeur croissante ; un multiple commun est à la fois deA et deB. */
export function evenements(a: number, b: number, N: number): EvenementMultiple[] {
  const r: EvenementMultiple[] = [];
  for (let v = 1; v <= N; v++) {
    const deA = v % a === 0;
    const deB = v % b === 0;
    if (deA || deB) r.push({ valeur: v, deA, deB });
  }
  return r;
}

export interface EtapeMultiples {
  /** Nombre d'événements déjà dessinés (0 = droite vide). */
  nb: number;
  tex: string;
  explication: string;
}

/** Étapes : 0 = droite vide, 1…E = un multiple de plus, E+1 = lecture finale. */
export function construireEtapes(a: number, b: number, N: number): EtapeMultiples[] {
  const ev = evenements(a, b, N);
  const communs = communsJusque(a, b, N);
  const m = plusPetitCommun(a, b);
  const etapes: EtapeMultiples[] = [
    {
      nb: 0,
      tex: `a=${a}\\quad b=${b}\\quad N=${N}`,
      explication: `On va marquer, de 0 jusqu'à ${N}, les multiples de ${a} (en bleu, au-dessus de la droite) et les multiples de ${b} (en violet, en dessous).`,
    },
  ];
  ev.forEach((e, i) => {
    const kA = e.valeur / a;
    const kB = e.valeur / b;
    if (e.deA && e.deB) {
      const premier = e.valeur === m;
      etapes.push({
        nb: i + 1,
        tex: `${e.valeur}=${a}\\times ${kA}=${b}\\times ${kB}`,
        explication: `${e.valeur} est multiple de ${a} ET de ${b} : c'est un multiple commun, surligné en orange.${premier ? ` C'est le plus petit multiple commun : on l'entoure.` : ""}`,
      });
    } else if (e.deA) {
      etapes.push({ nb: i + 1, tex: `${e.valeur}=${a}\\times ${kA}`, explication: `${e.valeur} est multiple de ${a} (${kA} fois ${a}). Il n'est pas multiple de ${b} : ${e.valeur} divisé par ${b} donne le reste ${e.valeur % b}.` });
    } else {
      etapes.push({ nb: i + 1, tex: `${e.valeur}=${b}\\times ${kB}`, explication: `${e.valeur} est multiple de ${b} (${kB} fois ${b}). Il n'est pas multiple de ${a} : ${e.valeur} divisé par ${a} donne le reste ${e.valeur % a}.` });
    }
  });
  etapes.push({
    nb: ev.length,
    tex: communs.length > 0 ? `\\{${communs.slice(0, 6).join(",")}${communs.length > 6 ? ",\\dots" : ""}\\}` : `\\text{aucun multiple commun}\\leqslant ${N}`,
    explication:
      communs.length > 0
        ? `Lecture : les multiples communs de ${a} et ${b} qui sont ${"inférieurs ou égaux à"} ${N} sont ${communs.join(", ")}. Ce sont exactement les multiples de ${m}, le plus petit d'entre eux.`
        : `Aucun multiple commun jusqu'à ${N} : le premier multiple commun de ${a} et ${b} est ${m}, qui dépasse ${N}. Augmente la borne N.`,
  });
  return etapes;
}

export interface LectureCommuns {
  communs: number[];
  plusPetit: number;
  /** Vrai si les multiples communs ≤ N sont exactement les multiples du plus petit (propriété observée). */
  multiplesDuPlusPetit: boolean;
}

export function lectureCommuns(a: number, b: number, N: number): LectureCommuns {
  const communs = communsJusque(a, b, N);
  const m = plusPetitCommun(a, b);
  const attendus = multiplesJusque(m, N);
  return { communs, plusPetit: m, multiplesDuPlusPetit: communs.length === attendus.length && communs.every((v, i) => v === attendus[i]) };
}

/** Plus petit pas d'étiquetage (1, 2, 5, 10, 20, 50) laissant `ecartMin` unités de dessin entre deux étiquettes. */
export function pasGraduations(unitePx: number, ecartMin = 26): number {
  for (const p of [1, 2, 5, 10, 20, 50]) if (unitePx * p >= ecartMin) return p;
  return 50;
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetMultiples {
  id: string;
  libelle: string;
  a: number;
  b: number;
  N: number;
}

export const EXEMPLES_MULTIPLES: readonly PresetMultiples[] = [
  { id: "quatre-six", libelle: "4 et 6", a: 4, b: 6, N: 48 },
  { id: "trois-cinq", libelle: "3 et 5", a: 3, b: 5, N: 60 },
  { id: "cinq-dix", libelle: "5 et 10", a: 5, b: 10, N: 50 },
  { id: "sept-huit", libelle: "7 et 8", a: 7, b: 8, N: 120 },
];

export function presetMultiples(id: string | undefined): PresetMultiples {
  return EXEMPLES_MULTIPLES.find((e) => e.id === id) ?? EXEMPLES_MULTIPLES[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreMultiples = "estMultiple" | "plusPetit" | "compter" | "compterCommuns";

export interface DefiMultiples {
  genre: GenreMultiples;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreMultiples[] = ["estMultiple", "plusPetit", "compter", "compterCommuns"];

export function genererDefiMultiples(graine: number): DefiMultiples {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "estMultiple": {
      const a = al.entier(3, 12);
      const q = al.entier(2, 15);
      const vrai = al.suivant() < 0.5;
      const r = vrai ? 0 : al.entier(1, a - 1);
      const k = a * q + r;
      return {
        genre,
        type: "choix",
        enonce: `Le nombre $${k}$ est-il un multiple de $${a}$ ?`,
        choix: ["Oui", "Non"],
        indice: `Divise ${k} par ${a} : il faut que le reste soit 0.`,
        attendu: k % a === 0 ? "Oui" : "Non",
        explication: k % a === 0 ? `${k} = ${a} × ${k / a} : c'est bien un multiple de ${a}.` : `${k} = ${a} × ${Math.floor(k / a)} + ${k % a} : le reste est ${k % a}, donc ${k} n'est pas un multiple de ${a}.`,
      };
    }
    case "plusPetit": {
      const a = al.entier(2, 12);
      const b = al.entierSauf(2, 12, a);
      const m = plusPetitCommun(a, b);
      return {
        genre,
        type: "nombre",
        enonce: `Quel est le plus petit multiple commun (strictement positif) de $${a}$ et $${b}$ ?`,
        indice: `Écris les multiples de ${Math.max(a, b)} : ${multiplesJusque(Math.max(a, b), 5 * Math.max(a, b)).join(", ")}, … et cherche le premier qui est aussi multiple de ${Math.min(a, b)}.`,
        attendu: String(m),
        explication: `${m} = ${a} × ${m / a} = ${b} × ${m / b} ; aucun nombre plus petit n'est dans les deux listes de multiples.`,
      };
    }
    case "compter": {
      const a = al.entier(2, 9);
      const N = al.entier(20, 100);
      return {
        genre,
        type: "nombre",
        enonce: `Combien y a-t-il de multiples de $${a}$ strictement positifs et inférieurs ou égaux à $${N}$ ?`,
        indice: `Divise ${N} par ${a} et garde le quotient.`,
        attendu: String(multiplesJusque(a, N).length),
        explication: `${N} = ${a} × ${Math.floor(N / a)} + ${N % a} : les multiples sont ${a}×1, …, ${a}×${Math.floor(N / a)}, soit ${Math.floor(N / a)} multiples.`,
      };
    }
    case "compterCommuns": {
      const a = al.entier(2, 8);
      const b = al.entierSauf(2, 8, a);
      const N = al.entier(30, 120);
      const c = communsJusque(a, b, N);
      return {
        genre,
        type: "nombre",
        enonce: `Combien de multiples communs de $${a}$ et $${b}$ y a-t-il entre $1$ et $${N}$ (bornes comprises) ?`,
        indice: `Cherche d'abord le plus petit multiple commun, puis compte ses multiples jusqu'à ${N}.`,
        attendu: String(c.length),
        explication: c.length > 0 ? `Les multiples communs ≤ ${N} sont ${c.join(", ")} : il y en a ${c.length}.` : `Le premier multiple commun est ${plusPetitCommun(a, b)}, plus grand que ${N} : il y en a 0.`,
      };
    }
  }
}

export function verifierDefiMultiples(defi: DefiMultiples, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
