/**
 * Journal technique côté navigateur : garde les 100 derniers incidents de chargement (rubrique, statut, durée) pour
 * diagnostiquer un « ça tourne » sans devoir reproduire. Consultable dans la console (`window.__fahimtaJournal`).
 * Ne contient AUCUNE donnée personnelle (ni téléphone, ni jeton, ni contenu de leçon).
 */

export interface EvenementJournal {
  t: string;
  evenement: string;
  details: Record<string, string | number | boolean | null>;
}

const MAX = 100;

export function journaliser(evenement: string, details: EvenementJournal["details"] = {}): void {
  const entree: EvenementJournal = { t: new Date().toISOString(), evenement, details };
  if (typeof window === "undefined") return;
  const w = window as unknown as { __fahimtaJournal?: EvenementJournal[] };
  const liste = (w.__fahimtaJournal ??= []);
  liste.push(entree);
  if (liste.length > MAX) liste.splice(0, liste.length - MAX);
  if (evenement.startsWith("erreur") || evenement === "lent") console.warn(`[fahimta] ${evenement}`, details);
}
