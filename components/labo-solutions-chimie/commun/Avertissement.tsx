"use client";

import type { ReactNode } from "react";
import { IconInfoCircle } from "@tabler/icons-react";

import { Riche } from "./Riche";

/** Encadré d'avertissement ou de précision (texte avec formules entre $…$ ou enfants libres). */
export function Avertissement({ texte, children }: { texte?: string; children?: ReactNode }) {
  return (
    <p role="note" className="m-0 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
      <IconInfoCircle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span className="min-w-0">{texte ? <Riche texte={texte} /> : children}</span>
    </p>
  );
}
