"use client";

import { useId, useState, type ReactNode } from "react";
import { IconArrowsExchange, IconBolt, IconChevronLeft, IconChevronRight, IconDroplet, IconDroplets, IconFlask2, IconPlusMinus, IconSalt, IconTemperature } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { EXPERIENCES_SOLUTIONS, type ExperienceSolutions } from "@/lib/laboSolutionsAqueuses";
import Dissolution from "./Dissolution";
import Hydratation from "./Hydratation";
import Ionisation from "./Ionisation";
import Electroneutralite from "./Electroneutralite";
import Autoprotolyse from "./Autoprotolyse";
import ExplorateurPH from "./ExplorateurPH";
import TemperatureNeutralite from "./Temperature";
import Dilution from "./Dilution";

const T = 20;
export const NAVIGATION: Array<{ id: ExperienceSolutions; libelle: string; icone: ReactNode }> = [
  { id: "dissolution", libelle: "Dissolution", icone: <IconSalt size={T} aria-hidden="true" className="text-sky-600" /> },
  { id: "hydratation", libelle: "Hydratation", icone: <IconDroplet size={T} aria-hidden="true" className="text-cyan-600" /> },
  { id: "ionisation", libelle: "Ionisation", icone: <IconBolt size={T} aria-hidden="true" className="text-amber-600" /> },
  { id: "neutralite", libelle: "Neutralité", icone: <IconPlusMinus size={T} aria-hidden="true" className="text-violet-600" /> },
  { id: "autoprotolyse", libelle: "Autoprotolyse", icone: <IconArrowsExchange size={T} aria-hidden="true" className="text-teal-600" /> },
  { id: "ph", libelle: "pH", icone: <IconFlask2 size={T} aria-hidden="true" className="text-emerald-600" /> },
  { id: "temperature", libelle: "Température", icone: <IconTemperature size={T} aria-hidden="true" className="text-rose-600" /> },
  { id: "dilution", libelle: "Dilution", icone: <IconDroplets size={T} aria-hidden="true" className="text-indigo-600" /> },
];

export function ExperienceSolutions({ id }: { id: ExperienceSolutions }) {
  switch (id) {
    case "dissolution": return <Dissolution />;
    case "hydratation": return <Hydratation />;
    case "ionisation": return <Ionisation />;
    case "neutralite": return <Electroneutralite />;
    case "autoprotolyse": return <Autoprotolyse />;
    case "ph": return <ExplorateurPH />;
    case "temperature": return <TemperatureNeutralite />;
    default: return <Dilution />;
  }
}

/**
 * Laboratoire « Solutions aqueuses » : huit expériences, une seule montée à la fois (les animations des autres sont donc
 * arrêtées et leurs ressources libérées au démontage). Ordinateur : grille compacte ; smartphone : sélecteur + Précédent/Suivant.
 */
export default function LaboSolutionsAqueuses({ experience = "dissolution" }: { experience?: ExperienceSolutions }) {
  const [actif, setActif] = useState<ExperienceSolutions>(experience);
  const idSel = useId();
  const i = Math.max(0, EXPERIENCES_SOLUTIONS.indexOf(actif));
  const aller = (k: number) => setActif(EXPERIENCES_SOLUTIONS[(k + EXPERIENCES_SOLUTIONS.length) % EXPERIENCES_SOLUTIONS.length]);
  return (
    <CadreLabo icone={<IconFlask2 size={24} />} titre="Laboratoire de chimie" sousTitre="Solutions aqueuses">
      {/* Smartphone */}
      <div className="flex min-w-0 items-end gap-2 md:hidden">
        <button type="button" onClick={() => aller(i - 1)} aria-label="Expérience précédente" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-white text-[#2563EB]"><IconChevronLeft size={20} aria-hidden="true" /></button>
        <label htmlFor={idSel} className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">
          Expérience
          <select id={idSel} value={actif} onChange={(e) => { const v = e.target.value; if ((EXPERIENCES_SOLUTIONS as readonly string[]).includes(v)) setActif(v as ExperienceSolutions); }} className="min-h-11 w-full min-w-0 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
            {NAVIGATION.map((n, k) => <option key={n.id} value={n.id}>{k + 1}. {n.libelle}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => aller(i + 1)} aria-label="Expérience suivante" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-white text-[#2563EB]"><IconChevronRight size={20} aria-hidden="true" /></button>
      </div>
      {/* Ordinateur et tablette */}
      <nav aria-label="Expériences du laboratoire" className="hidden min-w-0 grid-cols-4 gap-1.5 md:grid lg:grid-cols-8">
        {NAVIGATION.map((n, k) => (
          <button
            key={n.id}
            type="button"
            aria-current={n.id === actif ? "page" : undefined}
            onClick={() => setActif(n.id)}
            className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center text-[12.5px] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-[#2563EB] ${n.id === actif ? "border-2 border-[#2563EB] bg-white text-[#102A66] shadow-sm" : "border-[#c9d8f5] bg-white/70 text-fh-ardoise hover:bg-white"}`}
          >
            {n.icone}
            <span className="max-w-full truncate">{k + 1}. {n.libelle}</span>
          </button>
        ))}
      </nav>
      <div role="region" aria-label={`Expérience : ${NAVIGATION[i].libelle}`} className="min-w-0">
        <ExperienceSolutions key={actif} id={actif} />
      </div>
    </CadreLabo>
  );
}
