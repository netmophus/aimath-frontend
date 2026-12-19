"use client";

import { useMemo } from "react";

import { LaboArithSyntaxeError, parserBlocLaboArith } from "@/lib/laboArith";
import LaboArith from "./LaboArith";

/** Pont Markdown vers le laboratoire d'arithmétique : encadré d'erreur en français si la syntaxe du bloc est invalide. */
export default function LaboArithBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboArith(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboArithSyntaxeError ? erreur.message : "Syntaxe du laboratoire d'arithmétique invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire d&apos;arithmétique non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return <LaboArith data={resultat.data} />;
}
