/** Parsing et calculs du bloc ```cesar (voir docs/syntaxe-cesar.md) : chiffrement par décalage modulo 26. Module isomorphe. */
import { SimSyntaxeError, entierDirective, lireCles } from "./simArith";

export type ModeCesar = "chiffrer" | "dechiffrer";

export interface CesarData {
  message: string;
  decalage: number;
  mode: ModeCesar;
}

export const CESAR_MESSAGE_MAX = 200;

export function parserBlocCesar(source: string): CesarData {
  const cles = lireCles(source, ["message", "decalage", "mode"]);
  const message = cles.message ?? "BONJOUR NIGER";
  if (message.length > CESAR_MESSAGE_MAX) {
    throw new SimSyntaxeError(`"message:" est limité à ${CESAR_MESSAGE_MAX} caractères (reçu ${message.length}).`);
  }
  const decalage = entierDirective(cles.decalage, "decalage", 3, 0, 25);
  const brut = (cles.mode ?? "chiffrer").toLowerCase();
  if (brut !== "chiffrer" && brut !== "dechiffrer") {
    throw new SimSyntaxeError(`"mode:" doit valoir chiffrer ou dechiffrer (reçu « ${cles.mode} »).`);
  }
  return { message, decalage, mode: brut };
}

/** Ramène les lettres accentuées à leur lettre de base (é devient e, ç devient c) ; œ et æ sont développés. */
export function sansAccents(texte: string): string {
  return texte
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** Chiffre le texte avec le décalage k (modulo 26) : lettres A-Z / a-z décalées en gardant la casse, le reste est conservé. */
export function chiffrerCesar(texte: string, k: number): string {
  const d = ((k % 26) + 26) % 26;
  let sortie = "";
  for (const c of sansAccents(texte)) {
    const code = c.charCodeAt(0);
    if (code >= 65 && code <= 90) sortie += String.fromCharCode(65 + ((code - 65 + d) % 26));
    else if (code >= 97 && code <= 122) sortie += String.fromCharCode(97 + ((code - 97 + d) % 26));
    else sortie += c;
  }
  return sortie;
}

/** Décalage qui défait un décalage k : 26 − k modulo 26. */
export function decalageInverse(k: number): number {
  return (26 - (((k % 26) + 26) % 26)) % 26;
}

export function dechiffrerCesar(texte: string, k: number): string {
  return chiffrerCesar(texte, decalageInverse(k));
}

export interface LigneCesar {
  lettre: string;
  nombre: number;
  decale: number;
  resultat: string;
}

/** Détail des n premières lettres (A-Z, a-z après suppression des accents) : lettre, nombre, nombre décalé mod 26, lettre obtenue. */
export function detailCesar(texte: string, k: number, n = 10): LigneCesar[] {
  const d = ((k % 26) + 26) % 26;
  const lignes: LigneCesar[] = [];
  for (const c of sansAccents(texte)) {
    if (lignes.length >= n) break;
    const code = c.charCodeAt(0);
    const majuscule = code >= 65 && code <= 90;
    const minuscule = code >= 97 && code <= 122;
    if (!majuscule && !minuscule) continue;
    const nombre = code - (majuscule ? 65 : 97);
    const decale = (nombre + d) % 26;
    lignes.push({ lettre: c, nombre, decale, resultat: String.fromCharCode((majuscule ? 65 : 97) + decale) });
  }
  return lignes;
}

/** Les 26 lectures possibles d'un texte chiffré : lecture k = texte déchiffré si le décalage de chiffrement était k. */
export function lecturesPossibles(texte: string): { decalage: number; texte: string }[] {
  return Array.from({ length: 26 }, (_, k) => ({ decalage: k, texte: dechiffrerCesar(texte, k) }));
}
