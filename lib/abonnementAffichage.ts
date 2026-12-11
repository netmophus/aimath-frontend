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

/**
 * États réellement déductibles des données du compte (/api/auth/me/) : `abonnement_actif_jusqu_au` reste renseignée
 * après l'échéance, `a_un_abonnement_actif` devient faux. Aucun autre état (essai, suspendu…) n'existe côté données.
 */
export type EtatAbonnement = "actif" | "expire" | "aucun";

export function etatAbonnement(actif: boolean, echeance: string | null): EtatAbonnement {
  if (!echeance) return "aucun";
  return actif ? "actif" : "expire";
}

/** « 12 jours restants », « 1 jour restant », « dernier jour » (échéance aujourd'hui). */
export function libelleJoursRestants(jours: number): string {
  if (jours <= 0) return "dernier jour";
  return `${jours} jour${jours > 1 ? "s" : ""} restant${jours > 1 ? "s" : ""}`;
}

/**
 * Masque un code de carte : « FH-AB12-CD34-EF56 » devient « FH-••••-••••-EF56 » (premier et dernier groupes gardés).
 * Sans tirets, seuls les 4 derniers caractères restent visibles. Affichage seulement : la donnée n'est pas modifiée.
 */
export function masquerCode(code: string): string {
  const groupes = code.split("-");
  if (groupes.length >= 3) {
    return groupes.map((g, i) => (i === 0 || i === groupes.length - 1 ? g : "••••")).join("-");
  }
  return code.length <= 4 ? code : `${"•".repeat(code.length - 4)}${code.slice(-4)}`;
}
