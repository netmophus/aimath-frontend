"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, GitBranch, Microscope, Timer, UsersRound, Users } from "lucide-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { FICHES_SIMULATIONS, type DonneesGenetique, type SimulationGenetique, type VueGenetique } from "@/lib/laboGenetique";
import { Bouton } from "./ui";
import GeneticInformationLocalization from "./GeneticInformationLocalization";
import HumanCellCloning from "./HumanCellCloning";
import HumanGeneticTransmission from "./HumanGeneticTransmission";
import HumanTwinsExplorer from "./HumanTwinsExplorer";

const ICONES: Record<SimulationGenetique, ReactNode> = {
  transmission: <UsersRound size={22} aria-hidden="true" />,
  clone: <GitBranch size={22} aria-hidden="true" />,
  jumeaux: <Users size={22} aria-hidden="true" />,
  localisation: <Microscope size={22} aria-hidden="true" />,
};

function Accueil({ onChoisir }: { onChoisir: (s: SimulationGenetique) => void }) {
  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm text-[#102A66]">Choisis une simulation : manipule, observe, puis formule tes propres conclusions.</p>
      <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-1 gap-3 p-0 @md:grid-cols-2 @4xl:grid-cols-4">
        {FICHES_SIMULATIONS.map((f) => (
          <li key={f.id} style={{ listStyle: "none" }} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-[#c9d8f5] bg-white p-3 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.miniature} alt={f.alt} loading="lazy" className="h-32 w-full rounded-lg border border-[#e2e8f0] bg-[#F8FAFC] object-contain" />
            <h4 className="m-0 flex items-center gap-2 text-base font-extrabold text-[#102A66]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DBEAFE] text-[#2563EB]">{ICONES[f.id]}</span>
              {f.titreCourt}
            </h4>
            <p className="m-0 min-w-0 text-sm text-fh-ardoise">{f.description}</p>
            <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-[#102A66]/70">
              <Timer size={14} aria-hidden="true" />
              {f.duree}
            </p>
            <Bouton variante="plein" onClick={() => onChoisir(f.id)} label={`Explorer la simulation : ${f.titreCourt}`}>
              Explorer
            </Bouton>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Laboratoire de l'information génétique : accueil à quatre cartes, puis la simulation choisie (une seule est montée à la fois). */
export default function LaboGenetique({ simulation = "accueil", mode = null }: Partial<DonneesGenetique>) {
  const [vue, setVue] = useState<VueGenetique>(simulation);
  const retour = (
    <div>
      <Bouton onClick={() => setVue("accueil")} label="Retour aux quatre simulations">
        <ArrowLeft size={18} aria-hidden="true" />
        Retour aux simulations
      </Bouton>
    </div>
  );
  const m = vue === simulation ? mode : null;
  return (
    <CadreLabo icone={<Microscope size={24} />} titre="Le laboratoire de l'information génétique" sousTitre="Manipule, observe et conclus">
      {vue === "accueil" && <Accueil onChoisir={setVue} />}
      {vue === "transmission" && <HumanGeneticTransmission haut={retour} />}
      {vue === "clone" && <HumanCellCloning haut={retour} modeInitial={m === "peau" ? "peau" : "division"} />}
      {vue === "jumeaux" && <HumanTwinsExplorer haut={retour} modeInitial={m === "dizygotes" || m === "environnement" ? m : "monozygotes"} />}
      {vue === "localisation" && <GeneticInformationLocalization haut={retour} modeInitial={m === "hammerling" ? "hammerling" : "exploration"} />}
    </CadreLabo>
  );
}
