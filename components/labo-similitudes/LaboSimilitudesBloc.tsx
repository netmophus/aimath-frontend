"use client";

import { useMemo } from "react";

import { LaboSimilitudesSyntaxeError, parserBlocLaboSimilitudes } from "@/lib/laboSimilitudes";
import LaboSimilitudes from "./LaboSimilitudes";

/** Pont Markdown vers le laboratoire des similitudes : même rôle que LaboComplexesBloc (encadré d'erreur si la syntaxe est invalide). */
export default function LaboSimilitudesBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboSimilitudes(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboSimilitudesSyntaxeError ? erreur.message : "Syntaxe du laboratoire des similitudes invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire des similitudes non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return <LaboSimilitudes data={resultat.data} />;
}
