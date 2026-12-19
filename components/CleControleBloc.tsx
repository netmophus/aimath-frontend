"use client";

import { useMemo } from "react";

import { parserBlocCle } from "@/lib/cle";
import { SimSyntaxeError } from "@/lib/simArith";
import CleControle from "./CleControle";
import { SimulationArithErreur } from "./SimArithBase";

/** Pont Markdown vers rendu pour le bloc ```cle (voir docs/syntaxe-cle.md) — même rôle que TablesZnZBloc. */
export default function CleControleBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocCle(source) };
    } catch (erreur) {
      const message = erreur instanceof SimSyntaxeError ? erreur.message : "Syntaxe invalide.";
      return { ok: false as const, message };
    }
  }, [source]);

  if (!resultat.ok) return <SimulationArithErreur titre="Clé de contrôle" message={resultat.message} />;
  return <CleControle data={resultat.data} />;
}
