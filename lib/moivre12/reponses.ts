/** Fabriques de vérificateurs de réponses (défis et questions guidées) : lecture tolérante, comparaison numérique à tolérance, message pédagogique. */

import { argument, type Cx } from "@/lib/complexes";
import { lireAngle, lireComplexe, lireReel, reponseEgale } from "@/lib/complexesTex";
import { procheDe } from "./outils";
import type { Verdict } from "@/components/labo-moivre/lab12/types";

const bravo = (m: string): Verdict => ({ ok: true, message: `Bravo ! ${m}` });
const rate = (m: string): Verdict => ({ ok: false, message: m });

export function verifReel(attendu: number, conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lireReel(s);
    if (!l.ok) return rate(l.erreur);
    return reponseEgale(l.valeur, attendu) ? bravo(lisible) : rate(`Ce n'est pas la bonne valeur. ${conseil}`);
  };
}

export function verifEntier(attendu: number, conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const t = s.trim().replace("−", "-");
    if (!/^-?\d+$/.test(t)) return rate("Écris un entier, par exemple 12 ou -3.");
    return Number(t) === attendu ? bravo(lisible) : rate(`Ce n'est pas la bonne valeur. ${conseil}`);
  };
}

export function verifAngle(attendu: number, conseil: string, lisible = "", modulo2Pi = false): (s: string) => Verdict {
  return (s) => {
    const l = lireAngle(s);
    if (!l.ok) return rate(l.erreur);
    const ecart = modulo2Pi ? Math.abs(Math.atan2(Math.sin(l.valeur - attendu), Math.cos(l.valeur - attendu))) : Math.abs(l.valeur - attendu);
    return ecart <= 5e-3 ? bravo(lisible) : rate(`Ce n'est pas le bon angle. ${conseil}`);
  };
}

export function verifComplexe(attendu: Cx, conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lireComplexe(s);
    if (!l.ok) return rate(l.erreur);
    const ok = reponseEgale(l.valeur.re, attendu.re, 5e-3) && reponseEgale(l.valeur.im, attendu.im, 5e-3);
    return ok ? bravo(lisible) : rate(`Ce n'est pas le bon nombre. ${conseil}`);
  };
}

export function verifChoix(bonne: string, explications: Record<string, string>): (s: string) => Verdict {
  return (s) => {
    if (!s) return rate("Choisis d'abord une réponse.");
    return s === bonne ? bravo(explications[s] ?? "") : rate(`Pas tout à fait. ${explications[s] ?? ""}`);
  };
}

/** Argument principal attendu d'un complexe non nul. */
export const argPrincipal = (z: Cx): number => argument(z) ?? 0;

export { procheDe };
