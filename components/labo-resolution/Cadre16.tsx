"use client";

import { useState } from "react";

import Comprendre from "@/components/labo-moivre/lab12/Comprendre";
import Defis from "@/components/labo-moivre/lab12/Defis";
import Guidee from "@/components/labo-moivre/lab12/Guidee";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import type { ExperienceSpec } from "@/components/labo-moivre/lab12/types";
import { Bouton, Zone } from "@/components/labo-moivre/ui";
import { MODES_R16, type ModeR16 } from "@/lib/resolution16/registre";

function Manipuler<P>({ spec, exemple }: { spec: ExperienceSpec<P>; exemple: number }) {
  const [p, setP] = useState<P>(spec.exemples[exemple]?.p ?? spec.defaut);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <spec.Vue p={p} setP={setP} etape={null} />
      <spec.Controles p={p} setP={setP} />
      <div role="group" aria-label="Exemples prêts à l'emploi" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-fh-ardoise/70">Exemples :</span>
        {spec.exemples.map((e) => (
          <Bouton key={e.libelle} onClick={() => setP(e.p)}>{e.libelle}</Bouton>
        ))}
        <Bouton onClick={() => setP(spec.defaut)}>Réinitialiser</Bouton>
      </div>
      <spec.Lecture p={p} />
    </div>
  );
}

/** Mode « Découvrir » : notion, situation initiale, propriétés à observer, animation étape par étape, conclusion. */
function Decouvrir<P>({ spec }: { spec: ExperienceSpec<P> }) {
  const d = spec.decouvrir;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {d && (
        <>
          <Zone titre="La notion"><Mixte t={d.notion} className="text-sm text-fh-ardoise" /></Zone>
          <Zone titre="Situation de départ"><Mixte t={d.situation} className="text-sm text-fh-ardoise" /></Zone>
          <Zone titre="À observer">
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-fh-ardoise">
              {d.observer.map((o, i) => <li key={i}><Mixte t={o} className="inline" /></li>)}
            </ul>
          </Zone>
        </>
      )}
      <Comprendre spec={spec} />
      {d && <Zone titre="Ce qu'il faut retenir" ton="resultat"><Mixte t={d.conclusion} className="text-sm text-fh-ardoise" /></Zone>}
    </div>
  );
}

/** Cadre d'une expérience : objectif, sélecteur des quatre modes (jamais une longue barre défilante) et corps du mode actif. */
export default function Cadre16<P>({ spec, mode, onMode, exemple = 0 }: { spec: ExperienceSpec<P>; mode: ModeR16; onMode: (m: ModeR16) => void; exemple?: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="m-0 text-sm text-fh-ardoise"><Mixte t={spec.objectif} /></div>
      <div role="tablist" aria-label="Mode d'apprentissage" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {MODES_R16.map((m) => (
          <button
            key={m.id}
            id={`r16-mode-${m.id}`}
            role="tab"
            type="button"
            aria-selected={mode === m.id}
            aria-controls="r16-mode-panneau"
            onClick={() => onMode(m.id)}
            className={`min-h-11 rounded-xl border px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              mode === m.id ? "border-2 border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise hover:bg-sky-50"
            }`}
          >
            {m.libelle}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="r16-mode-panneau" aria-labelledby={`r16-mode-${mode}`} className="min-w-0">
        {mode === "comprendre" && <Decouvrir spec={spec} />}
        {mode === "explorer" && <Manipuler spec={spec} exemple={exemple} />}
        {mode === "guidee" && <Guidee spec={spec} />}
        {mode === "defis" && <Defis spec={spec} />}
      </div>
    </div>
  );
}
