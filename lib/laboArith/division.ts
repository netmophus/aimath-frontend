/**
 * Logique pure de l'expérience « Division euclidienne » du laboratoire d'arithmétique (aucun React).
 * Entiers petits et exacts (a dans [−99, 99], b dans [1, 30]). Le plan d'animation décrit la recherche du quotient :
 * on saute de b en b depuis 0 (vers la droite si a ≥ 0, vers la gauche si a < 0) jusqu'à encadrer a entre qb et (q+1)b.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const A_MIN_DIV = -99;
export const A_MAX_DIV = 99;
export const B_MIN_DIV = 1;
export const B_MAX_DIV = 30;

/** Écriture TeX d'un entier, entre parenthèses s'il est négatif. */
export const par = (n: number): string => (n < 0 ? `(${n})` : `${n}`);
/** Texte français d'un entier relatif avec le vrai signe moins. */
export const txt = (n: number): string => (n < 0 ? `−${-n}` : `${n}`);

export type LectureBornee = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante (« − » ou « - », espaces, « + » initial) d'un entier de [min, max], avec message d'erreur en français. */
export function lireEntierBorne(texte: string, min: number, max: number): LectureBornee {
  const nettoye = texte.replace(/[\s  ]/g, "");
  const l = lireEntier(nettoye, 6);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (v < min || v > max) return { ok: false, erreur: `Choisis un entier entre ${txt(min)} et ${txt(max)}.` };
  return { ok: true, valeur: v + 0 };
}

/** Division euclidienne de a par b ≥ 1 : a = bq + r avec 0 ⩽ r < b. */
export function divEucl(a: number, b: number): { q: number; r: number } {
  const r = ((a % b) + b) % b;
  return { q: (a - r) / b + 0, r: r + 0 };
}

/** Division « tronquée » (celle d'une calculatrice) : le quotient est arrondi vers 0, le reste a le signe de a. */
export function divTronquee(a: number, b: number): { q: number; r: number } {
  const q = Math.trunc(a / b) + 0;
  return { q, r: a - b * q + 0 };
}

export interface FausseDivision {
  /** Quotient et reste de la division tronquée. */
  q: number;
  r: number;
  /** Vrai si le reste est strictement négatif : l'écriture est interdite pour la division euclidienne. */
  interdite: boolean;
  /** Division euclidienne corrigée. */
  q2: number;
  r2: number;
}

export function fausseDivision(a: number, b: number): FausseDivision {
  const t = divTronquee(a, b);
  const e = divEucl(a, b);
  return { q: t.q, r: t.r, interdite: t.r < 0, q2: e.q, r2: e.r };
}

export type PhaseDivision = "depart" | "saut" | "encadre" | "reste" | "bilan";

export interface EtapeDivision {
  phase: PhaseDivision;
  /** Position du jeton sur la droite. */
  position: number;
  /** Nombre de multiples de b franchis depuis 0 (en valeur absolue). */
  k: number;
  tex: string;
  explication: string;
}

export interface PlanDivision {
  a: number;
  b: number;
  q: number;
  r: number;
  /** Nombre de sauts regroupés à chaque étape (1 sauf si |q| > 10). */
  groupe: number;
  /** Sens des sauts : +1 vers la droite, −1 vers la gauche. */
  sens: 1 | -1;
  etapes: EtapeDivision[];
}

