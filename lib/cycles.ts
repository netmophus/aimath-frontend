/** Parsing du bloc ```cycles (voir docs/syntaxe-cycles.md) : restes de base^k modulo n et leur période. */
import { entierDirective, lireCles } from "./simArith";

export interface CyclesData {
  base: number;
  modulo: number;
  /** Les exposants affichés vont de 0 à max. */
  max: number;
}

export const CYCLES_MODULO_MAX = 1000;
export const CYCLES_EXPOSANT_MAX = 60;
export const CYCLES_N_MAX = 1_000_000_000;

export function parserBlocCycles(source: string): CyclesData {
  const cles = lireCles(source, ["base", "modulo", "max"]);
  return {
    base: entierDirective(cles.base, "base", 7, -1_000_000, 1_000_000),
    modulo: entierDirective(cles.modulo, "modulo", 10, 2, CYCLES_MODULO_MAX),
    max: entierDirective(cles.max, "max", 12, 1, CYCLES_EXPOSANT_MAX),
  };
}
