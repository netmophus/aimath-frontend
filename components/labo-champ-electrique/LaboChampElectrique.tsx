"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { IconBolt, IconChartDots3, IconGauge, IconMagnet, IconTargetArrow, IconWaveSine } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboChampElectriqueData } from "@/lib/laboChampElectrique";
import { CONSTANTES_ECOLE, CONSTANTES_EXACTES, type ModeConstantes } from "@/lib/champElectrique";
import { Choix } from "../labo-pesanteur/ui";
import { ContexteConstantes, type Preset } from "./commun";
import type { ModuleId, Scenario } from "./experiences";
import { PanneauExperiences, PanneauQuestions } from "./ExperiencesQuestions";

const Chargement = () => <p className="m-0 p-3 text-sm text-fh-ardoise/70" role="status">Chargement du module…</p>;
const Champ = dynamic(() => import("./Champ"), { loading: Chargement });
const Force = dynamic(() => import("./Force"), { loading: Chargement });
const Acceleration = dynamic(() => import("./Acceleration"), { loading: Chargement });
const Deviation = dynamic(() => import("./Deviation"), { loading: Chargement });
const Ecran = dynamic(() => import("./Ecran"), { loading: Chargement });
const Oscillographe = dynamic(() => import("./Oscillographe"), { loading: Chargement });

const T = 26;
const MODULES: Array<{ id: ModuleId; libelle: string; icone: ReactNode }> = [
  { id: "champ", libelle: "Champ", icone: <IconMagnet size={T} aria-hidden="true" className="text-blue-600" /> },
  { id: "force", libelle: "Force", icone: <IconBolt size={T} aria-hidden="true" className="text-orange-600" /> },
  { id: "acceleration", libelle: "Accélération", icone: <IconGauge size={T} aria-hidden="true" className="text-emerald-600" /> },
  { id: "deviation", libelle: "Déviation", icone: <IconChartDots3 size={T} aria-hidden="true" className="text-violet-600" /> },
  { id: "ecran", libelle: "Écran", icone: <IconTargetArrow size={T} aria-hidden="true" className="text-red-600" /> },
  { id: "oscillographe", libelle: "Oscillographe", icone: <IconWaveSine size={T} aria-hidden="true" className="text-indigo-600" /> },
];

function Module({ id, init }: { id: ModuleId; init?: Preset }) {
  switch (id) {
    case "champ": return <Champ init={init} />;
    case "force": return <Force init={init} />;
    case "acceleration": return <Acceleration init={init} />;
    case "deviation": return <Deviation init={init} />;
    case "ecran": return <Ecran init={init} />;
    default: return <Oscillographe init={init} />;
  }
}

/**
 * Laboratoire commun « labo-champ-electrique » (Terminale C leçon 98 et Terminale D leçon 97) : six modules, moteur physique
 * dans lib/champElectrique.ts, calculs locaux. Un seul module est monté à la fois (le changement de module arrête son animation).
 * Charger une expérience guidée remonte le module avec ses paramètres (clé = compteur) : aucun résultat périmé ne subsiste.
 */
export default function LaboChampElectrique({ data }: { data: LaboChampElectriqueData }) {
  const [actif, setActif] = useState<ModuleId>(data.onglet);
  const [mode, setMode] = useState<ModeConstantes>(data.constantes);
  const [guide, setGuide] = useState(true);
  const [charge, setCharge] = useState<{ n: number; preset?: Preset }>({ n: 0 });
  const k = mode === "ecole" ? CONSTANTES_ECOLE : CONSTANTES_EXACTES;
  const charger = (m: ModuleId, s: Scenario) => {
    setActif(m);
    setCharge((c) => ({ n: c.n + 1, preset: s.preset }));
  };
  const choisir = (m: ModuleId) => {
    setActif(m);
    setCharge((c) => ({ n: c.n + 1 }));
  };
  return (
    <CadreLabo icone={<IconMagnet size={24} />} titre="Laboratoire virtuel — Particules chargées" sousTitre="Champ, force, accélération, déviation, écran et oscillographe">
      <nav aria-label="Modules du laboratoire de champ électrique">
        <ul className="!m-0 !grid !list-none grid-cols-3 gap-2 !p-0 sm:grid-cols-6">
          {MODULES.map((x, i) => (
            <li key={x.id} className="!mb-0 min-w-0">
              <button
                type="button"
                aria-pressed={actif === x.id}
                aria-controls="champ-electrique-module"
                onClick={() => choisir(x.id)}
                className={`flex min-h-[4.25rem] w-full flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center text-[13px] font-bold leading-tight transition focus-visible:outline-2 focus-visible:outline-[#2563EB] sm:text-sm ${
                  actif === x.id ? "border-[#2563EB] bg-white text-[#102A66] shadow-sm ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white/70 text-[#102A66] hover:bg-white"
                }`}
              >
                {x.icone}
                <span><span className="sr-only">Module {i + 1} : </span>{x.libelle}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div role="group" aria-label="Mode d'utilisation et constantes" className="flex flex-wrap items-center gap-2">
        <Choix actif={guide} onClick={() => setGuide(true)}>Mode guidé</Choix>
        <Choix actif={!guide} onClick={() => setGuide(false)}>Expérimentation libre</Choix>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-fh-ardoise/80">Constantes :</span>
          <Choix actif={mode === "exactes"} onClick={() => { setMode("exactes"); setCharge((c) => ({ ...c, n: c.n + 1 })); }}>Valeurs exactes</Choix>
          <Choix actif={mode === "ecole"} onClick={() => { setMode("ecole"); setCharge((c) => ({ ...c, n: c.n + 1 })); }}>Valeurs de cours</Choix>
        </span>
      </div>
      <div id="champ-electrique-module" className="flex min-w-0 flex-col gap-4">
        <ContexteConstantes.Provider value={{ mode, k }}>
          <Module key={`${actif}-${charge.n}`} id={actif} init={charge.preset} />
        </ContexteConstantes.Provider>
        {guide && <PanneauExperiences module={actif} onCharger={charger} />}
        {guide && <PanneauQuestions module={actif} />}
      </div>
    </CadreLabo>
  );
}
