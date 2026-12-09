"use client";

import { useState, type ReactNode } from "react";
import { IconArrowBigDown, IconArrowBigUp, IconAtom2, IconPlanet, IconSatellite, IconTargetArrow } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboPesanteurData, OngletPesanteur } from "@/lib/laboPesanteur";
import { modeleTerre, type ModeleTerre } from "@/lib/pesanteur";
import Gravitation from "./Gravitation";
import Champ from "./Champ";
import Satellites from "./Satellites";
import ChuteLibre from "./ChuteLibre";
import LancerVertical from "./LancerVertical";
import Projectile from "./Projectile";
import { MemoireMesures } from "./ui";

const TAILLE = 26;
const EXPERIENCES: Array<{ id: OngletPesanteur; libelle: string; icone: ReactNode }> = [
  { id: "gravitation", libelle: "Gravitation", icone: <IconAtom2 size={TAILLE} aria-hidden="true" className="text-red-600" /> },
  { id: "champ", libelle: "Champ", icone: <IconPlanet size={TAILLE} aria-hidden="true" className="text-blue-600" /> },
  { id: "satellites", libelle: "Satellites", icone: <IconSatellite size={TAILLE} aria-hidden="true" className="text-indigo-600" /> },
  { id: "chute", libelle: "Chute libre", icone: <IconArrowBigDown size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "vertical", libelle: "Lancer vertical", icone: <IconArrowBigUp size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "projectile", libelle: "Projectile", icone: <IconTargetArrow size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
];

function Experience({ id, modele }: { id: OngletPesanteur; modele: ModeleTerre }) {
  switch (id) {
    case "gravitation":
      return <Gravitation modele={modele} />;
    case "champ":
      return <Champ modele={modele} />;
    case "satellites":
      return <Satellites modele={modele} />;
    case "chute":
      return <ChuteLibre modele={modele} />;
    case "vertical":
      return <LancerVertical modele={modele} />;
    default:
      return <Projectile modele={modele} />;
  }
}

/**
 * Laboratoire de pesanteur (Physique Terminale D, leçon 71) : six expériences, calculs locaux sans IA ni réseau, modèles dans
 * lib/pesanteur.ts. Même cadre que les laboratoires de cinématique et de dynamique ; sélecteur en grille (pas de menu
 * horizontal défilant). Une seule expérience est montée à la fois : changer d'expérience démonte l'autre et arrête son animation.
 */
export default function LaboPesanteur({ data }: { data: LaboPesanteurData }) {
  const [actif, setActif] = useState<OngletPesanteur>(data.onglet);
  const [mesures, setMesures] = useState<Record<string, Array<Array<string | number>>>>({});
  return (
    <CadreLabo icone={<IconPlanet size={24} />} titre="Laboratoire de pesanteur" sousTitre="Gravitation, satellites, chute libre et projectiles">
      <nav aria-label="Expériences du laboratoire de pesanteur">
        <ul className="!m-0 !grid !list-none grid-cols-3 gap-2 !p-0 sm:grid-cols-6">
          {EXPERIENCES.map((x, i) => (
            <li key={x.id} className="!mb-0 min-w-0">
              <button
                type="button"
                aria-pressed={actif === x.id}
                aria-controls="pesanteur-experience"
                onClick={() => setActif(x.id)}
                className={`flex min-h-[4.25rem] w-full flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center text-[13px] font-bold leading-tight transition focus-visible:outline-2 focus-visible:outline-[#2563EB] sm:text-sm ${
                  actif === x.id ? "border-[#2563EB] bg-white text-[#102A66] shadow-sm ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white/70 text-[#102A66] hover:bg-white"
                }`}
              >
                {x.icone}
                <span>
                  <span className="sr-only">Expérience {i + 1} : </span>
                  {x.libelle}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div id="pesanteur-experience" className="min-w-0">
        <MemoireMesures.Provider value={{ valeurs: mesures, maj: setMesures }}>
          <Experience id={actif} modele={modeleTerre(data.constantes)} />
        </MemoireMesures.Provider>
      </div>
    </CadreLabo>
  );
}
