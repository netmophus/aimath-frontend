/**
 * Logique pure de l'expérience « Rectangles et diviseurs » (aucun React) : disposer |n| objets en lignes et colonnes.
 * Limites : |n| ≤ 10 000 (liste des couples), dessin des points seulement si |n| ≤ 400, rectangle limité à 800 cases.
 */

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";
import { estPremier, racineEntiere } from "@/lib/premiers";

export const BORNE_LISTE = 10_000;
export const BORNE_DESSIN = 400;
export const MAX_CASES = 800;

export type LectureRect = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit un entier relatif |n| ≤ 10 000 (espaces et signe « − » tolérés). */
export function lireNprect(texte: string): LectureRect {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (Math.abs(l.valeur) > BORNE_LISTE) return { ok: false, erreur: `Valeur trop grande : choisis un entier entre −${BORNE_LISTE.toLocaleString("fr-FR")} et ${BORNE_LISTE.toLocaleString("fr-FR")}.` };
  return { ok: true, valeur: l.valeur };
}

/** Diviseurs positifs de m ≥ 1, ordre croissant. */
export function diviseursDe(m: number): number[] {
  const bas: number[] = [];
  const haut: number[] = [];
  for (let d = 1; d * d <= m; d++) {
    if (m % d === 0) {
      bas.push(d);
      if (d * d !== m) haut.unshift(m / d);
    }
  }
  return [...bas, ...haut];
}

/** Couples (d, m/d) avec d ≤ m/d : « à l'ordre près ». */
export function couplesDiviseurs(m: number): Array<[number, number]> {
  if (m < 1) return [];
  return diviseursDe(m)
    .filter((d) => d * d <= m)
    .map((d) => [d, m / d] as [number, number]);
}

/** Dispositions rectangulaires sans reste : (lignes, colonnes) avec lignes × colonnes = m, les deux orientations comptées. */
export function dispositionsExactes(m: number): Array<[number, number]> {
  return diviseursDe(m).map((l) => [l, m / l] as [number, number]);
}

export type Categorie = "zero" | "unite" | "premier" | "compose";

export function categorie(n: number): Categorie {
  const m = Math.abs(n);
  if (m === 0) return "zero";
  if (m === 1) return "unite";
  return estPremier(m) ? "premier" : "compose";
}

export interface VerdictRect {
  categorie: Categorie;
  titre: string;
  texte: string;
}

/** Diagnostic en français pour n (positif ou négatif). */
export function verdictRect(n: number): VerdictRect {
  const m = Math.abs(n);
  const cat = categorie(n);
  const neg = n < 0;
  if (cat === "zero")
    return {
      categorie: cat,
      titre: "0 : ni premier ni composé",
      texte: "Avec 0 objet, il n'y a rien à ranger : chaque entier divise 0 (0 = d × 0), donc 0 a une infinité de diviseurs. Il n'a pas exactement deux diviseurs positifs : il n'est pas premier, et on ne le range pas non plus parmi les composés.",
    };
  if (cat === "unite")
    return {
      categorie: cat,
      titre: `${n} : ni premier ni composé`,
      texte: neg
        ? "−1 est inversible dans ℤ (−1 × −1 = 1) : c'est une unité. Ses diviseurs sont 1 et −1 seulement ; il n'est ni premier ni composé."
        : "Avec 1 objet, un seul rectangle (1 × 1) : 1 n'a qu'un seul diviseur positif, alors qu'un nombre premier en a exactement deux. 1 n'est ni premier ni composé.",
    };
  if (cat === "premier") {
    const base = `${m} n'a que les diviseurs positifs 1 et ${m} : un seul couple 1 × ${m} (à l'ordre près), c'est-à-dire un rangement en une ligne ou en une colonne et aucun autre sans reste. Donc ${m} est premier dans ℕ.`;
    return {
      categorie: cat,
      titre: neg ? `${n} : élément premier de ℤ (|n| = ${m} est premier)` : `${n} est premier`,
      texte: neg
        ? `${base} Convention dans ℤ : les éléments premiers sont les entiers ±p avec p premier. ${n} = (−1) × ${m} a exactement quatre diviseurs : 1, −1, ${m} et −${m}.`
        : base,
    };
  }
  const c = couplesDiviseurs(m).filter(([d]) => d > 1)[0];
  const base = `${m} admet le rangement ${c[0]} × ${c[1]} (reste 0) en plus de 1 × ${m} : il a au moins trois diviseurs positifs, donc ${m} est composé.`;
  return {
    categorie: cat,
    titre: neg ? `${n} : composé (non premier dans ℤ)` : `${n} est composé`,
    texte: neg ? `${base} Dans ℤ, ${n} n'est pas un élément premier : il a plus de quatre diviseurs.` : base,
  };
}

