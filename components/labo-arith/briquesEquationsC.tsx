"use client";

import type { LectureBornee } from "@/lib/laboArith/entiersC";
import { ChampEntier } from "./commun";

/** Champ d'entier dont la lecture est un `LectureBornee` (nombre exact) ; mêmes libellés et messages que `ChampEntier`. */
export function ChampNombre({ etiquette, valeur, onChange, lecture, aide }: { etiquette: string; valeur: string; onChange: (t: string) => void; lecture: LectureBornee; aide?: string }) {
  return <ChampEntier etiquette={etiquette} valeur={valeur} onChange={onChange} lecture={lecture.ok ? { ok: true, valeur: BigInt(lecture.valeur) } : lecture} aide={aide} />;
}
