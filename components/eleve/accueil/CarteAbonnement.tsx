import Link from "next/link";
import { BadgeCheck, Crown } from "lucide-react";

import { expireBientot, formaterDateFr, joursAvantEcheance } from "@/lib/abonnementAffichage";

interface CarteAbonnementProps {
  actif: boolean;
  /** Date ISO de fin d'abonnement, telle que renvoyée par l'API ; null si inconnue. */
  echeance: string | null;
  /** « lateral » : carte verticale du bas de la barre latérale. « mobile » : carte horizontale compacte de l'accueil. */
  variante: "lateral" | "mobile";
}

/**
 * Résumé de l'abonnement. N'affiche que des informations réelles (état et date d'échéance fournis par le compte) ;
 * les boutons mènent à la page d'abonnement existante, qui garde tous les mécanismes de souscription et de paiement.
 */
export default function CarteAbonnement({ actif, echeance, variante }: CarteAbonnementProps) {
  const horizontal = variante === "mobile";
  const bientot = actif && echeance !== null && expireBientot(echeance);

  if (!actif) {
    return (
      <section
        aria-label="Abonnement"
        className={`rounded-xl border border-ac-abo-bord bg-ac-abo-fond p-3 ${horizontal ? "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" : ""}`}
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ac-orange text-white" aria-hidden="true">
            <Crown className="h-4 w-4" strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-bold leading-tight text-ac-abo-texte">Aucun abonnement actif</p>
            <p className="mt-0.5 text-xs leading-snug text-ac-abo-texte/85">Accède à tous les contenus complets.</p>
          </div>
        </div>
        <Link
          href="/eleve/abonnement"
          className={`inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg bg-ac-orange-bouton px-2 text-[13px] font-bold text-white transition-colors hover:bg-ac-orange-bouton-survol focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-orange ${horizontal ? "sm:shrink-0" : "mt-2.5 w-full"}`}
        >
          Activer mon abonnement
        </Link>
      </section>
    );
  }

  return (
    <section
      aria-label="Abonnement"
      className={`rounded-xl border bg-ac-carte p-3 ${bientot ? "border-ac-abo-bord" : "border-ac-bord"} ${horizontal ? "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" : ""}`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white ${bientot ? "bg-ac-orange" : "bg-ac-svt-a"}`}
          aria-hidden="true"
        >
          <BadgeCheck className="h-4 w-4" strokeWidth={2.25} />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-bold leading-tight text-ac-texte">Abonnement actif</p>
          {echeance && (
            <p className="mt-0.5 text-xs leading-snug text-ac-texte-2">
              {bientot
                ? `Expire dans ${Math.max(joursAvantEcheance(echeance), 0)} jour${joursAvantEcheance(echeance) > 1 ? "s" : ""}`
                : `Jusqu'au ${formaterDateFr(echeance)}`}
            </p>
          )}
        </div>
      </div>
      <Link
        href="/eleve/abonnement"
        className={`inline-flex min-h-10 items-center justify-center rounded-lg border border-ac-bord bg-ac-carte-douce px-3 text-[13px] font-semibold text-ac-texte transition-colors hover:border-ac-bleu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu ${horizontal ? "sm:shrink-0" : "mt-2.5 w-full"}`}
      >
        Gérer mon abonnement
      </Link>
    </section>
  );
}
