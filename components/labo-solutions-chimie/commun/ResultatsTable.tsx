"use client";

import { Riche } from "./Riche";

export interface LigneResultat {
  /** Grandeur (texte avec formules entre $…$). */
  grandeur: string;
  /** Valeur déjà formatée (texte avec formules entre $…$). */
  valeur: string;
  /** Unité facultative (texte avec formules entre $…$). */
  unite?: string;
}

/** Petite table compacte de grandeurs calculées ; annoncée poliment aux lecteurs d'écran quand elle change. */
export function ResultatsTable({ titre = "Résultats", lignes }: { titre?: string; lignes: LigneResultat[] }) {
  return (
    <table aria-live="polite" className="w-full border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm">
      <caption className="bg-[#EFF6FF] px-3 py-1.5 text-left text-sm font-bold text-[#102A66]">{titre}</caption>
      <tbody>
        {lignes.map((l, i) => (
          <tr key={i} className="border-t border-[#e5edff]">
            <th scope="row" className="px-3 py-1.5 text-left font-semibold text-[#102A66]"><Riche texte={l.grandeur} /></th>
            <td className="px-3 py-1.5 text-right font-bold text-[#2563EB]">
              <Riche texte={l.valeur} />
              {l.unite ? <> <Riche texte={l.unite} /></> : null}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
