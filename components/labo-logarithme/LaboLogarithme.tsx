"use client";
import CadreLabo from "@/components/labo-commun/CadreLabo";

import { Component, useState, type ReactNode } from "react";
import { IconAlignLeft, IconChartLine, IconEqual, IconInfinity, IconMathFunction } from "@tabler/icons-react";

import { ONGLETS_LOGARITHME, type LaboLogarithmeData, type OngletLogarithme } from "@/lib/laboLogarithme";
import { Onglets, type OngletDef } from "@/components/labo-complexes/ui";
import SimExplorer from "./SimExplorer";
import SimProprietes from "./SimProprietes";
import SimLimites from "./SimLimites";
import SimDerivation from "./SimDerivation";
import SimEquations from "./SimEquations";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletLogarithme }> = [
  { id: "explorer", libelle: "Explorer", icone: <IconChartLine size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "proprietes", libelle: "Propriétés", icone: <IconAlignLeft size={TAILLE} aria-hidden="true" className="text-fuchsia-600" /> },
  { id: "limites", libelle: "Limites", icone: <IconInfinity size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "derivation", libelle: "Dérivation", icone: <IconMathFunction size={TAILLE} aria-hidden="true" className="text-amber-600" /> },
  { id: "equations", libelle: "Équations", icone: <IconEqual size={TAILLE} aria-hidden="true" className="text-indigo-600" /> },
];

function Panneau({ id, exemple }: { id: OngletLogarithme; exemple?: string }) {
  switch (id) {
    case "explorer":
      return <SimExplorer exemple={exemple} />;
    case "proprietes":
      return <SimProprietes exemple={exemple} />;
    case "limites":
      return <SimLimites exemple={exemple} />;
    case "derivation":
      return <SimDerivation exemple={exemple} />;
    default:
      return <SimEquations exemple={exemple} />;
  }
}

/** Repli lisible : si une simulation échoue, la leçon reste affichable. */
export class GardeLogarithme extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire du logarithme n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Laboratoire du logarithme népérien : cinq simulations (calculs locaux, sans IA ni réseau). */
export default function LaboLogarithme({ data }: { data: LaboLogarithmeData }) {
  const [actif, setActif] = useState<OngletLogarithme>(data.onglet);
  const liste = data.onglets.length > 0 ? data.onglets : [...ONGLETS_LOGARITHME];
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <CadreLabo icone={<IconChartLine size={24} />} titre="Laboratoire du logarithme népérien">
      {onglets.length > 1 && (<Onglets onglets={onglets} actif={actif} onChoisir={(id) => setActif(id as OngletLogarithme)} prefixe="logarithme" etiquette="Simulations du laboratoire du logarithme" />)}
      <div role="tabpanel" id={`logarithme-panneau-${actif}`} aria-labelledby={`logarithme-onglet-${actif}`} className="min-w-0">
          <GardeLogarithme key={actif}>
            <Panneau id={actif} exemple={exemple} />
          </GardeLogarithme>
        </div>
    </CadreLabo>
  );
}
