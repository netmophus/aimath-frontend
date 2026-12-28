"use client";

import { useId } from "react";

import { lireNombre, type Lecture } from "@/lib/solutionsChimie/saisie";

/**
 * Saisie numérique libre : la virgule décimale et la notation scientifique (1,5e-3 ; 1,5×10^-3) sont acceptées.
 * `valeur` est le texte brut (état du parent) ; `onLecture` reçoit la lecture validée à chaque frappe.
 * Le message d'erreur (français) n'apparaît qu'une fois la saisie commencée.
 */
export function ChampNombre({
  etiquette,
  valeur,
  onChange,
  onLecture,
  onEntree,
  unite,
  invite = "Ex. 0,25 ou 2,5e-3",
  min,
  max,
  strictementPositif,
  disabled,
}: {
  etiquette: string;
  valeur: string;
  onChange: (brut: string) => void;
  onLecture?: (l: Lecture) => void;
  onEntree?: () => void;
  unite?: string;
  invite?: string;
  min?: number;
  max?: number;
  strictementPositif?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const lecture = lireNombre(valeur, { min, max, strictementPositif, nom: "Ta valeur" });
  const erreur = valeur.trim() !== "" && !lecture.ok ? lecture.raison : "";
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-[#102A66]">{etiquette}</label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          value={valeur}
          placeholder={invite}
          aria-invalid={erreur !== ""}
          aria-describedby={erreur ? `${id}-err` : undefined}
          onChange={(e) => {
            onChange(e.target.value);
            onLecture?.(lireNombre(e.target.value, { min, max, strictementPositif, nom: "Ta valeur" }));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onEntree) onEntree();
          }}
          className="min-h-12 min-w-0 flex-1 rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66] focus-visible:outline-2 focus-visible:outline-[#2563EB]"
        />
        {unite && <span className="shrink-0 text-sm font-semibold text-[#102A66]">{unite}</span>}
      </div>
      {erreur && <p id={`${id}-err`} role="alert" className="m-0 text-sm font-medium text-rose-700">{erreur}</p>}
    </div>
  );
}
