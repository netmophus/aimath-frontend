/**
 * Logique pure de l'expérience « Cycles des puissances » du laboratoire d'arithmétique (aucun React).
 * Suite des restes r_k de a^k modulo n (r_0 = 1), détection du début du cycle (partie préparatoire) et de la
 * période, réduction d'un grand exposant N (BigInt), générateur et vérificateur de défis. Tout est calculé exactement.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const N_MIN = 2;
export const N_MAX = 60;
export const K_MAX = 60;
export const BASE_LIMITE = 9999;
export const GRAND_MAX_CHIFFRES = 18;

/** Reste de x dans la division par n > 0 : toujours dans [0, n−1]. */
export const reste = (x: number, n: number): number => ((x % n) + n) % n;

export type LectureNombre = { ok: true; valeur: number } | { ok: false; erreur: string };

const nettoyer = (t: string) => t.replace(/[\s  ]/g, "");

/** Lecture tolérante de la base a (entier relatif, « − » ou « - », |a| ≤ 9999). */
export function lireBase(texte: string): LectureNombre {
  const l = lireEntier(nettoyer(texte), 6);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (Math.abs(v) > BASE_LIMITE) return { ok: false, erreur: `Choisis une base a entre −${BASE_LIMITE} et ${BASE_LIMITE}.` };
  return { ok: true, valeur: v };
}

/** Lecture tolérante du module n (entier de 2 à 60). */
export function lireModuloCycles(texte: string): LectureNombre {
  const l = lireEntier(nettoyer(texte), 4);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (v < N_MIN || v > N_MAX) return { ok: false, erreur: `Le module n doit être un entier entre ${N_MIN} et ${N_MAX}.` };
  return { ok: true, valeur: v };
}

export type LectureGrand = { ok: true; valeur: bigint } | { ok: false; erreur: string };

/** Lecture tolérante d'un grand exposant N ≥ 0 (jusqu'à 18 chiffres, espaces ignorés). */
export function lireGrandExposant(texte: string): LectureGrand {
  const l = lireEntier(nettoyer(texte), GRAND_MAX_CHIFFRES);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  if (l.valeur < BigInt(0)) return { ok: false, erreur: "L'exposant N doit être un entier positif ou nul." };
  return { ok: true, valeur: l.valeur };
}

/** Restes de a^k modulo n pour k = 0…kmax (r_0 = 1). */
export function restesPuissances(a: number, n: number, kmax: number): number[] {
  const out: number[] = [];
  let r = 1 % n;
  const ra = reste(a, n);
  for (let k = 0; k <= kmax; k++) {
    out.push(r);
    r = (r * ra) % n;
  }
  return out;
}

export interface Cycle {
  /** Longueur de la partie préparatoire (indice du premier terme appartenant au cycle). */
  debut: number;
  /** Période du cycle. */
  periode: number;
  /** Indice k₂ = debut + periode : premier terme qui répète un terme précédent. */
  repetition: number;
  /** Restes r_0…r_{repetition}. */
  restes: number[];
}

/** Détecte le cycle : premier k₂ tel que r_{k₂} = r_{k₁} avec k₁ < k₂ ; la suite étant récurrente (r_{k+1} dépend de r_k seul), elle est alors périodique. */
export function analyserCycle(a: number, n: number): Cycle {
  const restes = restesPuissances(a, n, n + 1);
  const vu = new Map<number, number>();
  for (let k = 0; k < restes.length; k++) {
    const premier = vu.get(restes[k]);
    if (premier !== undefined) return { debut: premier, periode: k - premier, repetition: k, restes: restes.slice(0, k + 1) };
    vu.set(restes[k], k);
  }
  // Inatteignable : n+1 termes dans n classes se répètent forcément.
  return { debut: 0, periode: n, repetition: n, restes: restes.slice(0, n + 1) };
}

const pgcdNb = (x: number, y: number): number => {
  let p = Math.abs(x);
  let q = Math.abs(y);
  while (q) [p, q] = [q, p % q];
  return p;
};

/** a est inversible modulo n si pgcd(a, n) = 1. */
export const estInversible = (a: number, n: number): boolean => pgcdNb(a, n) === 1;

