"use client";

import { Component, useRef, useState, type ReactNode } from "react";
import { IconAlignLeft, IconArrowsMaximize, IconArrowsMinimize, IconChartLine, IconEqual, IconInfinity, IconMathFunction } from "@tabler/icons-react";

import { ONGLETS_LOGARITHME, type LaboLogarithmeData, type OngletLogarithme } from "@/lib/laboLogarithme";
import { usePleinEcran } from "@/lib/usePleinEcran";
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
  const conteneur = useRef<HTMLDivElement>(null);
  const pe = usePleinEcran(conteneur);
  const liste = data.onglets.length > 0 ? data.onglets : [...ONGLETS_LOGARITHME];
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <div
      ref={conteneur}
      className={`my-4 flex min-w-0 flex-col gap-4 rounded-2xl border border-fh-sable bg-gradient-to-b from-fh-accent/60 to-white p-3 sm:p-5 ${pe.actif ? "my-0 overflow-auto rounded-none bg-white" : ""}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xl font-extrabold text-fh-bleu">Laboratoire du logarithme népérien</h3>
          <p className="text-sm text-fh-ardoise">Explore la fonction ln : observe, conjecture et démontre</p>
        </div>
        {pe.disponible && (
          <button
            type="button"
            onClick={pe.basculer}
            aria-pressed={pe.actif}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-fh-sable bg-white px-4 py-1.5 text-xs font-semibold text-fh-bleu transition hover:bg-fh-accent focus-visible:outline-2 focus-visible:outline-fh-bleu-vif"
          >
            {pe.actif ? <IconArrowsMinimize size={16} aria-hidden="true" /> : <IconArrowsMaximize size={16} aria-hidden="true" />}
            {pe.actif ? "Quitter le plein écran" : "Plein écran"}
          </button>
        )}
      </header>
      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start">
        {onglets.length > 1 && (
          <div className="min-w-0 lg:w-52 lg:shrink-0">
            <div className="w-0 min-w-full overflow-x-auto pb-1 lg:w-auto lg:overflow-visible lg:pb-0">
              <Onglets
                onglets={onglets}
                actif={actif}
                onChoisir={(id) => setActif(id as OngletLogarithme)}
                prefixe="logarithme"
                etiquette="Simulations du laboratoire du logarithme"
                grille="w-max grid-flow-col auto-cols-[7rem] lg:w-auto lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-1"
              />
            </div>
          </div>
        )}
        <div role="tabpanel" id={`logarithme-panneau-${actif}`} aria-labelledby={`logarithme-onglet-${actif}`} className="min-w-0 flex-1">
          <GardeLogarithme key={actif}>
            <Panneau id={actif} exemple={exemple} />
          </GardeLogarithme>
        </div>
      </div>
    </div>
  );
}
