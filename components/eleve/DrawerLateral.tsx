"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

interface DrawerLateralProps {
  ouvert: boolean;
  onFermer: () => void;
  titre: string;
  /** Ligne secondaire sous le titre (ex. matière et classe). */
  sousTitre?: string;
  /** Panneau étroit (480–560 px sur ordinateur, presque plein écran sur téléphone). */
  etroit?: boolean;
  children: ReactNode;
}

/**
 * Panneau latéral droit (~80 % de la largeur) avec voile sombre. Fermeture :
 * croix, clic sur le voile, Échap. Bloque le scroll de la page tant qu'il est
 * ouvert, déplace le focus dans le panneau puis le rend au bouton déclencheur.
 * Toujours monté (pour la transition) mais inerte et masqué quand fermé.
 */
export default function DrawerLateral({ ouvert, onFermer, titre, sousTitre, etroit = false, children }: DrawerLateralProps) {
  const titreId = useId();
  const boutonFermerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouvert) return;

    const declencheur = document.activeElement as HTMLElement | null;
    const overflowInitial = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boutonFermerRef.current?.focus();

    function surTouche(event: KeyboardEvent) {
      if (event.key === "Escape") onFermer();
    }
    document.addEventListener("keydown", surTouche);

    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = overflowInitial;
      declencheur?.focus?.();
    };
  }, [ouvert, onFermer]);

  return (
    <div
      className={`fixed inset-0 z-50 ${ouvert ? "" : "pointer-events-none"}`}
      aria-hidden={!ouvert}
      inert={!ouvert}
    >
      <div
        onClick={onFermer}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
          ouvert ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        className={`absolute inset-y-0 right-0 flex flex-col bg-white shadow-xl transition-transform duration-300 ${
          etroit ? "w-[96%] max-w-[560px] sm:w-[520px]" : "w-[95%] max-w-3xl sm:w-[80%]"
        } ${
          ouvert ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-fh-sable px-5 py-4">
          <div className="min-w-0">
            <h2 id={titreId} className="break-words text-base font-bold leading-snug text-fh-bleu">
              {titre}
            </h2>
            {sousTitre && <p className="mt-0.5 text-[13px] text-fh-ardoise">{sousTitre}</p>}
          </div>
          <button
            ref={boutonFermerRef}
            type="button"
            onClick={onFermer}
            aria-label="Fermer"
            className={`flex shrink-0 items-center justify-center rounded-full text-xl leading-none text-fh-bleu transition-colors hover:bg-fh-sable/60 ${
              etroit ? "h-11 w-11 bg-fh-sable/50" : "h-9 w-9"
            }`}
          >
            ×
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{ouvert && children}</div>
      </aside>
    </div>
  );
}
