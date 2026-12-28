"use client";

import { useSyncExternalStore } from "react";

const REQUETE = "(prefers-reduced-motion: reduce)";
const abonner = (cb: () => void) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const m = window.matchMedia(REQUETE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Vrai si l'élève demande moins de mouvement (prefers-reduced-motion). Faux côté serveur. */
export function useReduit(): boolean {
  return useSyncExternalStore(
    abonner,
    () => (typeof window !== "undefined" && !!window.matchMedia ? window.matchMedia(REQUETE).matches : false),
    () => false,
  );
}
