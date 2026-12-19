"use client";

import { useMemo } from "react";

import { parserBlocBases } from "@/lib/bases";
import { SimSyntaxeError } from "@/lib/simArith";
import ConvertisseurBases from "./ConvertisseurBases";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```bases (voir docs/syntaxe-bases.md) — même rôle que TablesZnZBloc. */
export default function ConvertisseurBasesBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocBases(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Conversion entre les bases 2, 10 et 16" message={resultat.message} />;
  return <ConvertisseurBases data={resultat.data} />;
}
