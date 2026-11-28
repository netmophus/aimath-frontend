"use client";

import { useState } from "react";
import { IconArrowsExchange, IconBolt, IconFlask2, IconGauge, IconPlusMinus, IconSalt } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { OngletChimieEau } from "@/lib/laboChimieEau";
import type { Temperature } from "@/lib/chimieEau";
import { Onglets, type OngletDef } from "./ui";
import Dissolution from "./Dissolution";
import Ionisation from "./Ionisation";
import Electroneutralite from "./Electroneutralite";
import Autoprotolyse from "./Autoprotolyse";
import PHConcentrations from "./PHConcentrations";
import PHMetre from "./PHMetre";

const TAILLE = 30;
const ONGLETS: Array<OngletDef & { id: OngletChimieEau }> = [
  { id: "dissolution", libelle: "Dissolution", icone: <IconSalt size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "ionisation", libelle: "Ionisation", icone: <IconBolt size={TAILLE} aria-hidden="true" className="text-amber-600" /> },
  { id: "charges", libelle: "Charges", icone: <IconPlusMinus size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "autoprotolyse", libelle: "Autoprotolyse", icone: <IconArrowsExchange size={TAILLE} aria-hidden="true" className="text-cyan-600" /> },
  { id: "ph", libelle: "pH", icone: <IconFlask2 size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "ph-metre", libelle: "pH-mètre", icone: <IconGauge size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

export function SimulationChimieEau({ id, temperature = 25 }: { id: OngletChimieEau; temperature?: Temperature }) {
  switch (id) {
    case "dissolution":
      return <Dissolution />;
    case "ionisation":
      return <Ionisation />;
    case "charges":
      return <Electroneutralite />;
    case "autoprotolyse":
      return <Autoprotolyse initial={{ T: temperature }} />;
    case "ph":
      return <PHConcentrations initial={{ pH: 3, T: temperature }} />;
    default:
      return <PHMetre />;
  }
}

/** Laboratoire de chimie de l'eau : six onglets (dissolution, ionisation, charges, autoprotolyse, pH, pH-mètre). Un seul onglet est monté à la fois. */
export default function LaboChimieEau({ onglet = "dissolution", temperature = 25 }: { onglet?: OngletChimieEau; temperature?: Temperature }) {
  const [actif, setActif] = useState<OngletChimieEau>(onglet);
  return (
    <CadreLabo icone={<IconFlask2 size={24} />} titre="Laboratoire de chimie de l&apos;eau">
      <Onglets onglets={ONGLETS} actif={actif} onChoisir={(id) => setActif(id as OngletChimieEau)} prefixe="chimie-eau" etiquette="Simulations du laboratoire de chimie de l'eau" />
      <div role="tabpanel" id={`chimie-eau-panneau-${actif}`} aria-labelledby={`chimie-eau-onglet-${actif}`} className="min-w-0">
          <SimulationChimieEau key={actif} id={actif} temperature={temperature} />
        </div>
    </CadreLabo>
  );
}
