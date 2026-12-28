/** Tirage pseudo-aléatoire reproductible (mulberry32) pour les défis : une graine donne toujours le même énoncé. */
export type Rng = () => number;
export function creerRng(graine: number): Rng {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const entier = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export const choisir = <T,>(r: Rng, liste: readonly T[]): T => liste[Math.floor(r() * liste.length)];
/** Valeur d'une grille [min, min+pas, …, max]. */
export const surGrille = (r: Rng, min: number, max: number, pas: number) => Number((min + pas * Math.floor((r() * (max - min)) / pas + 1e-9)).toFixed(10));
export const graineAleatoire = () => (Math.floor(Math.random() * 2 ** 31) + 1) >>> 0;
