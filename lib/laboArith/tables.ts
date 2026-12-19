/**
 * Logique pure de l'expérience « Tables de ℤ/nℤ » du laboratoire d'arithmétique (aucun React).
 * Tables d'addition et de multiplication, inversibles, diviseurs de zéro, opposés, éléments neutres,
 * « multiplier par x » vu comme application de ℤ/nℤ dans lui-même, défis calculés.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const N_MIN_TABLES = 2;
export const N_MAX_TABLES = 12;

export type OpTable = "addition" | "multiplication";

export const symbole = (op: OpTable): string => (op === "addition" ? "+" : "\\times");
export const symboleTxt = (op: OpTable): string => (op === "addition" ? "+" : "×");

export function valeurCase(op: OpTable, n: number, i: number, j: number): number {
  return (op === "addition" ? i + j : i * j) % n;
}

export function tableComplete(op: OpTable, n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => valeurCase(op, n, i, j)));
}

/** Élément neutre : 0 pour l'addition, 1 pour la multiplication. */
export const elementNeutre = (op: OpTable): number => (op === "addition" ? 0 : 1);

/** Inverse de x modulo n pour la multiplication (ou null). */
export function inverse(n: number, x: number): number | null {
  for (let y = 0; y < n; y++) if ((x * y) % n === 1 % n && n > 1) return y;
  return null;
}

export interface Inversible {
  x: number;
  inv: number;
}

export function inversibles(n: number): Inversible[] {
  const out: Inversible[] = [];
  for (let x = 0; x < n; x++) {
    const y = inverse(n, x);
    if (y !== null) out.push({ x, inv: y });
  }
  return out;
}

/** Partenaires non nuls y tels que x·y ≡ 0 (n) ; x doit lui-même être non nul. */
export function partenairesNuls(n: number, x: number): number[] {
  if (x === 0) return [];
  const out: number[] = [];
  for (let y = 1; y < n; y++) if ((x * y) % n === 0) out.push(y);
  return out;
}

export const estDiviseurDeZero = (n: number, x: number): boolean => partenairesNuls(n, x).length > 0;

export interface DiviseurZero {
  x: number;
  partenaires: number[];
}

export function diviseursDeZero(n: number): DiviseurZero[] {
  const out: DiviseurZero[] = [];
  for (let x = 1; x < n; x++) {
    const p = partenairesNuls(n, x);
    if (p.length) out.push({ x, partenaires: p });
  }
  return out;
}

export function opposes(n: number): Array<{ x: number; opp: number }> {
  return Array.from({ length: n }, (_, x) => ({ x, opp: (n - x) % n }));
}

/** Images de 0…n−1 par j ↦ x op j. */
export function imagesLigne(op: OpTable, n: number, x: number): number[] {
  return Array.from({ length: n }, (_, j) => valeurCase(op, n, x, j));
}

export interface BilanLigne {
  images: number[];
  nbImagesDistinctes: number;
  bijection: boolean;
  /** Valeurs atteintes plusieurs fois. */
  collisions: number[];
}

export function bilanLigne(op: OpTable, n: number, x: number): BilanLigne {
  const images = imagesLigne(op, n, x);
  const compte = new Map<number, number>();
  for (const v of images) compte.set(v, (compte.get(v) ?? 0) + 1);
  return {
    images,
    nbImagesDistinctes: compte.size,
    bijection: compte.size === n,
    collisions: [...compte.entries()].filter(([, c]) => c > 1).map(([v]) => v),
  };
}

