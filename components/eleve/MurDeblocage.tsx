import Link from "next/link";
import { Lock } from "lucide-react";

interface MurDeblocageProps {
  /** Ce qui est réservé (« Cette rubrique », « La correction »…) ; défaut : la suite du cours. */
  sujet?: string;
  /** Version réduite, pour un passage verrouillé à l'intérieur d'une page déjà affichée. */
  compact?: boolean;
}

/**
 * Invitation à s'abonner, affichée à la place d'un contenu Premium que le SERVEUR n'a pas transmis (voir
 * programme/eleve_serializers.py). Jamais un simple « accès refusé » : on explique la valeur et on propose
 * directement d'activer l'abonnement (/eleve/abonnement : paiement mobile NITA ou carte Fahimta).
 */
export default function MurDeblocage({ sujet = "La suite de ce cours", compact = false }: MurDeblocageProps) {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl bg-fh-accent/40 ring-1 ring-fh-orange/25 ${
        compact ? "flex-col px-4 py-4 text-center sm:flex-row sm:text-left" : "flex-col px-5 py-8 text-center sm:px-8"
      }`}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-fh-orange/15 text-fh-orange-fonce" aria-hidden="true">
        <Lock className="h-6 w-6" />
      </span>
      <div className={`flex min-w-0 flex-col gap-1 ${compact ? "sm:flex-1" : "items-center"}`}>
        <p className="text-base font-bold text-fh-bleu">{sujet} est réservé aux abonnés</p>
        {!compact && (
          <p className="max-w-sm text-sm text-fh-ardoise">
            Avec l&apos;abonnement Fahimta : corrections détaillées des exercices et des sujets d&apos;examen, et FAHIMTA IA.
          </p>
        )}
      </div>
      <Link
        href="/eleve/abonnement"
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-fh-orange px-6 text-sm font-semibold text-white transition-colors hover:bg-fh-orange-fonce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
      >
        Activer mon abonnement
      </Link>
    </div>
  );
}
