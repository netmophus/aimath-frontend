/**
 * Logique pure de l'expérience « Tables de ℤ/nℤ » (aucun React), centrée sur le thème « corps ».
 * Réutilise les moteurs de `tables.ts` (tables, inversibles, diviseurs de zéro, explication d'une case) et `bezout.ts`.
 * Modules de 2 à 13. On travaille avec la définition opératoire : « tous les éléments non nuls sont inversibles ».
 */

import { creerAlea } from "./alea";
import { pgcdNb, solutionBezout } from "./bezout";
import { diviseursDeZero, estPremier, inverse, inversibles, symboleTxt, valeurCase, type OpTable } from "./tables";
import { lireEntier } from "@/lib/arithmetique";

export { diviseursDeZero, inverse, inversibles, valeurCase, type OpTable };

export const NT_MIN = 2;
export const NT_MAX = 13;

export type LectureModule = { ok: true; valeur: number } | { ok: false; erreur: string };

export function lireModule(n: number): LectureModule {
  if (!Number.isInteger(n) || n < NT_MIN || n > NT_MAX) return { ok: false, erreur: `Choisis un module entre ${NT_MIN} et ${NT_MAX}.` };
  return { ok: true, valeur: n };
}

// --- Surbrillance ------------------------------------------------------------------------------------------

export type TypeSurbrillance = "neutre" | "oppose" | "inverse" | "nul" | "diviseur";

export const TYPES_PAR_OP: Record<OpTable, readonly TypeSurbrillance[]> = {
  addition: ["neutre", "oppose"],
  multiplication: ["neutre", "inverse", "nul", "diviseur"],
};

export const LIBELLES_SURB: Record<TypeSurbrillance, string> = {
  neutre: "éléments neutres",
  oppose: "opposés (somme nulle)",
  inverse: "inversibles / inverses (produit 1)",
  nul: "produits nuls",
  diviseur: "diviseurs de zéro",
};

/** Étiquettes d'une case (i, j) du corps de la table. */
export function etiquettesCase(op: OpTable, n: number, i: number, j: number): TypeSurbrillance[] {
  const v = valeurCase(op, n, i, j);
  const r: TypeSurbrillance[] = [];
  if (op === "addition") {
    if (i === 0 || j === 0) r.push("neutre");
    if (v === 0) r.push("oppose");
  } else {
    if (i === 1 || j === 1) r.push("neutre");
    if (v === 1) r.push("inverse");
    if (i !== 0 && j !== 0 && v === 0) r.push("nul");
  }
  return r;
}

/** Étiquettes d'un en-tête de ligne ou de colonne x. */
export function etiquettesEntete(op: OpTable, n: number, x: number): TypeSurbrillance[] {
  const r: TypeSurbrillance[] = [];
  if (op === "addition") {
    if (x === 0) r.push("neutre");
    return r;
  }
  if (x === 1) r.push("neutre");
  if (inverse(n, x) !== null) r.push("inverse");
  if (diviseursDeZero(n).some((d) => d.x === x)) r.push("diviseur");
  return r;
}

/** « 4 × 5 = 20 = 2×7 + 6, donc 6 » (n = 7). */
export function phraseCase(op: OpTable, n: number, i: number, j: number): string {
  const brut = op === "addition" ? i + j : i * j;
  const q = Math.floor(brut / n);
  const k = brut % n;
  return `${i} ${symboleTxt(op)} ${j} = ${brut} = ${q}×${n} + ${k}, donc ${k}`;
}

/** Commentaire sur la case : neutre, opposé, inverse, produit nul entre éléments non nuls. */
export function commentaireCase(op: OpTable, n: number, i: number, j: number): string[] {
  const v = valeurCase(op, n, i, j);
  const c: string[] = [];
  if (op === "addition") {
    if (v === 0) c.push(i === 0 && j === 0 ? "0 est son propre opposé." : `${i} et ${j} sont opposés modulo ${n} : leur somme est 0.`);
    if (i === 0 || j === 0) c.push("0 est l'élément neutre de l'addition : ajouter 0 ne change rien.");
  } else {
    if (v === 1) c.push(`${i} × ${j} ≡ 1 : ${i} et ${j} sont inverses l'un de l'autre modulo ${n}.`);
    if (i === 1 || j === 1) c.push("1 est l'élément neutre de la multiplication.");
    if (i !== 0 && j !== 0 && v === 0) c.push(`${i} et ${j} sont non nuls et leur produit est nul : ce sont des diviseurs de zéro modulo ${n}.`);
    if (i === 0 || j === 0) c.push("Multiplier par 0 donne toujours 0.");
  }
  return c;
}

// --- Inversibles, Bézout ---------------------------------------------------------------------------------

