/**
 * Tirage pseudo-aléatoire REPRODUCTIBLE (même graine, même suite) pour les défis du laboratoire d'arithmétique.
 * Module pur, isomorphe. Algorithme mulberry32 ; la graine est un entier quelconque.
 */

export interface Alea {
  /** Réel dans [0, 1[. */
  suivant: () => number;
  /** Entier dans [min, max] (bornes incluses). */
  entier: (min: number, max: number) => number;
  /** Entier dans [min, max] différent de `exclu`. */
  entierSauf: (min: number, max: number, ...exclus: number[]) => number;
  /** Élément au hasard d'un tableau non vide. */
  parmi: <T>(liste: readonly T[]) => T;
}

export function creerAlea(graine: number): Alea {
  let s = (Math.floor(graine) * 2654435761 + 0x9e3779b9) >>> 0;
  const suivant = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // On « chauffe » le générateur : deux graines voisines donnent vite des suites très différentes.
  suivant();
  suivant();
  const entier = (min: number, max: number) => min + Math.floor(suivant() * (max - min + 1));
  const entierSauf = (min: number, max: number, ...exclus: number[]) => {
    // Garde-fou : si toutes les valeurs sont exclues, on rend `min` plutôt que de boucler.
    if (max - min + 1 <= exclus.length) return min;
    for (let i = 0; i < 1000; i++) {
      const v = entier(min, max);
      if (!exclus.includes(v)) return v;
    }
    return min;
  };
  const parmi = <T,>(liste: readonly T[]): T => liste[Math.floor(suivant() * liste.length)];
  return { suivant, entier, entierSauf, parmi };
}
