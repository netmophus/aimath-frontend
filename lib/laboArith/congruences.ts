/**
 * Logique pure de l'expérience « Congruences : a, b et n » (aucun React). Entiers petits et exacts
 * (a et b dans [−60, 60], n dans [2, 24]). Deux divisions euclidiennes côte à côte, verdict de congruence,
 * vérification n | (a − b), plan d'animation « on retire n » / « on ajoute n » jusqu'aux restes, exemples et défis.
 */

import { creerAlea } from "./alea";
import { divEucl, lireEntierBorne, par, txt } from "./division";

export { divEucl, lireEntierBorne, par, txt };

export const AB_MIN = -60;
export const AB_MAX = 60;
export const N_MIN = 2;
export const N_MAX = 24;

export interface AnalyseCong {
  a: number;
  b: number;
  n: number;
  qa: number;
  ra: number;
  qb: number;
  rb: number;
  congrus: boolean;
  /** a − b. */
  diff: number;
  /** Quotient et reste de a − b par n : n divise a − b exactement quand `rd` vaut 0. */
  qd: number;
  rd: number;
  /** a − b = n·k quand n divise a − b, sinon null. */
  k: number | null;
}

export function analyseCongruence(a: number, b: number, n: number): AnalyseCong {
  const da = divEucl(a, n);
  const db = divEucl(b, n);
  const diff = a - b;
  const dd = divEucl(diff, n);
  return { a, b, n, qa: da.q, ra: da.r, qb: db.q, rb: db.r, congrus: da.r === db.r, diff, qd: dd.q, rd: dd.r, k: dd.r === 0 ? dd.q : null };
}

/** Formule TeX de la division euclidienne de x par n, avec ses nombres. */
export function formuleDivision(x: number, n: number): string {
  const { q, r } = divEucl(x, n);
  return `${x}=${n}\\times ${par(q)}+${r}`;
}

/** Les membres de la classe de r modulo n dans [lo, hi], en ordre croissant. */
export function membresClasse(r: number, n: number, lo: number, hi: number): number[] {
  const res: number[] = [];
  const reste = ((r % n) + n) % n;
  let v = lo + ((((reste - lo) % n) + n) % n);
  for (; v <= hi; v += n) res.push(v);
  return res;
}

/** Fenêtre de la droite : contient a, b, 0 et [0, n−1], avec une marge. */
export function fenetreCong(a: number, b: number, n: number): { lo: number; hi: number } {
  return { lo: Math.min(a, b, 0) - 2, hi: Math.max(a, b, n - 1) + 2 };
}

// --- Animation ---------------------------------------------------------------------------------------------

export type PhaseCong = "depart" | "glisse" | "verdict";

export interface EtapeCong {
  phase: PhaseCong;
  /** Positions des jetons de a et de b sur la droite (elles ne changent que par pas de n). */
  posA: number;
  posB: number;
  /** Nombre de « retraits » (ou d'ajouts) de n déjà faits pour a et pour b. */
  faitsA: number;
  faitsB: number;
  tex: string;
  explication: string;
}

export interface PlanCong {
  groupe: number;
  etapes: EtapeCong[];
}

function glisse(x: number, q: number, n: number, faits: number): number {
  return q >= 0 ? x - faits * n : x + faits * n;
}