// --- Rectangle manipulé par l'élève --------------------------------------------------------------------------

export interface AnalyseRect {
  total: number;
  lignes: number;
  colonnes: number;
  capacite: number;
  /** Objets placés dans le rectangle (min(total, capacité)). */
  places: number;
  /** Objets qui ne rentrent pas : n − l×c si positif. */
  reste: number;
  /** Cases vides : l×c − n si positif. */
  vides: number;
  exacte: boolean;
  /** Division euclidienne n = l × q + r (nombre de lignes fixé). */
  q: number;
  r: number;
}

export function analyseRect(total: number, lignes: number, colonnes: number): AnalyseRect {
  const capacite = lignes * colonnes;
  return {
    total,
    lignes,
    colonnes,
    capacite,
    places: Math.min(total, capacite),
    reste: Math.max(0, total - capacite),
    vides: Math.max(0, capacite - total),
    exacte: capacite === total,
    q: Math.floor(total / lignes),
    r: total % lignes,
  };
}

/** Texte « reste / manque » pour l'affichage. */
export function phraseRect(a: AnalyseRect): string {
  if (a.exacte) return `${a.lignes} × ${a.colonnes} = ${a.total} : disposition exacte, reste 0.`;
  if (a.reste > 0) return `${a.lignes} × ${a.colonnes} = ${a.capacite} < ${a.total} : il reste ${a.reste} objet${a.reste > 1 ? "s" : ""} hors du rectangle. Pas de disposition exacte.`;
  return `${a.lignes} × ${a.colonnes} = ${a.capacite} > ${a.total} : il manque ${a.vides} objet${a.vides > 1 ? "s" : ""} pour remplir le rectangle. Pas de disposition exacte.`;
}

/** Règle une dimension (« l » ou « c ») dans [1, m] et ajuste l'autre pour que l × c ≤ MAX_CASES. */
export function ajusterDimensions(m: number, lignes: number, colonnes: number, quoi: "l" | "c", valeur: number): { lignes: number; colonnes: number } {
  const v = Math.max(1, Math.min(Math.max(1, m), Math.round(valeur)));
  let l = quoi === "l" ? v : lignes;
  let c = quoi === "c" ? v : colonnes;
  if (l * c > MAX_CASES) {
    if (quoi === "l") c = Math.max(1, Math.floor(MAX_CASES / l));
    else l = Math.max(1, Math.floor(MAX_CASES / c));
  }
  return { lignes: l, colonnes: c };
}

/** Disposition de départ : le couple exact le plus « carré » (plus grand diviseur ≤ √m). */
export function dispositionInitiale(m: number): { lignes: number; colonnes: number } {
  if (m < 1) return { lignes: 1, colonnes: 1 };
  const r = racineEntiere(m);
  let d = r;
  while (m % d !== 0) d--;
  return { lignes: d, colonnes: m / d };
}

export interface EssaiLignes {
  lignes: number;
  q: number;
  r: number;
  exact: boolean;
}

/** Essais successifs : k lignes pour k = 1 … ⌊√m⌋ ; au-delà, les couples se répètent dans l'autre ordre. */
export function essaisLignes(m: number): EssaiLignes[] {
  if (m < 1) return [];
  const res: EssaiLignes[] = [];
  for (let k = 1; k * k <= m; k++) res.push({ lignes: k, q: Math.floor(m / k), r: m % k, exact: m % k === 0 });
  return res;
}

