import type { ComponentType } from "react";

import type { DefiInstance, Decouvrir, Etape, PropsVue, Saisie, Verdict } from "@/components/labo-moivre/lab12/types";

export type { Decouvrir, Etape, PropsVue, Saisie, Verdict };

/**
 * Expérience guidée en sept temps : situation de départ, manipulation, question d'observation, prédiction (AVANT de voir les valeurs),
 * vérification, explication mathématique, conclusion à retenir.
 */
export interface Guidee29<P> {
  titre: string;
  /** 1. Situation de départ. */
  situation: string;
  /** Réglage initial de la figure. */
  preset: P;
  /** 2. Manipulation à effectuer. */
  manipulation: string;
  /** 3. Question d'observation (réponse libre de l'élève). */
  observation: string;
  /** 4. Prédiction : réponse donnée avant d'afficher les valeurs lues ; 5. Vérification : le verdict ouvre la lecture des valeurs. */
  prediction: { enonce: string; saisie: Saisie; verifier: (saisie: string) => Verdict; solution: string; fausse: string };
  /** 6. Explication mathématique. */
  explication: string;
  /** 7. Conclusion à retenir (texte avec formules entre « $ »). */
  conclusion: string;
}

/** Un défi : réponse saisie OU manipulation de la figure (`manip`). La correction n'est jamais affichée avant une tentative. */
export interface DefiInstance29<P> extends DefiInstance {
  manip?: { preset: P; consigne: string; verifier: (p: P) => Verdict; solutionP: P; fausseP: P };
}
export type DefiGen29<P> = (graine: number) => DefiInstance29<P>;

export interface ExperienceSpec29<P> {
  id: string;
  objectif: string;
  defaut: P;
  /** Exemples d'ouverture (aussi utilisés par la directive « exemple » du bloc Markdown). */
  exemples: Array<{ libelle: string; p: P }>;
  Vue: ComponentType<PropsVue<P>>;
  Controles: ComponentType<{ p: P; setP: (p: P) => void }>;
  /** Valeurs numériques et formules affichées sous la figure. */
  Lecture: ComponentType<{ p: P }>;
  etapes: (p: P) => Etape[];
  guidees: Array<Guidee29<P>>;
  defis: DefiGen29<P>[];
  decouvrir: Decouvrir;
}
