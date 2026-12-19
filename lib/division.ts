/** Parsing du bloc ```division (voir docs/syntaxe-division.md) : division euclidienne dans ℤ, 0 ⩽ r < |b|. */
import { SimSyntaxeError, divisionEuclidienneExacte, entierDirective, lireCles } from "./simArith";

export interface DivisionData {
  a: number;
  b: number;
}

export const DIVISION_DEFAUT: DivisionData = { a: -157, b: 12 };

export function parserBlocDivision(source: string): DivisionData {
  const cles = lireCles(source, ["a", "b"]);
  const a = entierDirective(cles.a, "a", DIVISION_DEFAUT.a);
  const b = entierDirective(cles.b, "b", DIVISION_DEFAUT.b);
  if (b === 0) throw new SimSyntaxeError('"b:" doit être non nul : on ne divise jamais par 0.');
  return { a, b };
}

export interface ResultatDivision {
  q: number;
  r: number;
  /** b·q, multiple de b immédiatement à gauche de a (ou égal à a). */
  gauche: number;
  /** b·q + |b|, multiple suivant (strictement à droite de a). */
  droite: number;
}

/** a = b·q + r, 0 ⩽ r < |b|. Les entiers sont bornés à ±10^12 : q, r et les produits restent exactement représentables. */
export function diviser(a: number, b: number): ResultatDivision {
  const { quotient, reste } = divisionEuclidienneExacte(BigInt(a), BigInt(b));
  const q = Number(quotient);
  const r = Number(reste);
  return { q, r, gauche: a - r, droite: a - r + Math.abs(b) };
}
