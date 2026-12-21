/**
 * Logique pure de l'expérience « Répartition des nombres premiers » (approfondissement ; aucun React).
 * Intervalle [a ; b] d'entiers positifs (b ≤ 100 000, au plus 300 entiers affichés) : crible segmenté, écarts,
 * premiers jumeaux, proportion ; fonction π(n) = nombre de premiers ≤ n (table construite une seule fois par crible).
 * Les observations faites ici ne sont pas des démonstrations générales.
 */

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";
import { lireNaturel } from "@/lib/premiers";

export const BORNE_MAX = 100_000;
export const LARGEUR_MAX = 300;
export const LARGEUR_MIN = 10;

export type LectureIntervalle = { ok: true; a: number; b: number } | { ok: false; erreur: string };

/** Lit [a ; b] : 1 ≤ a ≤ b ≤ 100 000 et au plus 300 entiers. */
export function lireIntervalle(texteA: string, texteB: string): LectureIntervalle {
  const la = lireNaturel(texteA, 1, BORNE_MAX);
  if (!la.ok) return { ok: false, erreur: `Borne a : ${la.erreur}` };
  const lb = lireNaturel(texteB, 1, BORNE_MAX);
  if (!lb.ok) return { ok: false, erreur: `Borne b : ${lb.erreur}` };
  if (la.valeur > lb.valeur) return { ok: false, erreur: "Il faut a ≤ b." };
  const largeur = lb.valeur - la.valeur + 1;
  if (largeur > LARGEUR_MAX) return { ok: false, erreur: `L'intervalle contient ${largeur} entiers : on en affiche au plus ${LARGEUR_MAX}.` };
  return { ok: true, a: la.valeur, b: lb.valeur };
}

/** Crible segmenté : `est[i]` vaut vrai si a + i est premier. Coût : O((b − a) log log b + √b). */
export function criblerSegment(a: number, b: number): boolean[] {
  const n = b - a + 1;
  const est = new Array<boolean>(n).fill(true);
  for (let i = 0; i < n; i++) if (a + i < 2) est[i] = false;
  for (let p = 2; p * p <= b; p++) {
    const debut = Math.max(p * p, Math.ceil(a / p) * p);
    for (let m = debut; m <= b; m += p) est[m - a] = false;
  }
  return est;
}

export type TypeNombre = "premier" | "compose" | "unite";

export interface CaseNombre {
  n: number;
  type: TypeNombre;
  /** Autre membre du couple de jumeaux (p, p+2) présent dans l'intervalle, sinon null. */
  jumeau: number | null;
  /** Plus petit diviseur premier pour un composé. */
  plusPetitDiviseur: number | null;
}

export interface EcartPremiers {
  de: number;
  vers: number;
  ecart: number;
}

export interface AnalyseIntervalle {
  a: number;
  b: number;
  cases: CaseNombre[];
  premiers: number[];
  ecarts: EcartPremiers[];
  jumeaux: Array<[number, number]>;
  nbEntiers: number;
  nbPremiers: number;
  nbComposes: number;
  /** Proportion de premiers parmi les entiers de [a ; b], dans [0 ; 1]. */
  proportion: number;
  plusGrandEcart: EcartPremiers | null;
}

function plusPetitDiviseurPremier(n: number): number {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}

export function analyserIntervalle(a: number, b: number): AnalyseIntervalle {
  const est = criblerSegment(a, b);
  const premiers: number[] = [];
  for (let i = 0; i < est.length; i++) if (est[i]) premiers.push(a + i);
  const ensemble = new Set(premiers);
  const jumeaux: Array<[number, number]> = premiers.filter((p) => ensemble.has(p + 2)).map((p) => [p, p + 2]);
  const cases: CaseNombre[] = est.map((premier, i) => {
    const n = a + i;
    const jumeau = premier ? (ensemble.has(n + 2) ? n + 2 : ensemble.has(n - 2) ? n - 2 : null) : null;
    if (premier) return { n, type: "premier", jumeau, plusPetitDiviseur: null };
    if (n < 2) return { n, type: "unite", jumeau: null, plusPetitDiviseur: null };
    return { n, type: "compose", jumeau: null, plusPetitDiviseur: plusPetitDiviseurPremier(n) };
  });
  const ecarts: EcartPremiers[] = [];
  for (let i = 1; i < premiers.length; i++) ecarts.push({ de: premiers[i - 1], vers: premiers[i], ecart: premiers[i] - premiers[i - 1] });
  let plusGrandEcart: EcartPremiers | null = null;
  for (const e of ecarts) if (!plusGrandEcart || e.ecart > plusGrandEcart.ecart) plusGrandEcart = e;
  const nbEntiers = b - a + 1;
  const nbUnites = cases.filter((c) => c.type === "unite").length;
  return {
    a,
    b,
    cases,
    premiers,
    ecarts,
    jumeaux,
    nbEntiers,
    nbPremiers: premiers.length,
    nbComposes: nbEntiers - premiers.length - nbUnites,
    proportion: premiers.length / nbEntiers,
    plusGrandEcart,
  };
}

