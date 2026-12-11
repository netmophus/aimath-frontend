import { CalendarClock, CheckCircle2, Clock, Info } from "lucide-react";

import { etatAbonnement, formaterDateFr, joursAvantEcheance, libelleJoursRestants } from "@/lib/abonnementAffichage";

/** Paiement NITA initié dans cette session et pas encore confirmé par le serveur (voir PaiementNitaSection). */
export interface PaiementEnAttente {
  reference: string;
  montant: number;
}

interface StatutAbonnementProps {
  actif: boolean;
  /** Date ISO (abonnement_actif_jusqu_au) — vient toujours des données réelles de l'utilisateur. */
  echeance: string | null;
  paiementEnAttente?: PaiementEnAttente | null;
}

const CARTE = "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border px-4 py-3.5 sm:px-5";
const ICONE = "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl";

/**
 * Statut d'abonnement (pages Abonnement et Mes cartes). États réellement présents dans les données du compte :
 * actif (échéance à venir ou aujourd'hui), expiré (échéance passée), aucun. Un paiement NITA initié et non confirmé est
 * signalé à part, sans jamais annoncer d'abonnement actif avant la confirmation du serveur. Aucune formule ni date de
 * début n'existe côté données : elles ne sont pas affichées.
 */
export default function StatutAbonnement({ actif, echeance, paiementEnAttente = null }: StatutAbonnementProps) {
  const etat = etatAbonnement(actif, echeance);

  return (
    <div className="flex flex-col gap-3">
      {paiementEnAttente && (
        <div role="status" className={`${CARTE} border-ac-abo-bord bg-ac-abo-fond`}>
          <span className={`${ICONE} bg-ac-orange text-white`} aria-hidden="true">
            <Clock className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-ac-abo-texte">Paiement en attente de confirmation</p>
            <p className="text-[13px] text-ac-abo-texte">
              Référence <span className="font-mono font-semibold">{paiementEnAttente.reference}</span> · {paiementEnAttente.montant.toLocaleString("fr-FR")} FCFA ·
              l&apos;abonnement n&apos;est activé qu&apos;après confirmation du paiement.
            </p>
          </div>
        </div>
      )}

      {etat === "actif" && echeance && (
        <div role="status" className={`${CARTE} border-ac-succes-bord bg-ac-succes-teinte`}>
          <span className={`${ICONE} bg-ac-succes text-white dark:text-slate-900`} aria-hidden="true">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-ac-succes-texte">Abonnement actif</p>
            <p className="text-[13px] text-ac-succes-texte">Ton abonnement est actif jusqu&apos;au {formaterDateFr(echeance)}.</p>
          </div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-ac-carte px-3 py-1 text-[13px] font-semibold text-ac-succes-texte ring-1 ring-ac-succes-bord">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            {libelleJoursRestants(joursAvantEcheance(echeance))}
          </p>
        </div>
      )}

      {etat === "expire" && echeance && (
        <div role="status" className={`${CARTE} border-ac-abo-bord bg-ac-abo-fond`}>
          <span className={`${ICONE} bg-ac-orange text-white`} aria-hidden="true">
            <Info className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-ac-abo-texte">Abonnement expiré</p>
            <p className="text-[13px] text-ac-abo-texte">
              Ton abonnement a expiré le {formaterDateFr(echeance)}. Active une carte ou paie avec NITA pour le renouveler.
            </p>
          </div>
        </div>
      )}

      {etat === "aucun" && (
        <div role="status" className={`${CARTE} border-ac-bord bg-ac-carte-douce`}>
          <span className={`${ICONE} bg-ac-teinte-bleue text-ac-bleu`} aria-hidden="true">
            <Info className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-ac-texte">Aucun abonnement actif</p>
            <p className="text-[13px] text-ac-texte-2">Active une carte Fahimta ou paie avec NITA pour accéder aux contenus premium.</p>
          </div>
        </div>
      )}
    </div>
  );
}