export function planDivision(a: number, b: number): PlanDivision {
  const { q, r } = divEucl(a, b);
  const m = Math.abs(q);
  const groupe = m > 10 ? Math.ceil(m / 10) : 1;
  const sens: 1 | -1 = q >= 0 ? 1 : -1;
  const S = Math.ceil(m / groupe);
  const qb = q * b;
  const etapes: EtapeDivision[] = [];

  etapes.push({
    phase: "depart",
    position: 0,
    k: 0,
    tex: `a=${a},\\quad b=${b}`,
    explication:
      a >= 0
        ? `On part de 0 et on avance de ${b} en ${b} vers la droite, tant qu'on ne dépasse pas a = ${a}.`
        : `a = ${txt(a)} est négatif : on part de 0 et on recule de ${b} en ${b} vers la gauche, jusqu'à passer à gauche de a (ou à tomber dessus).`,
  });
  for (let i = 1; i <= S; i++) {
    const k = Math.min(m, i * groupe);
    const pos = sens * k * b;
    const dernier = i === S;
    const nbSauts = k - Math.min(m, (i - 1) * groupe);
    etapes.push({
      phase: "saut",
      position: pos,
      k,
      tex: `${k}\\times ${b}=${k * b}\\;\\Rightarrow\\; ${txt0(pos)}`,
      explication:
        groupe === 1
          ? `Saut n°${i} : on ${sens > 0 ? "avance" : "recule"} de ${b} et on arrive en ${txt(pos)}.` +
            (dernier ? (sens > 0 ? ` Un saut de plus dépasserait a = ${a} : on s'arrête.` : ` On vient de passer à gauche de a (ou de tomber dessus) : on s'arrête.`) : "")
          : `${nbSauts} sauts d'un coup (${k} au total) : on ${sens > 0 ? "avance" : "recule"} jusqu'en ${txt(pos)}.` + (dernier ? " On s'arrête ici." : ""),
    });
  }
  etapes.push({
    phase: "encadre",
    position: qb,
    k: m,
    tex: `${b}\\times ${par(q)}=${qb}\\;\\leqslant\\; ${a}\\;<\\; ${qb + b}=${b}\\times ${par(q + 1)}`,
    explication: `a = ${txt(a)} est encadré par deux multiples consécutifs de ${b} : ${txt(qb)} = ${b} × ${txt(q)} à gauche, ${txt(qb + b)} = ${b} × ${txt(q + 1)} à droite. Le quotient est donc q = ${txt(q)}.`,
  });
  etapes.push({
    phase: "reste",
    position: a,
    k: m,
    tex: `r=a-bq=${a}-${par(qb)}=${r}`,
    explication: `Le reste est la distance de qb = ${txt(qb)} à a = ${txt(a)}, mesurée vers la droite : r = ${r}. On a bien 0 ⩽ ${r} < ${b}.`,
  });
  etapes.push({
    phase: "bilan",
    position: a,
    k: m,
    tex: `${a}=${b}\\times ${par(q)}+${r}\\qquad 0\\leqslant ${r}<${b}`,
    explication: `Vérification : ${b} × ${txt(q)} + ${r} = ${txt(qb)} + ${r} = ${txt(qb + r)}, c'est bien a.`,
  });
  return { a, b, q, r, groupe, sens, etapes };
}

function txt0(n: number): string {
  return String(n);
}

export interface SautDiv {
  de: number;
  vers: number;
  k: number;
}

/** Sauts cumulés à dessiner jusqu'à l'étape `etape` incluse. */
export function sautsDivision(plan: PlanDivision, etape: number): SautDiv[] {
  const r: SautDiv[] = [];
  let prec = 0;
  for (let i = 0; i <= Math.min(etape, plan.etapes.length - 1); i++) {
    const e = plan.etapes[i];
    if (e.phase !== "saut") continue;
    r.push({ de: prec, vers: e.position, k: e.k });
    prec = e.position;
  }
  return r;
}

/** Fenêtre de la droite : de lo à hi (entiers), avec une marge de part et d'autre. */
export function fenetreDivision(a: number, b: number): { lo: number; hi: number } {
  const { q } = divEucl(a, b);
  const marge = Math.max(1, Math.ceil(b / 2));
  return { lo: Math.min(0, q * b, a) - marge, hi: Math.max(0, (q + 1) * b, a) + marge };
}