export function planGlissement(a: number, b: number, n: number): PlanCong {
  const an = analyseCongruence(a, b, n);
  const ma = Math.abs(an.qa);
  const mb = Math.abs(an.qb);
  const M = Math.max(ma, mb);
  const groupe = M > 8 ? Math.ceil(M / 8) : 1;
  const S = Math.ceil(M / groupe);
  const etapes: EtapeCong[] = [];
  etapes.push({
    phase: "depart",
    posA: a,
    posB: b,
    faitsA: 0,
    faitsB: 0,
    tex: `a=${a},\\quad b=${b},\\quad n=${n}`,
    explication:
      `On fait glisser a = ${txt(a)} et b = ${txt(b)} par pas de n = ${n}, jusqu'à ce qu'ils tombent dans la zone des restes [0, ${n - 1}]. ` +
      `Un pas de n ne change pas le reste : sur le cercle, c'est un tour complet qui ramène sur la même classe.`,
  });
  for (let i = 1; i <= S; i++) {
    const fa = Math.min(ma, i * groupe);
    const fb = Math.min(mb, i * groupe);
    const pa = glisse(a, an.qa, n, fa);
    const pb = glisse(b, an.qb, n, fb);
    const verbeA = an.qa >= 0 ? "retire" : "ajoute";
    const parts: string[] = [];
    if (ma > 0) parts.push(fa > Math.min(ma, (i - 1) * groupe) ? `a : on ${verbeA} ${n} (${fa} fois sur ${ma}) et on arrive en ${txt(pa)}` : `a : déjà arrivé en ${txt(pa)}`);
    else parts.push(`a : déjà dans [0, ${n - 1}], il ne bouge pas`);
    const verbeB = an.qb >= 0 ? "retire" : "ajoute";
    if (mb > 0) parts.push(fb > Math.min(mb, (i - 1) * groupe) ? `b : on ${verbeB} ${n} (${fb} fois sur ${mb}) et on arrive en ${txt(pb)}` : `b : déjà arrivé en ${txt(pb)}`);
    else parts.push(`b : déjà dans [0, ${n - 1}], il ne bouge pas`);
    etapes.push({
      phase: "glisse",
      posA: pa,
      posB: pb,
      faitsA: fa,
      faitsB: fb,
      tex: `a${an.qa >= 0 ? "-" : "+"}${fa}\\times ${n}=${pa},\\qquad b${an.qb >= 0 ? "-" : "+"}${fb}\\times ${n}=${pb}`,
      explication: `${parts.join(". ")}.`,
    });
  }
  etapes.push({
    phase: "verdict",
    posA: an.ra,
    posB: an.rb,
    faitsA: ma,
    faitsB: mb,
    tex: an.congrus ? `${an.ra}=${an.rb}\\;\\Rightarrow\\; ${a}\\equiv ${b}\\pmod{${n}}` : `${an.ra}\\neq ${an.rb}\\;\\Rightarrow\\; ${a}\\not\\equiv ${b}\\pmod{${n}}`,
    explication: an.congrus
      ? `a et b arrivent sur le même reste ${an.ra} : ils sont dans la même classe, a et b sont congrus modulo ${n}.`
      : `a arrive sur ${an.ra} et b sur ${an.rb} : restes différents, donc a et b ne sont pas congrus modulo ${n}.`,
  });
  return { groupe, etapes };
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetCong {
  id: string;
  libelle: string;
  a: number;
  b: number;
  n: number;
}

export const EXEMPLES_CONG: readonly PresetCong[] = [
  { id: "positif", libelle: "23 et 8 (mod 5)", a: 23, b: 8, n: 5 },
  { id: "negatif", libelle: "−7 et 3 (mod 5)", a: -7, b: 3, n: 5 },
  { id: "nul", libelle: "20 et 35 (reste 0)", a: 20, b: 35, n: 5 },
  { id: "noncongrus", libelle: "17 et 8 (non congrus)", a: 17, b: 8, n: 5 },
  { id: "parite", libelle: "7 et −3 (mod 2)", a: 7, b: -3, n: 2 },
];

export const PRESET_INITIAL_CONG: PresetCong = EXEMPLES_CONG[1];

export function presetCong(id: string | undefined): PresetCong {
  return EXEMPLES_CONG.find((e) => e.id === id) ?? PRESET_INITIAL_CONG;
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiCong = "congrus" | "reduire" | "trouverB" | "facteur" | "reste_negatif";

export interface DefiCong {
  genre: GenreDefiCong;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  /** Réponse attendue (genre « trouverB » : exemple de réponse, toute valeur congrue de l'intervalle est acceptée). */
  attendu: string;
  explication: string;
  /** Données pour « trouverB » : a, n et l'intervalle demandé. */
  intervalle?: { a: number; n: number; lo: number; hi: number };
}

const GENRES: readonly GenreDefiCong[] = ["congrus", "reduire", "trouverB", "facteur", "reste_negatif"];

export function genererDefiCong(graine: number): DefiCong {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 1)) % GENRES.length];
  const n = al.entier(3, 9);
  const a = al.entier(-40, 40);
  switch (genre) {
    case "congrus": {
      const memeClasse = al.entier(0, 1) === 0;
      const b = memeClasse ? a + n * al.entierSauf(-5, 5, 0) : a + al.entierSauf(-30, 30, 0);
      const an = analyseCongruence(a, b, n);
      return {
        genre, type: "choix",
        enonce: `Les entiers $${a}$ et $${b}$ sont-ils congrus modulo $${n}$ ?`,
        choix: ["Oui", "Non"],
        indice: `Calcule les restes de a et de b dans la division par ${n}, ou regarde si ${n} divise a − b.`,
        attendu: an.congrus ? "Oui" : "Non",
        explication: `${txt(a)} a pour reste ${an.ra} et ${txt(b)} a pour reste ${an.rb} dans la division par ${n}. ${an.congrus ? "Mêmes restes : congrus" : "Restes différents : non congrus"} (a − b = ${txt(an.diff)}, ${an.rd === 0 ? `divisible par ${n}` : `non divisible par ${n}`}).`,
      };
    }
    case "reduire": {
      const an = analyseCongruence(a, 0, n);
      return {
        genre, type: "nombre",
        enonce: `Trouve l'entier de $[0,\\,${n - 1}]$ congru à $${a}$ modulo $${n}$.`,
        indice: "C'est le reste de la division euclidienne de a par n.",
        attendu: String(an.ra),
        explication: `${formuleTexte(a, n)} Le reste est ${an.ra} : ${txt(a)} ≡ ${an.ra} (mod ${n}).`,
      };
    }
    case "trouverB": {
      const lo = al.entier(-30, 30);
      const hi = lo + n + al.entier(0, n);
      const choisi = membresClasse(a, n, lo, hi)[0];
      return {
        genre, type: "nombre",
        enonce: `Trouve un entier $b$ congru à $${a}$ modulo $${n}$ et situé dans l'intervalle $[${lo},\\,${hi}]$.`,
        indice: `Les entiers congrus à ${txt(a)} s'obtiennent en ajoutant ou en retirant des multiples de ${n}.`,
        attendu: String(choisi),
        explication: `Les entiers de [${txt(lo)}, ${txt(hi)}] congrus à ${txt(a)} modulo ${n} sont : ${membresClasse(a, n, lo, hi).map(txt).join(", ")}. Par exemple ${txt(choisi)}.`,
        intervalle: { a, n, lo, hi },
      };
    }
    case "facteur": {
      const k = al.entierSauf(-6, 6, 0);
      const b = al.entier(-30, 30);
      const aa = b + n * k;
      return {
        genre, type: "nombre",
        enonce: `On sait que $${aa}\\equiv ${b}\\pmod{${n}}$. Écris $${aa}-${par(b)}=${n}\\times k$ : quelle est la valeur de $k$ ?`,
        indice: `Calcule a − b, puis divise par ${n}.`,
        attendu: String(k),
        explication: `${txt(aa)} − ${par2(b)} = ${txt(aa - b)} = ${n} × ${par2(k)}, donc k = ${txt(k)}.`,
      };
    }
    case "reste_negatif": {
      const x = -al.entier(1, 30);
      const an = analyseCongruence(x, 0, n);
      return {
        genre, type: "nombre",
        enonce: `Quel est le reste de la division euclidienne de $${x}$ par $${n}$ ? (Un reste est toujours entre 0 et ${n - 1}.)`,
        indice: `Ajoute des multiples de ${n} jusqu'à retomber dans [0, ${n - 1}].`,
        attendu: String(an.ra),
        explication: `${formuleTexte(x, n)} Le reste est ${an.ra}.`,
      };
    }
  }
}

function par2(n: number): string {
  return n < 0 ? `(${txt(n)})` : `${n}`;
}

function formuleTexte(x: number, n: number): string {
  const { q, r } = divEucl(x, n);
  return `${txt(x)} = ${n} × ${par2(q)} + ${r}.`;
}

export function verifierDefiCong(defi: DefiCong, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntierBorne(reponse, -2000, 2000);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  if (defi.genre === "trouverB" && defi.intervalle) {
    const { a, n, lo, hi } = defi.intervalle;
    const v = l.valeur;
    const ok = v >= lo && v <= hi && divEucl(v, n).r === divEucl(a, n).r;
    return { ok, explication: defi.explication };
  }
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
