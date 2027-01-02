import type { SectionTexteIA } from "@/lib/iaApi";
import type { PromptsNotion } from "@/lib/promptIaApi";
import type { ChampRubrique } from "@/lib/leconAdminApi";

export interface ConfigRubrique {
  champ: ChampRubrique;
  numero: number;
  libelle: string;
  placeholder: string;
  hauteur: number;
  /** Section pour le bouton « Générer avec l'IA » (absent : pas de génération). */
  sectionIA?: SectionTexteIA;
  promptCle?: keyof PromptsNotion;
  libellePrompt?: string;
  aide?: string;
  /** Boutons « + Insérer … » proposés (noms des props de ChampMarkdown). */
  insertions: readonly string[];
}

const BASE = ["avecInsertionTerme"] as const;
const COURS = [
  "avecInsertionTerme", "avecInsertionCourbe", "avecInsertionVariations", "avecInsertionHorloge", "avecInsertionBinaire",
  "avecInsertionCercleTrigo", "avecInsertionRacines", "avecInsertionMouvement", "avecInsertionCirculaire", "avecInsertionPlanIncline",
] as const;

export const RUBRIQUES: readonly ConfigRubrique[] = [
  { champ: "histoire", numero: 1, libelle: "Pourquoi cette notion ? (histoire, enjeux, usages)", placeholder: "Contexte historique, enjeux, usages de la notion (facultatif)…", hauteur: 320, sectionIA: "histoire", promptCle: "histoire", libellePrompt: "histoire de la notion", insertions: BASE },
  { champ: "objectifs_pedagogiques", numero: 2, libelle: "Objectifs pédagogiques", placeholder: "Ex. Définir la fonction ln, étudier ses variations…", hauteur: 320, sectionIA: "objectifs", promptCle: "objectifs", libellePrompt: "objectifs pédagogiques", insertions: BASE },
  { champ: "prerequis_texte", numero: 3, libelle: "Prérequis", placeholder: "Ex. Maîtriser la dérivation et le calcul de limites…", hauteur: 320, sectionIA: "prerequis", promptCle: "prerequis", libellePrompt: "prérequis", insertions: BASE },
  { champ: "cours_redige", numero: 4, libelle: "Cours", placeholder: "Rédige le cours ici (Markdown + LaTeX)…", hauteur: 480, sectionIA: "cours", promptCle: "cours", libellePrompt: "cours rédigé", insertions: COURS },
  { champ: "demonstrations", numero: 5, libelle: "Démonstrations", placeholder: "Démonstrations détaillées…", hauteur: 420, sectionIA: "demonstrations", promptCle: "demonstrations", libellePrompt: "démonstrations", insertions: COURS },
  { champ: "a_retenir", numero: 6, libelle: "À retenir", placeholder: "L'essentiel à retenir, en quelques lignes…", hauteur: 320, sectionIA: "a_retenir", promptCle: "a_retenir", libellePrompt: "à retenir", insertions: BASE },
  {
    champ: "sujet_examen", numero: 9, libelle: "Sujet type examen", placeholder: "Énoncé noté (2 à 4 exercices, barème) puis, sous un titre ## Corrigé, la résolution détaillée…", hauteur: 420, sectionIA: "sujet_examen", promptCle: "sujet_examen", libellePrompt: "sujet type examen",
    insertions: ["avecInsertionTerme", "avecInsertionCourbe", "avecInsertionVariations", "avecInsertionHorloge", "avecInsertionBinaire", "avecInsertionCercleTrigo", "avecInsertionRacines"],
  },
  {
    champ: "simuler_pour_comprendre", numero: 10, libelle: "Simuler pour comprendre", placeholder: "Explique ce que l'élève doit observer, puis insère une simulation (facultatif)…", hauteur: 360,
    aide: "Facultatif — vide par défaut. Explications et simulations déjà prises en charge (courbe, variations, horloge, binaire, cercle trigonométrique, racines, mouvement…). Rubrique affichée à l'élève uniquement si elle est renseignée.",
    insertions: [
      "avecInsertionTerme", "avecInsertionCourbe", "avecInsertionVariations", "avecInsertionHorloge", "avecInsertionCongruence", "avecInsertionLaboPgcd", "avecInsertionLaboPremiers",
      "avecInsertionLaboComplexes", "avecInsertionLaboSimilitudes", "avecInsertionLaboRecurrence", "avecInsertionLaboConvergence", "avecInsertionLaboLogarithme", "avecInsertionLaboMoivre",
      "avecInsertionLaboEquations", "avecInsertionLaboResolution", "avecInsertionLaboBarycentre", "avecInsertionLaboCinematique", "avecInsertionLaboPesanteur", "avecInsertionLaboSolutionsAqueuses", "avecInsertionLaboHclNaoh", "avecInsertionLaboCouples", "avecInsertionLaboReaction", "avecInsertionLaboGenetique", "avecInsertionBinaire",
      "avecInsertionCercleTrigo", "avecInsertionRacines", "avecInsertionMouvement", "avecInsertionCirculaire", "avecInsertionPlanIncline",
    ],
  },
  { champ: "pour_aller_plus_loin", numero: 11, libelle: "Pour aller plus loin", placeholder: "Approfondissement pour les élèves qui veulent aller plus loin (facultatif)…", hauteur: 360, aide: "Facultatif — vide par défaut. Approfondissement en Markdown (texte, formules, tableaux). Rubrique affichée à l'élève uniquement si elle est renseignée.", insertions: BASE },
];

export const CONFIG_PAR_CHAMP: Record<string, ConfigRubrique> = Object.fromEntries(RUBRIQUES.map((r) => [r.champ, r]));

/** Entrées du menu de l'éditeur, dans l'ordre de la leçon. */
export interface EntreeMenu {
  cle: string;
  numero: string;
  libelle: string;
  type: "infos" | "rubrique" | "videos" | "exercices" | "ressources";
}

export const MENU: readonly EntreeMenu[] = [
  { cle: "infos", numero: "", libelle: "Titre et droits d'accès", type: "infos" },
  { cle: "histoire", numero: "1", libelle: "Pourquoi cette notion ?", type: "rubrique" },
  { cle: "objectifs_pedagogiques", numero: "2", libelle: "Objectifs pédagogiques", type: "rubrique" },
  { cle: "prerequis_texte", numero: "3", libelle: "Prérequis", type: "rubrique" },
  { cle: "cours_redige", numero: "4", libelle: "Cours", type: "rubrique" },
  { cle: "demonstrations", numero: "5", libelle: "Démonstrations", type: "rubrique" },
  { cle: "a_retenir", numero: "6", libelle: "À retenir", type: "rubrique" },
  { cle: "videos", numero: "7", libelle: "Vidéos", type: "videos" },
  { cle: "exercices", numero: "8", libelle: "Exercices", type: "exercices" },
  { cle: "sujet_examen", numero: "9", libelle: "Sujet type examen", type: "rubrique" },
  { cle: "simuler_pour_comprendre", numero: "10", libelle: "Simuler pour comprendre", type: "rubrique" },
  { cle: "pour_aller_plus_loin", numero: "11", libelle: "Pour aller plus loin", type: "rubrique" },
  { cle: "ressources", numero: "12", libelle: "Ressources", type: "ressources" },
];
