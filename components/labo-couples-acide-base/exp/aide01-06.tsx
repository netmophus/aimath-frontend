"use client";

/** Aides communes aux expériences 1 à 6 : espèces chimiques, fabriques de défis, écritures. */
import type { DefiGen, Niveau } from "@/lib/couplesAcideBase/types";
import { entier, type Rng } from "@/lib/solutionsChimie/rng";

type Atomes = Partial<Record<"C" | "H" | "N" | "O" | "Cl", number>>;
export interface Espece {
  id: string;
  /** Formule KaTeX sans les $. */
  tex: string;
  txt: string;
  charge: -1 | 0 | 1;
  atomes: Atomes;
}
const sp = (id: string, tex: string, txt: string, charge: -1 | 0 | 1, atomes: Atomes): [string, Espece] => [id, { id, tex: `\\mathrm{${tex}}`, txt, charge, atomes }];
export const ESPECES: Record<string, Espece> = Object.fromEntries([
  sp("H3O", "H_3O^+", "H₃O⁺", 1, { H: 3, O: 1 }),
  sp("H2O", "H_2O", "H₂O", 0, { H: 2, O: 1 }),
  sp("OH", "OH^-", "OH⁻", -1, { H: 1, O: 1 }),
  sp("AcH", "CH_3COOH", "CH₃COOH", 0, { C: 2, H: 4, O: 2 }),
  sp("Ac", "CH_3COO^-", "CH₃COO⁻", -1, { C: 2, H: 3, O: 2 }),
  sp("FoH", "HCOOH", "HCOOH", 0, { C: 1, H: 2, O: 2 }),
  sp("Fo", "HCOO^-", "HCOO⁻", -1, { C: 1, H: 1, O: 2 }),
  sp("BzH", "C_6H_5COOH", "C₆H₅COOH", 0, { C: 7, H: 6, O: 2 }),
  sp("Bz", "C_6H_5COO^-", "C₆H₅COO⁻", -1, { C: 7, H: 5, O: 2 }),
  sp("ClAcH", "CH_2ClCOOH", "CH₂ClCOOH", 0, { C: 2, H: 3, Cl: 1, O: 2 }),
  sp("ClAc", "CH_2ClCOO^-", "CH₂ClCOO⁻", -1, { C: 2, H: 2, Cl: 1, O: 2 }),
  sp("NH4", "NH_4^+", "NH₄⁺", 1, { N: 1, H: 4 }),
  sp("NH3", "NH_3", "NH₃", 0, { N: 1, H: 3 }),
  sp("EtH", "C_2H_5NH_3^+", "C₂H₅NH₃⁺", 1, { C: 2, N: 1, H: 8 }),
  sp("Et", "C_2H_5NH_2", "C₂H₅NH₂", 0, { C: 2, N: 1, H: 7 }),
  sp("MeH", "CH_3NH_3^+", "CH₃NH₃⁺", 1, { C: 1, N: 1, H: 6 }),
  sp("Me", "CH_3NH_2", "CH₃NH₂", 0, { C: 1, N: 1, H: 5 }),
  sp("HCl", "HCl", "HCl", 0, { H: 1, Cl: 1 }),
  sp("Cl", "Cl^-", "Cl⁻", -1, { Cl: 1 }),
]);
export const esp = (id: string): Espece => ESPECES[id] ?? ESPECES.H2O;
/** Couples [forme acide, forme basique] utilisés par le chapitre. */
export const PAIRES: Array<[string, string]> = [
  ["AcH", "Ac"], ["FoH", "Fo"], ["BzH", "Bz"], ["ClAcH", "ClAc"], ["NH4", "NH3"], ["EtH", "Et"], ["MeH", "Me"], ["H3O", "H2O"], ["H2O", "OH"],
];
export const f = (id: string): string => `$${esp(id).tex}$`;
export const coupleTex = (a: string, b: string): string => `$${esp(a).tex}/${esp(b).tex}$`;
export const chargeTxt = (z: number): string => (z > 0 ? "+1" : z < 0 ? "−1" : "0");

/** Bilan des atomes (texte) et charge totale d'un ensemble d'espèces. */
export function bilan(ids: string[]): { atomes: string; charge: number } {
  const t: Record<string, number> = {};
  let charge = 0;
  for (const id of ids) {
    charge += esp(id).charge;
    for (const [k, n] of Object.entries(esp(id).atomes)) t[k] = (t[k] ?? 0) + n;
  }
  return { atomes: ["C", "H", "Cl", "N", "O"].filter((k) => t[k]).map((k) => `${k} : ${t[k]}`).join(", "), charge };
}

interface Texte {
  titre: string;
  consigne: string;
  donnees: string[];
  indices: [string, string];
  correction: string;
}
/** QCM : la première option fournie est la bonne ; sa position est tirée au sort. */
export function defiChoix<E>(id: string, niveau: Niveau, fabrique: (r: Rng) => Texte & { options: string[] }): DefiGen<E> {
  return {
    id, niveau,
    tirer: (r) => {
      const { options, ...t } = fabrique(r);
      const k = entier(r, 0, options.length - 1);
      const melange = options.map((_, i) => options[(i - k + options.length) % options.length]);
      return { id, niveau, ...t, saisie: "choix", choix: { options: melange, bonne: k } };
    },
  };
}
export function defiNombre<E>(id: string, niveau: Niveau, fabrique: (r: Rng) => Texte & { attendu: number; tolAbs?: number; tolRel?: number; unite?: string }): DefiGen<E> {
  return {
    id, niveau,
    tirer: (r) => {
      const { attendu, tolAbs, tolRel, unite, ...t } = fabrique(r);
      return { id, niveau, ...t, saisie: "nombre", nombre: { attendu, tolAbs, tolRel, unite } };
    },
  };
}
export function defiEtat<E>(id: string, niveau: Niveau, fabrique: (r: Rng) => Texte & { depart: Partial<E>; cible: (e: E) => boolean; commande: string }): DefiGen<E> {
  return {
    id, niveau,
    tirer: (r) => {
      const { depart, cible, commande, ...t } = fabrique(r);
      return { id, niveau, ...t, saisie: "etat", etat: { depart, cible, consigneCommande: commande } };
    },
  };
}
