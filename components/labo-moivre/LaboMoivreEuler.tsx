"use client";

import { useState } from "react";
import { IconAtom, IconHexagon, IconMathFunction, IconRotate360, IconSum, IconVectorTriangle, IconWaveSine } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboMoivreData, OngletMoivre } from "@/lib/laboMoivre";
import { Onglets, type OngletDef } from "./ui";
import Moivre from "./Moivre";
import Euler from "./Euler";
import Linearisation from "./Linearisation";
import AnglesMultiples from "./AnglesMultiples";
import Racines from "./Racines";
import Geometrie from "./Geometrie";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletMoivre }> = [
  { id: "moivre", libelle: "Moivre", icone: <IconRotate360 size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "euler", libelle: "Euler", icone: <IconWaveSine size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "linearisation", libelle: "Linéariser", icone: <IconSum size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "angles", libelle: "Angles multiples", icone: <IconMathFunction size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "racines", libelle: "Racines", icone: <IconHexagon size={TAILLE} aria-hidden="true" className="text-teal-600" /> },
  { id: "geometrie", libelle: "Géométrie", icone: <IconVectorTriangle size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

function Panneau({ id }: { id: string }) {
  switch (id) {
    case "moivre":
      return <Moivre />;
    case "euler":
      return <Euler />;
    case "linearisation":
      return <Linearisation />;
    case "angles":
      return <AnglesMultiples />;
    case "racines":
      return <Racines />;
    default:
      return <Geometrie />;
  }
}

/**
 * Laboratoire « Formule de Moivre, formules d'Euler et racines n-ièmes » (Terminale C) : six simulations, calculs locaux
 * sans IA ni réseau. Menu latéral sur grand écran, onglets défilants sinon. Complète (ne remplace pas) le laboratoire des
 * nombres complexes.
 */
export default function LaboMoivreEuler({ data }: { data: LaboMoivreData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  return (
    <CadreLabo icone={<IconAtom size={24} />} titre="Laboratoire Moivre, Euler et racines n-ièmes">
      <Onglets onglets={ONGLETS} actif={actif} onChoisir={setActif} prefixe="moivre" etiquette="Simulations du laboratoire Moivre-Euler" />
      <div role="tabpanel" id={`moivre-panneau-${actif}`} aria-labelledby={`moivre-onglet-${actif}`} className="min-w-0">
          <Panneau id={actif} />
        </div>
    </CadreLabo>
  );
}
