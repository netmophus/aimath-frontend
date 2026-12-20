"use client";

/** Briques locales aux expériences « euclide » et « facteurs » : champ entier tolérant + curseur synchronisé. */

import { useId } from "react";

import { Palette } from "./commun";

interface Props {
  etiquette: string;
  texte: string;
  onTexte: (t: string) => void;
  /** Message d'erreur (null si la saisie est valide). */
  erreur: string | null;
  min: number;
  max: number;
  couleur: string;
  /** Valeur numérique valide courante (pour positionner le curseur). */
  valeur: number | null;
}

/** Champ de saisie (« − » ou « - » acceptés) et curseur liés, avec message d'erreur lié par aria-describedby. */
export function ChampCurseur({ etiquette, texte, onTexte, erreur, min, max, couleur, valeur }: Props) {
  const id = useId();
  return (
    <div className="flex min-w-[11rem] flex-1 flex-col gap-1 rounded-lg border-l-4 pl-2" style={{ borderColor: couleur }}>
      <label htmlFor={`${id}-n`} className="text-xs font-semibold text-fh-ardoise/80">
        {etiquette}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={Math.min(max, Math.max(min, valeur ?? 0))}
          onChange={(e) => onTexte(e.target.value)}
          aria-label={`${etiquette} (curseur)`}
          className="h-11 min-w-0 flex-1 accent-fh-bleu-vif"
        />
        <input
          id={`${id}-n`}
          type="text"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          value={texte}
          onChange={(e) => onTexte(e.target.value)}
          aria-invalid={erreur !== null}
          aria-describedby={erreur ? `${id}-err` : undefined}
          className={`min-h-11 w-24 shrink-0 rounded-lg border bg-white px-2 text-center text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${erreur ? "border-red-400" : "border-fh-sable"}`}
        />
      </div>
      {erreur && (
        <span id={`${id}-err`} className="text-xs" style={{ color: Palette.rose }}>
          {erreur}
        </span>
      )}
    </div>
  );
}
