/**
 * Logique pure de l'expérience « Diviseurs communs » (aucun React) : a et b entiers naturels de 1 à 999
 * (les négatifs sont ramenés à leur valeur absolue, 0 est refusé avec un message).
 * Les diviseurs communs de a et b sont exactement les diviseurs de PGCD(a, b).
 */

import { creerAlea } from "./alea";
import { pgcdNb } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const N_MAX_DC = 999;

export type LectureDC = { ok: true; valeur: number; brute: number; note?: string } | { ok: false; erreur: string };

/** Lit un entier de 1 à 999 ; un négatif est remplacé par sa valeur absolue (avec une note), 0 est refusé. */
export function lireDiv(texte: string): LectureDC {
  const l = lireReponseEntier(texte);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = l.valeur;
  if (v === 0) return { ok: false, erreur: "0 est divisible par tous les entiers non nuls : il a une infinité de diviseurs. Choisis un entier de 1 à 999." };
  if (Math.abs(v) > N_MAX_DC) return { ok: false, erreur: `Choisis un entier de 1 à ${N_MAX_DC} (en valeur absolue).` };
  if (v < 0) return { ok: true, valeur: -v, brute: v, note: `${v} a les mêmes diviseurs positifs que ${-v} : on utilise ${-v}.` };
  return { ok: true, valeur: v, brute: v };
}

/** Diviseurs positifs de n (n ≥ 1), par ordre croissant. */
export function diviseurs(n: number): number[] {
  const r: number[] = [];
  if (!Number.isInteger(n) || n < 1) return r;
  for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d);
  return r;
}

export interface AnalyseDC {
  a: number;
  b: number;
  da: number[];
  db: number[];
  communs: number[];
  seulA: number[];
  seulB: number[];
  pgcd: number;
  /** Diviseurs du PGCD. */
  diviseursPgcd: number[];
  /** Vrai : les diviseurs communs sont exactement les diviseurs du PGCD (toujours vrai, calculé). */
  propriete: boolean;
  egaux: boolean;
  premiersEntreEux: boolean;
}

export function analyseDC(a: number, b: number): AnalyseDC {
  const da = diviseurs(a);
  const db = diviseurs(b);
  const communs = da.filter((d) => b % d === 0);
  const seulA = da.filter((d) => b % d !== 0);
  const seulB = db.filter((d) => a % d !== 0);
  const pgcd = communs.length > 0 ? communs[communs.length - 1] : 0;
  const diviseursPgcd = diviseurs(pgcd);
  const propriete = diviseursPgcd.length === communs.length && diviseursPgcd.every((d, i) => d === communs[i]);
  return { a, b, da, db, communs, seulA, seulB, pgcd, diviseursPgcd, propriete, egaux: a === b, premiersEntreEux: pgcd === 1 };
}

// --- Mode « à toi de jouer » --------------------------------------------------------------------------------

/** Candidats proposés : diviseurs de a ou de b, sans doublon, par ordre croissant. */
export function candidats(a: number, b: number): number[] {
  return [...new Set([...diviseurs(a), ...diviseurs(b)])].sort((x, y) => x - y);
}

export interface EvaluationSelection {
  bons: number[];
  erreurs: number[];
  /** Nombre de diviseurs communs non choisis. */
  nbOublis: number;
  oublis: number[];
  complet: boolean;
}

export function evaluerSelection(selection: readonly number[], a: number, b: number): EvaluationSelection {
  const A = analyseDC(a, b);
  const sel = [...new Set(selection)].sort((x, y) => x - y);
  const bons = sel.filter((d) => A.communs.includes(d));
  const erreurs = sel.filter((d) => !A.communs.includes(d));
  const oublis = A.communs.filter((d) => !sel.includes(d));
  return { bons, erreurs, nbOublis: oublis.length, oublis, complet: erreurs.length === 0 && oublis.length === 0 };
}

const pl = (n: number, s: string, p = s + "s") => (n > 1 ? p : s);

