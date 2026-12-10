import type { ReactNode } from "react";
import { GraduationCap, Lock, WifiOff } from "lucide-react";

import FilAriane, { type ElementFilAriane } from "@/components/eleve/navigation/FilAriane";

interface EnTeteLeconProps {
  fil: ElementFilAriane[];
  titre: string;
  matiere: string;
  classe: string | null;
  contexte: string;
  horsLigne: boolean;
  verrouille: boolean;
  /** Actions réellement disponibles (téléchargement hors-ligne). */
  actions: ReactNode;
}

/** En-tête compact d'une leçon : fil d'Ariane, titre complet, matière, classe, état, action de téléchargement. Pas de bandeau coloré. */
export default function EnTeteLecon({ fil, titre, matiere, classe, contexte, horsLigne, verrouille, actions }: EnTeteLeconProps) {
  const puce = "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold";
  return (
    <header className="flex flex-col gap-2 border-b border-slate-200 pb-3">
      <div className="flex items-start justify-between gap-3">
        <FilAriane elements={fil} clair />
        <div className="shrink-0">{actions}</div>
      </div>
      <h1 className="break-words text-xl font-extrabold leading-tight text-[#102A66] sm:text-2xl">{titre}</h1>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`${puce} bg-blue-50 text-[#102A66]`}>
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          {matiere}
        </span>
        {classe && <span className={`${puce} bg-slate-100 text-slate-700`}>{classe}</span>}
        {horsLigne && (
          <span className={`${puce} bg-slate-100 text-slate-700`}>
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Hors-ligne
          </span>
        )}
        {verrouille && (
          <span className={`${puce} bg-orange-100 text-orange-900`}>
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Premium
          </span>
        )}
        <span className="min-w-0 break-words text-xs text-slate-600">{contexte}</span>
      </div>
    </header>
  );
}
