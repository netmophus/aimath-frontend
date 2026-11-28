"use client";

import { Component, useRef, useState, type ReactNode } from "react";
import { IconArrowsMaximize, IconArrowsMinimize, IconCompass, IconStack2, IconTarget, IconTransform } from "@tabler/icons-react";

import { ONGLETS_SIMILITUDES, type LaboSimilitudesData, type OngletSimilitudes } from "@/lib/laboSimilitudes";
import { usePleinEcran } from "@/lib/usePleinEcran";
import { Onglets, type OngletDef } from "@/components/labo-complexes/ui";
import SimExplorer from "./SimExplorer";
import SimTransformations from "./SimTransformations";
import SimDeterminer from "./SimDeterminer";
import SimComposition from "./SimComposition";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletSimilitudes }> = [
  { id: "explorer", libelle: "Explorer", icone: <IconCompass size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "transformations", libelle: "Transformations", icone: <IconTransform size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "determiner", libelle: "Déterminer", icone: <IconTarget size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "composition", libelle: "Composition", icone: <IconStack2 size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

function Panneau({ id, exemple }: { id: OngletSimilitudes; exemple?: string }) {
  switch (id) {
    case "explorer":
      return <SimExplorer exemple={exemple} />;
    case "transformations":
      return <SimTransformations exemple={exemple} />;
    case "determiner":
      return <SimDeterminer exemple={exemple} />;
    default:
      return <SimComposition exemple={exemple} />;
  }
}

/** Repli lisible : si une simulation échoue, la leçon reste affichable (le reste de la page n'est pas emporté). */
export class GardeSimilitudes extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  render() {
    if (this.state.erreur) {
      return (
        <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="font-semibold text-amber-800">Le laboratoire des similitudes n&apos;est pas disponible pour le moment</p>
          <p className="mt-1 text-amber-700">Recharge la page ; si le problème persiste, signale-le à l&apos;enseignant.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Laboratoire des similitudes planes directes : quatre simulations (calculs locaux, sans IA ni réseau). Menu latéral sur
 * grand écran, onglets défilants sinon. `data.onglets` limite et ordonne les simulations ; `data.exemple` prérègle celle
 * de l'ouverture. Même cadre que le laboratoire des nombres complexes (plein écran, onglets accessibles au clavier).
 */
export default function LaboSimilitudes({ data }: { data: LaboSimilitudesData }) {
  const [actif, setActif] = useState<OngletSimilitudes>(data.onglet);
  const conteneur = useRef<HTMLDivElement>(null);
  const pe = usePleinEcran(conteneur);
  const liste = data.onglets.length > 0 ? data.onglets : [...ONGLETS_SIMILITUDES];
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <div
      ref={conteneur}
      className={`my-4 flex min-w-0 flex-col gap-4 rounded-2xl border border-fh-sable bg-gradient-to-b from-fh-accent/60 to-white p-3 sm:p-5 ${pe.actif ? "my-0 overflow-auto rounded-none bg-white" : ""}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xl font-extrabold text-fh-bleu">Laboratoire des similitudes planes directes</h3>
          <p className="text-sm text-fh-ardoise">Observe, manipule et comprends</p>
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
            {/* w-0 min-w-full : la bande défilante ne dicte jamais la largeur de la page (elle défile dans sa boîte). */}
            <div className="w-0 min-w-full overflow-x-auto pb-1 lg:w-auto lg:overflow-visible lg:pb-0">
              <Onglets
                onglets={onglets}
                actif={actif}
                onChoisir={(id) => setActif(id as OngletSimilitudes)}
                prefixe="similitudes"
                etiquette="Simulations du laboratoire des similitudes"
                grille="w-max grid-flow-col auto-cols-[7.5rem] lg:w-auto lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-1"
              />
            </div>
          </div>
        )}
        <div role="tabpanel" id={`similitudes-panneau-${actif}`} aria-labelledby={`similitudes-onglet-${actif}`} className="min-w-0 flex-1">
          <GardeSimilitudes key={actif}>
            <Panneau id={actif} exemple={exemple} />
          </GardeSimilitudes>
        </div>
      </div>
    </div>
  );
}
