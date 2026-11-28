"use client";

import { useMemo } from "react";

import { LaboConvergenceSyntaxeError, parserBlocLaboConvergence } from "@/lib/laboConvergence";
import LaboConvergence from "./LaboConvergence";

/** Pont Markdown vers le laboratoire de convergence : encadré d'erreur si la syntaxe est invalide. */
export default function LaboConvergenceBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboConvergence(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboConvergenceSyntaxeError ? erreur.message : "Syntaxe du laboratoire de convergence invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire de convergence non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return <LaboConvergence data={resultat.data} />;
}
