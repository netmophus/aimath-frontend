"use client";

import { useMemo, useSyncExternalStore } from "react";
import { IconFlask } from "@tabler/icons-react";

import { experienceDe } from "@/lib/laboArith";
import { experienceLab } from "@/lib/moivre12/registre";
import { SimulerNotionSyntaxeError, abonnerDisponibilite, demanderSimulation, parserSimulerNotionDetail, simulationOuvrable } from "@/lib/lecon/simulerNotion";

/** Bouton « Simuler cette notion » : ouvre l'expérience correspondante dans la rubrique « Simuler pour comprendre ». Absent hors d'une leçon. */
export default function SimulerNotionBouton({ source }: { source: string }) {
  const resultat = useMemo(() => {
    try {
      return { ok: true as const, d: parserSimulerNotionDetail(source) };
    } catch (e) {
      return { ok: false as const, message: e instanceof SimulerNotionSyntaxeError ? e.message : "Syntaxe invalide." };
    }
  }, [source]);
  // false côté serveur, état réel côté client : pas de décalage d'hydratation.
  const disponible = useSyncExternalStore(abonnerDisponibilite, simulationOuvrable, () => false);

  if (!resultat.ok) {
    return (
      <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
        Bouton de simulation non affichable : {resultat.message}
      </p>
    );
  }
  if (!disponible) return null;
  const libelle = experienceLab(resultat.d.id)?.titre ?? experienceDe(resultat.d.id as never)?.libelle ?? resultat.d.id;
  return (
    <div className="my-3 flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2">
      <button
        type="button"
        onClick={() => demanderSimulation(resultat.d.id, resultat.d.exemple)}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-fh-bleu-vif bg-fh-bleu-vif px-4 text-sm font-bold text-white hover:bg-fh-bleu focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
      >
        <IconFlask size={18} aria-hidden="true" />
        Simuler cette notion
      </button>
      <span className="min-w-0 text-sm text-fh-ardoise">Ouvre l&apos;expérience « {libelle} » dans « Simuler pour comprendre ».</span>
    </div>
  );
}
