"use client";

/**
 * Éléments partagés par les expériences 13, 14 et 15 (famille « pH et concentrations ioniques »).
 * Tout calcul passe par lib/solutionsChimie/chimie.ts ; ce fichier ne contient que de la mise en forme et des bornes.
 */
import type { Temperature } from "@/lib/solutionsChimie/donnees";
import { TEMPERATURES } from "@/lib/solutionsChimie/donnees";
import { fr, pKe, type Nature } from "@/lib/solutionsChimie/chimie";
import { borner } from "@/lib/solutionsChimie/saisie";
import { Btn } from "../../commun";

export const H3O = "\\mathrm{H_3O^+}";
export const OH = "\\mathrm{OH^-}";

/** Domaine de l'échelle simulée : concentrations ≤ 5 mol·L⁻¹ ⇒ pH de −0,5 à pKe + 0,5 (l'échelle usuelle 0–14 n'est pas une limite). */
export const PH_MIN = -0.5;
export const phMax = (T: number) => pKe(T) + 0.5;
export const clampPH = (v: number, T: number) => Number(borner(v, PH_MIN, phMax(T), 7).toFixed(2));

export const TXT_NATURE: Record<Nature, string> = { acide: "acide", neutre: "neutre", basique: "basique" };
/** Comparaison [H₃O⁺] ? [OH⁻] selon la nature. */
export const SYMBOLE_NATURE: Record<Nature, string> = { acide: ">", neutre: "=", basique: "<" };

/** Notation scientifique sobre en texte : 10⁻³ ; 3,2×10⁻⁴ ; 0 → « 0 » ; jamais NaN. */
export function sciC(x: number): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(1).split("e");
  const exp = Number(e);
  const sup = String(exp).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
  const mant = m.replace(/\.0$/, "").replace(".", ",");
  if (exp === 0) return mant;
  return mant === "1" ? `10${sup}` : `${mant}×10${sup}`;
}
/** Même notation pour KaTeX (sans les $). */
export function texC(x: number): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(1).split("e");
  const exp = Number(e);
  const mant = m.replace(/\.0$/, "").replace(".", "{,}");
  if (exp === 0) return mant;
  return mant === "1" ? `10^{${exp}}` : `${mant}\\times10^{${exp}}`;
}
/** Nombre décimal pour KaTeX : virgule protégée. */
export const tn = (x: number, d = 2) => fr(x, d).replace(",", "{,}");
/** Puissance de 10 pour KaTeX : p10(-3,5) donne 10^{-3{,}5}. */
export const p10 = (exposant: number) => `10^{${tn(exposant)}}`;

/** Position (0 à 1) d'une concentration sur l'axe logarithmique 10⁻¹⁶ … 10¹ (17 décades). */
export const positionLog = (c: number) => (Number.isFinite(c) && c > 0 ? borner((Math.log10(c) + 16) / 17, 0, 1, 0) : 0);

/** Trois boutons de température (valeurs du programme) : aucune interpolation. */
export function BoutonsTemperature({ T, onChange, disabled }: { T: Temperature; onChange: (t: Temperature) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label="Température" className="flex min-w-0 flex-col gap-1">
      <span className="text-sm font-semibold text-[#102A66]">Température (valeurs du programme)</span>
      <div className="flex flex-wrap gap-2">
        {TEMPERATURES.map((t) => (
          <Btn key={t} pressed={T === t} plein={T === t} disabled={disabled} onClick={() => onChange(t)} label={`Température ${t} degrés Celsius`}>
            {t} °C
          </Btn>
        ))}
      </div>
    </div>
  );
}

export const PHRASE_PROGRAMME = "Valeurs conventionnelles du programme : Ke = 10⁻¹⁵ (0 °C), 10⁻¹⁴ (25 °C), 10⁻¹³ (60 °C).";
