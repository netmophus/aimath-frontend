import { useSyncExternalStore } from "react";

const REQUETE = "(prefers-reduced-motion: reduce)";

function abonner(rappel: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const m = window.matchMedia(REQUETE);
  m.addEventListener("change", rappel);
  return () => m.removeEventListener("change", rappel);
}

function lire(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(REQUETE).matches;
}

/** Vrai quand l'élève a demandé de réduire les animations (réglage du système) : on saute alors directement au résultat. */
export function useMouvementReduit(): boolean {
  return useSyncExternalStore(abonner, lire, () => false);
}
