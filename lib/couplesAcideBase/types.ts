/**
 * Contrat des 18 expériences du laboratoire « Couples acide-base » (leçon 104 ; réutilisé par la leçon 103).
 * Les défis reprennent le contrat et la vérification du laboratoire « Solutions aqueuses » (non modifié).
 */
import type { ReactNode } from "react";

import type { Defi, DefiGen, Niveau } from "@/lib/solutionsChimie/types";

export type { Defi, DefiGen, Niveau };
export type ModeCab = "explorer" | "comprendre" | "guidee" | "defis";
export type FamilleCab = "protons" | "equilibres" | "constantes" | "composition" | "predominance" | "indicateurs";

/** Étape du mode « Comprendre ». Les textes admettent des formules KaTeX entre $…$. */
export interface Etape<E> {
  question: string;
  /** Équation chimique (entre $…$), facultative. */
  equation?: string;
  explication: string;
  /** Relation mathématique (entre $…$), facultative. */
  relation?: string;
  conclusion: string;
  /** État appliqué à la scène à cette étape. */
  etat?: Partial<E>;
}

export interface Qcm {
  question: string;
  choix: string[];
  bonne: number;
}

/** Activité du mode « Expérience guidée » (démarche en 8 temps). */
export interface Guidee<E> {
  id: string;
  titre: string;
  /** 1. Situation. */
  situation: string;
  /** 2. Question qui appelle une hypothèse écrite librement par l'élève (non notée). */
  hypothese: string;
  /** 3 et 4. Prédiction (QCM), enregistrée avant que la scène soit dévoilée. */
  prediction: Qcm;
  /** 5. Manipulation : état de départ, consigne, et test que la manipulation est faite. */
  depart: Partial<E>;
  manipulation: string;
  manipulee?: (e: E) => boolean;
  /** 6. Observation calculée à partir de l'état atteint. */
  observation: (e: E) => string;
  /** 7. Exploitation : question sur les résultats, avec explication. */
  exploitation: Qcm & { explication: string };
  /** 8. Conclusion. */
  conclusion: string;
}

export interface AtelierProps<E> {
  e: E;
  set: (p: Partial<E>) => void;
  /** Faux en mode « Comprendre » : commandes désactivées ou masquées. */
  interactif: boolean;
  mode: ModeCab;
  /** prefers-reduced-motion : aucune animation automatique. */
  reduit: boolean;
}

export interface ExperienceCab<E> {
  num: number;
  titre: string;
  resume: string;
  /** Objectifs officiels (1 à 13). */
  objectifs: number[];
  hypotheses: string[];
  avertissement?: string;
  defaut: E;
  /** Scène, commandes et résultats de l'expérience. */
  Atelier: (p: AtelierProps<E>) => ReactNode;
  etapes: Etape<E>[];
  /** Exactement 4. */
  guidees: Guidee<E>[];
  /** Exactement 6 : 2 « decouverte », 2 « application », 2 « raisonnement ». */
  defis: DefiGen<E>[];
}
