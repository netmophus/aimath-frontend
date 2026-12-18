"use client";

import { useState, type ReactNode } from "react";
import { IconArrowsHorizontal, IconArrowsVertical, IconBolt, IconChartHistogram, IconLink, IconRuler, IconTarget, IconWaveSine, IconWaveSquare } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { NavigationLabo, type TuileLabo } from "@/components/labo-dynamique/experience";
import type { DonneesOscillateurs, OngletOscillateurs } from "@/lib/laboOscillateurs";
import Hooke from "./Hooke";
import Horizontal from "./Horizontal";
import Vertical from "./Vertical";
import ConditionsInitiales from "./ConditionsInitiales";
import Cinematique from "./Cinematique";
import Energie from "./Energie";
import Associations from "./Associations";
import Amortissement from "./Amortissement";

const T = 26;
const TUILES: Array<TuileLabo & { id: OngletOscillateurs }> = [
  { id: "hooke", libelle: "Loi de Hooke", icone: <IconRuler size={T} className="text-sky-600" /> },
  { id: "horizontal", libelle: "Horizontal", icone: <IconArrowsHorizontal size={T} className="text-indigo-600" /> },
  { id: "vertical", libelle: "Vertical", icone: <IconArrowsVertical size={T} className="text-emerald-600" /> },
  { id: "conditions-initiales", libelle: "Conditions initiales", icone: <IconTarget size={T} className="text-rose-600" /> },
  { id: "cinematique", libelle: "Courbes x, v, a", icone: <IconChartHistogram size={T} className="text-teal-600" /> },
  { id: "energie", libelle: "Énergie", icone: <IconBolt size={T} className="text-amber-600" /> },
  { id: "associations", libelle: "Associations", icone: <IconLink size={T} className="text-violet-600" /> },
  { id: "amortissement", libelle: "Amortissement", icone: <IconWaveSine size={T} className="text-cyan-600" /> },
];

type Surcharges = Partial<{ [K in OngletOscillateurs]: Extract<DonneesOscillateurs, { onglet: K }>["params"] }>;

function Experience({ id, initial }: { id: OngletOscillateurs; initial?: Surcharges }) {
  switch (id) {
    case "hooke":
      return <Hooke initial={initial?.hooke} />;
    case "horizontal":
      return <Horizontal initial={initial?.horizontal} />;
    case "vertical":
      return <Vertical initial={initial?.vertical} />;
    case "conditions-initiales":
      return <ConditionsInitiales initial={initial?.["conditions-initiales"]} />;
    case "cinematique":
      return <Cinematique initial={initial?.cinematique} />;
    case "energie":
      return <Energie initial={initial?.energie} />;
    case "associations":
      return <Associations initial={initial?.associations} />;
    default:
      return <Amortissement initial={initial?.amortissement} />;
  }
}

/**
 * Laboratoire des oscillateurs mécaniques de translation : huit expériences, une seule active à la fois (la navigation passe à la
 * ligne, sans défilement horizontal). Les paramètres du bloc Markdown ne concernent que l'expérience demandée au départ.
 */
export default function LaboOscillateurs({ data }: { data: DonneesOscillateurs }): ReactNode {
  const [actif, setActif] = useState<OngletOscillateurs>(data.onglet);
  const initial = { [data.onglet]: data.params } as Surcharges;
  return (
    <CadreLabo icone={<IconWaveSquare size={24} />} titre="Laboratoire des oscillateurs mécaniques" sousTitre="Expérimente, mesure et comprends">
      <NavigationLabo tuiles={TUILES} actif={actif} onChoisir={(id) => setActif(id as OngletOscillateurs)} prefixe="osc" etiquette="Expériences du laboratoire des oscillateurs mécaniques" />
      <div role="tabpanel" id={`osc-panneau-${actif}`} aria-labelledby={`osc-onglet-${actif}`} className="min-w-0">
        <Experience key={actif} id={actif} initial={actif === data.onglet ? initial : undefined} />
      </div>
    </CadreLabo>
  );
}
