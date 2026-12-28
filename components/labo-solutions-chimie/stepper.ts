/** Logique pure du mode « Comprendre » (testable sans rendu). */
import type { EtapeComprendre } from "@/lib/solutionsChimie/types";

export const VITESSES = [0.5, 1, 2] as const;
export type Vitesse = (typeof VITESSES)[number];
export const DUREE_DEFAUT_MS = 4500;

export const borneEtape = (i: number, n: number): number => (n <= 0 ? 0 : Math.min(n - 1, Math.max(0, Math.trunc(Number.isFinite(i) ? i : 0))));
export const etapeSuivante = (i: number, n: number): number => borneEtape(i + 1, n);
export const etapePrecedente = (i: number, n: number): number => borneEtape(i - 1, n);
export const estDerniere = (i: number, n: number): boolean => n <= 0 || i >= n - 1;
/** État de la scène à l'étape i : état par défaut complété par l'état de l'étape. */
export function etatEtape<E>(defaut: E, etapes: EtapeComprendre<E>[], i: number): E {
  const et = etapes[borneEtape(i, etapes.length)];
  return et?.etat ? { ...defaut, ...et.etat } : defaut;
}
/** Durée d'affichage (ms) d'une étape en lecture automatique, selon la vitesse. */
export function dureeEtape<E>(et: EtapeComprendre<E> | undefined, vitesse: number): number {
  const base = et?.dureeMs && et.dureeMs > 0 ? et.dureeMs : DUREE_DEFAUT_MS;
  return Math.round(base / (vitesse > 0 ? vitesse : 1));
}
export const libelleVitesse = (v: number): string => `×${String(v).replace(".", ",")}`;
