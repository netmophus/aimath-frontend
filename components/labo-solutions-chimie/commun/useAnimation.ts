"use client";

import { useEffect, useRef } from "react";

/**
 * Boucle requestAnimationFrame : `pas(dtMs)` est appelé à chaque image tant que `actif` est vrai.
 * La boucle est arrêtée au démontage et mise en pause automatiquement quand l'onglet est caché
 * (le temps passé en pause n'est pas rattrapé : dt est borné à 100 ms).
 */
export function useAnimation(actif: boolean, pas: (dtMs: number) => void): void {
  const ref = useRef(pas);
  useEffect(() => {
    ref.current = pas;
  });
  useEffect(() => {
    if (!actif || typeof window === "undefined") return;
    let id = 0;
    let dernier = 0;
    const boucle = (t: number) => {
      if (!document.hidden) {
        const dt = dernier ? Math.min(100, t - dernier) : 0;
        dernier = t;
        if (dt > 0) ref.current(dt);
      } else dernier = 0;
      id = window.requestAnimationFrame(boucle);
    };
    id = window.requestAnimationFrame(boucle);
    return () => window.cancelAnimationFrame(id);
  }, [actif]);
}