export function estPremier(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** Plus petit diviseur propre et cofacteur, pour écrire « 6 = 2 × 3 ». */
function decomposition(n: number): string {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return `${n} = ${d} × ${n / d}`;
  return `${n}`;
}

/** Simple observation sur la table de multiplication (sans énoncé de théorème). */
export function observation(n: number): string {
  const inv = inversibles(n);
  const non = Array.from({ length: n - 1 }, (_, i) => i + 1).filter((x) => !inv.some((v) => v.x === x));
  const nature = estPremier(n) ? `${n} est un nombre premier` : `${n} n'est pas un nombre premier (${decomposition(n)})`;
  const table = non.length === 0 ? `dans la table de multiplication, chaque ligne non nulle contient un 1 : tous les éléments non nuls sont inversibles` : `dans la table de multiplication, les lignes de ${non.join(", ")} ne contiennent aucun 1 : ces éléments ne sont pas inversibles`;
  return `${nature} ; ${table}.`;
}

export interface ExplicationCase {
  tex: string;
  texte: string;
  k: number;
}

/** Explication du calcul de la case (i, j) : calcul entier puis reste. */
export function expliquerCase(op: OpTable, n: number, i: number, j: number): ExplicationCase {
  const brut = op === "addition" ? i + j : i * j;
  const k = brut % n;
  const q = Math.floor(brut / n);
  const s = symbole(op);
  const calc = `${i}${op === "addition" ? "+" : "\\times "}${j}`;
  const tex = brut === k ? `\\overline{${i}}${s}\\overline{${j}}=\\overline{${calc}}=\\overline{${brut}}` : `\\overline{${i}}${s}\\overline{${j}}=\\overline{${calc}}=\\overline{${brut}}=\\overline{${k}}`;
  const texte = `${i} ${symboleTxt(op)} ${j} = ${brut}. Dans la division de ${brut} par ${n} : ${brut} = ${n} × ${q} + ${k}, donc le reste est ${k} et la case contient ${k}.`;
  return { tex, texte, k };
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetTables {
  id: string;
  libelle: string;
  n: number;
  op: OpTable;
  inv: boolean;
  zero: boolean;
  neutre: boolean;
  i: number;
  j: number;
}

export const EXEMPLES_TABLES: readonly PresetTables[] = [
  { id: "n5", libelle: "n = 5", n: 5, op: "multiplication", inv: true, zero: false, neutre: false, i: 2, j: 3 },
  { id: "n6", libelle: "n = 6", n: 6, op: "multiplication", inv: true, zero: true, neutre: false, i: 2, j: 3 },
  { id: "n8", libelle: "n = 8", n: 8, op: "multiplication", inv: true, zero: true, neutre: false, i: 4, j: 2 },
  { id: "n12", libelle: "n = 12", n: 12, op: "multiplication", inv: true, zero: true, neutre: false, i: 3, j: 4 },
  { id: "add6", libelle: "Addition, n = 6", n: 6, op: "addition", inv: false, zero: false, neutre: true, i: 4, j: 5 },
];

export const PRESET_INITIAL_TABLES: PresetTables = EXEMPLES_TABLES[1];

export function presetTables(id: string | undefined): PresetTables {
  return EXEMPLES_TABLES.find((e) => e.id === id) ?? PRESET_INITIAL_TABLES;
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreDefiTables = "inverse" | "diviseur" | "case" | "oppose";

export interface DefiTables {
  genre: GenreDefiTables;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

export const CHOIX_OUI_NON = ["Oui", "Non"];
const GENRES: readonly GenreDefiTables[] = ["inverse", "diviseur", "case", "oppose"];

export function genererDefiTables(graine: number): DefiTables {
  const al = creerAlea(graine);
  const genre = GENRES[Math.abs(Math.floor(graine) - 1) % GENRES.length];
  switch (genre) {
    case "inverse": {
      const n = al.entier(5, 12);
      const liste = inversibles(n).filter((v) => v.x > 1 && v.x < n);
      const v = al.parmi(liste);
      return {
        genre, type: "nombre",
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, trouve l'inverse de $\\overline{${v.x}}$ : l'entier $y$ de $0$ à $${n - 1}$ tel que $${v.x}\\times y\\equiv 1\\pmod{${n}}$.`,
        indice: `Dans la ligne de ${v.x} de la table de multiplication, cherche la case qui contient 1.`,
        attendu: String(v.inv),
        explication: `${v.x} × ${v.inv} = ${v.x * v.inv} = ${n} × ${Math.floor((v.x * v.inv) / n)} + 1, donc ${v.x} × ${v.inv} ≡ 1 (mod ${n}) : l'inverse de ${v.x} est ${v.inv}.`,
      };
    }
    case "diviseur": {
      const n = al.entier(6, 12);
      const dz = diviseursDeZero(n);
      const veutOui = al.suivant() < 0.5 && dz.length > 0;
      const x = veutOui ? al.parmi(dz).x : al.entier(1, n - 1);
      const p = partenairesNuls(n, x);
      const oui = p.length > 0;
      return {
        genre, type: "choix", choix: CHOIX_OUI_NON,
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, $\\overline{${x}}$ est-il un diviseur de zéro (c'est-à-dire $x\\neq 0$ et il existe $y\\neq 0$ avec $${x}\\times y\\equiv 0\\pmod{${n}}$) ?`,
        indice: `Regarde la ligne de ${x} : y a-t-il une case égale à 0 en dehors de la colonne 0 ?`,
        attendu: oui ? "Oui" : "Non",
        explication: oui
          ? `Oui : ${x} × ${p[0]} = ${x * p[0]} = ${n} × ${(x * p[0]) / n}, donc ${x} × ${p[0]} ≡ 0 (mod ${n}) avec ${x} ≠ 0 et ${p[0]} ≠ 0.`
          : `Non : pour y = 1, …, ${n - 1}, aucun produit ${x} × y n'est un multiple de ${n}. La ligne de ${x} ne contient un 0 que dans la colonne 0.`,
      };
    }
    case "case": {
      const n = al.entier(5, 12);
      const i = al.entier(2, n - 1);
      const j = al.entier(2, n - 1);
      const k = (i * j) % n;
      return {
        genre, type: "nombre",
        enonce: `Dans la table de multiplication de $\\mathbb{Z}/${n}\\mathbb{Z}$, que contient la case de la ligne $${i}$ et de la colonne $${j}$ ? Autrement dit, $\\overline{${i}}\\times\\overline{${j}}=\\overline{?}$.`,
        indice: `Calcule ${i} × ${j}, puis cherche son reste dans la division par ${n}.`,
        attendu: String(k),
        explication: expliquerCase("multiplication", n, i, j).texte,
      };
    }
    case "oppose": {
      const n = al.entier(5, 12);
      const i = al.entier(1, n - 1);
      const j = (n - i) % n;
      return {
        genre, type: "nombre",
        enonce: `Dans la table d'addition de $\\mathbb{Z}/${n}\\mathbb{Z}$, dans la ligne $${i}$, quelle colonne $j$ (de $0$ à $${n - 1}$) contient la valeur $0$ ?`,
        indice: `On cherche j tel que ${i} + j soit un multiple de ${n}.`,
        attendu: String(j),
        explication: `${i} + ${j} = ${i + j} = ${n} × ${(i + j) / n}, donc ${i} + ${j} ≡ 0 (mod ${n}) : ${j} est l'opposé de ${i}.`,
      };
    }
  }
}

export function verifierDefiTables(defi: DefiTables, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 6);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
