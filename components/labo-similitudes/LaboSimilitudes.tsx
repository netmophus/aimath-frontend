"use client";
import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconVectorTriangle } from "@tabler/icons-react";

import { Component, useState, type ReactNode } from "react";
import { IconCompass, IconStack2, IconTarget, IconTransform } from "@tabler/icons-react";

import { ONGLETS_SIMILITUDES, type LaboSimilitudesData, type OngletSimilitudes } from "@/lib/laboSimilitudes";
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
  const liste = data.onglets.length > 0 ? data.onglets : [...ONGLETS_SIMILITUDES];
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <CadreLabo icone={<IconVectorTriangle size={24} />} titre="Laboratoire des similitudes planes directes">
      {onglets.length > 1 && (<Onglets onglets={onglets} actif={actif} onChoisir={(id) => setActif(id as OngletSimilitudes)} prefixe="similitudes" etiquette="Simulations du laboratoire des similitudes" />)}
      <div role="tabpanel" id={`similitudes-panneau-${actif}`} aria-labelledby={`similitudes-onglet-${actif}`} className="min-w-0">
          <GardeSimilitudes key={actif}>
            <Panneau id={actif} exemple={exemple} />
          </GardeSimilitudes>
        </div>
    </CadreLabo>
  );
}
