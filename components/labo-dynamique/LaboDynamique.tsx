"use client";

import { useState, type ReactNode } from "react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconBallBasketball, IconCar, IconElevator, IconRotate360, IconScale, IconTriangle } from "@tabler/icons-react";

import type { OngletDynamique } from "@/lib/laboDynamique";
import type { ParamsAtwood, ParamsMonteCharge, ParamsPendule, ParamsPlan, ParamsSphere, ParamsVirage } from "@/lib/dynamique";
import { Onglets, type OngletDef } from "./ui";
import PlanIncline from "./PlanIncline";
import MachineAtwood from "./MachineAtwood";
import PenduleConique from "./PenduleConique";
import MonteCharge from "./MonteCharge";
import VehiculeVirage from "./VehiculeVirage";
import SolideSphere from "./SolideSphere";

const TAILLE = 30;
const ONGLETS: Array<OngletDef & { id: OngletDynamique }> = [
  { id: "plan", libelle: "Plan incliné", icone: <IconTriangle size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "atwood", libelle: "Atwood", icone: <IconScale size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "pendule", libelle: "Pendule", icone: <IconRotate360 size={TAILLE} aria-hidden="true" className="text-cyan-600" /> },
  { id: "monte-charge", libelle: "Monte-charge", icone: <IconElevator size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "virage", libelle: "Virage", icone: <IconCar size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "sphere", libelle: "Sphère", icone: <IconBallBasketball size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

/** Paramètres initiaux facultatifs par simulation (fournis par les blocs Markdown dédiés). */
export interface InitialDynamique {
  plan?: ParamsPlan;
  atwood?: ParamsAtwood;
  pendule?: ParamsPendule;
  "monte-charge"?: ParamsMonteCharge;
  virage?: ParamsVirage;
  sphere?: ParamsSphere;
}

export function Simulation({ id, initial }: { id: OngletDynamique; initial?: InitialDynamique }) {
  switch (id) {
    case "plan":
      return <PlanIncline initial={initial?.plan} />;
    case "atwood":
      return <MachineAtwood initial={initial?.atwood} />;
    case "pendule":
      return <PenduleConique initial={initial?.pendule} />;
    case "monte-charge":
      return <MonteCharge initial={initial?.["monte-charge"]} />;
    case "virage":
      return <VehiculeVirage initial={initial?.virage} />;
    default:
      return <SolideSphere initial={initial?.sphere} />;
  }
}

const TITRES: Record<OngletDynamique, string> = {
  plan: "Plan incliné sans frottement",
  atwood: "Machine d'Atwood",
  pendule: "Pendule conique",
  "monte-charge": "Monte-charge",
  virage: "Véhicule dans un virage",
  sphere: "Solide glissant sur une sphère",
};

function Entete({ sous, enfants }: { sous: string; enfants: ReactNode }) {
  return (
    <CadreLabo icone={<IconScale size={24} />} titre="Laboratoire de dynamique" sousTitre={sous}>
      {enfants}
    </CadreLabo>
  );
}

/** Laboratoire complet : six onglets (théorème du centre d'inertie, Terminale C). */
export default function LaboDynamique({ onglet = "plan", initial }: { onglet?: OngletDynamique; initial?: InitialDynamique }) {
  const [actif, setActif] = useState<OngletDynamique>(onglet);
  return (
    <Entete
      sous="Observe, manipule et comprends"
      enfants={
        <>
          <Onglets
            onglets={ONGLETS}
            actif={actif}
            onChoisir={(id) => setActif(id as OngletDynamique)}
            prefixe="dynamique"
            etiquette="Simulations du laboratoire de dynamique"
          />
          <div role="tabpanel" id={`dynamique-panneau-${actif}`} aria-labelledby={`dynamique-onglet-${actif}`} className="min-w-0">
            <Simulation id={actif} initial={initial} />
          </div>
        </>
      }
    />
  );
}

/** Une seule simulation dans le cadre du laboratoire (blocs dédiés : machine-atwood, pendule-conique, …). */
export function LaboDynamiqueSimple({ onglet, initial }: { onglet: OngletDynamique; initial?: InitialDynamique }) {
  return <Entete sous={TITRES[onglet]} enfants={<Simulation id={onglet} initial={initial} />} />;
}
