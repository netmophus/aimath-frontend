/**
 * Logique pure (sans React) de la navigation de la page de lecture
 * /eleve/lecons/[id] : quelles rubriques existent, et comment le clavier se
 * déplace entre elles. Isolée ici pour être testable.
 *
 * Les SEPT rubriques sont toujours visibles dans toutes les leçons, dans cet
 * ordre. Ce qu'elles affichent quand elles n'ont pas de contenu (message
 * d'attente) ou quand la leçon est verrouillée (mur de déblocage, jamais de
 * contenu premium) est décidé par la page, pas ici.
 */

import { estVerrouillee, type AccesLecon, type CleAcces } from "@/lib/lecon/acces";

export type RubriqueId =
  | "pourquoi"
  | "cours"
  | "demonstrations"
  | "simuler"
  | "exercices"
  | "examen"
  | "plus_loin"
  /** Rubrique facultative (hors des sept rubriques fixes) : affichée seulement si la leçon a des termes de glossaire. */
  | "glossaire";

/** Ordre d'affichage des rubriques. */
export const RUBRIQUES_ORDRE: readonly RubriqueId[] = [
  "pourquoi",
  "cours",
  "demonstrations",
  "simuler",
  "exercices",
  "examen",
  "plus_loin",
];

/** Message affiché dans une rubrique facultative qui n'a pas (encore) de contenu. */
export const MESSAGE_RUBRIQUE_VIDE = "Le contenu de cette rubrique sera bientôt disponible.";

/** Vrai si le texte contient autre chose que des blancs (absent, null ou vide = faux). */
export function aDuTexte(texte: string | null | undefined): boolean {
  return typeof texte === "string" && texte.trim().length > 0;
}

/** Sous-ensemble de LeconEleve nécessaire pour décider de l'état d'une rubrique. */
export interface ContenuLecon {
  histoire: string;
  demonstrations: string;
  sujet_examen: string;
  exercices: readonly unknown[];
  /** Absents des copies hors-ligne téléchargées avant l'ajout des deux sections : traités comme vides. */
  simuler_pour_comprendre?: string | null;
  pour_aller_plus_loin?: string | null;
  /** true = leçon premium non accessible à l'élève. Absent (ancienne copie hors-ligne) = accessible. */
  verrouille?: boolean;
  /** Droits par rubrique ; absents (ancienne copie hors-ligne) : repli sur `verrouille` pour toute la leçon. */
  acces?: AccesLecon;
}

/**
 * Ce que doit afficher une rubrique :
 * - « contenu »    : du contenu à rendre ;
 * - « vide »       : message d'attente (leçon accessible, rubrique sans contenu) ;
 * - « verrouille » : mur de déblocage (leçon verrouillée) — JAMAIS de contenu premium.
 * « cours » est toujours « contenu » (elle porte aperçu, objectifs, mur, etc.) ; « pourquoi »
 * (l'accroche) reste lisible même verrouillée, elle n'est donc jamais « verrouille ».
 */
export type EtatRubrique = "contenu" | "vide" | "verrouille";

export function etatRubrique(id: RubriqueId, lecon: ContenuLecon): EtatRubrique {
  // Avec les droits par rubrique : verrouillée = le serveur ne l'a pas transmise. Sans (ancienne copie) : toute la leçon.
  const verrou = (cle: CleAcces) => (lecon.acces ? estVerrouillee(lecon.acces, cle) : lecon.verrouille === true);
  switch (id) {
    case "cours":
      return "contenu";
    case "pourquoi":
      if (lecon.acces && estVerrouillee(lecon.acces, "histoire")) return "verrouille";
      return aDuTexte(lecon.histoire) ? "contenu" : "vide";
    case "demonstrations":
      return verrou("demonstrations") ? "verrouille" : aDuTexte(lecon.demonstrations) ? "contenu" : "vide";
    case "simuler":
      return verrou("simuler") ? "verrouille" : aDuTexte(lecon.simuler_pour_comprendre) ? "contenu" : "vide";
    case "exercices": {
      // Réglage individuel : la rubrique n'est verrouillée que si TOUS les énoncés le sont.
      const tousVerrouilles = lecon.acces
        ? lecon.exercices.length > 0 && lecon.exercices.every((e) => (e as { enonce_verrouille?: boolean }).enonce_verrouille === true)
        : lecon.verrouille === true;
      return tousVerrouilles ? "verrouille" : lecon.exercices.length > 0 ? "contenu" : "vide";
    }
    case "examen":
      return verrou("sujet_enonce") ? "verrouille" : aDuTexte(lecon.sujet_examen) ? "contenu" : "vide";
    case "plus_loin":
      return verrou("plus_loin") ? "verrouille" : aDuTexte(lecon.pour_aller_plus_loin) ? "contenu" : "vide";
    case "glossaire":
      return "contenu"; // le glossaire reste toujours gratuit ; la page ne propose la rubrique que s'il y a des termes
  }
}

