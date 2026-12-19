/** Parsing et calculs du bloc ```bases (voir docs/syntaxe-bases.md) : écritures en bases 2, 10 et 16. Module isomorphe. */
import { SimSyntaxeError, lireCles } from "./simArith";

export type BaseSource = 2 | 10 | 16;
export type Largeur = 8 | 16 | 32;

export interface BasesData {
  valeur: string;
  base: BaseSource;
  bits: Largeur;
}

/** Les entiers acceptés vont de 0 à 2^64 − 1 (64 chiffres binaires, 16 hexadécimaux ou 20 décimaux au plus). */
export const BASES_MAX = (BigInt(1) << BigInt(64)) - BigInt(1);

const CHIFFRES = "0123456789ABCDEF";

export type LectureValeur = { ok: true; valeur: bigint } | { ok: false; message: string };

/** Lit un entier naturel écrit dans la base donnée (espaces et « _ » ignorés, hexadécimal insensible à la casse). */
export function lireValeurBase(texte: string, base: BaseSource): LectureValeur {
  const t = texte.replace(/[\s_  ]/g, "").toUpperCase();
  if (t === "") return { ok: false, message: "Saisis un entier naturel." };
  let v = BigInt(0);
  const b = BigInt(base);
  for (const c of t) {
    const d = CHIFFRES.indexOf(c);
    if (d === -1 || d >= base) {
      const permis = base === 2 ? "0 et 1" : base === 10 ? "0 à 9" : "0 à 9 et A à F";
      return { ok: false, message: `« ${c} » n'est pas un chiffre de la base ${base} (chiffres permis : ${permis}).` };
    }
    v = v * b + BigInt(d);
    if (v > BASES_MAX) return { ok: false, message: "Valeur trop grande : l'entier doit tenir sur 64 bits (au plus 18 446 744 073 709 551 615)." };
  }
  return { ok: true, valeur: v };
}

export function ecrireEnBase(v: bigint, base: BaseSource): string {
  return v.toString(base).toUpperCase();
}

/** Écriture binaire complétée par des zéros à gauche jusqu'à un multiple de 4 chiffres (et au moins `min` chiffres), groupée par 4. */
export function groupesDe4(v: bigint, min = 4): string[] {
  let s = v.toString(2);
  const longueur = Math.max(min, Math.ceil(s.length / 4) * 4);
  s = s.padStart(Math.ceil(longueur / 4) * 4, "0");
  return s.match(/.{4}/g) ?? [];
}

export interface AnalyseBits {
  max: bigint;
  depasse: boolean;
  stocke: bigint;
}

/** Plage représentable sur `bits` bits : 0 à 2^bits − 1 ; en cas de dépassement, la valeur stockée est valeur mod 2^bits. */
export function analyserLargeur(v: bigint, bits: Largeur): AnalyseBits {
  const modulo = BigInt(1) << BigInt(bits);
  return { max: modulo - BigInt(1), depasse: v >= modulo, stocke: v % modulo };
}

export function parserBlocBases(source: string): BasesData {
  const cles = lireCles(source, ["valeur", "base", "bits"]);
  const baseBrute = cles.base ?? "10";
  if (baseBrute !== "2" && baseBrute !== "10" && baseBrute !== "16") {
    throw new SimSyntaxeError(`"base:" doit valoir 2, 10 ou 16 (reçu « ${baseBrute} »).`);
  }
  const bitsBruts = cles.bits ?? "8";
  if (bitsBruts !== "8" && bitsBruts !== "16" && bitsBruts !== "32") {
    throw new SimSyntaxeError(`"bits:" doit valoir 8, 16 ou 32 (reçu « ${bitsBruts} »).`);
  }
  const base = Number(baseBrute) as BaseSource;
  const valeur = cles.valeur ?? "45";
  const lecture = lireValeurBase(valeur, base);
  if (!lecture.ok) throw new SimSyntaxeError(`"valeur:" invalide : ${lecture.message}`);
  return { valeur, base, bits: Number(bitsBruts) as Largeur };
}
