import Link from "next/link";
import { ChevronRight, Download, Lock } from "lucide-react";

import type { NotionEleve } from "@/lib/eleveApi";

interface LigneNotionProps {
  notion: NotionEleve;
  numero: number;
  telechargee: boolean;
  /** Pilote seulement l'indication « Premium » : le verrou réel est rejoué par le serveur à l'ouverture de la leçon. */
  abonnementActif: boolean;
}

/** Une notion : lien vers sa leçon si elle est publiée, sinon ligne « à venir » non cliquable (aucune leçon inexistante n'est ouverte). */
export default function LigneNotion({ notion, numero, telechargee, abonnementActif }: LigneNotionProps) {
  const pastille = (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-ac-carte-douce text-[12px] font-bold text-ac-texte-2" aria-hidden="true">
      {numero}
    </span>
  );

  if (notion.a_lecon_publiee && notion.lecon_id) {
    const premium = notion.lecon_est_gratuite === false && !abonnementActif;
    return (
      <Link
        href={`/eleve/lecons/${notion.lecon_id}`}
        className="group flex min-h-11 items-center gap-2.5 rounded-lg border border-ac-bord bg-ac-carte px-2.5 py-2 transition-colors hover:border-ac-bleu/50 hover:bg-ac-carte-douce focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
      >
        {pastille}
        <span className="min-w-0 flex-1 break-words text-sm font-semibold leading-snug text-ac-texte">{notion.titre}</span>
        {premium && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ac-abo-fond px-2 py-0.5 text-xs font-semibold text-ac-abo-texte" title="Cours premium">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Premium
          </span>
        )}
        {telechargee && (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ac-texte-2" title="Disponible hors-ligne">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">Disponible hors-ligne</span>
          </span>
        )}
        <span className="hidden shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 sm:inline">Leçon disponible</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-ac-texte-2 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <div className="flex min-h-11 items-center gap-2.5 rounded-lg border border-dashed border-ac-bord px-2.5 py-2">
      {pastille}
      <span className="min-w-0 flex-1 break-words text-sm leading-snug text-ac-texte-2">{notion.titre}</span>
      <span className="shrink-0 rounded-full bg-ac-carte-douce px-2 py-0.5 text-xs font-semibold text-ac-texte-2">À venir</span>
    </div>
  );
}