/** Explication, en français, de la raison pour laquelle le reste reste positif quand a est négatif. */
export function expliquerNegatif(a: number, b: number): string {
  const { q, r } = divEucl(a, b);
  if (a >= 0) return "Ici a est positif ou nul : on avance depuis 0, et le multiple qb se trouve à gauche de a ou sur a, donc le reste r = a − qb est positif ou nul.";
  if (r === 0) return `a = ${txt(a)} est un multiple de ${b} : on tombe exactement dessus, le reste est 0.`;
  return `a = ${txt(a)} est négatif : le multiple de ${b} à prendre est celui qui est à gauche de a, c'est ${txt(q * b)} = ${b} × ${txt(q)} (et non celui de droite, ${txt((q + 1) * b)}). Ainsi a − qb = ${r} est positif. Remonter vers la droite à partir de ${txt(q * b)} donne le reste ; c'est pourquoi le quotient d'un nombre négatif est « un cran trop bas » par rapport à la calculatrice.`;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetDivision {
  id: string;
  libelle: string;
  a: number;
  b: number;
}

export const EXEMPLES_DIVISION: readonly PresetDivision[] = [
  { id: "positif", libelle: "47 ÷ 6", a: 47, b: 6 },
  { id: "negatif", libelle: "−17 ÷ 5", a: -17, b: 5 },
  { id: "nul", libelle: "42 ÷ 7 (reste 0)", a: 42, b: 7 },
  { id: "petit", libelle: "3 ÷ 8 (a < b)", a: 3, b: 8 },
  { id: "petitneg", libelle: "−3 ÷ 8", a: -3, b: 8 },
];

export const PRESET_INITIAL_DIVISION: PresetDivision = EXEMPLES_DIVISION[1];

export function presetDivision(id: string | undefined): PresetDivision {
  return EXEMPLES_DIVISION.find((e) => e.id === id) ?? PRESET_INITIAL_DIVISION;
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiDivision = "quotient" | "reste" | "retrouver" | "erreur" | "encadrement";

export interface DefiDivision {
  genre: GenreDefiDivision;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDefiDivision[] = ["quotient", "reste", "retrouver", "erreur", "encadrement"];

export function genererDefiDivision(graine: number): DefiDivision {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 1)) % GENRES.length];
  const b = al.entier(2, 12);
  const a = al.entier(-60, 60);
  const { q, r } = divEucl(a, b);
  switch (genre) {
    case "quotient":
      return {
        genre, type: "nombre",
        enonce: `Dans la division euclidienne de $${a}$ par $${b}$, quel est le quotient $q$ ?`,
        indice: `Cherche le multiple de ${b} le plus proche de a qui est inférieur ou égal à a.`,
        attendu: String(q),
        explication: `${txt(q * b)} = ${b} × ${txt(q)} ⩽ ${txt(a)} < ${txt(q * b + b)}, donc q = ${txt(q)}.`,
      };
    case "reste":
      return {
        genre, type: "nombre",
        enonce: `Dans la division euclidienne de $${a}$ par $${b}$, quel est le reste $r$ ?`,
        indice: "Le reste est toujours compris entre 0 et b − 1 : r = a − bq.",
        attendu: String(r),
        explication: `q = ${txt(q)}, donc r = ${txt(a)} − ${b} × ${txt(q)} = ${txt(a)} − ${par2(q * b)} = ${r}.`,
      };
    case "retrouver": {
      const q2 = al.entier(-8, 8);
      const r2 = al.entier(0, b - 1);
      const a2 = b * q2 + r2;
      return {
        genre, type: "nombre",
        enonce: `Dans une division euclidienne par $${b}$, le quotient est $${q2}$ et le reste est $${r2}$. Quel est le dividende $a$ ?`,
        indice: "Utilise a = bq + r.",
        attendu: String(a2),
        explication: `a = ${b} × ${par2(q2)} + ${r2} = ${txt(b * q2)} + ${r2} = ${txt(a2)}.`,
      };
    }
    case "erreur": {
      const neg = -al.entier(3, 40);
      const bb = al.entier(3, 9);
      const f = fausseDivision(neg, bb);
      const montrerFausse = f.interdite && al.entier(0, 1) === 0;
      const qq = montrerFausse ? f.q : f.q2;
      const rr = montrerFausse ? f.r : f.r2;
      const valide = rr >= 0 && rr < bb && bb * qq + rr === neg;
      return {
        genre, type: "choix",
        enonce: `Cette écriture est-elle la division euclidienne de $${neg}$ par $${bb}$ ? $${neg} = ${bb}\\times ${par(qq)} + ${par(rr)}$`,
        choix: ["Oui", "Non"],
        indice: "Dans une division euclidienne, le reste doit vérifier 0 ⩽ r < b.",
        attendu: valide ? "Oui" : "Non",
        explication: valide
          ? `Le reste ${rr} vérifie 0 ⩽ ${rr} < ${bb} et ${bb} × ${par2(qq)} + ${rr} = ${txt(neg)} : c'est correct.`
          : `Le reste ${txt(rr)} est négatif : l'égalité est vraie, mais ce n'est pas la division euclidienne. La bonne écriture est ${txt(neg)} = ${bb} × ${par2(f.q2)} + ${f.r2}.`,
      };
    }
    case "encadrement":
      return {
        genre, type: "nombre",
        enonce: `Quel est le plus grand multiple de $${b}$ qui est inférieur ou égal à $${a}$ ?`,
        indice: "C'est qb, où q est le quotient de la division euclidienne de a par b.",
        attendu: String(q * b),
        explication: `${txt(q * b)} = ${b} × ${txt(q)} ⩽ ${txt(a)} et ${txt(q * b + b)} > ${txt(a)} : c'est ${txt(q * b)}.`,
      };
  }
}

function par2(n: number): string {
  return n < 0 ? `(${txt(n)})` : `${n}`;
}

export function verifierDefiDivision(defi: DefiDivision, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntierBorne(reponse, -2000, 2000);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
