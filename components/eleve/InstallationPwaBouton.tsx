"use client";

import { useState } from "react";
import { Smartphone, X } from "lucide-react";

import InstallationIOSInstructions from "@/components/InstallationIOSInstructions";
import { useInstallationPwa } from "@/lib/useInstallationPwa";

/**
 * Encart "Installer l'application" du tableau de bord élève (voir
 * app/eleve/page.tsx, sous l'encart abonnement) — même hook et même modale
 * que la bannière landing (components/InstallationPwaBanniere.tsx), jamais
 * dupliqués. Présenté en encart discret plutôt qu'en bannière ici pour ne
 * pas rivaliser visuellement avec l'encart abonnement juste au-dessus.
 */
export default function InstallationPwaBouton() {
  const { peutInstallerDirectement, suggestionPertinente, installer, rejeter } = useInstallationPwa();
  const [modaleIOSOuverte, setModaleIOSOuverte] = useState(false);

  if (!suggestionPertinente) return null;

  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-ac-bord bg-ac-carte px-3.5 py-2.5 text-sm">
        <span className="min-w-0 flex-1 text-ac-texte">
          <Smartphone className="mr-1.5 inline h-4 w-4 align-text-bottom" aria-hidden="true" /> Installe l&apos;application pour un accès plus rapide
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={peutInstallerDirectement ? installer : () => setModaleIOSOuverte(true)}
            className="rounded-full bg-ac-orange-bouton px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ac-orange-bouton-survol"
          >
            {peutInstallerDirectement ? "Installer" : "Comment faire ?"}
          </button>
          <button
            type="button"
            onClick={rejeter}
            aria-label="Fermer cette suggestion"
            className="rounded-full p-1 text-ac-texte-2 transition-colors hover:bg-ac-carte-douce hover:text-ac-texte"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {modaleIOSOuverte && <InstallationIOSInstructions onClose={() => setModaleIOSOuverte(false)} />}
    </>
  );
}
