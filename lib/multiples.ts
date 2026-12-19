/** Parsing du bloc ```multiples (voir docs/syntaxe-multiples.md) : droite graduée des multiples de n. */
import { SimSyntaxeError, entierDirective, lireCles, lireEntierBorne } from "./simArith";

export interface MultiplesData {
  /** Modules affichés : un seul (n) ou plusieurs (compare:). Entiers relatifs non nuls. */
  modules: number[];
  min: number;
  max: number;
}

export const MULTIPLES_ETENDUE_MAX = 400;
export const MULTIPLES_MODULES_MAX = 4;

/** Liste d'entiers non nuls séparés par des virgules ("3, 4, 6"). null si invalide. */
export function lireModules(texte: string): number[] | null {
  const morceaux = texte.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  if (morceaux.length === 0 || morceaux.length > MULTIPLES_MODULES_MAX) return null;
  const valeurs = morceaux.map(lireEntierBorne);
  if (valeurs.some((v) => v === null || v === 0 || Math.abs(v) > 1000)) return null;
  return valeurs as number[];
}

export function parserBlocMultiples(source: string): MultiplesData {
  const cles = lireCles(source, ["n", "min", "max", "compare"]);
  let modules: number[];
  if (cles.compare !== undefined) {
    const liste = lireModules(cles.compare);
    if (!liste) {
      throw new SimSyntaxeError(`"compare:" doit être une liste de 1 à ${MULTIPLES_MODULES_MAX} entiers non nuls (ex. 3, 4, 6).`);
    }
    modules = liste;
  } else {
    const n = entierDirective(cles.n, "n", 4, -1000, 1000);
    if (n === 0) throw new SimSyntaxeError('"n:" doit être un entier non nul.');
    modules = [n];
  }
  const min = entierDirective(cles.min, "min", -20, -100_000, 100_000);
  const max = entierDirective(cles.max, "max", 20, -100_000, 100_000);
  if (min >= max) throw new SimSyntaxeError('"min:" doit être strictement inférieur à "max:".');
  if (max - min > MULTIPLES_ETENDUE_MAX) {
    throw new SimSyntaxeError(`L'intervalle [min, max] ne doit pas dépasser ${MULTIPLES_ETENDUE_MAX} unités.`);
  }
  return { modules, min, max };
}

/** k est un multiple de n si et seulement s'il existe q entier avec k = n·q, c'est-à-dire n | k (n ≠ 0). */
export function estMultiple(k: number, n: number): boolean {
  return k % n === 0;
}

/** Entiers de [min, max] multiples de tous les modules donnés. */
export function multiplesCommuns(modules: number[], min: number, max: number): number[] {
  const resultat: number[] = [];
  for (let k = min; k <= max; k++) if (modules.every((m) => estMultiple(k, m))) resultat.push(k);
  return resultat;
}
