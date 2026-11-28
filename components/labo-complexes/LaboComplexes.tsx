"use client";
import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconNumber } from "@tabler/icons-react";

import { useState } from "react";
import { IconAxisX, IconCalculator, IconMathFunction, IconRotateClockwise2, IconHexagon, IconVectorTriangle } from "@tabler/icons-react";

import { ONGLETS_COMPLEXES, type LaboComplexesData, type OngletComplexes } from "@/lib/laboComplexes";
import { Onglets, type OngletDef } from "./ui";
import SimPlan from "./SimPlan";
import SimCalculs from "./SimCalculs";
import SimFormes from "./SimFormes";
import SimRotations from "./SimRotations";
import SimRacines from "./SimRacines";
import SimGeometrie from "./SimGeometrie";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletComplexes }> = [
  { id: "plan", libelle: "Plan complexe", icone: <IconAxisX size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "calculs", libelle: "Calculs", icone: <IconCalculator size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "formes", libelle: "Trois formes", icone: <IconMathFunction size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "rotations", libelle: "Rotations", icone: <IconRotateClockwise2 size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "racines", libelle: "Racines", icone: <IconHexagon size={TAILLE} aria-hidden="true" className="text-teal-600" /> },
  { id: "geometrie", libelle: "Géométrie", icone: <IconVectorTriangle size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

function Panneau({ id, exemple }: { id: string; exemple?: string }) {
  switch (id) {
    case "plan":
      return <SimPlan exemple={exemple} />;
    case "calculs":
      return <SimCalculs exemple={exemple} />;
    case "formes":
      return <SimFormes exemple={exemple} />;
    case "rotations":
      return <SimRotations exemple={exemple} />;
    case "racines":
      return <SimRacines exemple={exemple} />;
    default:
      return <SimGeometrie exemple={exemple} />;
  }
}

/**
 * Laboratoire des nombres complexes : six simulations (calculs locaux, sans IA ni réseau). Menu latéral sur grand écran,
 * onglets défilants sinon. `data.onglets` limite et ordonne les simulations ; `data.exemple` prérègle celle de l'ouverture.
 */
export default function LaboComplexes({ data }: { data: LaboComplexesData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  const liste = data.onglets ?? ONGLETS_COMPLEXES;
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <CadreLabo icone={<IconNumber size={24} />} titre="Laboratoire des nombres complexes">
      {onglets.length > 1 && (<Onglets onglets={onglets} actif={actif} onChoisir={setActif} prefixe="complexes" etiquette="Simulations du laboratoire" />)}
      <div role="tabpanel" id={`complexes-panneau-${actif}`} aria-labelledby={`complexes-onglet-${actif}`} className="min-w-0">
          <Panneau key={actif} id={actif} exemple={exemple} />
        </div>
    </CadreLabo>
  );
}