// --- Zoom et déplacement ------------------------------------------------------------------------------------

function caler(a: number, largeur: number): { a: number; b: number } {
  const na = Math.max(1, Math.min(a, BORNE_MAX - largeur + 1));
  return { a: na, b: na + largeur - 1 };
}

/** Zoom avant (largeur divisée par 2, au moins 10) ou arrière (largeur doublée, au plus 300), centre conservé. */
export function zoomer(a: number, b: number, sens: "plus" | "moins"): { a: number; b: number } {
  const largeur = b - a + 1;
  const nl = sens === "plus" ? Math.max(LARGEUR_MIN, Math.ceil(largeur / 2)) : Math.min(LARGEUR_MAX, largeur * 2);
  const na = Math.round((a + b) / 2 - (nl - 1) / 2);
  return caler(na, nl);
}

/** Déplacement d'une demi-largeur vers la gauche (−1) ou la droite (+1). */
export function decaler(a: number, b: number, sens: -1 | 1): { a: number; b: number } {
  const largeur = b - a + 1;
  return caler(a + sens * Math.max(1, Math.floor(largeur / 2)), largeur);
}

/** Intervalle de largeur donnée commençant en a (borné). */
export function intervalleDepuis(a: number, largeur: number): { a: number; b: number } {
  const l = Math.max(LARGEUR_MIN, Math.min(LARGEUR_MAX, Math.round(largeur)));
  return caler(Math.round(a), l);
}

// --- π(n) ----------------------------------------------------------------------------------------------------

let cachePi: Uint32Array | null = null;

/** Table π(0..100 000), calculée une seule fois (crible d'Ératosthène : environ 10^6 opérations). */
export function tablePi(): Uint32Array {
  if (cachePi) return cachePi;
  const est = new Uint8Array(BORNE_MAX + 1).fill(1);
  est[0] = 0;
  est[1] = 0;
  for (let p = 2; p * p <= BORNE_MAX; p++) if (est[p]) for (let m = p * p; m <= BORNE_MAX; m += p) est[m] = 0;
  const t = new Uint32Array(BORNE_MAX + 1);
  for (let n = 1; n <= BORNE_MAX; n++) t[n] = t[n - 1] + est[n];
  cachePi = t;
  return t;
}

/** π(n) : nombre de premiers ≤ n (0 ≤ n ≤ 100 000). */
export function piDe(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > BORNE_MAX) throw new RangeError("n doit être un entier entre 0 et 100 000.");
  return tablePi()[n];
}

/** n / ln n : simple ordre de grandeur (comparaison facultative, non démontrée ici). */
export function nSurLn(n: number): number {
  return n < 2 ? 0 : n / Math.log(n);
}

export interface PointCourbe {
  x: number;
  y: number;
}

