"use client";

import { useState } from "react";

import { Bouton } from "@/components/labo-moivre/ui";
import { MODES_LAB, type ModeLab } from "@/lib/moivre12/registre";
import Comprendre from "./Comprendre";
import Defis from "./Defis";
import Guidee from "./Guidee";
import Mixte from "./Mixte";
import type { ExperienceSpec } from "./types";

function Explorer<P>({ spec, exemple }: { spec: ExperienceSpec<P>; exemple: number }) {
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

/** Cadre d'une expérience : objectif, sélecteur de mode (quatre modes, jamais une longue barre défilante) et corps du mode actif. */
export default function Cadre<P>({ spec, mode, onMode, exemple = 0 }: { spec: ExperienceSpec<P>; mode: ModeLab; onMode: (m: ModeLab) => void; exemple?: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="m-0 text-sm text-fh-ardoise"><Mixte t={spec.objectif} /></div>
      <div role="tablist" aria-label="Mode d'apprentissage" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {MODES_LAB.map((m) => (
          <button
            key={m.id}
            id={`lab12-mode-${m.id}`}
            role="tab"
            type="button"
            aria-selected={mode === m.id}
            aria-controls="lab12-mode-panneau"
            onClick={() => onMode(m.id)}
            className={`min-h-11 rounded-xl border px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              mode === m.id ? "border-2 border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise hover:bg-sky-50"
            }`}
          >
            {m.libelle}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="lab12-mode-panneau" aria-labelledby={`lab12-mode-${mode}`} className="min-w-0">
        {mode === "explorer" && <Explorer spec={spec} exemple={exemple} />}
        {mode === "comprendre" && <Comprendre spec={spec} />}
        {mode === "guidee" && <Guidee spec={spec} />}
        {mode === "defis" && <Defis spec={spec} />}
      </div>
    </div>
  );
}
