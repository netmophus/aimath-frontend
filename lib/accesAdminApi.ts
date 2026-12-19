import { apiRequest } from "@/lib/api";

export type NiveauAcces = "gratuit" | "premium";
export type AccesExercice = "herite" | "gratuit" | "premium";
export type DroitsRubriques = Record<string, NiveauAcces>;

export interface RubriqueAcces {
  cle: string;
  libelle: string;
}

/** Les 13 rubriques réglables, dans l'ordre d'affichage (miroir de programme/acces.py). */
export const RUBRIQUES_ACCES: readonly RubriqueAcces[] = [
  { cle: "histoire", libelle: "Pourquoi cette notion ?" },
  { cle: "objectifs", libelle: "Objectifs pédagogiques" },
  { cle: "prerequis", libelle: "Prérequis" },
  { cle: "cours", libelle: "Cours" },
  { cle: "demonstrations", libelle: "Démonstrations" },
  { cle: "a_retenir", libelle: "À retenir" },
  { cle: "exercices_enonces", libelle: "Exercices : énoncés" },
  { cle: "exercices_corrections", libelle: "Exercices : corrections" },
  { cle: "glossaire", libelle: "Glossaire" },
  { cle: "sujet_enonce", libelle: "Sujet d'examen : énoncé" },
  { cle: "sujet_corrige", libelle: "Sujet d'examen : correction" },
  { cle: "simuler", libelle: "Simuler pour comprendre" },
  { cle: "plus_loin", libelle: "Pour aller plus loin" },
];

export function getPolitiqueAcces(): Promise<{ politique: DroitsRubriques; politique_code: DroitsRubriques }> {
  return apiRequest(`/api/admin/acces/rubriques/`);
}

export function enregistrerPolitiqueAcces(rubriques: DroitsRubriques): Promise<{ politique: DroitsRubriques }> {
  return apiRequest(`/api/admin/acces/politique/`, { method: "PUT", body: { rubriques } });
}

export interface ApplicationAcces {
  portee: "tout" | "matiere" | "classe" | "programme" | "lecon";
  ids?: number[];
  niveau?: number;
  serie?: number | null;
  politique: "defaut" | "tout_gratuit" | "tout_premium" | "personnalise";
  rubriques?: DroitsRubriques;
  reinitialiser_exercices?: boolean;
  seulement_publiees?: boolean;
}

export function appliquerAcces(data: ApplicationAcces): Promise<{ lecons_modifiees: number }> {
  return apiRequest(`/api/admin/acces/appliquer/`, { method: "POST", body: data });
}
