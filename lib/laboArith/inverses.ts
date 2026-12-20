/**
 * Logique pure de l'expérience « Inverses modulo n » (aucun React) : n de 2 à 999, a entier relatif (|a| ≤ 9999).
 * a est inversible modulo n ⇔ PGCD(a, n) = 1 ; l'inverse se lit dans une relation de Bézout au + nv = 1.
 */

import { creerAlea } from "./alea";
import { etapesRemontee, lireBorne, pgcdNb, solutionBezout } from "./bezout";
import { lireReponseEntier } from "./multiples";

export const N_MIN_INV = 2;
export const N_MAX_INV = 999;
export const A_MAX_INV = 9999;

export type LectureInv = { ok: true; valeur: number } | { ok: false; erreur: string };

export function lireModule(texte: string): LectureInv {
  const l = lireBorne(texte, N_MAX_INV);
  if (!l.ok) return { ok: false, erreur: `Choisis un module entier entre ${N_MIN_INV} et ${N_MAX_INV}.` };
  if (l.valeur < N_MIN_INV) return { ok: false, erreur: `Le module n doit être au moins ${N_MIN_INV}.` };
  return l;
}

export const lireA = (texte: string): LectureInv => lireBorne(texte, A_MAX_INV);

/** Reste dans [0, n−1]. */
export const reste = (a: number, n: number): number => ((a % n) + n) % n;

export interface AnalyseInverse {
  n: number;
  a: number;
  /** Reste de a modulo n, dans [0, n−1]. */
  ra: number;
  d: number;
  inversible: boolean;
  /** Inverse dans [1, n−1] (null si non inversible). */
  inverse: number | null;
}

export function analyseInverse(a: number, n: number): AnalyseInverse {
  const ra = reste(a, n);
  const d = ra === 0 ? n : pgcdNb(ra, n);
  if (d !== 1) return { n, a, ra, d, inversible: false, inverse: null };
  const s = solutionBezout(ra, n);
  return { n, a, ra, d, inversible: true, inverse: reste(s.u, n) };
}

/** Résidus a×k mod n pour k = 0..n−1 et nombre de k qui donnent chaque résidu. */
export function ligneMultiples(ra: number, n: number): { valeurs: number[]; compte: number[] } {
  const valeurs: number[] = [];
  const compte = new Array<number>(n).fill(0);
  for (let k = 0; k < n; k++) {
    const v = (ra * k) % n;
    valeurs.push(v);
    compte[v]++;
  }
  return { valeurs, compte };
}

export interface ElementInversible {
  a: number;
  inverse: number;
}

export interface StructureZn {
  inversibles: ElementInversible[];
  /** Éléments non nuls non inversibles ; `partenaire` = n/PGCD(a, n), tel que a × partenaire ≡ 0. */
  diviseursZero: Array<{ a: number; partenaire: number }>;
  premier: boolean;
}

export function structureZn(n: number): StructureZn {
  const inversibles: ElementInversible[] = [];
  const diviseursZero: StructureZn["diviseursZero"] = [];
  for (let a = 1; a < n; a++) {
    const A = analyseInverse(a, n);
    if (A.inversible) inversibles.push({ a, inverse: A.inverse as number });
    else diviseursZero.push({ a, partenaire: n / A.d });
  }
  return { inversibles, diviseursZero, premier: diviseursZero.length === 0 };
}

export const indicatriceEuler = (n: number): number => {
  let c = 0;
  for (let a = 1; a <= n; a++) if (pgcdNb(a, n) === 1) c++;
  return c;
};

/** Nombre de pas de l'animation du balayage k = 0..n−1 (au plus 24). */
export const nbPasBalayage = (n: number): number => Math.min(n, 24);
/** Nombre de valeurs de k déjà balayées au pas j (j de 0 à nbPasBalayage). */
export const kBalaye = (j: number, n: number): number => {
  const S = nbPasBalayage(n);
  return j >= S ? n : Math.round((j * n) / S);
};

export interface EtapeInverse {
  tex: string;
  explication: string;
}

const par = (x: number) => (x < 0 ? `(${x})` : String(x));

