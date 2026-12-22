"use client";

import type { ReactNode } from "react";

import { Tex, Valeur } from "@/components/labo-moivre/ui";

/** Grille de résultats de la zone « Lecture » : étiquette + formule TeX (ou nœud). */
export function Resultats({ items, titre = "Valeurs lues" }: { items: Array<{ e: string; tex?: string; noeud?: ReactNode }>; titre?: string }) {
  return (
    <section aria-label={titre} className="grid min-w-0 gap-2 sm:grid-cols-2">
      {items.map((it, i) => (
        <Valeur key={`${i}-${it.e}`} etiquette={it.e}>
          {it.tex !== undefined ? <Tex expr={it.tex} /> : it.noeud}
        </Valeur>
      ))}
    </section>
  );
}

/** Message d'erreur pédagogique (entrée invalide, cas particulier). */
export function Alerte({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      {children}
    </p>
  );
}

/** Légende de couleurs sous une figure. */
export function Legende({ items }: { items: Array<{ couleur: string; texte: string }> }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-fh-ardoise">
      {items.map((i) => (
        <li key={i.texte} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-2.5 w-5 rounded-full" style={{ background: i.couleur }} />
          {i.texte}
        </li>
      ))}
    </ul>
  );
}
