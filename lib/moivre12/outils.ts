/** Petits outils communs du laboratoire (fonctions pures) : tirage reproductible, nettoyage des flottants, tours d'angle. */

/** Générateur pseudo-aléatoire reproductible (mulberry32) : les défis sont les mêmes pour une même graine. */
export function generateur(graine: number): () => number {
  let a = (graine | 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const entierEntre = (rng: () => number, a: number, b: number): number => a + Math.floor(rng() * (b - a + 1));
export const choisir = <T,>(rng: () => number, liste: readonly T[]): T => liste[Math.floor(rng() * liste.length)];

/** Un résultat mathématiquement nul n'est jamais affiché « −0 » ni « 1e-16 ». */
export function net(x: number, eps = 1e-10): number {
  return Math.abs(x) < eps ? 0 : x;
}

/** Nombre à la française, sans zéros inutiles ni « −0 ». */
export function nb(x: number, d = 3): string {
  if (!Number.isFinite(x)) return "?";
  const v = net(x, Math.pow(10, -d) / 2);
  return String(Number(v.toFixed(d))).replace(".", ",").replace("-", "−");
}

const DEUX_PI = 2 * Math.PI;
/** Décompose un angle total : reste dans ]−π, π] et nombre de tours complets (angle = reste + 2π·tours). */
export function reduireAngle(t: number): { reduit: number; tours: number } {
  let reduit = t - DEUX_PI * Math.round(t / DEUX_PI);
  if (reduit <= -Math.PI + 1e-12) reduit += DEUX_PI;
  if (Math.abs(reduit) < 1e-12) reduit = 0;
  return { reduit, tours: Math.round((t - reduit) / DEUX_PI) };
}

/** Compare deux nombres avec une tolérance mixte absolue/relative (jamais d'égalité stricte sur des flottants). */
export function procheDe(a: number, b: number, tol = 1e-9): boolean {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

/** Aire d'un polygone régulier à n côtés inscrit dans un cercle de rayon R : (n/2) R² sin(2π/n). */
export const aireRegulier = (n: number, R: number): number => (n < 3 ? 0 : (n / 2) * R * R * Math.sin(DEUX_PI / n));
/** Côté c = 2R sin(π/n) et périmètre n·c. */
export const coteRegulier = (n: number, R: number): number => 2 * R * Math.sin(Math.PI / n);

/** Écriture saisissable d'un complexe (pour les solutions de test) : « 3-4i », sans « +- » ni « -0 ». */
export function chaineComplexe(re: number, im: number, d = 6): string {
  const a = Number(net(re).toFixed(d));
  const b = Number(net(im).toFixed(d));
  return `${a}${b < 0 ? "-" : "+"}${Math.abs(b)}i`;
}

/** PGCD de deux entiers. */
export function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
