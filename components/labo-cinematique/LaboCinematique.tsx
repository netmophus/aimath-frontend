"use client";

import { useState } from "react";
import { IconArrowsMove, IconBrandSpeedtest, IconChartLine, IconCircleDashed, IconVectorBezierArc, IconVectorTriangle, IconCamera, IconMapPin2 } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboCinematiqueData, OngletCinematique } from "@/lib/laboCinematique";
import { Onglets, type OngletDef } from "./ui";
import Mru from "./Mru";
import Circulaire from "./Circulaire";
import Frenet from "./Frenet";
import Hodographe from "./Hodographe";
import Enregistrements from "./Enregistrements";
import Mruv from "./Mruv";
import Vecteurs from "./Vecteurs";
import Referentiels from "./Referentiels";

const TAILLE = 30;
const ONGLETS: Array<OngletDef & { id: OngletCinematique }> = [
  { id: "referentiels", libelle: "Référentiels", icone: <IconMapPin2 size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
  { id: "vecteurs", libelle: "Vecteurs", icone: <IconVectorTriangle size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "hodographe", libelle: "Hodographe", icone: <IconChartLine size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "frenet", libelle: "Frenet", icone: <IconVectorBezierArc size={TAILLE} aria-hidden="true" className="text-cyan-600" /> },
  { id: "mru", libelle: "MRU", icone: <IconArrowsMove size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "mruv", libelle: "MRUV", icone: <IconBrandSpeedtest size={TAILLE} aria-hidden="true" className="text-amber-600" /> },
  { id: "circulaire", libelle: "MCU", icone: <IconCircleDashed size={TAILLE} aria-hidden="true" className="text-indigo-600" /> },
  { id: "chronophoto", libelle: "Enregistrements", icone: <IconCamera size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
];

function Panneau({ id }: { id: string }) {
  switch (id) {
    case "mru":
      return <Mru />;
    case "vecteurs":
      return <Vecteurs />;
    case "mruv":
      return <Mruv />;
    case "circulaire":
      return <Circulaire />;
    case "frenet":
      return <Frenet />;
    case "hodographe":
      return <Hodographe />;
    case "chronophoto":
      return <Enregistrements />;
    default:
      return <Referentiels />;
  }
}

/**
 * Laboratoire de cinématique (Terminale C) : huit simulations, calculs locaux sans IA ni réseau. Même structure que le
 * Laboratoire Équations complexes (bandeau bleu profond, onglets à grandes icônes défilants sur téléphone). Il complète les
 * blocs ```mouvement, ```circulaire et ```courbe existants sans les remplacer.
 */
export default function LaboCinematique({ data }: { data: LaboCinematiqueData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  return (
    <CadreLabo icone={<IconArrowsMove size={24} />} titre="Laboratoire de cinématique">
      <Onglets onglets={ONGLETS} actif={actif} onChoisir={setActif} prefixe="cinematique" etiquette="Simulations du laboratoire de cinématique" />
      <div role="tabpanel" id={`cinematique-panneau-${actif}`} aria-labelledby={`cinematique-onglet-${actif}`} className="min-w-0">
          <Panneau id={actif} />
        </div>
    </CadreLabo>
  );
}
