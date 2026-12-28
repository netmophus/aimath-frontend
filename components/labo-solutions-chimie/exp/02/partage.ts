/** Utilitaires purs partagés par les expériences 1 à 5 (famille « L'eau et les transformations chimiques »). */
import type { Rng } from "@/lib/solutionsChimie/rng";

/** Mélange de Fisher-Yates reproductible (le tableau d'origine n'est pas modifié). */
export function melanger<T>(r: Rng, liste: readonly T[]): T[] {
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

/** Construit un QCM : la bonne réponse est placée à une position tirée au hasard. */
export function qcm(r: Rng, bonne: string, fausses: string[]): { options: string[]; bonne: number } {
  const options = melanger(r, [bonne, ...fausses]);
  return { options, bonne: options.indexOf(bonne) };
}

/** Ramène un angle en degrés dans [0 ; 360[. */
export const modulo360 = (a: number) => ((a % 360) + 360) % 360;
/** Écart angulaire minimal (0 à 180) entre deux angles en degrés. */
export const ecartAngle = (a: number, b: number) => {
  const d = modulo360(a - b);
  return d > 180 ? 360 - d : d;
};