/** Exponentiation modulaire exacte en BigInt (a quelconque, N ≥ 0, n ≥ 2) : sert de vérification indépendante. */
export function puissanceModulaire(a: number, N: bigint, n: number): number {
  const M = BigInt(n);
  let base = ((BigInt(a) % M) + M) % M;
  let e = N;
  let r = BigInt(1) % M;
  while (e > BigInt(0)) {
    if (e & BigInt(1)) r = (r * base) % M;
    base = (base * base) % M;
    e >>= BigInt(1);
  }
  return Number(r);
}

export interface EtapeCycle {
  k: number;
  /** Reste de a^k. */
  reste: number;
  /** Reste précédent (absent pour k = 0). */
  precedent?: number;
  /** Formule KaTeX de l'étape. */
  tex: string;
  explication: string;
  /** Vrai à partir de l'étape où une répétition a été remarquée (le cycle est alors connu). */
  detecte: boolean;
  /** Vrai à l'étape exacte de la répétition. */
  ici: boolean;
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Remplace « ^12 » par des exposants typographiques (« ¹² ») dans un texte français. */
export const sup = (t: string): string => t.replace(/\^(\d+)/g, (_, d: string) => [...d].map((c) => SUP[Number(c)]).join(""));

export const txt = (x: number | bigint): string => (x < 0 ? `−${-x}` : `${x}`);
const par = (x: number): string => (x < 0 ? `(${x})` : `${x}`);
const parTxt = (x: number): string => (x < 0 ? `(−${-x})` : `${x}`);

/** Valeur exacte de a^k pour l'affichage : en entier si elle a au plus 14 chiffres, sinon on dit combien elle en a. */
export function valeurPuissance(a: number, k: number): string {
  const v = BigInt(a) ** BigInt(k);
  const s = (v < BigInt(0) ? -v : v).toString();
  if (s.length <= 14) return v < BigInt(0) ? `−${s}` : s;
  return `nombre de ${s.length} chiffres`;
}

/** Étapes de l'animation : une par exposant k = 0…kmax. */
export function etapesCycles(a: number, n: number, kmax: number): EtapeCycle[] {
  const cyc = analyserCycle(a, n);
  const r = restesPuissances(a, n, kmax);
  const ra = reste(a, n);
  return r.map((rk, k) => {
    const detecte = k >= cyc.repetition;
    const ici = k === cyc.repetition;
    if (k === 0) {
      return {
        k,
        reste: rk,
        tex: `a^{0}=1\\equiv ${rk}\\pmod{${n}}`,
        explication: `On part de a⁰ = 1, dont le reste dans la division par ${n} est ${rk}.`,
        detecte,
        ici,
      };
    }
    const prec = r[k - 1];
    const produit = prec * a;
    const q = Math.floor(produit / n);
    const calc = `${prec}\\times ${par(a)}=${produit}`;
    let explication = `On multiplie le reste précédent ${prec} par a = ${txt(a)} : ${prec} × ${parTxt(a)} = ${txt(produit)}. Dans la division par ${n}, ${txt(produit)} = ${n} × ${txt(q)} + ${rk}, donc a^${k} a pour reste ${rk}.`;
    if (a < 0 || a >= n) explication += ` (On aurait aussi pu utiliser ${ra}, le reste de a.)`;
    if (ici) {
      const premier = cyc.restes.indexOf(rk);
      explication += ` Ce reste ${rk} est déjà apparu pour k = ${premier} : la suite se répète, le cycle est repéré.`;
    }
    return {
      k,
      reste: rk,
      precedent: prec,
      tex: `a^{${k}}\\equiv ${calc}\\equiv ${rk}\\pmod{${n}}`,
      explication: sup(explication),
      detecte,
      ici,
    };
  });
}

export interface Reduction {
  debut: number;
  periode: number;
  /** Vrai si N est avant le début du cycle : aucune réduction possible, on lit directement r_N. */
  avantCycle: boolean;
  /** N − debut = periode × q + s (ou N = periode × q + s si debut = 0). */
  q: bigint;
  s: number;
  /** Exposant équivalent : debut + s. */
  exposant: number;
  /** Reste de a^N modulo n. */
  resultat: number;
  tex: string[];
  explication: string[];
}

/** Réduit a^N modulo n grâce à la période : a^N ≡ a^{debut+s} où N − debut = période × q + s. */
export function reduireExposant(a: number, n: number, N: bigint): Reduction {
  const cyc = analyserCycle(a, n);
  const { debut, periode } = cyc;
  const P = BigInt(periode);
  const D = BigInt(debut);
  const tex: string[] = [];
  const explication: string[] = [];
  if (N < D) {
    const resultat = cyc.restes[Number(N)];
    tex.push(`a^{${N}}\\equiv ${resultat}\\pmod{${n}}`);
    explication.push(`N = ${N} est plus petit que ${debut} : on est encore « avant le cycle », on lit directement le reste de a^${N} dans le tableau, soit ${resultat}.`);
    return { debut, periode, avantCycle: true, q: BigInt(0), s: 0, exposant: Number(N), resultat, tex, explication: explication.map(sup) };
  }
  const q = (N - D) / P;
  const s = Number((N - D) % P);
  const exposant = debut + s;
  const resultat = cyc.restes[exposant];
  if (debut === 0) {
    tex.push(`N=${N}=${periode}\\times ${q}+${s}`);
    explication.push(`La période est ${periode}. Division euclidienne de N par ${periode} : ${N} = ${periode} × ${q} + ${s}, avec 0 ≤ ${s} < ${periode}.`);
  } else {
    tex.push(`N-${debut}=${N - D}=${periode}\\times ${q}+${s}`);
    explication.push(`Le cycle commence à k = ${debut} et sa période est ${periode}. On retire la partie préparatoire : N − ${debut} = ${N - D} = ${periode} × ${q} + ${s}, avec 0 ≤ ${s} < ${periode}.`);
  }
  tex.push(`a^{N}\\equiv a^{${exposant}}\\pmod{${n}}`);
  explication.push(
    debut === 0
      ? `Comme a^${periode} ≡ 1 (mod ${n}), les ${q} paquets de ${periode} facteurs s'effacent : il reste a^${s}.`
      : `Dans le cycle, les exposants k et k + ${periode} donnent le même reste : on se ramène à l'exposant ${debut} + ${s} = ${exposant}.`,
  );
  tex.push(`a^{${exposant}}\\equiv ${resultat}\\pmod{${n}}`);
  explication.push(`Dans le tableau, le reste de a^${exposant} est ${resultat}. Donc a^N a pour reste ${resultat} modulo ${n}.`);
  return { debut, periode, avantCycle: false, q, s, exposant, resultat, tex, explication: explication.map(sup) };
}

// --- Exemples ------------------------------------------------------------------------------------------------

export interface PresetCycles {
  id: string;
  libelle: string;
  a: number;
  n: number;
  /** Exposant maximal affiché. */
  k: number;
  /** Grand exposant d'ouverture. */
  N: string;
}

const kPour = (a: number, n: number): number => {
  const c = analyserCycle(a, n);
  return Math.min(K_MAX, Math.max(8, c.debut + 2 * c.periode + 1));
};

const preset = (id: string, libelle: string, a: number, n: number, N: string): PresetCycles => ({ id, libelle, a, n, k: kPour(a, n), N });

export const EXEMPLES_CYCLES: readonly PresetCycles[] = [
  preset("2mod7", "2 modulo 7", 2, 7, "100"),
  preset("3mod10", "3 modulo 10", 3, 10, "2025"),
  preset("7mod10", "7 modulo 10", 7, 10, "2026"),
  preset("2mod12", "2 modulo 12 (partie préparatoire)", 2, 12, "100"),
  preset("m2mod9", "−2 modulo 9", -2, 9, "50"),
];

export const PRESET_INITIAL_CYCLES: PresetCycles = EXEMPLES_CYCLES[0];

export function presetCycles(id: string | undefined): PresetCycles {
  return EXEMPLES_CYCLES.find((e) => e.id === id) ?? PRESET_INITIAL_CYCLES;
}

// --- Défis ---------------------------------------------------------------------------------------------------

export type GenreDefiCycles = "dernierChiffre" | "periode" | "reste" | "preparatoire";

export interface DefiCycles {
  genre: GenreDefiCycles;
  type: "nombre";
  enonce: string;
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDefiCycles[] = ["dernierChiffre", "periode", "reste", "preparatoire"];

export function genererDefiCycles(graine: number): DefiCycles {
  const al = creerAlea(graine);
  const genre = GENRES[Math.abs(Math.floor(graine) - 1) % GENRES.length];
  switch (genre) {
    case "dernierChiffre": {
      const a = al.parmi([2, 3, 4, 7, 8, 9, 12, 13, 17, 19]);
      const N = BigInt(al.entier(20, 3000));
      const red = reduireExposant(a, 10, N);
      return {
        genre, type: "nombre",
        enonce: `Quel est le dernier chiffre de $${a}^{${N}}$ ? (C'est le reste de $${a}^{${N}}$ modulo $10$.)`,
        indice: `Cherche la période des restes de $${a}^k$ modulo $10$, puis divise l'exposant ${N} par cette période.`,
        attendu: String(puissanceModulaire(a, N, 10)),
        explication: `Les restes de ${a}ᵏ modulo 10 ont pour période ${red.periode}. ${red.explication.join(" ")} Le dernier chiffre est donc ${red.resultat}.`,
      };
    }
    case "periode": {
      const n = al.entier(5, 20);
      let a = al.entier(2, n + 5);
      if (a % n === 0) a += 1;
      const c = analyserCycle(a, n);
      return {
        genre, type: "nombre",
        enonce: `Pour $a=${a}$ et $n=${n}$, quelle est la période du cycle des restes de $a^k$ modulo $n$ ?`,
        indice: "Calcule les restes de a⁰, a¹, a²… jusqu'à retrouver un reste déjà obtenu ; la période est l'écart entre les deux apparitions.",
        attendu: String(c.periode),
        explication: `Restes successifs : ${c.restes.join(", ")}. Le reste ${c.restes[c.repetition]} apparaît pour k = ${c.debut} puis pour k = ${c.repetition} : la période est ${c.repetition} − ${c.debut} = ${c.periode}.`,
      };
    }
    case "reste": {
      const n = al.entier(5, 30);
      let a = al.entier(2, 15);
      if (a % n === 0) a += 1;
      const N = BigInt(al.entier(30, 90000));
      const red = reduireExposant(a, n, N);
      return {
        genre, type: "nombre",
        enonce: `Quel est le reste de $${a}^{${N}}$ dans la division par $${n}$ ?`,
        indice: "Trouve la période du cycle des restes de aᵏ, puis réduis l'exposant N.",
        attendu: String(puissanceModulaire(a, N, n)),
        explication: `${red.explication.join(" ")}`,
      };
    }
    case "preparatoire": {
      // On choisit n non premier avec a non inversible pour qu'une partie préparatoire existe souvent.
      const n = al.parmi([8, 12, 18, 20, 24, 30]);
      const a = al.parmi([2, 3, 4, 6, 10, 12, 14].filter((x) => x % n !== 0));
      const c = analyserCycle(a, n);
      return {
        genre, type: "nombre",
        enonce: `Pour $a=${a}$ et $n=${n}$, à partir de quel exposant $k$ les restes de $a^k$ se mettent-ils à tourner dans le cycle (longueur de la partie préparatoire, $0$ si le cycle commence tout de suite) ?`,
        indice: "Repère le premier reste qui réapparaît plus tard : l'indice de sa première apparition est le début du cycle.",
        attendu: String(c.debut),
        explication: `Restes : ${c.restes.join(", ")}. Le reste ${c.restes[c.repetition]} apparaît d'abord pour k = ${c.debut}, puis revient pour k = ${c.repetition}. Le cycle commence donc à k = ${c.debut} (partie préparatoire de longueur ${c.debut}) et sa période est ${c.periode}.`,
      };
    }
  }
}

export function verifierDefiCycles(defi: DefiCycles, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireEntier(nettoyer(reponse), 6);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
