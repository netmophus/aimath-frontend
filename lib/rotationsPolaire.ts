/**
 * Logique pure de l'onglet « Rotations » du laboratoire des nombres complexes : produit et quotient par module et argument,
 * interpolation de l'animation, comportement des puissances, exemples prédéfinis. Aucune dépendance à React.
 * Les angles sont en radians ; l'argument principal est dans ]−π, π] et vaut null quand le nombre est nul.
 */

import { depuisPolaire, normaliserAngle, type Cx } from "./complexes";

/** Module et argument (brut, non réduit) du résultat d'un produit ou d'un quotient, avec le point correspondant. */
export interface ResultatPolaire {
  z: Cx;
  module: number;
  /** Argument « brut » : α + β pour un produit, α − β pour un quotient (non ramené dans ]−π, π]). */
  argBrut: number;
  /** Argument principal ; null si le résultat est nul. */
  argPrincipal: number | null;
}

function resultat(module: number, argBrut: number): ResultatPolaire {
  return {
    z: module === 0 ? { re: 0, im: 0 } : depuisPolaire(module, argBrut),
    module,
    argBrut,
    argPrincipal: module === 0 ? null : normaliserAngle(argBrut),
  };
}

/** z₁ = r₁e^{iα}, z₂ = r₂e^{iβ} : |z₁z₂| = r₁r₂ et arg(z₁z₂) ≡ α + β (mod 2π). */
export function produitPolaire(r1: number, alpha: number, r2: number, beta: number): ResultatPolaire {
  return resultat(r1 * r2, alpha + beta);
}

export type ResultatQuotient = ({ ok: true } & ResultatPolaire) | { ok: false; raison: "denominateur-nul" };

/** |z₁/z₂| = r₁/r₂ et arg(z₁/z₂) ≡ α − β (mod 2π). Division par zéro refusée (r₂ = 0). */
export function quotientPolaire(r1: number, alpha: number, r2: number, beta: number): ResultatQuotient {
  if (r2 === 0) return { ok: false, raison: "denominateur-nul" };
  return { ok: true, ...resultat(r1 / r2, alpha - beta) };
}

/**
 * Vecteur de l'animation à l'instant t ∈ [0, 1] : le module passe progressivement de celui de z₁ à celui du résultat et
 * l'angle de α à l'argument brut du résultat (t = 0 : z₁ ; t = 1 : résultat).
 */
export function vecteurAnime(t: number, r1: number, alpha: number, resModule: number, resArgBrut: number): { z: Cx; module: number; angle: number } {
  const u = Math.max(0, Math.min(1, t));
  const mod = r1 + (resModule - r1) * u;
  const angle = alpha + (resArgBrut - alpha) * u;
  return { z: mod === 0 ? { re: 0, im: 0 } : depuisPolaire(mod, angle), module: mod, angle };
}

export type ComportementPuissances = "nul" | "cercle" | "rapproche" | "eloigne";

/** Comportement de la suite des puissances zᵏ selon le module r (tolérance relative sur « r = 1 »). */
export function comportementPuissances(r: number): ComportementPuissances {
  if (r === 0) return "nul";
  if (Math.abs(r - 1) <= 1e-9) return "cercle";
  return r < 1 ? "rapproche" : "eloigne";
}

export interface PresetPuissances {
  id: string;
  libelle: string;
  r: number;
  thetaDeg: number;
  n: number;
}

/** Les six exemples prédéfinis des puissances (module r, argument en degrés, exposant n). */
export const PRESETS_PUISSANCES: readonly PresetPuissances[] = [
  { id: "moivre-i", libelle: "Puissances de i", r: 1, thetaDeg: 90, n: 8 },
  { id: "moivre-1+i", libelle: "Puissances de 1 + i", r: Math.SQRT2, thetaDeg: 45, n: 8 },
  { id: "rotation-pi/3", libelle: "Rotation de π/3", r: 1, thetaDeg: 60, n: 6 },
  { id: "rotation-pi/4", libelle: "Rotation de π/4", r: 1, thetaDeg: 45, n: 8 },
  { id: "spirale-convergente", libelle: "Spirale convergente", r: 0.8, thetaDeg: 40, n: 10 },
  { id: "spirale-divergente", libelle: "Spirale divergente", r: 1.2, thetaDeg: 40, n: 10 },
];

export function presetPuissances(id: string | undefined): PresetPuissances | undefined {
  return PRESETS_PUISSANCES.find((p) => p.id === id);
}

/** Durée totale (ms) de l'animation du produit ou du quotient, et pause (ms) entre deux puissances, selon la vitesse choisie. */
export type Vitesse = "lente" | "normale" | "rapide";
export const VITESSES: ReadonlyArray<{ id: Vitesse; libelle: string; dureeMs: number; pauseMs: number }> = [
  { id: "lente", libelle: "Lente", dureeMs: 4500, pauseMs: 1400 },
  { id: "normale", libelle: "Normale", dureeMs: 2500, pauseMs: 850 },
  { id: "rapide", libelle: "Rapide", dureeMs: 1200, pauseMs: 400 },
];
