import type { ThemeEleve } from "@/lib/eleveApi";

export type StatutTheme = "disponible" | "partiel" | "a_venir";

export interface SyntheseTheme {
  nbChapitres: number;
  nbNotions: number;
  /** Notions ayant une leçon publiée (publication uniquement : ni gratuité ni droit d'accès du compte). */
  nbLecons: number;
  statut: StatutTheme;
}

/** Compteurs d'un thème, tirés exclusivement des données de l'API ; l'ordre d'affichage reste celui renvoyé (champ `ordre`). */
export function syntheseTheme(theme: ThemeEleve): SyntheseTheme {
  const nbNotions = theme.chapitres.reduce((total, c) => total + c.notions.length, 0);
  const nbLecons = theme.chapitres.reduce((total, c) => total + c.notions.filter((n) => n.a_lecon_publiee).length, 0);
  const statut: StatutTheme = nbLecons === 0 ? "a_venir" : nbLecons === nbNotions ? "disponible" : "partiel";
  return { nbChapitres: theme.chapitres.length, nbNotions, nbLecons, statut };
}

const MOTIF_THEME_NUMERO = /^Thème\s+(\d+)\s*[—–-]\s*(.+)$/i;

/** « Thème 1 — Organisation » → numéro « 1 » et titre « Organisation » ; sinon titre intact et numéro de position. */
export function analyserTitreTheme(titre: string, position: number): { numero: string; titreAffiche: string } {
  const m = titre.match(MOTIF_THEME_NUMERO);
  return m ? { numero: m[1], titreAffiche: m[2].trim() } : { numero: String(position), titreAffiche: titre };
}

export function pluriel(n: number, mot: string): string {
  return `${n} ${mot}${n > 1 ? "s" : ""}`;
}

/** Texte de disponibilité d'un thème : « 1/5 leçon disponible », « 4 notions à venir »… */
export function libelleDisponibilite(s: SyntheseTheme): string {
  if (s.statut === "a_venir") return `${pluriel(s.nbNotions, "notion")} à venir`;
  return `${s.nbLecons}/${s.nbNotions} leçon${s.nbLecons > 1 ? "s" : ""} disponible${s.nbLecons > 1 ? "s" : ""}`;
}
