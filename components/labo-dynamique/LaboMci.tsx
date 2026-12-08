"use client";

import { useState } from "react";
import { IconArrowsExchange, IconBallBasketball, IconCar, IconElevator, IconRotate360, IconScale, IconTargetArrow, IconTriangle } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { kmhVersMs } from "@/lib/dynamiqueApplications";
import { Pastille } from "@/components/labo-genetique/ui";
import { NavigationLabo, type TuileLabo } from "./experience";
import MonteCharge from "./MonteCharge";
import AscenseurExp from "./AscenseurExp";
import PlanFrottement from "./PlanFrottement";
import VirageExp from "./VirageExp";
import PouliesExp from "./PouliesExp";
import PenduleExp from "./PenduleExp";
import SphereMci from "./SphereMci";
import CentreInertieExp from "./CentreInertieExp";
import QuantiteMouvement from "./QuantiteMouvement";

/** Les huit simulations de la leçon « Mouvement du centre d'inertie d'un solide » (Terminale C). */
export const ONGLETS_MCI = ["monte-charge", "plan", "virage", "atwood", "pendule", "sphere", "centre-inertie", "quantite-mouvement"] as const;
export type OngletMci = (typeof ONGLETS_MCI)[number];
export const estOngletMci = (o: string): o is OngletMci => (ONGLETS_MCI as readonly string[]).includes(o);

const T = 26;
const TUILES: TuileLabo[] = [
  { id: "monte-charge", libelle: "Monte-charge", icone: <IconElevator size={T} className="text-emerald-600" /> },
  { id: "plan", libelle: "Plan incliné", icone: <IconTriangle size={T} className="text-sky-600" /> },
  { id: "virage", libelle: "Virage", icone: <IconCar size={T} className="text-orange-600" /> },
  { id: "atwood", libelle: "Atwood", icone: <IconScale size={T} className="text-violet-600" /> },
  { id: "pendule", libelle: "Pendule conique", icone: <IconRotate360 size={T} className="text-cyan-600" /> },
  { id: "sphere", libelle: "Sphère", icone: <IconBallBasketball size={T} className="text-rose-600" /> },
  { id: "centre-inertie", libelle: "Centre d'inertie", icone: <IconTargetArrow size={T} className="text-emerald-700" /> },
  { id: "quantite-mouvement", libelle: "Quantité de mouvement", icone: <IconArrowsExchange size={T} className="text-teal-600" /> },
];

function MonteChargeDouble() {
  const [vue, setVue] = useState<"constante" | "phases">("constante");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Modèle du monte-charge" className="flex flex-wrap gap-2">
        <Pastille actif={vue === "constante"} onClick={() => setVue("constante")}>Accélération constante</Pastille>
        <Pastille actif={vue === "phases"} onClick={() => setVue("phases")}>Trois phases</Pastille>
      </div>
      {vue === "constante" ? <MonteCharge initial={{ m: 500, g: 10, a: 2, v0: 0, hauteur: 20 }} /> : <AscenseurExp />}
    </div>
  );
}

function Simulation({ id }: { id: OngletMci }) {
  switch (id) {
    case "monte-charge":
      return <MonteChargeDouble />;
    case "plan":
      return <PlanFrottement initial={{ m: 5, alpha: 30, g: 10, mus: 0.3, muk: 0.2, v0: 0, L: 10, x0: 0 }} />;
    case "virage":
      return <VirageExp initial={{ m: 1200, v: kmhVersMs(72), R: 80, mu: 0.6, g: 10 }} />;
    case "atwood":
      return <PouliesExp configuration="atwood" initialAtwood={{ m1: 3, m2: 7, g: 10, course: 2 }} />;
    case "pendule":
      return <PenduleExp initial={{ m: 0.5, L: 2, alpha: 60, g: 10 }} />;
    case "sphere":
      return <SphereMci />;
    case "centre-inertie":
      return <CentreInertieExp />;
    default:
      return <QuantiteMouvement initial={{ mode: "collision", m1: 2, m2: 4, v1: 7, v2: -2, e: 0, E: 0, ecart: 6 }} plage={{ v: 10, ecart: 10 }} />;
  }
}

export default function LaboMci({ onglet = "monte-charge" }: { onglet?: OngletMci }) {
  const [actif, setActif] = useState<OngletMci>(onglet);
  return (
    <CadreLabo icone={<IconScale size={24} />} titre="Laboratoire de mécanique" sousTitre="Mouvement du centre d'inertie d'un solide : prévois, expérimente, vérifie">
      <NavigationLabo tuiles={TUILES} actif={actif} onChoisir={(id) => setActif(id as OngletMci)} prefixe="mci" etiquette="Simulations du laboratoire de mécanique" />
      <div role="tabpanel" id={`mci-panneau-${actif}`} aria-labelledby={`mci-onglet-${actif}`} className="min-w-0">
        <Simulation key={actif} id={actif} />
      </div>
    </CadreLabo>
  );
}