/** Indice sans donner les valeurs. niveau 1 : nombre manquant ; niveau 2 : méthode. */
export function indiceSelection(selection: readonly number[], a: number, b: number, niveau: 1 | 2): string {
  const e = evaluerSelection(selection, a, b);
  if (e.complet) return "Ta sélection est complète : tu peux la vérifier.";
  if (e.erreurs.length > 0) {
    const n = e.erreurs.length;
    return niveau === 1
      ? `${n} de tes choix ne ${pl(n, "divise", "divisent")} pas à la fois ${a} et ${b}.`
      : `Retire ${n === 1 ? "le nombre" : "les nombres"} qui ne ${pl(n, "divise", "divisent")} pas les deux : fais la division de ${a} et de ${b} par chacun de tes choix.`;
  }
  const n = e.nbOublis;
  if (niveau === 1) return `Il en manque ${n}.`;
  if (!selection.includes(1)) return `Il en manque ${n}. Pense au nombre qui divise tous les entiers.`;
  return `Il en manque ${n}. Pour chaque candidat non choisi, teste s'il divise ${a} ET ${b}.`;
}

// --- Disposition des pastilles du diagramme ----------------------------------------------------------------

export interface BoiteVenn {
  cx: number;
  w: number;
}

export interface DispositionVenn {
  /** Hauteur totale du viewBox (largeur fixe 360). */
  hauteur: number;
  /** Centre vertical des ellipses. */
  cy: number;
  /** Demi-hauteur des ellipses. */
  ry: number;
  /** Côté d'une pastille. */
  cote: number;
  zones: { a: Array<{ n: number; x: number; y: number }>; c: Array<{ n: number; x: number; y: number }>; b: Array<{ n: number; x: number; y: number }> };
}

export const BOITES_VENN: { a: BoiteVenn; c: BoiteVenn; b: BoiteVenn } = { a: { cx: 72, w: 72 }, c: { cx: 180, w: 80 }, b: { cx: 288, w: 72 } };

/** Côté des pastilles : 30 jusqu'à 24 pastilles au total, 26 au-delà (la figure grandit en hauteur au lieu de déborder). */
export const coteCellule = (total: number): number => (total <= 24 ? 30 : 26);

function grille(items: readonly number[], boite: BoiteVenn, cote: number, cy: number): Array<{ n: number; x: number; y: number }> {
  const cols = Math.max(1, Math.floor(boite.w / cote));
  const lignes = Math.ceil(items.length / cols);
  const haut = lignes * cote;
  return items.map((n, i) => {
    const lig = Math.floor(i / cols);
    const dansLigne = Math.min(cols, items.length - lig * cols);
    const x0 = boite.cx - (dansLigne * cote) / 2;
    return { n, x: x0 + (i % cols) * cote + cote / 2, y: cy - haut / 2 + lig * cote + cote / 2 };
  });
}

