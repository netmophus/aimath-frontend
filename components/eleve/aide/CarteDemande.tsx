import Link from "next/link";
import { ChevronRight, MessageSquareReply, Paperclip } from "lucide-react";

import { dateFr, etatReponse, libelleMatiere, resume } from "@/lib/aide";
import type { Demande } from "@/lib/aideApi";
import { EtiquetteType, Pastille, PastilleStatut } from "./ui";

/** Une demande dans une liste : icône du type, extrait fidèle du message (les demandes n'ont pas de titre), contexte, date, statut. */
export default function CarteDemande({ demande: d }: { demande: Demande }) {
  const contexte = [d.matiere && libelleMatiere(d.matiere.nom), d.lecon?.nom].filter(Boolean).join(" · ");
  return (
    <Link
      href={`/eleve/aide/demandes/${d.id}`}
      className="flex min-w-0 items-start gap-3 rounded-2xl border border-ac-bord bg-ac-carte p-3 transition-colors hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu sm:p-4"
    >
      <Pastille type={d.type} />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <EtiquetteType type={d.type} />
          <PastilleStatut statut={d.statut} />
          <span className="text-xs text-ac-texte-2">{dateFr(d.cree_le)}</span>
        </span>
        <span className="break-words text-[15px] font-medium text-ac-texte">{resume(d.message, 110)}</span>
        {contexte && <span className="truncate text-[13px] text-ac-texte-2">{contexte}</span>}
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ac-texte-2">
          <span className={`inline-flex items-center gap-1 ${d.a_reponse ? "text-ac-succes-texte" : ""}`}>
            <MessageSquareReply className="h-3.5 w-3.5" aria-hidden="true" />
            {etatReponse(d)}
          </span>
          {d.a_piece_jointe && (
            <span className="inline-flex items-center gap-1">
              <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
              Image jointe
            </span>
          )}
        </span>
      </span>
      <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-ac-texte-2" aria-hidden="true" />
    </Link>
  );
}
