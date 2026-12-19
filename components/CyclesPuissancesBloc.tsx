"use client";

import { useMemo } from "react";

import { parserBlocCycles } from "@/lib/cycles";
import { SimSyntaxeError } from "@/lib/simArith";
import CyclesPuissances from "./CyclesPuissances";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```cycles (voir docs/syntaxe-cycles.md) — même rôle que HorlogeModulaireBloc. */
export default function CyclesPuissancesBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocCycles(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Cycles des puissances" message={resultat.message} />;
  return <CyclesPuissances data={resultat.data} />;
}
