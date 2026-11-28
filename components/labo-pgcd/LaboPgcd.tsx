"use client";

import { useState } from "react";
import { IconCircles, IconClockHour4, IconDivide, IconEqual, IconKey, IconPuzzle } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconCalculator } from "@tabler/icons-react";
import type { LaboPgcdData, OngletLabo } from "@/lib/laboPgcd";
import { Onglets, type OngletDef } from "./ui";
import SimEuclide from "./SimEuclide";
import SimFacteurs from "./SimFacteurs";
import SimBezout from "./SimBezout";
import SimGauss from "./SimGauss";
import SimEquations from "./SimEquations";
import SimModuloP from "./SimModuloP";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletLabo }> = [
  { id: "euclide", libelle: "Euclide", icone: <IconDivide size={TAILLE} aria-hidden="true" /> },
  { id: "facteurs", libelle: "PGCD & PPCM", icone: <IconCircles size={TAILLE} aria-hidden="true" /> },
  { id: "bezout", libelle: "Bézout", icone: <IconKey size={TAILLE} aria-hidden="true" /> },
  { id: "gauss", libelle: "Gauss", icone: <IconPuzzle size={TAILLE} aria-hidden="true" /> },
  { id: "equations", libelle: "Équations", icone: <IconEqual size={TAILLE} aria-hidden="true" /> },
  { id: "modulo", libelle: "Modulo p", icone: <IconClockHour4 size={TAILLE} aria-hidden="true" /> },
];

function Panneau({ id }: { id: string }) {
  switch (id) {
    case "euclide":
      return <SimEuclide />;
    case "facteurs":
      return <SimFacteurs />;
    case "bezout":
      return <SimBezout />;
    case "gauss":
      return <SimGauss />;
    case "equations":
      return <SimEquations />;
    default:
      return <SimModuloP />;
  }
}

/** Laboratoire PGCD & PPCM : six simulations accessibles par onglets (calculs exacts, locaux, sans IA ni réseau). */
export default function LaboPgcd({ data }: { data: LaboPgcdData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  return (
    <CadreLabo icone={<IconCalculator size={24} />} titre="Laboratoire PGCD &amp; PPCM">
      <Onglets onglets={ONGLETS} actif={actif} onChoisir={setActif} prefixe="labo" etiquette="Simulations du laboratoire" />
      <div role="tabpanel" id={`labo-panneau-${actif}`} aria-labelledby={`labo-onglet-${actif}`} className="min-w-0">
        <Panneau id={actif} />
      </div>
    </CadreLabo>
  );
}
