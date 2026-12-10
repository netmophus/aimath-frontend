"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Download } from "lucide-react";

import { listerLeconsTelechargees } from "@/lib/offlineStore";

/**
 * Accès aux cours hors-ligne. Le nombre de leçons téléchargées n'est affiché que s'il est réellement lisible
 * dans le stockage local de l'appareil (et supérieur à zéro) ; sinon aucun compteur.
 */
export default function CarteHorsLigne() {
  const [nombre, setNombre] = useState<number | null>(null);

  useEffect(() => {
    let actif = true;
    listerLeconsTelechargees()
      .then((lecons) => {
        if (actif) setNombre(lecons.length);
      })
      .catch(() => {
        if (actif) setNombre(null);
      });
    return () => {
      actif = false;
    };
  }, []);

  return (
    <Link
      href="/eleve/telechargees"
      className="group flex min-h-[64px] items-center gap-3 rounded-2xl border border-ac-bord bg-ac-carte px-4 py-3 transition-colors hover:border-ac-bleu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ac-bleu"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ac-teinte-bleue text-ac-bleu" aria-hidden="true">
        <Download className="h-5 w-5" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold leading-tight text-ac-texte">Mes cours hors-ligne</span>
        <span className="block text-xs text-ac-texte-2 sm:text-[13px]">
          Retrouve tes ressources téléchargées
          {nombre !== null && nombre > 0 ? ` (${nombre})` : ""}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-ac-texte-2 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}