/** Explication de l'unicité du couple pour un nombre premier : essais avec 2 … ⌊√p⌋ lignes tous avec reste non nul. */
export function pourquoiPremier(p: number): string {
  const essais = essaisLignes(p).filter((e) => e.lignes > 1);
  if (essais.length === 0) return `${p} < 4 : il n'y a aucun nombre de lignes k avec 2 ⩽ k et k² ⩽ ${p}, donc aucun rangement autre que 1 × ${p}.`;
  const liste = essais.slice(0, 6).map((e) => `${e.lignes} lignes : reste ${e.r}`).join(" ; ");
  return `Essais avec 2 lignes, 3 lignes, … jusqu'à ${essais[essais.length - 1].lignes} lignes (k² ⩽ ${p}) : ${liste}${essais.length > 6 ? " ; …" : ""}. Aucun reste n'est nul : seul reste 1 × ${p}, et ${p} × 1 en changeant l'ordre.`;
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetRect {
  id: string;
  libelle: string;
  n: number;
}

export const EXEMPLES_RECT: readonly PresetRect[] = [
  { id: "n12", libelle: "12", n: 12 },
  { id: "n17", libelle: "17", n: 17 },
  { id: "n24", libelle: "24", n: 24 },
  { id: "n29", libelle: "29", n: 29 },
  { id: "n1", libelle: "1", n: 1 },
  { id: "n0", libelle: "0", n: 0 },
  { id: "nm13", libelle: "−13", n: -13 },
];

export function presetRect(id: string | undefined): PresetRect {
  return EXEMPLES_RECT.find((e) => e.id === id) ?? EXEMPLES_RECT[0];
}

// --- Guides --------------------------------------------------------------------------------------------------

export function verifierNombreSaisi(saisie: string, attendu: number, bon: string, mauvais: string): { ok: boolean; message: string; saisieInvalide?: boolean } {
  const l = lireReponseEntier(saisie);
  if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
  return l.valeur === attendu ? { ok: true, message: bon } : { ok: false, message: mauvais };
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreRect = "compterDispositions" | "estPremier" | "trouverPremier" | "resteLignes" | "classe";

const GENRES: readonly GenreRect[] = ["compterDispositions", "estPremier", "trouverPremier", "resteLignes", "classe"];
export const NB_TYPES_RECT = GENRES.length;

export interface DefiRect {
  genre: GenreRect;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  n: number;
  /** Paramètre secondaire : nombre de lignes (resteLignes), borne basse (trouverPremier). */
  p?: number;
  /** Borne haute (trouverPremier). */
  q?: number;
  explication: string;
}

const CHOIX_CLASSE = ["Premier", "Composé", "Ni premier ni composé"];

export function genererDefiRect(graine: number): DefiRect {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % NB_TYPES_RECT];
  const niveau = Math.min(Math.floor((g - 1) / NB_TYPES_RECT), 4);
  const al = creerAlea(g * 31 + 7);
  const hi = [20, 40, 80, 150, 300][niveau];
  switch (genre) {
    case "compterDispositions": {
      const n = al.entier(6, hi);
      const l = dispositionsExactes(n);
      return {
        genre,
        type: "nombre",
        n,
        enonce: `Avec $${n}$ objets, combien de dispositions rectangulaires sans reste existent-elles (lignes × colonnes, $3\\times 4$ et $4\\times 3$ comptant pour deux) ?`,
        indice: `Cherche tous les entiers l qui divisent ${n} : chacun donne une disposition l × ${n}/l.`,
        explication: `Les dispositions correspondent aux diviseurs positifs de ${n} : ${diviseursDe(n).join(", ")}. Il y en a ${l.length} : ${l.map(([a, b]) => `${a}×${b}`).join(", ")}.`,
      };
    }
    case "estPremier": {
      const n = al.entier(10, hi);
      const premier = estPremier(n);
      const cp = couplesDiviseurs(n);
      return {
        genre,
        type: "choix",
        n,
        choix: ["Oui", "Non"],
        enonce: `Peut-on ranger $${n}$ objets en rectangle avec au moins deux lignes et au moins deux colonnes, sans reste ? (Oui : $${n}$ est composé ; Non : $${n}$ est premier.)`,
        indice: `Un nombre premier n'a que le couple 1 × ${n}. Teste des nombres de lignes 2, 3, 4… jusqu'à √${n}.`,
        explication: premier ? `Les essais avec 2 à ${racineEntiere(n)} lignes laissent tous un reste : ${n} est premier, seul le couple 1×${n} existe. Réponse : Non.` : `${n} = ${cp.find(([d]) => d > 1)![0]} × ${cp.find(([d]) => d > 1)![1]} : ce rangement a deux lignes ou plus et deux colonnes ou plus. Réponse : Oui.`,
      };
    }
    case "trouverPremier": {
      const a = al.entier(10, 10 + hi / 2);
      let b = a + 12 + niveau * 6;
      while (!(a <= b && Array.from({ length: b - a + 1 }, (_, i) => a + i).some(estPremier))) b++;
      const liste = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(estPremier);
      return {
        genre,
        type: "nombre",
        n: a,
        p: a,
        q: b,
        enonce: `Donne un nombre d'objets entre $${a}$ et $${b}$ (inclus) qui ne peut se ranger qu'en une seule ligne ou une seule colonne (couple $1\\times n$ uniquement).`,
        indice: `Cherche un entier entre ${a} et ${b} sans diviseur autre que 1 et lui-même.`,
        explication: `Les nombres premiers entre ${a} et ${b} sont : ${liste.join(", ")}. Chacun n'a que le couple 1 × n.`,
      };
    }
    case "resteLignes": {
      const n = al.entier(15, hi + 10);
      const l = al.entier(3, 9);
      return {
        genre,
        type: "nombre",
        n,
        p: l,
        enonce: `On range $${n}$ objets en $${l}$ lignes en mettant le plus de colonnes complètes possible. Combien d'objets restent hors des colonnes complètes ?`,
        indice: `Fais la division euclidienne de ${n} par ${l} : ${n} = ${l} × q + r.`,
        explication: `${n} = ${l} × ${Math.floor(n / l)} + ${n % l} : il y a ${Math.floor(n / l)} colonnes complètes et un reste de ${n % l}. La disposition est exacte seulement si le reste est nul.`,
      };
    }
    case "classe": {
      const pool: number[] = [];
      if (niveau === 0) pool.push(0, 1);
      for (let i = 0; i < 6; i++) pool.push(al.entier(2, hi));
      const n = al.parmi(pool);
      const c = categorie(n);
      const attendu = c === "premier" ? CHOIX_CLASSE[0] : c === "compose" ? CHOIX_CLASSE[1] : CHOIX_CLASSE[2];
      return {
        genre,
        type: "choix",
        n,
        choix: CHOIX_CLASSE,
        enonce: `Dans $\\mathbb{N}$, le nombre $${n}$ est-il premier, composé, ou ni l'un ni l'autre ?`,
        indice: `Un premier a exactement deux diviseurs positifs ; un composé en a au moins trois ; 0 et 1 sont à part.`,
        explication: `${verdictRect(n).texte} Réponse : ${attendu}.`,
      };
    }
  }
}

export function verifierDefiRect(d: DefiRect, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (d.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    let attendu: string;
    if (d.genre === "estPremier") attendu = estPremier(d.n) ? "Non" : "Oui";
    else {
      const c = categorie(d.n);
      attendu = c === "premier" ? CHOIX_CLASSE[0] : c === "compose" ? CHOIX_CLASSE[1] : CHOIX_CLASSE[2];
    }
    return { ok: reponse === attendu, explication: d.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  const v = l.valeur;
  if (d.genre === "compterDispositions") return { ok: v === diviseursDe(d.n).length, explication: d.explication };
  if (d.genre === "resteLignes") return { ok: v === d.n % (d.p as number), explication: d.explication };
  return { ok: v >= (d.p as number) && v <= (d.q as number) && estPremier(v), explication: d.explication };
}
