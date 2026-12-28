"use client";

/** Outils partagés par les expériences 6 à 9 (famille « Concentrations et électroneutralité »). */
import { useState } from "react";

import { fr, sci, texSci } from "@/lib/solutionsChimie/chimie";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { ChampNombre } from "../../commun";

/** Nombre à `n` chiffres significatifs, virgule décimale, notation scientifique pour les très petites valeurs. */
export function sig(x: number, n = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  if (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e6) return sci(x, n);
  return String(Number(x.toPrecision(n))).replace(".", ",");
}
/** Même chose pour une formule KaTeX (virgule protégée `{,}`). */
export function texNb(x: number, n = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  if (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e6) return texSci(x, n);
  return String(Number(x.toPrecision(n))).replace(".", "{,}");
}
/** Nombre à `d` décimales fixes (zéros conservés), virgule décimale. */
export function dec(x: number, d = 2): string {
  return Number.isFinite(x) ? x.toFixed(d).replace(".", ",") : "—";
}
export function texDec(x: number, d = 2): string {
  return Number.isFinite(x) ? x.toFixed(d).replace(".", "{,}") : "—";
}
export { fr };

/** Arrondi propre d'une valeur de curseur ou de conversion (évite 5850,000000000001). */
export const net = (x: number) => Number(x.toPrecision(10));

/** Mélange reproductible (Fisher-Yates) d'une copie de la liste. */
export function melanger<T>(rng: () => number, liste: readonly T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Champ de saisie libre relié à une valeur numérique du parent : tant que le texte tapé correspond à la valeur courante,
 * il reste affiché tel quel ; si la valeur change autrement (curseur, étape), il est recalculé.
 */
export function NombreLie({
  etiquette, valeur, onValeur, unite, min, max, decimales = 3,
}: {
  etiquette: string;
  valeur: number;
  onValeur: (v: number) => void;
  unite?: string;
  min?: number;
  max?: number;
  decimales?: number;
}) {
  const [loc, setLoc] = useState<{ brut: string; pour: number } | null>(null);
  const proche = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const brut = loc && proche(loc.pour, valeur) ? loc.brut : String(net(Number(valeur.toFixed(decimales)))).replace(".", ",");
  return (
    <ChampNombre
      etiquette={etiquette}
      valeur={brut}
      unite={unite}
      min={min}
      max={max}
      strictementPositif
      onChange={(b) => {
        const l = lireNombre(b, { min, max, strictementPositif: true });
        setLoc({ brut: b, pour: l.ok ? l.valeur : valeur });
        if (l.ok) onValeur(l.valeur);
      }}
    />
  );
}
