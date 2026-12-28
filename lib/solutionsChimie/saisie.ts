/** Lecture sûre d'une saisie numérique : virgule décimale, notation scientifique, domaine scolaire. Jamais de NaN ni d'Infinity. */
export type Lecture = { ok: true; valeur: number } | { ok: false; raison: string };

export function lireNombre(brut: string, opts: { min?: number; max?: number; strictementPositif?: boolean; nom?: string } = {}): Lecture {
  const nom = opts.nom ?? "La valeur";
  let t = String(brut ?? "").trim().toLowerCase().replace(/\s+/g, "").replace(/−|–/g, "-");
  if (t === "") return { ok: false, raison: `${nom} : saisis un nombre.` };
  // 4,2×10^-3 ; 4,2x10-3 ; 4,2*10^-3 ; 4,2e-3
  t = t.replace(/[×x*]10\^?\(?(-?\+?\d+)\)?$/, "e$1").replace(/,/g, ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t)) return { ok: false, raison: `${nom} : écris un nombre (exemples : 0,25 ; 2,5e-3).` };
  const v = Number(t);
  if (!Number.isFinite(v)) return { ok: false, raison: `${nom} : nombre trop grand ou invalide.` };
  if (opts.strictementPositif && v <= 0) return { ok: false, raison: `${nom} doit être strictement positive.` };
  if (opts.min !== undefined && v < opts.min) return { ok: false, raison: `${nom} doit être au moins ${String(opts.min).replace(".", ",")}.` };
  if (opts.max !== undefined && v > opts.max) return { ok: false, raison: `${nom} doit être au plus ${String(opts.max).replace(".", ",")} (domaine scolaire).` };
  return { ok: true, valeur: v };
}
/** Borne une valeur numérique dans [min, max] ; une valeur non finie donne `repli`. */
export const borner = (x: number, min: number, max: number, repli = min) => (Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : repli);