export interface ExplicationInverse {
  x: number;
  pgcd: number;
  inversible: boolean;
  inverse: number | null;
  /** Relation de Bézout x·u + n·v = 1 (si PGCD = 1). */
  bezout: { u: number; v: number } | null;
  texte: string;
}

/** Pourquoi x est (ou n'est pas) inversible modulo n : lien PGCD(x, n) = 1 et Bézout. x de 1 à n−1. */
export function expliquerInversibilite(n: number, x: number): ExplicationInverse {
  const d = pgcdNb(x, n);
  const inv = inverse(n, x);
  if (d === 1) {
    const s = solutionBezout(x, n);
    const iv = ((s.u % n) + n) % n;
    return {
      x,
      pgcd: d,
      inversible: true,
      inverse: inv,
      bezout: { u: s.u, v: s.v },
      texte: `PGCD(${x} ; ${n}) = 1, donc Bézout donne ${x}×${s.u} + ${n}×${s.v} = 1. Modulo ${n} : ${x}×${s.u} ≡ 1, donc l'inverse de ${x} est ${iv}. Dans la table, la ligne de ${x} contient donc un 1 (colonne ${iv}).`,
    };
  }
  return {
    x,
    pgcd: d,
    inversible: false,
    inverse: null,
    bezout: null,
    texte: `PGCD(${x} ; ${n}) = ${d} ≠ 1 : tout produit ${x}×y est multiple de ${d}, donc jamais congru à 1 modulo ${n} (multiple de ${d} et ${n} = ${d}×${n / d}). La ligne de ${x} ne contient aucun 1.`,
  };
}

export interface Synthese {
  n: number;
  premier: boolean;
  nbInversibles: number;
  invs: number[];
  nbDiviseursZero: number;
  diviseurs: number[];
  /** Tous les éléments non nuls sont inversibles. */
  corps: boolean;
}

export function synthese(n: number): Synthese {
  const invs = inversibles(n).map((v) => v.x);
  const dz = diviseursDeZero(n).map((d) => d.x);
  return { n, premier: estPremier(n), nbInversibles: invs.length, invs, nbDiviseursZero: dz.length, diviseurs: dz, corps: invs.length === n - 1 };
}

export const MODULES_COMPARES: readonly number[] = [5, 6, 7, 8, 11];

