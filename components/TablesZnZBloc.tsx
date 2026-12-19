"use client";

import { useMemo } from "react";

import { parserBlocTables } from "@/lib/tables";
import { SimSyntaxeError } from "@/lib/simArith";
import TablesZnZ from "./TablesZnZ";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```tables (voir docs/syntaxe-tables.md) — même rôle que HorlogeModulaireBloc. */
export default function TablesZnZBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocTables(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Tables de ℤ/nℤ" message={resultat.message} />;
  return <TablesZnZ data={resultat.data} />;
}
