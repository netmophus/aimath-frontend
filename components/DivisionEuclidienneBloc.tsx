"use client";

import { useMemo } from "react";

import { parserBlocDivision } from "@/lib/division";
import { SimSyntaxeError } from "@/lib/simArith";
import DivisionEuclidienne from "./DivisionEuclidienne";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```division (voir docs/syntaxe-division.md) — même rôle que HorlogeModulaireBloc. */
export default function DivisionEuclidienneBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocDivision(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Division euclidienne" message={resultat.message} />;
  return <DivisionEuclidienne data={resultat.data} />;
}
