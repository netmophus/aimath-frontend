"use client";
import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconSum } from "@tabler/icons-react";

import { Component, useState, type ReactNode } from "react";
import { IconChecklist, IconChartDots, IconStack3 } from "@tabler/icons-react";

import { ONGLETS_RECURRENCE, type LaboRecurrenceData, type OngletRecurrence } from "@/lib/laboRecurrence";
import { Onglets, type OngletDef } from "@/components/labo-complexes/ui";
import SimDominos from "./SimDominos";
import SimSuites from "./SimSuites";
import SimDemontrer from "./SimDemontrer";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletRecurrence }> = [
  { id: "dominos", libelle: "Dominos", icone: <IconStack3 size={TAILLE} aria-hidden="true" className="text-amber-600" /> },
  { id: "suites", libelle: "Suites numériques", icone: <IconChartDots size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "demontrer", libelle: "Démontrer", icone: <IconChecklist size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
];

function Panneau({ id, exemple }: { id: OngletRecurrence; exemple?: string }) {
  switch (id) {
    case "dominos":
      return <SimDominos exemple={exemple} />;
    case "suites":
      return <SimSuites exemple={exemple} />;
    default:
      return <SimDemontrer exemple={exemple} />;
  }
}

/** Repli lisible : si une simulation échoue, la leçon reste affichable. */
export class GardeRecurrence extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire de récurrence n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Laboratoire du raisonnement par récurrence : trois simulations (calculs locaux, sans IA ni réseau). */
export default function LaboRecurrence({ data }: { data: LaboRecurrenceData }) {
  const [actif, setActif] = useState<OngletRecurrence>(data.onglet);
  const liste = data.onglets.length > 0 ? data.onglets : [...ONGLETS_RECURRENCE];
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <CadreLabo icone={<IconSum size={24} />} titre="Laboratoire du raisonnement par récurrence">
      {onglets.length > 1 && (<Onglets onglets={onglets} actif={actif} onChoisir={(id) => setActif(id as OngletRecurrence)} prefixe="recurrence" etiquette="Simulations du laboratoire de récurrence" />)}
      <div role="tabpanel" id={`recurrence-panneau-${actif}`} aria-labelledby={`recurrence-onglet-${actif}`} className="min-w-0">
          <GardeRecurrence key={actif}>
            <Panneau id={actif} exemple={exemple} />
          </GardeRecurrence>
        </div>
    </CadreLabo>
  );
}
