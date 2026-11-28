"use client";

import { useState } from "react";
import { IconChartDots, IconCircleCheck, IconCube, IconMathSymbols, IconSquareRoot2, IconVariable } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboEquationsData, OngletEquations } from "@/lib/laboEquations";
import { Onglets, type OngletDef } from "./ui";
import Discriminant from "./Discriminant";
import RacinesCarrees from "./RacinesCarrees";
import Resolution from "./Resolution";
import TroisiemeDegre from "./TroisiemeDegre";
import Verification from "./Verification";

const TAILLE = 30;
const ONGLETS: Array<OngletDef & { id: OngletEquations }> = [
  { id: "discriminant", libelle: "Discriminant", icone: <IconChartDots size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "racines", libelle: "Racines carrées", icone: <IconSquareRoot2 size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "resolution", libelle: "Résolution", icone: <IconVariable size={TAILLE} aria-hidden="true" className="text-cyan-600" /> },
  { id: "troisieme-degre", libelle: "Troisième degré", icone: <IconCube size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "verification", libelle: "Vérification", icone: <IconCircleCheck size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
];

function Panneau({ id }: { id: string }) {
  switch (id) {
    case "discriminant":
      return <Discriminant />;
    case "racines":
      return <RacinesCarrees />;
    case "resolution":
      return <Resolution />;
    case "troisieme-degre":
      return <TroisiemeDegre />;
    default:
      return <Verification />;
  }
}

/**
 * Laboratoire « Équations complexes » (Terminale C) : cinq simulations, calculs locaux sans IA ni réseau.
 * Bandeau bleu profond, onglets à grandes icônes (défilants sur téléphone), deux colonnes sur ordinateur dans chaque onglet.
 * Complète (ne remplace pas) les laboratoires « Nombres complexes » et « Moivre, Euler et racines n-ièmes ».
 */
export default function LaboEquations({ data }: { data: LaboEquationsData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  return (
    <CadreLabo icone={<IconMathSymbols size={24} />} titre="Équations complexes">
      <Onglets onglets={ONGLETS} actif={actif} onChoisir={setActif} prefixe="equations" etiquette="Simulations du laboratoire Équations complexes" />
      <div role="tabpanel" id={`equations-panneau-${actif}`} aria-labelledby={`equations-onglet-${actif}`} className="min-w-0">
          <Panneau id={actif} />
        </div>
    </CadreLabo>
  );
}