/** Lignes de la table de × qui ne contiennent aucun 1 (éléments non nuls non inversibles). */
export function lignesSansUn(n: number): number[] {
  const r: number[] = [];
  for (let x = 1; x < n; x++) if (inverse(n, x) === null) r.push(x);
  return r;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetNpTables {
  id: string;
  libelle: string;
  n: number;
  op: OpTable;
  surb: TypeSurbrillance[];
  case: [number, number];
}

export const EXEMPLES_NPTABLES: readonly PresetNpTables[] = [
  { id: "t7", libelle: "ℤ/7ℤ (corps)", n: 7, op: "multiplication", surb: ["inverse"], case: [3, 5] },
  { id: "t6", libelle: "ℤ/6ℤ (diviseurs de zéro)", n: 6, op: "multiplication", surb: ["inverse", "diviseur", "nul"], case: [2, 3] },
  { id: "t8", libelle: "ℤ/8ℤ", n: 8, op: "multiplication", surb: ["inverse", "nul"], case: [4, 2] },
  { id: "t5", libelle: "ℤ/5ℤ : 2⁻¹ = 3", n: 5, op: "multiplication", surb: ["inverse"], case: [2, 3] },
  { id: "t11", libelle: "ℤ/11ℤ", n: 11, op: "multiplication", surb: ["inverse"], case: [7, 8] },
  { id: "t6add", libelle: "Addition modulo 6", n: 6, op: "addition", surb: ["neutre", "oppose"], case: [4, 5] },
];

export function presetNpTables(id: string | undefined): PresetNpTables {
  return EXEMPLES_NPTABLES.find((e) => e.id === id) ?? EXEMPLES_NPTABLES[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreNpTables = "inverse" | "case" | "nbInversibles" | "corps" | "diviseur";
export const GENRES_NPTABLES: readonly GenreNpTables[] = ["inverse", "case", "nbInversibles", "corps", "diviseur"];
export const CHOIX_OUI_NON_NT = ["Oui", "Non"];

export interface DefiNpTables {
  genre: GenreNpTables;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  n: number;
  /** Élément concerné (inverse, diviseur) ou ligne (case). */
  x: number;
  y: number;
  attendu: string;
  explication: string;
}

export function genererDefiNpTables(graine: number): DefiNpTables {
  const al = creerAlea(graine);
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES_NPTABLES[(g - 1) % GENRES_NPTABLES.length];
  const niveau = Math.min(4, Math.floor((g - 1) / GENRES_NPTABLES.length));
  const [nmin, nmax] = [[5, 8], [5, 9], [6, 11], [6, 13], [7, 13]][niveau];
  const compos = Array.from({ length: nmax - nmin + 1 }, (_, k) => nmin + k).filter((m) => !estPremier(m));
  switch (genre) {
    case "inverse": {
      const n = al.entier(nmin, nmax);
      const liste = inversibles(n).filter((v) => v.x > 1);
      const v = al.parmi(liste);
      return {
        genre, type: "nombre", n, x: v.x, y: v.inv, attendu: String(v.inv),
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, quel est l'inverse de $\\overline{${v.x}}$ (l'entier $y$ de $0$ à $${n - 1}$ tel que $${v.x}y\\equiv 1\\pmod{${n}}$) ?`,
        indice: `Dans la ligne de ${v.x} de la table de multiplication, cherche la colonne où figure 1.`,
        explication: `${phraseCase("multiplication", n, v.x, v.inv)} : ${v.x}×${v.inv} ≡ 1 (mod ${n}), l'inverse de ${v.x} est ${v.inv}.`,
      };
    }
    case "case": {
      const n = al.entier(nmin, nmax);
      const i = al.entier(2, n - 1);
      const j = al.entier(2, n - 1);
      return {
        genre, type: "nombre", n, x: i, y: j, attendu: String((i * j) % n),
        enonce: `Dans la table de multiplication de $\\mathbb{Z}/${n}\\mathbb{Z}$, que contient la case de la ligne $${i}$ et de la colonne $${j}$ ?`,
        indice: `Calcule ${i} × ${j}, puis le reste de la division par ${n}.`,
        explication: `${phraseCase("multiplication", n, i, j)}.`,
      };
    }
    case "nbInversibles": {
      const n = al.entier(nmin, nmax);
      const s = synthese(n);
      return {
        genre, type: "nombre", n, x: 0, y: 0, attendu: String(s.nbInversibles),
        enonce: `Combien d'éléments de $\\mathbb{Z}/${n}\\mathbb{Z}$ sont inversibles (pour la multiplication) ?`,
        indice: `Un élément x est inversible quand sa ligne contient 1, c'est-à-dire quand PGCD(x ; ${n}) = 1.`,
        explication: `Inversibles modulo ${n} : {${s.invs.join(", ")}}, soit ${s.nbInversibles} éléments${s.premier ? ` (tous les éléments non nuls : ${n} est premier)` : ""}.`,
      };
    }
    case "corps": {
      const n = al.entier(nmin, nmax);
      const s = synthese(n);
      return {
        genre, type: "choix", choix: CHOIX_OUI_NON_NT, n, x: 0, y: 0, attendu: s.corps ? "Oui" : "Non",
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, tous les éléments non nuls sont-ils inversibles (c'est ce qu'on observe quand $\\mathbb{Z}/${n}\\mathbb{Z}$ est un corps) ?`,
        indice: `Regarde si chaque ligne non nulle de la table de multiplication contient un 1 : sinon, repère une ligne sans 1.`,
        explication: s.corps ? `Chaque x de 1 à ${n - 1} vérifie PGCD(x ; ${n}) = 1 : ${n} est premier, toutes les lignes non nulles contiennent un 1.` : `La ligne de ${lignesSansUn(n)[0]} ne contient pas de 1 (PGCD(${lignesSansUn(n)[0]} ; ${n}) = ${pgcdNb(lignesSansUn(n)[0], n)} ≠ 1) : tous les non nuls ne sont pas inversibles.`,
      };
    }
    case "diviseur": {
      const n = al.parmi(compos);
      const dz = diviseursDeZero(n);
      const d = dz[0];
      return {
        genre, type: "nombre", n, x: d.x, y: d.partenaires[0], attendu: String(d.x),
        enonce: `Donne un diviseur de zéro de $\\mathbb{Z}/${n}\\mathbb{Z}$ : un entier $x$ de $1$ à $${n - 1}$ tel que $xy\\equiv 0\\pmod{${n}}$ pour un certain $y$ de $1$ à $${n - 1}$.`,
        indice: `Cherche deux entiers non nuls dont le produit est un multiple de ${n} (par exemple en écrivant ${n} comme un produit).`,
        explication: `Diviseurs de zéro modulo ${n} : {${dz.map((z) => z.x).join(", ")}}. Par exemple ${d.x} × ${d.partenaires[0]} = ${d.x * d.partenaires[0]} = ${(d.x * d.partenaires[0]) / n}×${n}, donc ≡ 0.`,
      };
    }
  }
}

export function verifierDefiNpTables(defi: DefiNpTables, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 6);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const v = Number(l.valeur);
  if (defi.genre === "diviseur") return { ok: diviseursDeZero(defi.n).some((d) => d.x === v), explication: defi.explication };
  if (defi.genre === "inverse") return { ok: v >= 0 && v < defi.n && (defi.x * v) % defi.n === 1, explication: defi.explication };
  return { ok: String(v) === defi.attendu, explication: defi.explication };
}
