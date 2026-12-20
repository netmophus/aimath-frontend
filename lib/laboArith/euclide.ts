/**
 * Logique pure de l'expérience « Algorithme d'Euclide » (aucun React). Les entrées sont des entiers relatifs de valeur
 * absolue au plus 9999 : on travaille sur les valeurs absolues, les calculs restent de petits `number` exacts.
 */

import { creerAlea } from "./alea";
import { lireEntier } from "@/lib/arithmetique";

export const EUCLIDE_MAX = 9999;

export type LectureBornee = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante (« − » ou « - », espaces) d'un entier relatif de valeur absolue au plus `max`. */
export function lireRelatifBorne(texte: string, max = EUCLIDE_MAX): LectureBornee {
  const l = lireEntier(texte.replace(/[\s  ]/g, ""), 12);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (Math.abs(v) > max) return { ok: false, erreur: `Choisis une valeur dont la valeur absolue ne dépasse pas ${max}.` };
  return { ok: true, valeur: v };
}

export interface DivisionEuclide {
  dividende: number;
  diviseur: number;
  q: number;
  r: number;
}

/** Divisions successives de max(|a|,|b|)... en partant de (|a|, |b|) : A = B q + r, puis (B, r), jusqu'au reste nul. Vide si b = 0. */
export function divisionsEuclide(a: number, b: number): DivisionEuclide[] {
  let x = Math.abs(a);
  let y = Math.abs(b);
  const r: DivisionEuclide[] = [];
  while (y !== 0) {
    const q = Math.floor(x / y);
    const reste = x - q * y;
    r.push({ dividende: x, diviseur: y, q, r: reste });
    x = y;
    y = reste;
  }
  return r;
}

/** PGCD (positif ; PGCD(0, 0) = 0). */
export function pgcdEuclide(a: number, b: number): number {
  const d = divisionsEuclide(a, b);
  return d.length === 0 ? Math.abs(a) : d[d.length - 1].diviseur;
}

export interface Carre {
  x: number;
  y: number;
  cote: number;
  /** Indice de la division (0 = première) qui découpe ce carré. */
  division: number;
}

export interface Geometrie {
  /** Largeur et hauteur du rectangle de départ (largeur = plus grand côté). */
  largeur: number;
  hauteur: number;
  carres: Carre[];
  /** Pour chaque division, le rectangle restant (r × diviseur) après découpage ; null si r = 0. */
  restes: Array<{ x: number; y: number; w: number; h: number } | null>;
}

/** Découpe géométrique : à chaque division, on enlève q carrés de côté = diviseur ; il reste un rectangle r × diviseur. */
export function geometrieEuclide(a: number, b: number): Geometrie {
  const A = Math.abs(a);
  const B = Math.abs(b);
  const largeur = Math.max(A, B);
  const hauteur = Math.min(A, B);
  const carres: Carre[] = [];
  const restes: Geometrie["restes"] = [];
  if (hauteur === 0) return { largeur, hauteur, carres, restes };
  let reg = { x: 0, y: 0, w: largeur, h: hauteur };
  const divs = divisionsEuclide(a, b);
  divs.forEach((d, i) => {
    if (d.q === 0) {
      // |a| < |b| : première division sans carré, le rectangle reste entier.
      restes.push({ ...reg });
      return;
    }
    const c = d.diviseur;
    const horizontal = reg.w >= reg.h;
    for (let k = 0; k < d.q; k++) carres.push({ x: horizontal ? reg.x + k * c : reg.x, y: horizontal ? reg.y : reg.y + k * c, cote: c, division: i });
    reg = horizontal ? { x: reg.x + d.q * c, y: reg.y, w: reg.w - d.q * c, h: reg.h } : { x: reg.x, y: reg.y + d.q * c, w: reg.w, h: reg.h - d.q * c };
    restes.push(d.r === 0 ? null : { ...reg });
  });
  return { largeur, hauteur, carres, restes };
}

/** Nombre de carrés du pavage final : (|a|/d)(|b|/d) = |ab|/d². */
export function nombreCarresPavage(a: number, b: number): number {
  const d = pgcdEuclide(a, b);
  if (d === 0) return 0;
  return (Math.abs(a) / d) * (Math.abs(b) / d);
}

