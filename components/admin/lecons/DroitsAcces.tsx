"use client";

import { Lock, LockOpen } from "lucide-react";

import { RUBRIQUES_ACCES, type DroitsRubriques, type NiveauAcces } from "@/lib/accesAdminApi";

interface DroitsAccesProps {
  droits: DroitsRubriques;
  onChange: (droits: DroitsRubriques) => void;
}

/** Sélecteur Gratuit / Premium par rubrique. S'applique à l'enregistrement de la leçon, sans redéploiement. */
export default function DroitsAcces({ droits, onChange }: DroitsAccesProps) {
  const nbPremium = RUBRIQUES_ACCES.filter((r) => droits[r.cle] === "premium").length;
  const nbGratuit = RUBRIQUES_ACCES.length - nbPremium;
  const tout = (niveau: NiveauAcces) => onChange(Object.fromEntries(RUBRIQUES_ACCES.map((r) => [r.cle, niveau])));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-fh-ardoise" aria-live="polite">
          <span className="font-semibold text-green-700">{nbGratuit} gratuite{nbGratuit > 1 ? "s" : ""}</span>
          {" · "}
          <span className="font-semibold text-fh-orange-fonce">{nbPremium} Premium</span>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => tout("gratuit")} className="min-h-9 rounded-full border border-green-700/40 px-3 text-xs font-medium text-green-700 hover:bg-green-50">
            Tout rendre gratuit
          </button>
          <button type="button" onClick={() => tout("premium")} className="min-h-9 rounded-full border border-fh-orange/40 px-3 text-xs font-medium text-fh-orange-fonce hover:bg-fh-accent/40">
            Tout rendre Premium
          </button>
        </div>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {RUBRIQUES_ACCES.map((r) => {
          const premium = droits[r.cle] === "premium";
          return (
            <li key={r.cle} className="flex items-center justify-between gap-3 rounded-xl bg-fh-creme px-3 py-2 ring-1 ring-fh-sable">
              <span className="min-w-0 text-sm text-fh-bleu">{r.libelle}</span>
              <div role="group" aria-label={`Accès : ${r.libelle}`} className="flex shrink-0 overflow-hidden rounded-full ring-1 ring-fh-bleu/20">
                <button
                  type="button"
                  aria-pressed={!premium}
                  onClick={() => onChange({ ...droits, [r.cle]: "gratuit" })}
                  className={`flex min-h-9 items-center gap-1 px-3 text-xs font-semibold ${!premium ? "bg-green-700 text-white" : "bg-white text-fh-ardoise"}`}
                >
                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" /> Gratuit
                </button>
                <button
                  type="button"
                  aria-pressed={premium}
                  onClick={() => onChange({ ...droits, [r.cle]: "premium" })}
                  className={`flex min-h-9 items-center gap-1 px-3 text-xs font-semibold ${premium ? "bg-fh-orange-fonce text-white" : "bg-white text-fh-ardoise"}`}
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Premium
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-fh-ardoise/70">
        Les réglages propres à chaque exercice (énoncé / corrigé) se font dans la section « Exercices ». Les abonnés et les administrateurs voient tout.
      </p>
    </div>
  );
}
