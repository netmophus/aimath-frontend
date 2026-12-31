"use client";

/** Utilitaires communs aux expériences 7 à 12. */
import type { Rng } from "@/lib/solutionsChimie/rng";
import { texNb } from "@/lib/couplesAcideBase/format";

/** Nombre écrit en KaTeX avec virgule décimale (d décimales). */
export const fx = (x: number, d = 2) => x.toFixed(d).replace(".", "{,}");
/** $…$ d'une valeur avec `cs` chiffres significatifs. */
export const nb = (x: number, cs = 3) => `$${texNb(x, cs)}$`;
export const POURCENT_TOL = 0.05;

/** Mélange les propositions : la position de la bonne réponse varie d'un tirage à l'autre. */
export function melanger(r: Rng, juste: string, fausses: string[]): { options: string[]; bonne: number } {
  const options = [...fausses];
  const bonne = Math.floor(r() * (fausses.length + 1));
  options.splice(bonne, 0, juste);
  return { options, bonne };
}

/** Jeton à bascule (cible tactile de 44 px) ; l'état est aussi écrit, pas seulement coloré. */
export function Jeton({ actif, onClick, disabled, children }: { actif: boolean; onClick: () => void; disabled?: boolean; children: string }) {
  return (
    <button type="button" aria-pressed={actif} disabled={disabled} onClick={onClick} className={`min-h-11 min-w-11 rounded-lg border px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:opacity-60 ${actif ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66]"}`}>
      {actif ? "✓ " : ""}{children}
    </button>
  );
}
