"use client";

import { useMemo } from "react";

import { LaboLogarithmeSyntaxeError, parserBlocLaboLogarithme } from "@/lib/laboLogarithme";
import LaboLogarithme from "./LaboLogarithme";

/** Pont Markdown vers le laboratoire du logarithme : encadré d'erreur si la syntaxe est invalide. */
export default function LaboLogarithmeBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboLogarithme(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboLogarithmeSyntaxeError ? erreur.message : "Syntaxe du laboratoire du logarithme invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire du logarithme non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return <LaboLogarithme data={resultat.data} />;
}
