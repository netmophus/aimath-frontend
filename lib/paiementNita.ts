import type { EtatPaiementNita } from "@/lib/eleveApi";

/** États de l'écran « Payer avec NITA ». */
export type EcranNita =
  | "chargement"
  | "desactive"
  | "choix"
  | "generation"
  | "attente"
  | "succes"
  | "echoue"
  | "expire"
  | "indisponible";

/** Écran à afficher pour l'état d'un paiement renvoyé par le serveur. Un paiement invalidé se présente comme un échec. */
export function ecranPourEtat(etat: EtatPaiementNita): EcranNita {
  switch (etat) {
    case "en_attente":
      return "attente";
    case "confirme":
      return "succes";
    case "expire":
      return "expire";
    case "annule":
      return "choix";
    case "echoue":
    case "bloque":
    case "invalide":
      return "echoue";
  }
}

/** Interprète une erreur d'API d'initiation : 503 = désactivé, le reste = indisponible. */
export function ecranPourErreurHttp(status: number | undefined): EcranNita {
  return status === 503 ? "desactive" : "indisponible";
}

/** « Valable jusqu'au 19/12 à 14 h 05 » ; chaîne vide si la date est illisible. */
export function libelleValidite(expireLe: string | null | undefined): string {
  if (!expireLe) return "";
  const d = new Date(expireLe);
  if (Number.isNaN(d.getTime())) return "";
  const jour = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  const heure = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
  return `Valable jusqu'au ${jour} à ${heure}`;
}
