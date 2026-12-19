/** Parsing du bloc ```tables (voir docs/syntaxe-tables.md) : tables de ℤ/nℤ. */
import { SimSyntaxeError, entierDirective, lireCles } from "./simArith";

export type OperationTables = "addition" | "multiplication" | "les deux";

export interface TablesData {
  modulo: number;
  operation: OperationTables;
}

export const TABLES_MODULO_MIN = 2;
export const TABLES_MODULO_MAX = 12;

export function parserBlocTables(source: string): TablesData {
  const cles = lireCles(source, ["modulo", "operation"]);
  const modulo = entierDirective(cles.modulo, "modulo", 6, TABLES_MODULO_MIN, TABLES_MODULO_MAX);
  const brut = (cles.operation ?? "les deux").toLowerCase();
  if (brut !== "addition" && brut !== "multiplication" && brut !== "les deux") {
    throw new SimSyntaxeError(`"operation:" doit valoir addition, multiplication ou les deux (reçu « ${cles.operation} »).`);
  }
  return { modulo, operation: brut };
}
