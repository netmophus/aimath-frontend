"use client";

import { useState, type ReactNode } from "react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { IconArrowsExchange, IconBallBasketball, IconBolt, IconCar, IconElevator, IconRotate360, IconScale, IconTriangle, IconWeight } from "@tabler/icons-react";

import { estOngletSolide, type InitialApplications, type InitialSolide, type OngletDynamique, type OngletSolide } from "@/lib/laboDynamique";
import type { ParamsAtwood, ParamsMonteCharge, ParamsPendule, ParamsPlan, ParamsSphere, ParamsVirage } from "@/lib/dynamique";
import { Onglets, type OngletDef } from "./ui";
import PlanIncline from "./PlanIncline";
import MachineAtwood from "./MachineAtwood";
import PenduleConique from "./PenduleConique";
import MonteCharge from "./MonteCharge";
import VehiculeVirage from "./VehiculeVirage";
import SolideSphere from "./SolideSphere";
import ForceMasse from "./ForceMasse";
import PlanFrottement from "./PlanFrottement";
import QuantiteMouvement from "./QuantiteMouvement";
import TranslationRotation from "./TranslationRotation";
import AscenseurExp from "./AscenseurExp";
import PouliesExp from "./PouliesExp";
import VirageExp from "./VirageExp";
import PenduleExp from "./PenduleExp";
import SphereExp from "./SphereExp";
import EnergieExp from "./EnergieExp";
import { NavigationLabo, type TuileLabo } from "./experience";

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
export interface InitialDynamique extends InitialSolide {
  plan?: ParamsPlan;
  atwood?: ParamsAtwood;
  pendule?: ParamsPendule;
  "monte-charge"?: ParamsMonteCharge;
  virage?: ParamsVirage;
  sphere?: ParamsSphere;
}

/**
 * `enrichi` : expériences d'application de la phase 2 (ascenseur, poulies, virage, pendule conique à deux vues).
 * Sans lui, les simulations historiques gardent exactement leur comportement d'origine.
 */
export function Simulation({ id, initial, enrichi = false, initialApp }: { id: OngletDynamique | OngletSolide; initial?: InitialDynamique; enrichi?: boolean; initialApp?: InitialApplications }) {
  if (enrichi) {
    switch (id) {
      case "monte-charge":
        return <AscenseurExp initial={initialApp?.ascenseur} />;
      case "atwood":
        return <PouliesExp configuration={initialApp?.poulies} initialAtwood={initialApp?.["atwood-app"]} initialChariot={initialApp?.chariot} />;
      case "virage":
        return <VirageExp initial={initialApp?.["virage-app"]} />;
      case "pendule":
        return <PenduleExp initial={initialApp?.["pendule-app"]} />;
      case "sphere":
        return <SphereExp initial={initialApp?.["sphere-app"]} />;
      default:
        break;
    }
  }
  switch (id) {
    case "force-masse":
      return <ForceMasse initial={initial?.["force-masse"]} />;
    case "plan-frottement":
      return <PlanFrottement initial={initial?.["plan-frottement"]} />;
    case "quantite-mouvement":
      return <QuantiteMouvement initial={initial?.["quantite-mouvement"]} />;
    case "energie-cinetique":
      return <EnergieExp initial={initial?.["energie-cinetique"]} />;
    case "solide-rigide":
      return <TranslationRotation initial={initial?.["solide-rigide"]} initialRegle={initial?.["solide-regle"]} modeInitial={initial?.["solide-regle"] ? "regle" : "points"} />;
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

const T = 26;
/** Navigation du laboratoire de Terminale D : quatre expériences « solide » puis les expériences d'application déjà disponibles. */
const TUILES_D: TuileLabo[] = [
  { id: "force-masse", libelle: "Force & masse", icone: <IconWeight size={T} className="text-sky-600" /> },
  { id: "plan-frottement", libelle: "Plan incliné", alias: ["plan"], icone: <IconTriangle size={T} className="text-sky-600" /> },
  { id: "quantite-mouvement", libelle: "Collisions", icone: <IconArrowsExchange size={T} className="text-teal-600" /> },
  { id: "solide-rigide", libelle: "Solide rigide", icone: <IconRotate360 size={T} className="text-indigo-600" /> },
  { id: "monte-charge", libelle: "Ascenseur", icone: <IconElevator size={T} className="text-emerald-600" /> },
  { id: "atwood", libelle: "Poulies", icone: <IconScale size={T} className="text-violet-600" /> },
  { id: "virage", libelle: "Virage", icone: <IconCar size={T} className="text-orange-600" /> },
  { id: "pendule", libelle: "Pendule", icone: <IconRotate360 size={T} className="text-cyan-600" /> },
  { id: "sphere", libelle: "Sphère", icone: <IconBallBasketball size={T} className="text-rose-600" /> },
  { id: "energie-cinetique", libelle: "Énergie cinétique", icone: <IconBolt size={T} className="text-amber-600" /> },
];

/** Laboratoire complet. Onglet de départ « solide » : navigation étendue (Terminale D) ; sinon les six onglets d'origine (Terminale C). */
export default function LaboDynamique({ onglet = "plan", initial, enrichi = false, initialApp }: { onglet?: OngletDynamique | OngletSolide; initial?: InitialDynamique; enrichi?: boolean; initialApp?: InitialApplications }) {
  const [actif, setActif] = useState<OngletDynamique | OngletSolide>(onglet);
  // Navigation étendue (Terminale D) : onglet « solide » ou application enrichie demandée explicitement ; les applications y sont enrichies.
  if (estOngletSolide(onglet) || enrichi) {
    return (
      <Entete
        sous="Expérimente, mesure et comprends"
        enfants={
          <>
            <NavigationLabo tuiles={TUILES_D} actif={actif} onChoisir={(id) => setActif(id as OngletDynamique | OngletSolide)} prefixe="dynamique" etiquette="Expériences du laboratoire de dynamique" />
            <div role="tabpanel" id={`dynamique-panneau-${actif}`} aria-labelledby={`dynamique-onglet-${actif}`} className="min-w-0">
              <Simulation id={actif} initial={initial} enrichi initialApp={actif === onglet ? initialApp : undefined} />
            </div>
          </>
        }
      />
    );
  }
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
