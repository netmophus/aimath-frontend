import Link from "next/link";
import { ChevronRight, Download, Lock } from "lucide-react";

import type { NotionEleve } from "@/lib/eleveApi";

interface LigneNotionProps {
  notion: NotionEleve;
  telechargee: boolean;
  /** Pilote seulement l'icône cadenas : le verrou réel est rejoué par le serveur à l'ouverture de la leçon. */
  abonnementActif: boolean;
}

const BADGE = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-4";

/** Une notion : lien vers sa leçon si elle est publiée, sinon ligne « à venir » non cliquable (aucune leçon inexistante
 * n'est ouverte). Titre sur toute la largeur ; badges sous le titre. */
export default function LigneNotion({ notion, telechargee, abonnementActif }: LigneNotionProps) {
  if (notion.a_lecon_publiee && notion.lecon_id) {
    // « mixte » (cours gratuit, corrections Premium…) : aucun badge d'accès, pour ne pas surcharger la liste.
    const acces = notion.lecon_acces ?? (notion.lecon_est_gratuite === true ? "gratuit" : notion.lecon_est_gratuite === false ? "premium" : null);
    const gratuite = acces === "gratuit";
    const premium = acces === "premium";
    return (
      <Link
        href={`/eleve/lecons/${notion.lecon_id}`}
        className="group flex items-center gap-3 rounded-xl bg-ac-carte-douce px-3.5 py-3 transition-colors hover:bg-ac-teinte-bleue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="break-words text-[15px] font-semibold leading-snug text-ac-texte">{notion.titre}</span>
          <span className="flex flex-wrap items-center gap-1.5">
            {gratuite && <span className={`${BADGE} bg-sky-100 text-sky-800`}>Gratuit</span>}
            {premium && (
              <span className={`${BADGE} bg-ac-abo-fond text-ac-abo-texte`} title="Cours premium">
                {!abonnementActif && <Lock className="h-3 w-3" aria-hidden="true" />}
                Premium
              </span>
            )}
            <span className={`${BADGE} bg-emerald-100 text-emerald-800`}>Disponible</span>
            {telechargee && (
              <span className="inline-flex items-center text-ac-texte-2" title="Disponible hors-ligne">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">Disponible hors-ligne</span>
              </span>
            )}
          </span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-ac-texte-2 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-xl px-3.5 py-3">
      <span className="break-words text-[15px] leading-snug text-ac-texte-2">{notion.titre}</span>
      <span className={`${BADGE} w-fit bg-ac-carte-douce text-ac-texte-2`}>À venir</span>
    </div>
  );
}
