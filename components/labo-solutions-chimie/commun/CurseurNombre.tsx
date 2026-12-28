"use client";

import { useId } from "react";

import { borner } from "@/lib/solutionsChimie/saisie";

/** Curseur borné avec valeur affichée (virgule décimale) ; cible tactile de 44 px au moins. */
export function CurseurNombre({
  etiquette,
  valeur,
  onChange,
  min,
  max,
  pas = 1,
  unite,
  decimales,
  format,
  disabled,
}: {
  etiquette: string;
  valeur: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  pas?: number;
  unite?: string;
  decimales?: number;
  /** Mise en forme personnalisée de la valeur affichée (texte brut). */
  format?: (v: number) => string;
  disabled?: boolean;
}) {
  const id = useId();
  const v = borner(valeur, min, max);
  const d = decimales ?? (pas >= 1 ? 0 : Math.min(6, Math.max(0, Math.ceil(-Math.log10(pas)))));
  const texte = format ? format(v) : v.toFixed(d).replace(".", ",");
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-[#102A66]">{etiquette}</label>
        <output htmlFor={id} className="shrink-0 text-sm font-bold text-[#2563EB]">{texte}{unite ? ` ${unite}` : ""}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={pas}
        value={v}
        disabled={disabled}
        aria-valuetext={`${texte}${unite ? ` ${unite}` : ""}`}
        onChange={(e) => onChange(borner(Number(e.target.value), min, max))}
        style={{ touchAction: "pan-y" }}
        className="h-11 w-full min-w-0 cursor-pointer accent-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
      />
    </div>
  );
}
