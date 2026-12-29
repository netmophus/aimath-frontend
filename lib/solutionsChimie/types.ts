/**
 * Contrat commun des 18 expériences du laboratoire « Solutions aqueuses » (leçon 72, Terminales C et D).
 * Chaque expérience exporte par défaut un ExperienceDef<E> ; la coque (LaboSolutionsChimie) fournit les quatre modes.
 */
import type { ReactNode } from "react";

export type ModeLabo = "explorer" | "comprendre" | "guidee" | "defis";
export type Niveau = "decouverte" | "application" | "raisonnement";
export const NIVEAUX_LIBELLES: Record<Niveau, string> = { decouverte: "Découverte", application: "Application", raisonnement: "Raisonnement" };

export type FamilleId = "eau" | "concentrations" | "autoprotolyse" | "ph" | "mesures" | "acides" | "composition" | "preparation";

/** Étape du mode « Comprendre » : texte structuré en quatre rubriques + état de la scène à afficher. */
export interface EtapeComprendre<E> {
  titre: string;
  /** Ce qui se passe (observation). */
  quoi: string;
  /** Pourquoi cela se produit. */
  pourquoi: string;
  /** Propriété scientifique utilisée. */
  propriete: string;
  /** Résultat obtenu. */
  resultat: string;
  /** État (partiel) appliqué à la scène à cette étape. Les textes peuvent contenir des formules KaTeX entre $…$. */
  etat?: Partial<E>;
  /** Durée d'affichage en lecture automatique (ms), 4500 par défaut. */
  dureeMs?: number;
}

/** Activité du mode « Expérience guidée » : 7 rubriques. */
export interface ActiviteGuidee<E> {
  id: string;
  titre: string;
  /** 1. Situation initiale (texte). */
  situation: string;
  /** État de départ appliqué à la scène. */
  depart: Partial<E>;
  /** 2. Manipulation à effectuer. */
  manipulation: string;
  /** Teste que la manipulation demandée est faite (optionnel : bouton Vérifier grisé tant que faux). */
  manipulee?: (e: E) => boolean;
  /** 3. Prédiction (QCM posé avant de vérifier). */
  prediction: { question: string; choix: string[]; bonne: number };
  /** 4. Observation : texte calculé à partir de l'état courant (valeurs lues par l'élève). */
  observation: (e: E) => string;
  /** 5. Vérification (consigne de comparaison prédiction/observation). */
  verification: string;
  /** 6. Explication scientifique. */
  explication: string;
  /** 7. Conclusion. */
  conclusion: string;
}

export type Saisie = "nombre" | "choix" | "etat";

/** Un défi instancié (après tirage). */
export interface Defi<E> {
  id: string;
  niveau: Niveau;
  titre: string;
  consigne: string;
  /** Données initiales affichées (une par ligne, formules KaTeX entre $…$). */
  donnees: string[];
  saisie: Saisie;
  /** saisie "nombre" : valeur attendue, tolérance relative (0,02 par défaut) ou absolue, unité affichée. */
  nombre?: { attendu: number; tolRel?: number; tolAbs?: number; unite?: string; invite?: string };
  /** saisie "choix". */
  choix?: { options: string[]; bonne: number };
  /** saisie "etat" : l'élève règle la scène ; `cible` dit si l'état est correct (avec tolérance). */
  etat?: { cible: (e: E) => boolean; depart?: Partial<E>; consigneCommande?: string };
  /** Indices progressifs (le 1er est le plus discret). */
  indices: string[];
  /** Correction détaillée, affichée seulement après une première tentative. Formules KaTeX entre $…$. */
  correction: string;
  /** Message de retour pour une erreur typique : si la saisie numérique est proche de `valeur`, afficher `message`. */
  erreursTypiques?: Array<{ valeur: number; tolRel?: number; message: string }>;
}

/** Générateur de défi : `tirer(rng)` produit un énoncé différent à chaque graine ; sans tirage, il ignore le rng. */
export interface DefiGen<E> {
  id: string;
  niveau: Niveau;
  tirer: (rng: () => number) => Defi<E>;
}

export interface ExperienceDef<E> {
  /** Numéro 1 à 18. */
  num: number;
  famille: FamilleId;
  titre: string;
  /** Objectifs officiels travaillés (1 à 8). */
  objectifs: number[];
  /** Une phrase affichée dans le menu et l'en-tête. */
  resume: string;
  /** Hypothèses simplificatrices affichées sous la scène. */
  hypotheses: string[];
  /** Avertissement de représentation (« schématique », « simulé »…), affiché sous la scène. */
  avertissement?: string;
  defaut: E;
  /** Figure interactive (SVG/HTML). `actif` est faux quand la page est masquée ; `reduit` si prefers-reduced-motion. */
  Scene: (p: { e: E; set: (p: Partial<E>) => void; mode: ModeLabo; reduit: boolean }) => ReactNode;
  /** Commandes (curseurs, sélecteurs) et résultats calculés ; `interactif` est faux en mode Comprendre. */
  Controles: (p: { e: E; set: (p: Partial<E>) => void; interactif: boolean; mode: ModeLabo }) => ReactNode;
  etapes: EtapeComprendre<E>[];
  guidees: ActiviteGuidee<E>[];
  defis: DefiGen<E>[];
  /** Exemples prêts à l'emploi du mode Explorer (bouton « Exemple suivant ») ; facultatif. */
  exemples?: Array<{ titre: string; etat: Partial<E> }>;
}