export interface EtapeEuclide {
  /** Nombre de divisions déjà effectuées à cette étape. */
  nbDivisions: number;
  pavage: boolean;
  tex: string;
  explication: string;
}

/** Étapes : introduction, une par division, puis le pavage par des carrés de côté PGCD. */
export function etapesEuclide(a: number, b: number): EtapeEuclide[] {
  const A = Math.abs(a);
  const B = Math.abs(b);
  const divs = divisionsEuclide(a, b);
  const d = pgcdEuclide(a, b);
  const signe = a < 0 || b < 0;
  const etapes: EtapeEuclide[] = [];
  etapes.push({
    nbDivisions: 0,
    pavage: false,
    tex: signe ? `\\mathrm{PGCD}(${a},${b})=\\mathrm{PGCD}(${A},${B})` : `\\mathrm{PGCD}(${a},${b})\\ \\text{à calculer}`,
    explication: signe
      ? `Un diviseur de ${a} est aussi un diviseur de ${A} (et de même pour ${b}) : on travaille sur les valeurs absolues, ${A} et ${B}. Le rectangle de départ mesure ${Math.max(A, B)} sur ${Math.min(A, B)}.`
      : B === 0
        ? `Le deuxième nombre est nul : tout entier divise 0, donc PGCD(${A}, 0) = ${A}. Aucune division n'est nécessaire.`
        : `On divise ${A} par ${B}, puis ${B} par le reste, et ainsi de suite. Le rectangle de départ mesure ${Math.max(A, B)} sur ${Math.min(A, B)}.`,
  });
  divs.forEach((x, i) => {
    const premiere = i === 0 && x.dividende < x.diviseur;
    etapes.push({
      nbDivisions: i + 1,
      pavage: false,
      tex: `${x.dividende}=${x.diviseur}\\times ${x.q}+${x.r}`,
      explication: premiere
        ? `${x.dividende} < ${x.diviseur} : le quotient est 0 et le reste est ${x.r}. Cette première division échange simplement les deux nombres.`
        : x.r === 0
          ? `${x.dividende} = ${x.diviseur} × ${x.q} + 0 : le reste est nul, l'algorithme s'arrête. Le dernier reste non nul est ${x.diviseur} : c'est le PGCD. Sur la figure, ${x.q} carré${x.q > 1 ? "s" : ""} de côté ${x.diviseur} remplissent exactement le rectangle restant.`
          : `${x.dividende} = ${x.diviseur} × ${x.q} + ${x.r} : on découpe ${x.q} carré${x.q > 1 ? "s" : ""} de côté ${x.diviseur}. Il reste un rectangle ${x.r} sur ${x.diviseur} ; on recommence avec (${x.diviseur} ; ${x.r}).`,
    });
  });
  if (divs.length > 0) {
    const n = nombreCarresPavage(a, b);
    etapes.push({
      nbDivisions: divs.length,
      pavage: true,
      tex: `\\mathrm{PGCD}(${a},${b})=${d}\\qquad \\dfrac{${A}}{${d}}\\times\\dfrac{${B}}{${d}}=${n}`,
      explication: `Le rectangle ${A} × ${B} se pave exactement par des carrés de côté ${d}, le plus grand côté possible : il en faut ${A / d} × ${B / d} = ${n}.`,
    });
  } else {
    etapes.push({ nbDivisions: 0, pavage: true, tex: `\\mathrm{PGCD}(${a},0)=${A}`, explication: `Le PGCD est ${A}.` });
  }
  return etapes;
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetEuclide {
  id: string;
  libelle: string;
  a: number;
  b: number;
}

export const EXEMPLES_EUCLIDE: readonly PresetEuclide[] = [
  { id: "e252", libelle: "252 et 198", a: 252, b: 198 },
  { id: "e1071", libelle: "1071 et 462", a: 1071, b: 462 },
  { id: "eneg", libelle: "−420 et 156", a: -420, b: 156 },
  { id: "e35", libelle: "35 et 18 (premiers entre eux)", a: 35, b: 18 },
  { id: "e12", libelle: "12 et 36 (l'un divise l'autre)", a: 12, b: 36 },
  { id: "e91", libelle: "91 et 0", a: 91, b: 0 },
];

export function presetEuclide(id: string | undefined): PresetEuclide {
  return EXEMPLES_EUCLIDE.find((e) => e.id === id) ?? EXEMPLES_EUCLIDE[0];
}

/** Suite de Fibonacci : F(1) = F(2) = 1. */
export function fibonacci(n: number): number {
  let x = 0;
  let y = 1;
  for (let i = 0; i < n; i++) [x, y] = [y, x + y];
  return x;
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreEuclide = "pgcd" | "quotient" | "nbEtapes" | "retrouverB";

export interface DefiEuclide {
  genre: GenreEuclide;
  type: "nombre";
  enonce: string;
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreEuclide[] = ["pgcd", "quotient", "nbEtapes", "retrouverB"];

export function genererDefiEuclide(graine: number): DefiEuclide {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "pgcd": {
      const g = al.entier(2, 14);
      const a = g * al.entier(3, 30);
      const b = g * al.entierSauf(3, 30, a / g);
      const d = pgcdEuclide(a, b);
      return {
        genre,
        type: "nombre",
        enonce: `Calcule $\\mathrm{PGCD}(${a},${b})$ avec l'algorithme d'Euclide.`,
        indice: `Divise ${Math.max(a, b)} par ${Math.min(a, b)}, puis recommence avec le diviseur et le reste, jusqu'à un reste nul.`,
        attendu: String(d),
        explication: divisionsEuclide(a, b).map((x) => `${x.dividende} = ${x.diviseur} × ${x.q} + ${x.r}`).join(" ; ") + ` : le dernier reste non nul est ${d}.`,
      };
    }
    case "quotient": {
      const a = al.entier(100, 999);
      const b = al.entierSauf(20, 99, a);
      const divs = divisionsEuclide(a, b);
      const i = al.entier(0, Math.max(0, divs.length - 2));
      const x = divs[i];
      return {
        genre,
        type: "nombre",
        enonce: `Dans l'algorithme d'Euclide appliqué à $${a}$ et $${b}$, quel est le quotient de la division numéro $${i + 1}$ ?`,
        indice: i === 0 ? `Divise ${a} par ${b}.` : `La division numéro ${i + 1} divise ${x.dividende} par ${x.diviseur} (le diviseur et le reste de la division précédente).`,
        attendu: String(x.q),
        explication: `Division numéro ${i + 1} : ${x.dividende} = ${x.diviseur} × ${x.q} + ${x.r}, le quotient est ${x.q}.`,
      };
    }
    case "nbEtapes": {
      const a = al.entier(100, 999);
      const b = al.entierSauf(10, 99, a);
      const divs = divisionsEuclide(a, b);
      return {
        genre,
        type: "nombre",
        enonce: `Combien de divisions euclidiennes (la dernière, de reste nul, comprise) faut-il pour calculer $\\mathrm{PGCD}(${a},${b})$ ?`,
        indice: `Effectue les divisions jusqu'à obtenir un reste nul et compte-les toutes.`,
        attendu: String(divs.length),
        explication: divs.map((x) => `${x.dividende} = ${x.diviseur} × ${x.q} + ${x.r}`).join(" ; ") + ` : ${divs.length} divisions.`,
      };
    }
    case "retrouverB": {
      const b = al.entier(15, 90);
      const q = al.entier(2, 9);
      const r = al.entier(1, b - 1);
      const a = b * q + r;
      return {
        genre,
        type: "nombre",
        enonce: `La division euclidienne de $${a}$ par un entier $b$ donne le quotient $${q}$ et le reste $${r}$. Quelle est la valeur de $b$ ?`,
        indice: `On a ${a} = b × ${q} + ${r}, donc b × ${q} = ${a} − ${r}.`,
        attendu: String(b),
        explication: `${a} − ${r} = ${a - r} = b × ${q}, donc b = ${a - r} ÷ ${q} = ${b}. On vérifie que le reste ${r} est bien inférieur à ${b}.`,
      };
    }
  }
}

export function verifierDefiEuclide(defi: DefiEuclide, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
