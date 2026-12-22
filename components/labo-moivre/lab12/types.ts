import type { ComponentType } from "react";

import type { IdLab } from "@/lib/moivre12/registre";

/** Message d'un contrôle : `message` est du texte avec formules entre « $ ». */
export interface Verdict {
  ok: boolean;
  message: string;
}

/** Une étape de l'animation « Comprendre » : trois questions et, au besoin, des formules. */
export interface Etape {
  que: string;
  pourquoi: string;
  obtient: string;
  /** Formules affichées (TeX) : cumulées de l'étape 1 à l'étape courante. */
  tex?: string[];
}

export interface Saisie {
  type: "texte" | "choix";
  placeholder?: string;
  options?: Array<{ id: string; libelle: string }>;
}

/** Une instance de défi (énoncé, saisie, vérification, indices, correction). `solution` sert aux tests automatiques. */
export interface DefiInstance {
  niveau: 1 | 2 | 3 | 4 | 5;
  enonce: string;
  saisie: Saisie;
  verifier: (saisie: string) => Verdict;
  indices: string[];
  correction: string;
  solution: string;
  /** Au moins une saisie fausse type, pour les tests (doit être refusée). */
  fausse: string;
}
export type DefiGen = (graine: number) => DefiInstance;

/** Expérience guidée : les huit temps demandés (objectif, consigne, manipulation, observation, question, vérification, explication, propriété). */
export interface Guidee<P> {
  titre: string;
  objectif: string;
  consigne: string;
  preset: P;
  manipulation: string;
  observation: string;
  question: { enonce: string; saisie: Saisie; verifier: (saisie: string) => Verdict; solution: string; fausse: string };
  explication: string;
  /** Propriété illustrée, en TeX. */
  propriete: string;
}

export interface PropsVue<P> {
  p: P;
  setP: (p: P) => void;
  /** null : exploration libre ; sinon numéro de l'étape courante (0 = rien de révélé). */
  etape: number | null;
}

export interface ExperienceSpec<P> {
  id: IdLab;
  objectif: string;
  defaut: P;
  /** Exemples d'ouverture (aussi utilisés par « Simuler cette notion », paramètre « exemple »). */
  exemples: Array<{ libelle: string; p: P }>;
  Vue: ComponentType<PropsVue<P>>;
  Controles: ComponentType<{ p: P; setP: (p: P) => void }>;
  /** Valeurs numériques et formules affichées sous la vue. */
  Lecture: ComponentType<{ p: P }>;
  etapes: (p: P) => Etape[];
  guidees: Array<Guidee<P>>;
  defis: DefiGen[];
}
