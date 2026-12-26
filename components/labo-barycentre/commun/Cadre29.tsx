"use client";

import { useState } from "react";

import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { Bouton, Zone } from "@/components/labo-moivre/ui";
import { MODES_B29, type ModeB29 } from "@/lib/barycentre29/registre";
import type { ExperienceSpec29 } from "../types29";
import Comprendre29 from "./Comprendre29";
import Defis29 from "./Defis29";
import Guidee29 from "./Guidee29";

function Explorer<P>({ spec, exemple }: { spec: ExperienceSpec29<P>; exemple: number }) {
  const [p, setP] = useState<P>(spec.exemples[exemple]?.p ?? spec.defaut);
  const [rang, setRang] = useState(exemple);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <spec.Vue p={p} setP={setP} etape={null} />
      <spec.Controles p={p} setP={setP} />
      <div role="group" aria-label="Configurations prêtes à l'emploi" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-fh-ardoise/70">Configurations :</span>
        {spec.exemples.map((e, i) => (
          <Bouton key={e.libelle} onClick={() => { setP(e.p); setRang(i); }}>{e.libelle}</Bouton>
        ))}
        <Bouton onClick={() => setP(spec.exemples[rang]?.p ?? spec.defaut)}>Réinitialiser</Bouton>
      </div>
      <spec.Lecture p={p} />
    </div>
  );
}

/** Mode « Comprendre » : la notion, la situation, ce qu'il faut observer, puis la démarche animée et la conclusion. */
function Comprendre<P>({ spec }: { spec: ExperienceSpec29<P> }) {
  const d = spec.decouvrir;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="La notion"><Mixte t={d.notion} className="text-sm text-fh-ardoise" /></Zone>
      <Zone titre="Situation de départ"><Mixte t={d.situation} className="text-sm text-fh-ardoise" /></Zone>
      <Zone titre="À observer">
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-fh-ardoise">
          {d.observer.map((o, i) => <li key={i}><Mixte t={o} className="inline" /></li>)}
        </ul>
      </Zone>
      <Comprendre29 spec={spec} />
      <Zone titre="Ce qu'il faut retenir" ton="resultat"><Mixte t={d.conclusion} className="text-sm text-fh-ardoise" /></Zone>
    </div>
  );
}

/** Cadre d'une expérience : objectif, sélecteur des quatre modes (grille, jamais une barre défilante) et corps du mode actif. */
export default function Cadre29<P>({ spec, mode, onMode, exemple = 0 }: { spec: ExperienceSpec29<P>; mode: ModeB29; onMode: (m: ModeB29) => void; exemple?: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="m-0 text-sm text-fh-ardoise"><Mixte t={spec.objectif} /></div>
      <div role="tablist" aria-label="Mode d'apprentissage" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {MODES_B29.map((m) => (
          <button
            key={m.id}
            id={`b29-mode-${m.id}`}
            role="tab"
            type="button"
            aria-selected={mode === m.id}
            aria-controls="b29-mode-panneau"
            onClick={() => onMode(m.id)}
            className={`min-h-11 rounded-xl border px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${mode === m.id ? "border-2 border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise hover:bg-sky-50"}`}
          >
            {m.libelle}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="b29-mode-panneau" aria-labelledby={`b29-mode-${mode}`} className="min-w-0">
        {mode === "explorer" && <Explorer spec={spec} exemple={exemple} />}
        {mode === "comprendre" && <Comprendre spec={spec} />}
        {mode === "guidee" && <Guidee29 spec={spec} />}
        {mode === "defis" && <Defis29 spec={spec} />}
      </div>
    </div>
  );
}
