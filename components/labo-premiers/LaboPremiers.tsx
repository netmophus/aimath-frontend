"use client";

import { useState } from "react";
import { IconClockHour4, IconDivide, IconGridDots, IconHierarchy2, IconSearch, IconSquare } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconNumbers } from "@tabler/icons-react";
import type { LaboPremiersData, OngletPremiers } from "@/lib/laboPremiers";
import { Onglets, type OngletDef } from "./ui";
import SimCrible from "./SimCrible";
import SimFacteurs from "./SimFacteurs";
import SimPrimalite from "./SimPrimalite";
import SimCarre from "./SimCarre";
import SimModulo from "./SimModulo";
import SimDiviseurs from "./SimDiviseurs";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletPremiers }> = [
  { id: "crible", libelle: "Crible", icone: <IconGridDots size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "facteurs", libelle: "Facteurs premiers", icone: <IconHierarchy2 size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "primalite", libelle: "Premier ou composé ?", icone: <IconSearch size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "carre", libelle: "Carré parfait", icone: <IconSquare size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "modulo", libelle: "Modulo p", icone: <IconClockHour4 size={TAILLE} aria-hidden="true" className="text-teal-600" /> },
  { id: "diviseurs", libelle: "Diviseurs", icone: <IconDivide size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

function Panneau({ id }: { id: string }) {
  switch (id) {
    case "crible":
      return <SimCrible />;
    case "facteurs":
      return <SimFacteurs />;
    case "primalite":
      return <SimPrimalite />;
    case "carre":
      return <SimCarre />;
    case "modulo":
      return <SimModulo />;
    default:
      return <SimDiviseurs />;
  }
}

/** Laboratoire des nombres premiers : six simulations (calculs exacts, locaux, sans IA ni réseau). Menu latéral sur grand écran, onglets défilants sinon. */
export default function LaboPremiers({ data }: { data: LaboPremiersData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  return (
    <CadreLabo icone={<IconNumbers size={24} />} titre="Laboratoire des nombres premiers">
      <Onglets onglets={ONGLETS} actif={actif} onChoisir={setActif} prefixe="premiers" etiquette="Simulations du laboratoire" />
      <div role="tabpanel" id={`premiers-panneau-${actif}`} aria-labelledby={`premiers-onglet-${actif}`} className="min-w-0">
          <Panneau id={actif} />
        </div>
    </CadreLabo>
  );
}
