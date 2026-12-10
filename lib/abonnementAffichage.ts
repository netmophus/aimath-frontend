/** Affichage de l'abonnement de l'élève (barre latérale et carte mobile de l'accueil). Fonctions pures. */

const SEUIL_EXPIRATION_PROCHE_JOURS = 5;

/** "2026-10-25" devient "25 octobre 2026". */
export function formaterDateFr(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/** Nombre de jours pleins avant l'échéance (0 = aujourd'hui, négatif = dépassée). */
export function joursAvantEcheance(iso: string, maintenant: Date = new Date()): number {
  const aujourdhui = new Date(maintenant);
  aujourdhui.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`).getTime() - aujourdhui.getTime()) / 86_400_000);
}

export function expireBientot(iso: string, maintenant?: Date): boolean {
  return joursAvantEcheance(iso, maintenant) <= SEUIL_EXPIRATION_PROCHE_JOURS;
}