/** Étapes de calcul : réduction, PGCD, verdict, puis remontée (si inversible) ou explication des diviseurs de zéro. */
export function etapesInverse(a: number, n: number): EtapeInverse[] {
  const A = analyseInverse(a, n);
  const etapes: EtapeInverse[] = [];
  etapes.push({
    tex: `${a}\\equiv ${A.ra}\\pmod{${n}}`,
    explication: a >= 0 && a < n ? `${a} est déjà un reste modulo ${n}.` : `On remplace ${a} par son reste dans la division par ${n}, toujours entre 0 et ${n - 1} : ${a} = ${n}×${Math.floor(a / n)} + ${A.ra}.`,
  });
  if (A.ra === 0) {
    etapes.push({ tex: `\\mathrm{PGCD}(0,${n})=${n}`, explication: `Le reste est 0 : PGCD(0 ; ${n}) = ${n}, différent de 1. 0 n'a pas d'inverse : 0 × x ≡ 0 pour tout x.` });
    return etapes;
  }
  // Chaîne d'Euclide compacte.
  const chaine: string[] = [];
  let x = n;
  let y = A.ra;
  while (y !== 0) {
    chaine.push(`${x}=${y}\\times ${Math.floor(x / y)}+${x % y}`);
    [x, y] = [y, x % y];
  }
  etapes.push({
    tex: `\\begin{aligned}${chaine.join("\\\\")}\\end{aligned}`,
    explication: `Algorithme d'Euclide sur ${n} et ${A.ra} : le dernier reste non nul est ${A.d}.`,
  });
  etapes.push({
    tex: `\\mathrm{PGCD}(${A.ra},${n})=${A.d}${A.inversible ? "=1" : "\\neq 1"}`,
    explication: A.inversible
      ? `Le PGCD vaut 1 : ${A.ra} est inversible modulo ${n}.`
      : `Le PGCD vaut ${A.d}, différent de 1 : ${A.ra} n'est pas inversible modulo ${n}.`,
  });
  if (!A.inversible) {
    etapes.push({
      tex: `${A.ra}\\times ${n / A.d}=${(A.ra * n) / A.d}=${n}\\times ${A.ra / A.d}\\equiv 0\\pmod{${n}}`,
      explication: `Si ${A.ra} avait un inverse x, on aurait ${A.ra}x ≡ 1, donc ${A.ra}x − ${n}y = 1 serait un multiple de ${A.d} égal à 1 : impossible. Ici ${A.ra} est même un diviseur de zéro : ${A.ra} × ${n / A.d} ≡ 0 (mod ${n}) alors que ni ${A.ra} ni ${n / A.d} ne sont congrus à 0.`,
    });
    return etapes;
  }
  for (const e of etapesRemontee(A.ra, n).slice(1)) etapes.push(e);
  const s = solutionBezout(A.ra, n);
  etapes.push({
    tex: `${A.ra}\\times ${par(s.u)}+${n}\\times ${par(s.v)}=1\\ \\Rightarrow\\ ${A.ra}\\times ${par(s.u)}\\equiv 1\\pmod{${n}}`,
    explication: `En lisant l'égalité de Bézout modulo ${n}, le terme en ${n} disparaît : ${par(s.u)} est un inverse de ${A.ra}.`,
  });
  etapes.push({
    tex: `\\overline{${A.ra}}^{-1}=${A.inverse}\\quad(${s.u}\\equiv ${A.inverse}\\pmod{${n}})`,
    explication: `On ramène ${s.u} dans l'intervalle [1 ; ${n - 1}] : l'inverse de ${A.ra} modulo ${n} est ${A.inverse}.`,
  });
  etapes.push({
    tex: `${A.ra}\\times ${A.inverse}=${A.ra * (A.inverse as number)}=${n}\\times ${Math.floor((A.ra * (A.inverse as number)) / n)}+1\\equiv 1\\pmod{${n}}`,
    explication: `Vérification : ${A.ra} × ${A.inverse} = ${A.ra * (A.inverse as number)}, reste 1 dans la division par ${n}.`,
  });
  return etapes;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetInverse {
  id: string;
  libelle: string;
  a: number;
  n: number;
}

export const EXEMPLES_INVERSES: readonly PresetInverse[] = [
  { id: "i7-26", libelle: "7 mod 26", a: 7, n: 26 },
  { id: "i3-7", libelle: "3 mod 7", a: 3, n: 7 },
  { id: "i4-10", libelle: "4 mod 10 (non inversible)", a: 4, n: 10 },
  { id: "i5-12", libelle: "5 mod 12", a: 5, n: 12 },
  { id: "i6-13", libelle: "n = 13 (premier)", a: 6, n: 13 },
];

export function presetInverse(id: string | undefined): PresetInverse {
  return EXEMPLES_INVERSES.find((e) => e.id === id) ?? EXEMPLES_INVERSES[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreInverse = "inversible" | "inverse" | "compter" | "diviseurZero";

export interface DefiInverse {
  genre: GenreInverse;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  n: number;
  explication: string;
}

const GENRES: readonly GenreInverse[] = ["inversible", "inverse", "compter", "diviseurZero"];

export function genererDefiInverse(graine: number): DefiInverse {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "inversible": {
      const n = al.entier(6, 40);
      const a = al.entier(2, n - 1);
      const A = analyseInverse(a, n);
      return {
        genre,
        type: "choix",
        a,
        n,
        choix: ["Oui", "Non"],
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, la classe de $${a}$ est-elle inversible ?`,
        indice: `Calcule PGCD(${a} ; ${n}) : la classe est inversible exactement quand il vaut 1.`,
        explication: `PGCD(${a} ; ${n}) = ${A.d}, ${A.inversible ? "égal à 1 : oui, inversible" : "différent de 1 : non, pas inversible"}.`,
      };
    }
    case "inverse": {
      const n = al.entier(7, 40);
      let a = al.entier(2, n - 1);
      while (pgcdNb(a, n) !== 1) a = al.entier(2, n - 1);
      const A = analyseInverse(a, n);
      return {
        genre,
        type: "nombre",
        a,
        n,
        enonce: `Quel est l'inverse de $${a}$ modulo $${n}$ (l'entier $x$ de $1$ à $${n - 1}$ tel que $${a}x\\equiv 1\\pmod{${n}}$) ?`,
        indice: `Écris une relation de Bézout ${a}u + ${n}v = 1 ou essaie les multiples de ${a} jusqu'à tomber sur un reste 1.`,
        explication: `${a} × ${A.inverse} = ${a * (A.inverse as number)} = ${n}×${Math.floor((a * (A.inverse as number)) / n)} + 1, donc l'inverse de ${a} modulo ${n} est ${A.inverse}.`,
      };
    }
    case "compter": {
      const n = al.entier(6, 40);
      return {
        genre,
        type: "nombre",
        a: 1,
        n,
        enonce: `Combien d'éléments de $\\mathbb{Z}/${n}\\mathbb{Z}$ sont inversibles ?`,
        indice: `Compte les entiers de 1 à ${n - 1} qui sont premiers avec ${n}.`,
        explication: `Les éléments inversibles sont les ${indicatriceEuler(n)} entiers de 1 à ${n} premiers avec ${n} : ${structureZn(n).inversibles.map((e) => e.a).join(", ")}.`,
      };
    }
    case "diviseurZero": {
      let n = al.entier(6, 40);
      while (structureZn(n).premier) n = al.entier(6, 40);
      const dz = structureZn(n).diviseursZero;
      const { a } = al.parmi(dz);
      return {
        genre,
        type: "nombre",
        a,
        n,
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, trouve un entier $b$ de $1$ à $${n - 1}$ tel que $${a}\\times b\\equiv 0\\pmod{${n}}$ (un diviseur de zéro).`,
        indice: `PGCD(${a} ; ${n}) = ${pgcdNb(a, n)} : essaie b = ${n}/${pgcdNb(a, n)}.`,
        explication: `Avec b = ${n / pgcdNb(a, n)} : ${a}×${n / pgcdNb(a, n)} = ${(a * n) / pgcdNb(a, n)} est un multiple de ${n}. Les valeurs de b possibles sont les multiples de ${n / pgcdNb(a, n)} entre 1 et ${n - 1}.`,
      };
    }
  }
}

export function verifierDefiInverse(defi: DefiInverse, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const { a, n } = defi;
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === (analyseInverse(a, n).inversible ? "Oui" : "Non"), explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const x = l.valeur;
  if (defi.genre === "compter") return { ok: x === indicatriceEuler(n), explication: defi.explication };
  if (defi.genre === "inverse") return { ok: x >= 1 && x <= n - 1 && (a * x) % n === 1, explication: defi.explication };
  return { ok: x >= 1 && x <= n - 1 && (a * x) % n === 0, explication: defi.explication };
}
