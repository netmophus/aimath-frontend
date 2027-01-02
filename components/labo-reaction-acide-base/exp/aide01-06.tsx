"use client";

/** Aides partagées par les expériences 1 à 6 du laboratoire « Réaction acide-base ». */
import type { ReactNode } from "react";

import type { Rng } from "@/lib/solutionsChimie/rng";

export function melanger(r: Rng, bonne: string, autres: string[]): { options: string[]; bonne: number } {
  const options = [bonne, ...autres];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options, bonne: options.indexOf(bonne) };
}

/** Message de contrôle après une action de l'élève : le verdict est écrit, pas seulement coloré. */
export function Retour({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <p role="status" className={`m-0 rounded-lg border px-3 py-2 text-sm font-semibold ${ok ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
      {children}
    </p>
  );
}

export const arrondi = (x: number, d = 2) => Number(x.toFixed(d));
