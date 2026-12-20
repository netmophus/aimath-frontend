/**
 * Logique pure de l'expérience « Chiffrement affine » (aucun React) : alphabet de 26 lettres A=0 … Z=25,
 * chiffrement y ≡ ax + b (mod 26), déchiffrement x ≡ a'(y − b) (mod 26) où a' est l'inverse de a modulo 26.
 * a est inversible modulo 26 ⇔ PGCD(a, 26) = 1 ; sinon plusieurs lettres ont la même image (collisions).
 */

import { pgcdNb } from "./bezout";

export const N_ALPHABET = 26;
export const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export const MESSAGE_MAX = 60;

export const reste26 = (k: number): number => ((k % N_ALPHABET) + N_ALPHABET) % N_ALPHABET;

/** Lettre → nombre (0–25) ; renvoie -1 pour un caractère hors alphabet. */
export const lettreVersNombre = (c: string): number => LETTRES.indexOf(c.toUpperCase());

/** Majuscules sans accents ni espaces : ne garde que A–Z (« Dosso, mil ! » → « DOSSOMIL »), tronqué à MESSAGE_MAX lettres. */
export function normaliserMessage(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, MESSAGE_MAX);
}

export const inversibleMod26 = (a: number): boolean => pgcdNb(reste26(a), N_ALPHABET) === 1;

/** Inverse de a modulo 26 (null si PGCD(a, 26) ≠ 1). Recherche exhaustive : seulement 26 valeurs, donc sans risque. */
export function inverseMod26(a: number): number | null {
  const ra = reste26(a);
  for (let u = 1; u < N_ALPHABET; u++) if ((ra * u) % N_ALPHABET === 1) return u;
  return null;
}

/** Image de x : (a·x + b) mod 26. */
export const chiffrerNombre = (x: number, a: number, b: number): number => reste26(a * x + b);

export interface LigneMessage {
  lettre: string;
  x: number;
  /** a·x + b avant réduction. */
  brut: number;
  y: number;
  resultat: string;
}

/** Chiffre un message déjà normalisé : une ligne par lettre. */
export function chiffrerMessage(message: string, a: number, b: number): LigneMessage[] {
  return message.split("").map((lettre) => {
    const x = lettreVersNombre(lettre);
    const brut = a * x + b;
    const y = reste26(brut);
    return { lettre, x, brut, y, resultat: LETTRES[y] };
  });
}

export interface LigneDechiffrement {
  lettre: string;
  y: number;
  /** a'·(y − b) avant réduction. */
  brut: number;
  x: number;
  resultat: string;
}

/** Déchiffre un message normalisé ; null si a n'est pas inversible modulo 26 (déchiffrement impossible sans ambiguïté). */
export function dechiffrerMessage(message: string, a: number, b: number): LigneDechiffrement[] | null {
  const inv = inverseMod26(a);
  if (inv === null) return null;
  return message.split("").map((lettre) => {
    const y = lettreVersNombre(lettre);
    const brut = inv * (y - b);
    const x = reste26(brut);
    return { lettre, y, brut, x, resultat: LETTRES[x] };
  });
}

/** Table complète : image de chaque lettre, de A à Z. */
export const tableImages = (a: number, b: number): number[] => LETTRES.map((_, x) => chiffrerNombre(x, a, b));

export interface GroupeCollision {
  /** Image commune (0–25). */
  y: number;
  /** Lettres (nombres 0–25) qui ont cette image. */
  antecedents: number[];
}

/** Images obtenues par au moins deux lettres. Vide si et seulement si a est inversible modulo 26. */
export function collisions(a: number, b: number): GroupeCollision[] {
  const par = new Map<number, number[]>();
  tableImages(a, b).forEach((y, x) => par.set(y, [...(par.get(y) ?? []), x]));
  return [...par.entries()].filter(([, xs]) => xs.length > 1).map(([y, antecedents]) => ({ y, antecedents })).sort((p, q) => p.y - q.y);
}

export const nbImagesDistinctes = (a: number, b: number): number => new Set(tableImages(a, b)).size;

/** Les 12 valeurs de a (entre 1 et 25) premières avec 26, avec leur inverse. */
export const INVERSIBLES_26: ReadonlyArray<{ a: number; inverse: number }> = Array.from({ length: 25 }, (_, i) => i + 1)
  .filter(inversibleMod26)
  .map((a) => ({ a, inverse: inverseMod26(a) as number }));

export interface ExempleAffine {
  id: string;
  libelle: string;
  a: number;
  b: number;
  message: string;
}

export const EXEMPLES_AFFINE: readonly ExempleAffine[] = [
  { id: "niger", libelle: "a = 7, b = 3", a: 7, b: 3, message: "NIGER" },
  { id: "cesar", libelle: "César : a = 1, b = 3", a: 1, b: 3, message: "NIAMEY" },
  { id: "collision2", libelle: "a = 2 : collisions", a: 2, b: 0, message: "MIL" },
  { id: "collision13", libelle: "a = 13 : collisions", a: 13, b: 5, message: "SAHEL" },
];

export function presetAffine(id?: string): ExempleAffine {
  return EXEMPLES_AFFINE.find((e) => e.id === id) ?? EXEMPLES_AFFINE[0];
}
