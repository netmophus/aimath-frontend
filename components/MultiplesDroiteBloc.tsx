"use client";

import { useMemo } from "react";

import { parserBlocMultiples } from "@/lib/multiples";
import { SimSyntaxeError } from "@/lib/simArith";
import MultiplesDroite from "./MultiplesDroite";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```multiples (voir docs/syntaxe-multiples.md) — même rôle que HorlogeModulaireBloc. */
export default function MultiplesDroiteBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocMultiples(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Droite des multiples" message={resultat.message} />;
  return <MultiplesDroite data={resultat.data} />;
}
