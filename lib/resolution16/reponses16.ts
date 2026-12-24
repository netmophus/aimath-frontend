/**
 * Lecture et vérification des réponses des défis du laboratoire « Résoudre dans ℂ » (fonctions pures, sans React).
 * Principe : lecture tolérante (virgule ou point décimal, « i », fractions, √), message pédagogique en français,
 * réponses équivalentes acceptées (ordre quelconque des racines).
 */

import type { Verdict } from "@/components/labo-moivre/lab12/types";
import { modC, sub, type Cx } from "@/lib/complexes";
import { lireComplexe } from "@/lib/complexesTex";
import { comparerReponses, TOL_REPONSE_RACINE } from "@/lib/equationsComplexes";

export const bravo = (m: string): Verdict => ({ ok: true, message: `Bravo ! ${m}` });
export const rate = (m: string): Verdict => ({ ok: false, message: m });

/**
 * Découpe une liste de nombres complexes saisie par l'élève : séparateurs « ; », « et », « , » suivi d'une espace.
 * Une virgule collée à un chiffre reste une virgule décimale (« 1,5+2i » est un seul nombre).
 */
export function decouperListe(texte: string): string[] {
  let t = texte.trim().replace(/[{}[\]]/g, "");
  if (t.includes(";")) return t.split(";").map((x) => x.trim()).filter((x) => x !== "");
  t = t.replace(/\bet\b/gi, ";");
  if (t.includes(";")) return t.split(";").map((x) => x.trim()).filter((x) => x !== "");
  if (/,\s/.test(t)) return t.split(/,\s+/).map((x) => x.trim()).filter((x) => x !== "");
  return t === "" ? [] : [t];
}

export type ListeLue = { ok: true; valeurs: Cx[] } | { ok: false; erreur: string };

export function lireListeComplexes(texte: string): ListeLue {
  const morceaux = decouperListe(texte);
  if (morceaux.length === 0) return { ok: false, erreur: "Réponse vide. Sépare les nombres par « ; » (par exemple 2+i ; 1-3i)." };
  const valeurs: Cx[] = [];
  for (const m of morceaux) {
    const l = lireComplexe(m);
    if (!l.ok) return { ok: false, erreur: `« ${m} » : ${l.erreur} Sépare plusieurs nombres par « ; ».` };
    valeurs.push(l.valeur);
  }
  return { ok: true, valeurs };
}

/**
 * Ensemble de racines : l'ordre ne compte pas. `attendues` est la liste des racines DISTINCTES (ou avec multiplicité si
 * `multiplicites` est vrai : alors une racine double doit être écrite deux fois).
 */
export function verifEnsemble(attendues: Cx[], conseil: string, lisible = "", multiplicites = false): (s: string) => Verdict {
  return (s) => {
    const l = lireListeComplexes(s);
    if (!l.ok) return rate(l.erreur);
    const saisies = multiplicites ? l.valeurs : dedoublonner(l.valeurs);
    const b = comparerReponses(attendues, saisies);
    if (b.correct) return bravo(lisible);
    if (b.intrus.length > 0 && b.manquantes.length === 0) return rate(`Il y a un nombre en trop : tout ce que tu donnes doit être solution. ${conseil}`);
    if (b.intrus.length === 0) return rate(`Il manque au moins une solution. ${conseil}`);
    return rate(`Au moins un des nombres donnés n'est pas solution. ${conseil}`);
  };
}

/** Retire les doublons (tolérance de réponse) : « 3 ; 3 » devient « 3 » quand seules les solutions distinctes comptent. */
export function dedoublonner(liste: Cx[]): Cx[] {
  const r: Cx[] = [];
  for (const z of liste) if (!r.some((u) => modC(sub(u, z)) <= TOL_REPONSE_RACINE * Math.max(1, modC(u)))) r.push(z);
  return r;
}

/** Coefficients d'un polynôme en degrés décroissants, séparés par « ; » (« 1 ; -3 ; 2 »). Tolérance de réponse standard. */
export function verifCoefficients(attendus: Cx[], conseil: string, lisible = ""): (s: string) => Verdict {
  return (s) => {
    const l = lireListeComplexes(s);
    if (!l.ok) return rate(l.erreur);
    if (l.valeurs.length !== attendus.length) return rate(`Il faut ${attendus.length} nombres, du coefficient de plus haut degré au terme constant, séparés par « ; ». ${conseil}`);
    const ok = attendus.every((a, i) => modC(sub(a, l.valeurs[i])) <= TOL_REPONSE_RACINE * Math.max(1, modC(a)));
    return ok ? bravo(lisible) : rate(`Au moins un coefficient est inexact. ${conseil}`);
  };
}

/** Tire une saisie complexe « 3-4i » depuis un complexe (pour `solution` des défis). */
export function ecrireComplexe(z: Cx, d = 6): string {
  const net = (x: number) => (Math.abs(x) < 1e-10 ? 0 : Number(x.toFixed(d)));
  const a = net(z.re);
  const b = net(z.im);
  if (b === 0) return String(a);
  if (a === 0) return `${b === 1 ? "" : b === -1 ? "-" : b}i`;
  return `${a}${b < 0 ? "-" : "+"}${Math.abs(b) === 1 ? "" : Math.abs(b)}i`;
}
export const ecrireListe = (zs: Cx[]): string => zs.map((z) => ecrireComplexe(z)).join(" ; ");