/** Points de la courbe en escalier de π sur [0 ; n] : exacte jusqu'à n = 1 000, échantillonnée (500 pas) au-delà. */
export function pointsEscalier(n: number): { points: PointCourbe[]; exacte: boolean } {
  const pi = tablePi();
  const points: PointCourbe[] = [{ x: 0, y: 0 }];
  if (n <= 1000) {
    for (let k = 2; k <= n; k++) {
      if (pi[k] !== pi[k - 1]) {
        points.push({ x: k, y: pi[k - 1] });
        points.push({ x: k, y: pi[k] });
      }
    }
    points.push({ x: n, y: pi[n] });
    return { points, exacte: true };
  }
  let precedent = 0;
  for (let i = 1; i <= 500; i++) {
    const x = Math.round((i * n) / 500);
    points.push({ x, y: pi[precedent] }, { x, y: pi[x] });
    precedent = x;
  }
  return { points, exacte: false };
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetRepart {
  id: string;
  libelle: string;
  a: number;
  b: number;
  n: number;
}

export const EXEMPLES_REPART: readonly PresetRepart[] = [
  { id: "r1-100", libelle: "1 à 100", a: 1, b: 100, n: 100 },
  { id: "r1000", libelle: "1 000 à 1 100", a: 1000, b: 1100, n: 1000 },
  { id: "r1320", libelle: "Grand écart : 1 320 à 1 370", a: 1320, b: 1370, n: 2000 },
  { id: "r99700", libelle: "99 701 à 100 000", a: 99701, b: 100000, n: 100000 },
];

export function presetRepart(id: string | undefined): PresetRepart {
  return EXEMPLES_REPART.find((e) => e.id === id) ?? EXEMPLES_REPART[0];
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreRepart = "compter" | "ecart" | "jumeaux" | "pi";
const GENRES: readonly GenreRepart[] = ["compter", "ecart", "jumeaux", "pi"];

export interface DefiRepart {
  genre: GenreRepart;
  type: "nombre";
  enonce: string;
  indice: string;
  explication: string;
  /** Bonne réponse (entier). */
  reponse: number;
  a: number;
  b: number;
}

const liste = (l: number[]) => (l.length === 0 ? "aucun" : l.join(", "));

export function genererDefiRepart(graine: number): DefiRepart {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const d = Math.min(4, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g);
  const largeur = [20, 30, 50, 80, 120][d] * (genre === "jumeaux" ? 2 : 1);
  const debutMax = [50, 500, 5000, 30000, 90000][d];
  const a = al.entier(1, Math.min(debutMax, BORNE_MAX - largeur));
  let b = a + largeur - 1;
  if (genre === "pi") {
    const n = al.entier([30, 60, 100, 300, 1000][d], [60, 120, 300, 1000, 5000][d]);
    return {
      genre,
      type: "nombre",
      a: 1,
      b: n,
      reponse: piDe(n),
      enonce: `Combien y a-t-il de nombres premiers inférieurs ou égaux à $${n}$ (valeur de $\\pi(${n})$) ?`,
      indice: `Place l'intervalle [1 ; ${Math.min(n, LARGEUR_MAX)}] dans l'outil, ou lis π(n) sur le graphique en réglant n = ${n}.`,
      explication: `Le crible donne π(${n}) = ${piDe(n)}.`,
    };
  }
  let an = analyserIntervalle(a, b);
  if (genre === "ecart") {
    while (an.nbPremiers < 2 && b < BORNE_MAX && b - a + 1 < LARGEUR_MAX) {
      b = Math.min(BORNE_MAX, b + 10);
      an = analyserIntervalle(a, b);
    }
    const e = an.plusGrandEcart;
    const ecart = e ? e.ecart : 0;
    return {
      genre,
      type: "nombre",
      a,
      b,
      reponse: ecart,
      enonce: `Dans l'intervalle $[${a}\\,;\\,${b}]$, quel est le plus grand écart entre deux nombres premiers consécutifs de cet intervalle ?`,
      indice: "Repère les premiers sur la droite, calcule chaque écart (différence de deux premiers qui se suivent) et garde le plus grand.",
      explication: `Premiers de l'intervalle : ${liste(an.premiers)}. Écarts : ${liste(an.ecarts.map((x) => x.ecart))}. ${e ? `Le plus grand est ${e.ecart} (de ${e.de} à ${e.vers}).` : "Il y a moins de deux premiers : aucun écart."}`,
    };
  }
  if (genre === "jumeaux") {
    return {
      genre,
      type: "nombre",
      a,
      b,
      reponse: an.jumeaux.length,
      enonce: `Combien de couples de premiers jumeaux $(p,\\,p+2)$ avec $p$ et $p+2$ tous deux dans $[${a}\\,;\\,${b}]$ y a-t-il ?`,
      indice: "Un couple de jumeaux est formé de deux premiers dont la différence vaut exactement 2 (écart de 2 dans la liste).",
      explication: `Couples trouvés : ${an.jumeaux.length === 0 ? "aucun" : an.jumeaux.map(([p, q]) => `(${p}, ${q})`).join(", ")}, soit ${an.jumeaux.length}.`,
    };
  }
  return {
    genre,
    type: "nombre",
    a,
    b,
    reponse: an.nbPremiers,
    enonce: `Combien y a-t-il de nombres premiers dans l'intervalle $[${a}\\,;\\,${b}]$ (bornes comprises) ?`,
    indice: `Les entiers pairs sont composés sauf 2 ; teste les autres avec les premiers jusqu'à ${Math.floor(Math.sqrt(b))}.`,
    explication: `Premiers de l'intervalle : ${liste(an.premiers)}, donc ${an.nbPremiers} (sur ${an.nbEntiers} entiers).`,
  };
}

export function verifierDefiRepart(defi: DefiRepart, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === defi.reponse, explication: defi.explication };
}
