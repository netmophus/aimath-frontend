/** Validation des réponses aux défis (pure, testable) et utilitaires de tirage. */
import type { Defi, DefiGen } from "./types";
import { lireNombre } from "./saisie";

export type Verdict =
  | { etat: "juste"; message: string }
  | { etat: "faux"; message: string }
  | { etat: "invalide"; message: string };

export function verifierNombre<E>(d: Defi<E>, brut: string): Verdict {
  if (!d.nombre) return { etat: "invalide", message: "Ce défi n'attend pas de nombre." };
  const l = lireNombre(brut, { nom: "Ta réponse" });
  if (!l.ok) return { etat: "invalide", message: l.raison };
  const { attendu, tolRel = 0.02, tolAbs } = d.nombre;
  const marge = tolAbs ?? Math.abs(attendu) * tolRel;
  if (Math.abs(l.valeur - attendu) <= marge) return { etat: "juste", message: "Bravo, c'est correct." };
  for (const t of d.erreursTypiques ?? []) {
    const m = Math.abs(t.valeur) * (t.tolRel ?? 0.02);
    if (Math.abs(l.valeur - t.valeur) <= m) return { etat: "faux", message: t.message };
  }
  return { etat: "faux", message: "Ce n'est pas la valeur attendue : relis les données et les unités." };
}
export function verifierChoix<E>(d: Defi<E>, i: number | null): Verdict {
  if (!d.choix) return { etat: "invalide", message: "Ce défi n'attend pas de choix." };
  if (i === null || i < 0 || i >= d.choix.options.length) return { etat: "invalide", message: "Choisis une proposition." };
  return i === d.choix.bonne ? { etat: "juste", message: "Bravo, c'est correct." } : { etat: "faux", message: "Ce n'est pas la bonne proposition." };
}
export function verifierEtat<E>(d: Defi<E>, e: E): Verdict {
  if (!d.etat) return { etat: "invalide", message: "Ce défi n'attend pas de réglage." };
  return d.etat.cible(e) ? { etat: "juste", message: "Bravo, le réglage convient." } : { etat: "faux", message: "Le réglage ne répond pas encore à la consigne." };
}
/** Tirage reproductible du défi `i` d'une expérience. */
export const tirerDefi = <E,>(g: DefiGen<E>, rng: () => number): Defi<E> => g.tirer(rng);
