"use client";
import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconInfinity } from "@tabler/icons-react";

import { Component, useState, type ReactNode } from "react";
import { IconChartDots, IconChartLine, IconTarget, IconTrendingUp } from "@tabler/icons-react";

import { ONGLETS_CONVERGENCE, type LaboConvergenceData, type OngletConvergence } from "@/lib/laboConvergence";
import { Onglets, type OngletDef } from "@/components/labo-complexes/ui";
import SimExplorer from "./SimExplorer";
import SimLimite from "./SimLimite";
import SimOscillations from "./SimOscillations";
import SimMonotone from "./SimMonotone";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletConvergence }> = [
  { id: "explorer", libelle: "Explorer", icone: <IconChartDots size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "limite", libelle: "Limite et précision", icone: <IconTarget size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "oscillations", libelle: "Oscillations", icone: <IconChartLine size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
  { id: "monotone", libelle: "Convergence monotone", icone: <IconTrendingUp size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
];

function Panneau({ id, exemple }: { id: OngletConvergence; exemple?: string }) {
  switch (id) {
    case "explorer":
      return <SimExplorer exemple={exemple} />;
    case "limite":
      return <SimLimite exemple={exemple} />;
    case "oscillations":
      return <SimOscillations />;
    default:
      return <SimMonotone />;
  }
}

/** Repli lisible : si une simulation échoue, la leçon reste affichable. */
export class GardeConvergence extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire de convergence n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Laboratoire de convergence des suites numériques : trois simulations (calculs locaux, sans IA ni réseau). */
export default function LaboConvergence({ data }: { data: LaboConvergenceData }) {
  const [actif, setActif] = useState<OngletConvergence>(data.onglet);
  const liste = data.onglets.length > 0 ? data.onglets : [...ONGLETS_CONVERGENCE];
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <CadreLabo icone={<IconInfinity size={24} />} titre="Laboratoire de convergence des suites numériques">
      {onglets.length > 1 && (<Onglets onglets={onglets} actif={actif} onChoisir={(id) => setActif(id as OngletConvergence)} prefixe="convergence" etiquette="Simulations du laboratoire de convergence" />)}
      <div role="tabpanel" id={`convergence-panneau-${actif}`} aria-labelledby={`convergence-onglet-${actif}`} className="min-w-0">
          <GardeConvergence key={actif}>
            <Panneau id={actif} exemple={exemple} />
          </GardeConvergence>
        </div>
    </CadreLabo>
  );
}
