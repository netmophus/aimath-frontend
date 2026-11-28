"use client";

import { useMemo } from "react";

import { LaboRecurrenceSyntaxeError, parserBlocLaboRecurrence } from "@/lib/laboRecurrence";
import LaboRecurrence from "./LaboRecurrence";

/** Pont Markdown vers le laboratoire de récurrence : encadré d'erreur si la syntaxe est invalide. */
export default function LaboRecurrenceBloc({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, data: parserBlocLaboRecurrence(source) };
    } catch (erreur) {
      return { ok: false as const, message: erreur instanceof LaboRecurrenceSyntaxeError ? erreur.message : "Syntaxe du laboratoire de récurrence invalide." };
    }
  }, [source]);

  if (!resultat.ok) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
        <p className="font-semibold text-amber-800">Laboratoire de récurrence non affichable</p>
        <p className="mt-1 text-amber-700">{resultat.message}</p>
      </div>
    );
  }
  return <LaboRecurrence data={resultat.data} />;
}