export function dispositionVenn(a: readonly number[], c: readonly number[], b: readonly number[]): DispositionVenn {
  const cote = coteCellule(a.length + c.length + b.length);
  const lignesDe = (n: number, boite: BoiteVenn) => Math.ceil(n / Math.max(1, Math.floor(boite.w / cote)));
  const besoin = Math.max(lignesDe(a.length, BOITES_VENN.a), lignesDe(c.length, BOITES_VENN.c), lignesDe(b.length, BOITES_VENN.b), 1) * cote;
  const ry = Math.max(80, Math.ceil(besoin / 1.2) + 10);
  const cy = 30 + ry;
  return {
    hauteur: 2 * ry + 40,
    cy,
    ry,
    cote,
    zones: { a: grille(a, BOITES_VENN.a, cote, cy), c: grille(c, BOITES_VENN.c, cote, cy), b: grille(b, BOITES_VENN.b, cote, cy) },
  };
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetDC {
  id: string;
  libelle: string;
  a: number;
  b: number;
}

export const EXEMPLES_DC: readonly PresetDC[] = [
  { id: "dc-24-36", libelle: "24 et 36", a: 24, b: 36 },
  { id: "dc-12-35", libelle: "12 et 35 (premiers entre eux)", a: 12, b: 35 },
  { id: "dc-18-18", libelle: "18 et 18 (égaux)", a: 18, b: 18 },
  { id: "dc-1-7", libelle: "1 et 7", a: 1, b: 7 },
  { id: "dc-48-180", libelle: "48 et 180 (nombreux diviseurs)", a: 48, b: 180 },
];

export function presetDC(id: string | undefined): PresetDC {
  return EXEMPLES_DC.find((e) => e.id === id) ?? EXEMPLES_DC[0];
}

// --- Réponses saisies (guides et défis) --------------------------------------------------------------------

/** Lit un entier court saisi (espaces tolérés). */
export function lireNombreSaisi(saisie: string): { ok: true; valeur: number } | { ok: false; erreur: string } {
  return lireReponseEntier(saisie);
}

/** Lit une liste d'entiers positifs séparés par espaces, virgules, points-virgules ou « et ». */
export function lireListe(saisie: string): { ok: true; valeurs: number[] } | { ok: false; erreur: string } {
  const morceaux = saisie
    .replace(/\bet\b/gi, " ")
    .split(/[;,\s{}]+/)
    .filter((m) => m !== "");
  if (morceaux.length === 0 || morceaux.some((m) => !/^\d{1,6}$/.test(m))) return { ok: false, erreur: "Écris des entiers positifs séparés par des points-virgules, par exemple 12 ; 18." };
  return { ok: true, valeurs: morceaux.map(Number) };
}

/** Vérifie une liste de diviseurs communs saisie pour (a, b). */
export function verifierListeCommuns(saisie: string, a: number, b: number): { ok: boolean; message: string; saisieInvalide?: boolean } {
  const l = lireListe(saisie);
  if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
  const e = evaluerSelection(l.valeurs, a, b);
  const A = analyseDC(a, b);
  const bonne = `Les diviseurs communs de ${a} et ${b} sont : ${A.communs.join(" ; ")}.`;
  if (e.complet) return { ok: true, message: bonne };
  const parts: string[] = [];
  if (e.erreurs.length) parts.push(`${e.erreurs.join(" ; ")} ne ${pl(e.erreurs.length, "divise", "divisent")} pas les deux nombres`);
  if (e.nbOublis) parts.push(`il en manque ${e.nbOublis}`);
  return { ok: false, message: `${parts.join(" ; ")}. ${bonne}` };
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDC = "compter" | "pgcd" | "ensemble" | "compterGrand";

export interface DefiDC {
  genre: GenreDC;
  niveau: 1 | 2 | 3;
  type: "nombre" | "texte";
  enonce: string;
  indice: string;
  a: number;
  b: number;
  /** Pour « ensemble » : PGCD cible, dont les diviseurs sont l'ensemble donné. */
  g: number;
  explication: string;
}

export const niveauDefi = (graine: number): 1 | 2 | 3 => ((((Math.floor(graine) - 1) % 3) + 3) % 3 + 1) as 1 | 2 | 3;

export function genererDefiDC(graine: number): DefiDC {
  const al = creerAlea(graine);
  const niveau = niveauDefi(graine);
  if (niveau === 1) {
    const a = al.entier(12, 72);
    const b = al.entierSauf(12, 72, a);
    const A = analyseDC(a, b);
    return {
      genre: "compter",
      niveau,
      type: "nombre",
      a,
      b,
      g: A.pgcd,
      enonce: `Niveau 1 : combien de diviseurs communs ont $${a}$ et $${b}$ ?`,
      indice: `Liste les diviseurs de ${a}, puis garde ceux qui divisent aussi ${b}.`,
      explication: `Diviseurs communs de ${a} et ${b} : ${A.communs.join(", ")}, soit ${A.communs.length}.`,
    };
  }
  if (niveau === 2) {
    const g = al.entier(2, 14);
    const x = al.entier(2, 9);
    const y = al.entierSauf(2, 9, x);
    const a = g * x;
    const b = g * y;
    const A = analyseDC(a, b);
    return {
      genre: "pgcd",
      niveau,
      type: "nombre",
      a,
      b,
      g: A.pgcd,
      enonce: `Niveau 2 : quel est le PGCD de $${a}$ et $${b}$ ?`,
      indice: `Le PGCD est le plus grand des diviseurs communs : cherche-le parmi les diviseurs de ${Math.min(a, b)}.`,
      explication: `Diviseurs communs : ${A.communs.join(", ")} ; le plus grand est ${A.pgcd}, donc PGCD(${a} ; ${b}) = ${A.pgcd}.`,
    };
  }
  // Niveau 3 : alternance entre deux genres selon la graine.
  if (Math.floor((Math.floor(graine) - 1) / 3) % 2 === 0) {
    const g = al.parmi([6, 10, 12, 15, 18, 20, 24, 28, 30, 36]);
    const dg = diviseurs(g);
    return {
      genre: "ensemble",
      niveau,
      type: "texte",
      a: 0,
      b: 0,
      g,
      enonce: `Niveau 3 : trouve deux entiers $a$ et $b$ (de 1 à 999) dont les diviseurs communs sont exactement $\\{${dg.join(", ")}\\}$. Écris-les séparés par un point-virgule, par exemple 12 ; 18.`,
      indice: `L'ensemble donné est celui des diviseurs de ${g} : il suffit que PGCD(a ; b) = ${g}. Prends par exemple deux multiples de ${g} différents dont les quotients n'ont pas de diviseur commun.`,
      explication: `Les diviseurs communs de a et b sont les diviseurs de PGCD(a ; b). Il faut donc PGCD(a ; b) = ${g}. Exemple : ${g} ; ${2 * g} a pour PGCD ${g}.`,
    };
  }
  const g = al.parmi([12, 24, 36, 48, 60, 72]);
  const x = al.entier(2, 8);
  const y = al.entierSauf(2, 8, x);
  const a = g * x;
  const b = g * y;
  const A = analyseDC(a, b);
  return {
    genre: "compterGrand",
    niveau,
    type: "nombre",
    a,
    b,
    g: A.pgcd,
    enonce: `Niveau 3 : combien de diviseurs communs ont $${a}$ et $${b}$ ?`,
    indice: `Cherche d'abord le PGCD de ${a} et ${b} : les diviseurs communs sont exactement les diviseurs de ce PGCD.`,
    explication: `PGCD(${a} ; ${b}) = ${A.pgcd}, dont les diviseurs sont ${A.diviseursPgcd.join(", ")} : ${A.communs.length} diviseurs communs.`,
  };
}

export function verifierDefiDC(defi: DefiDC, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.genre === "ensemble") {
    const l = lireListe(reponse);
    if (!l.ok || l.valeurs.length !== 2) return { ok: false, explication: "Écris exactement deux entiers positifs séparés par un point-virgule, par exemple 12 ; 18.", saisieInvalide: true };
    const [x, y] = l.valeurs;
    if (x < 1 || y < 1 || x > N_MAX_DC || y > N_MAX_DC) return { ok: false, explication: `Chaque entier doit être compris entre 1 et ${N_MAX_DC}.`, saisieInvalide: true };
    const A = analyseDC(x, y);
    const cible = diviseurs(defi.g);
    const ok = A.communs.length === cible.length && A.communs.every((d, i) => d === cible[i]);
    return { ok, explication: `${ok ? "" : `Avec ${x} et ${y}, les diviseurs communs sont ${A.communs.join(", ")} (PGCD ${A.pgcd}). `}${defi.explication}` };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const A = analyseDC(defi.a, defi.b);
  const attendu = defi.genre === "pgcd" ? A.pgcd : A.communs.length;
  return { ok: l.valeur === attendu, explication: defi.explication };
}

export const pgcdDC = pgcdNb;
