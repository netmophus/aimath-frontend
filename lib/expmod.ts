/** Parsing et calculs du bloc ```expmod (voir docs/syntaxe-expmod.md) : a^N mod n par carrés successifs. Module isomorphe. */
import { SimSyntaxeError, analyserCycle, lireCles, resteEuclidien, type AnalyseCycle } from "./simArith";

export interface ExpmodData {
  base: number;
  exposant: string;
  modulo: number;
}

export const EXPMOD_BASE_MAX = 1_000_000;
export const EXPMOD_MODULO_MAX = 1_000_000_000;
export const EXPMOD_EXPOSANT_MAX = BigInt("1000000000000000000");
export const EXPMOD_CYCLE_MAX = 100_000;

type Lecture<T> = { ok: true; valeur: T } | { ok: false; message: string };

export function lireBase(texte: string): Lecture<number> {
  const t = texte.replace(/[\s  ]/g, "").replace(/^−/, "-");
  if (!/^[+-]?\d+$/.test(t)) return { ok: false, message: "La base doit être un entier relatif." };
  const v = Number(t);
  if (!Number.isSafeInteger(v) || Math.abs(v) > EXPMOD_BASE_MAX) return { ok: false, message: `La base doit vérifier |a| ⩽ ${EXPMOD_BASE_MAX.toLocaleString("fr-FR")}.` };
  return { ok: true, valeur: v };
}

export function lireExposant(texte: string): Lecture<bigint> {
  const t = texte.replace(/[\s  ]/g, "");
  if (!/^\+?\d+$/.test(t)) return { ok: false, message: "L'exposant doit être un entier naturel." };
  const v = BigInt(t);
  if (v > EXPMOD_EXPOSANT_MAX) return { ok: false, message: "L'exposant doit être au plus 10^18." };
  return { ok: true, valeur: v };
}

export function lireModulo(texte: string): Lecture<number> {
  const t = texte.replace(/[\s  ]/g, "");
  if (!/^\+?\d+$/.test(t)) return { ok: false, message: "Le module doit être un entier naturel." };
  const v = Number(t);
  if (!Number.isSafeInteger(v) || v < 2 || v > EXPMOD_MODULO_MAX) return { ok: false, message: `Le module doit être compris entre 2 et ${EXPMOD_MODULO_MAX.toLocaleString("fr-FR")}.` };
  return { ok: true, valeur: v };
}

export function parserBlocExpmod(source: string): ExpmodData {
  const cles = lireCles(source, ["base", "exposant", "modulo"]);
  const base = lireBase(cles.base ?? "7");
  if (!base.ok) throw new SimSyntaxeError(`"base:" invalide : ${base.message}`);
  const exposant = lireExposant(cles.exposant ?? "2026");
  if (!exposant.ok) throw new SimSyntaxeError(`"exposant:" invalide : ${exposant.message}`);
  const modulo = lireModulo(cles.modulo ?? "100");
  if (!modulo.ok) throw new SimSyntaxeError(`"modulo:" invalide : ${modulo.message}`);
  return { base: base.valeur, exposant: exposant.valeur.toString(), modulo: modulo.valeur };
}

export interface LigneCarre {
  bit: number;
  /** Accumulateur avant le bit. */
  avant: bigint;
  /** Accumulateur après mise au carré, modulo n. */
  carre: bigint;
  /** Reste après multiplication par a si le bit vaut 1 (sinon égal au carré). */
  apres: bigint;
}

export interface CalculExpmod {
  bits: string;
  lignes: LigneCarre[];
  /** Reste de a^N modulo n, dans [0, n−1]. */
  resultat: bigint;
  /** Reste de a modulo n (base ramenée). */
  baseReduite: bigint;
}

/** Carrés successifs en lisant les bits de N de gauche à droite : r ← r² mod n, puis r ← r·a mod n si le bit vaut 1. */
export function calculerExpmod(a: number, N: bigint, n: number): CalculExpmod {
  const nb = BigInt(n);
  const ar = resteEuclidien(BigInt(a), nb);
  const bits = N.toString(2);
  let r = BigInt(1);
  const lignes: LigneCarre[] = [];
  if (N === BigInt(0)) return { bits, lignes, resultat: r % nb, baseReduite: ar };
  for (const c of bits) {
    const avant = r;
    const carre = (r * r) % nb;
    const bit = c === "1" ? 1 : 0;
    r = bit ? (carre * ar) % nb : carre;
    lignes.push({ bit, avant, carre, apres: r });
  }
  return { bits, lignes, resultat: r, baseReduite: ar };
}

/** Pré-période et période de la suite a^k mod n, détection exacte (n ⩽ 100 000), sinon null. */
export function cycleExact(a: number, n: number): AnalyseCycle | null {
  return n <= EXPMOD_CYCLE_MAX ? analyserCycle(a, n) : null;
}

/** Si n = 10^k (k ⩾ 1), renvoie k ; sinon null. */
export function puissanceDeDix(n: number): number | null {
  let k = 0;
  let m = n;
  while (m > 1 && m % 10 === 0) {
    m /= 10;
    k++;
  }
  return m === 1 && k >= 1 ? k : null;
}

/** Valeur exacte de a^N à titre de comparaison, seulement si N ⩽ 30 et |a^N| < 10^30. */
export function valeurExacte(a: number, N: bigint): bigint | null {
  if (N > BigInt(30)) return null;
  const v = BigInt(a) ** N;
  const limite = BigInt(10) ** BigInt(30);
  return (v < BigInt(0) ? -v : v) < limite ? v : null;
}