/** Rubriques du menu à marquer d'un cadenas : uniquement celles qui sont réellement verrouillées pour l'élève. */
export function rubriquesVerrouillees(lecon: ContenuLecon): Set<RubriqueId> {
  const cours = lecon.acces ? estVerrouillee(lecon.acces, "cours") : lecon.verrouille === true;
  return new Set(RUBRIQUES_ORDRE.filter((id) => (id === "cours" ? cours : etatRubrique(id, lecon) === "verrouille")));
}

/** Les sept rubriques, dans l'ordre d'affichage (copie : l'appelant peut la modifier). */
export function rubriquesDisponibles(avecGlossaire = false): RubriqueId[] {
  return avecGlossaire ? [...RUBRIQUES_ORDRE, "glossaire"] : [...RUBRIQUES_ORDRE];
}

/** Touches gérées par une liste d'onglets (pattern WAI-ARIA « tabs »). */
export type ToucheOnglets = "ArrowDown" | "ArrowUp" | "ArrowRight" | "ArrowLeft" | "Home" | "End";

/**
 * Identifiant à activer après une touche de navigation, avec bouclage aux
 * extrémités ; null si la touche n'est pas gérée ou si la liste est vide.
 * Les flèches haut/bas (barre verticale) et gauche/droite (barre horizontale)
 * sont toutes deux acceptées, pour que le clavier fonctionne quelle que soit
 * la disposition responsive.
 */
export function ongletApresTouche<T extends string>(ids: readonly T[], courant: T, touche: string): T | null {
  if (ids.length === 0) return null;
  const index = Math.max(0, ids.indexOf(courant));
  switch (touche) {
    case "ArrowDown":
    case "ArrowRight":
      return ids[(index + 1) % ids.length];
    case "ArrowUp":
    case "ArrowLeft":
      return ids[(index - 1 + ids.length) % ids.length];
    case "Home":
      return ids[0];
    case "End":
      return ids[ids.length - 1];
    default:
      return null;
  }
}

/** Rubrique réellement affichée : si celle demandée n'existe pas (ex. données rechargées), repli sur « cours ». */
export function rubriqueEffective(ids: readonly RubriqueId[], demandee: RubriqueId): RubriqueId {
  return ids.includes(demandee) ? demandee : "cours";
}

/** « Mathématiques — Terminale C » → « Terminale C » ; null si le libellé n'a pas de partie classe. */
export function extraireClasseDuLibelle(libelle: string): string | null {
  const morceaux = libelle.split("—");
  if (morceaux.length < 2) return null;
  const classe = morceaux.slice(1).join("—").trim();
  return classe || null;
}

/**
 * Texte des objectifs sans son éventuel titre répété en première ligne (« ## Objectifs », « **Objectifs du chapitre** »…) :
 * la page affiche déjà le titre « Objectifs du chapitre », une seule fois.
 */
export function sansTitreObjectifs(markdown: string): string {
  const lignes = markdown.replace(/^\s*\n/, "").split("\n");
  const titre = /^\s{0,3}(?:#{1,6}\s*|\*\*|__)?\s*objectifs(?:\s+du\s+chapitre)?\s*:?\s*(?:\*\*|__)?\s*$/i;
  if (lignes.length > 0 && titre.test(lignes[0])) return lignes.slice(1).join("\n").replace(/^\s*\n/, "");
  return markdown;
}

/** Vrai pour un titre de section de cours qui n'est qu'une répétition des objectifs (« Objectifs », « Objectifs du chapitre »). */
export function estTitreObjectifs(titre: string): boolean {
  return /^\s*objectifs(?:\s+du\s+chapitre)?\s*:?\s*$/i.test(titre.replace(/[*_#]/g, ""));
}
