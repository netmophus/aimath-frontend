"use client";

import { useRef, type ReactNode } from "react";
import { IconArrowsMaximize, IconArrowsMinimize } from "@tabler/icons-react";

import { usePleinEcran } from "@/lib/usePleinEcran";

/**
 * Cadre commun de tous les laboratoires interactifs : bandeau bleu dégradé (icône, titre, sous-titre, bouton Plein écran)
 * puis corps. Le plein écran s'applique au cadre entier ; le bouton est masqué quand le navigateur ne le propose pas.
 */
export default function CadreLabo({
  icone,
  titre,
  sousTitre = "Observe, manipule et comprends",
  actions,
  children,
}: {
  icone: ReactNode;
  titre: string;
  sousTitre?: string;
  /** Boutons supplémentaires du bandeau (ex. Réinitialiser), à gauche du bouton Plein écran. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const conteneur = useRef<HTMLDivElement>(null);
  const pe = usePleinEcran(conteneur);
  return (
    <div
      ref={conteneur}
      data-labo-cadre=""
      className={`flex min-w-0 flex-col overflow-hidden border border-[#c9d8f5] bg-[#F3F7FF] ${
        pe.actif ? "my-0 overflow-auto rounded-none" : "my-4 rounded-2xl shadow-sm"
      }`}
    >
      <header className="flex items-center gap-2.5 bg-gradient-to-br from-[#102A66] via-[#173a8c] to-[#2563EB] px-3 py-2.5 text-white sm:gap-3 sm:px-5 sm:py-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white" aria-hidden="true">
          {icone}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="!m-0 !text-[18px] !leading-tight !text-white font-extrabold tracking-tight sm:!text-xl">{titre}</h3>
          <p className="m-0 text-xs leading-snug text-sky-100">{sousTitre}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {actions}
          {pe.disponible && (
            <button
              type="button"
              onClick={pe.basculer}
              aria-pressed={pe.actif}
              aria-label={pe.actif ? "Quitter le plein écran" : "Plein écran"}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/15 px-2.5 text-xs font-semibold text-white transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
            >
              {pe.actif ? <IconArrowsMinimize size={16} aria-hidden="true" /> : <IconArrowsMaximize size={16} aria-hidden="true" />}
              <span className="hidden min-[400px]:inline">{pe.actif ? "Quitter" : "Plein écran"}</span>
            </button>
          )}
        </div>
      </header>
      <div className="flex min-w-0 flex-col gap-3 p-2.5 sm:gap-4 sm:p-5">{children}</div>
    </div>
  );
}
