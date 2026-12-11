import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Clock, Inbox, type LucideIcon } from "lucide-react";

import { LIBELLE_STATUT, LIBELLE_TYPE, type StatutDemande, type TypeDemande } from "@/lib/aide";
import { CONFIG_TYPE } from "./configTypes";

/** Éléments visuels partagés par toutes les pages de l'Aide (jetons --ac-* : clair et sombre automatiques). */

export const CARTE = "rounded-2xl border border-ac-bord bg-ac-carte";
export const LABEL = "block text-[13px] font-semibold text-ac-texte";
export const CHAMP =
  "min-h-11 w-full rounded-xl border border-ac-bord bg-ac-carte px-3 text-[15px] text-ac-texte outline-none transition-colors placeholder:text-ac-texte-2 focus:border-ac-bleu focus:ring-2 focus:ring-ac-bleu/25 disabled:cursor-not-allowed disabled:bg-ac-carte-douce disabled:text-ac-texte-2";
const BOUTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed";
export const BOUTON_PRIMAIRE = `${BOUTON_BASE} bg-[#2448D8] text-white hover:bg-ac-bleu-profond focus-visible:outline-ac-bleu disabled:bg-ac-bord disabled:text-ac-texte-2 disabled:hover:bg-ac-bord`;
export const BOUTON_SECONDAIRE = `${BOUTON_BASE} border border-ac-bord bg-ac-carte text-ac-texte hover:bg-ac-carte-douce focus-visible:outline-ac-bleu disabled:opacity-60`;

export function IconeType({ type, className = "h-5 w-5" }: { type: TypeDemande; className?: string }) {
  const Icone = CONFIG_TYPE[type].icone;
  return <Icone className={className} aria-hidden="true" />;
}

/** Pastille pleine de l'icône du type (couleur du type). */
export function Pastille({ type, className = "h-10 w-10" }: { type: TypeDemande; className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-xl ${CONFIG_TYPE[type].pastille} ${className}`}>
      <IconeType type={type} />
    </span>
  );
}

/** Le libellé accompagne toujours la couleur : l'identification du type ne repose jamais sur la couleur seule. */
export function EtiquetteType({ type }: { type: TypeDemande }) {
  const c = CONFIG_TYPE[type];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.fond} ${c.texte}`}>
      <IconeType type={type} className="h-3.5 w-3.5" />
      {LIBELLE_TYPE[type]}
    </span>
  );
}

const STYLE_STATUT: Record<StatutDemande, { classes: string; icone: LucideIcon }> = {
  recue: { classes: "bg-ac-carte-douce text-ac-texte-2 border-ac-bord", icone: Inbox },
  en_cours: { classes: "bg-ac-abo-fond text-ac-abo-texte border-ac-abo-bord", icone: Clock },
  traitee: { classes: "bg-ac-succes-teinte text-ac-succes-texte border-ac-succes-bord", icone: CircleCheck },
};

export function PastilleStatut({ statut }: { statut: StatutDemande }) {
  const { classes, icone: Icone } = STYLE_STATUT[statut];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}>
      <Icone className="h-3.5 w-3.5" aria-hidden="true" />
      {LIBELLE_STATUT[statut]}
    </span>
  );
}

export function Message({ ton, children }: { ton: "erreur" | "succes"; children: ReactNode }) {
  const style =
    ton === "erreur"
      ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      : "border-ac-succes-bord bg-ac-succes-teinte text-ac-succes-texte";
  const Icone = ton === "erreur" ? CircleAlert : CircleCheck;
  return (
    <p role={ton === "erreur" ? "alert" : "status"} className={`flex items-start gap-2 rounded-xl border p-3 text-sm font-medium ${style}`}>
      <Icone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

/** État vide ou état d'erreur compact. */
export function EtatVide({ icone: Icone = Inbox, titre, description, children }: { icone?: LucideIcon; titre: string; description?: string; children?: ReactNode }) {
  return (
    <div className={`${CARTE} flex flex-col items-center gap-2 px-4 py-8 text-center`}>
      <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-ac-teinte-bleue text-ac-bleu">
        <Icone className="h-5 w-5" />
      </span>
      <p className="text-base font-bold text-ac-texte">{titre}</p>
      {description && <p className="max-w-md text-sm text-ac-texte-2">{description}</p>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

/** En-tête compact commun : icône, titre, description, action éventuelle à droite. */
export function EnTete({ icone: Icone, titre, description, action }: { icone: LucideIcon; titre: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ac-teinte-bleue text-ac-bleu">
          <Icone className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight text-ac-texte sm:text-[26px]">{titre}</h1>
          <p className="text-sm text-ac-texte-2">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}
