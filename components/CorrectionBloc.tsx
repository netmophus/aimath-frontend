"use client";

import { useId, useState, type ReactNode } from "react";
import { IconChevronDown, IconEye } from "@tabler/icons-react";

const LIBELLES = {
  correction: { ferme: "Voir la correction", ouvert: "Masquer la correction" },
  indice: { ferme: "Voir l'indice", ouvert: "Masquer l'indice" },
} as const;

/** Correction ou indice replié : le contenu n'est rendu (donc les formules KaTeX calculées) qu'une fois le bouton activé. */
export default function CorrectionBloc({ source, genre, rendu }: { source: string; genre?: string; rendu: (markdown: string) => ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  const id = useId();
  const l = genre === "indice" ? LIBELLES.indice : LIBELLES.correction;
  return (
    <div className="my-3 rounded-xl border border-fh-ardoise/15 bg-white">
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((v) => !v)}
        className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-fh-ardoise hover:bg-fh-ardoise/5"
      >
        <IconEye size={18} aria-hidden="true" />
        <span className="flex-1">{ouvert ? l.ouvert : l.ferme}</span>
        <IconChevronDown size={18} aria-hidden="true" className={`transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>
      <div id={id} hidden={!ouvert} className="border-t border-fh-ardoise/10 px-3 py-2">
        {ouvert ? rendu(source) : null}
      </div>
    </div>
  );
}
