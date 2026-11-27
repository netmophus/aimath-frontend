"use client";

import { useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { IconAxisX, IconCalculator, IconMathFunction, IconRotateClockwise2, IconHexagon, IconVectorTriangle, IconArrowsMaximize, IconArrowsMinimize } from "@tabler/icons-react";

import { ONGLETS_COMPLEXES, type LaboComplexesData, type OngletComplexes } from "@/lib/laboComplexes";
import { Onglets, type OngletDef } from "./ui";
import SimPlan from "./SimPlan";
import SimCalculs from "./SimCalculs";
import SimFormes from "./SimFormes";
import SimRotations from "./SimRotations";
import SimRacines from "./SimRacines";
import SimGeometrie from "./SimGeometrie";

const TAILLE = 26;
const ONGLETS: Array<OngletDef & { id: OngletComplexes }> = [
  { id: "plan", libelle: "Plan complexe", icone: <IconAxisX size={TAILLE} aria-hidden="true" className="text-sky-600" /> },
  { id: "calculs", libelle: "Calculs", icone: <IconCalculator size={TAILLE} aria-hidden="true" className="text-emerald-600" /> },
  { id: "formes", libelle: "Trois formes", icone: <IconMathFunction size={TAILLE} aria-hidden="true" className="text-violet-600" /> },
  { id: "rotations", libelle: "Rotations", icone: <IconRotateClockwise2 size={TAILLE} aria-hidden="true" className="text-orange-600" /> },
  { id: "racines", libelle: "Racines", icone: <IconHexagon size={TAILLE} aria-hidden="true" className="text-teal-600" /> },
  { id: "geometrie", libelle: "Géométrie", icone: <IconVectorTriangle size={TAILLE} aria-hidden="true" className="text-rose-600" /> },
];

function Panneau({ id, exemple }: { id: string; exemple?: string }) {
  switch (id) {
    case "plan":
      return <SimPlan exemple={exemple} />;
    case "calculs":
      return <SimCalculs exemple={exemple} />;
    case "formes":
      return <SimFormes exemple={exemple} />;
    case "rotations":
      return <SimRotations exemple={exemple} />;
    case "racines":
      return <SimRacines exemple={exemple} />;
    default:
      return <SimGeometrie exemple={exemple} />;
  }
}

const sansAbonnement = () => () => {};

/** Plein écran : API standard sur le conteneur du laboratoire. Bouton masqué quand le navigateur ne la propose pas (ex. iPhone). */
function usePleinEcran(ref: RefObject<HTMLDivElement | null>) {
  // useSyncExternalStore : valeur serveur « indisponible » (pas d'écart d'hydratation), puis lecture du navigateur.
  const disponible = useSyncExternalStore(
    sansAbonnement,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const actif = useSyncExternalStore(
    (notifier) => {
      document.addEventListener("fullscreenchange", notifier);
      return () => document.removeEventListener("fullscreenchange", notifier);
    },
    () => document.fullscreenElement !== null && document.fullscreenElement === ref.current,
    () => false,
  );

  function basculer() {
    try {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void ref.current?.requestFullscreen();
    } catch {
      // Refus du navigateur : on laisse l'affichage normal, sans message d'erreur.
    }
  }
  return { disponible, actif, basculer };
}

/**
 * Laboratoire des nombres complexes : six simulations (calculs locaux, sans IA ni réseau). Menu latéral sur grand écran,
 * onglets défilants sinon. `data.onglets` limite et ordonne les simulations ; `data.exemple` prérègle celle de l'ouverture.
 */
export default function LaboComplexes({ data }: { data: LaboComplexesData }) {
  const [actif, setActif] = useState<string>(data.onglet);
  const conteneur = useRef<HTMLDivElement>(null);
  const pe = usePleinEcran(conteneur);
  const liste = data.onglets ?? ONGLETS_COMPLEXES;
  const onglets = liste.map((id) => ONGLETS.find((o) => o.id === id)).filter((o): o is (typeof ONGLETS)[number] => o !== undefined);
  const exemple = actif === data.onglet ? data.exemple : undefined;

  return (
    <div
      ref={conteneur}
      className={`my-4 flex min-w-0 flex-col gap-4 rounded-2xl border border-fh-sable bg-gradient-to-b from-fh-accent/60 to-white p-3 sm:p-5 ${pe.actif ? "my-0 overflow-auto rounded-none bg-white" : ""}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-xl font-extrabold text-fh-bleu">Laboratoire des nombres complexes</h3>
          <p className="text-sm text-fh-ardoise">Observe, manipule et comprends</p>
        </div>
        {pe.disponible && (
          <button
            type="button"
            onClick={pe.basculer}
            aria-pressed={pe.actif}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-fh-sable bg-white px-3 py-1.5 text-xs font-semibold text-fh-bleu transition hover:bg-fh-accent focus-visible:outline-2 focus-visible:outline-fh-bleu-vif"
          >
            {pe.actif ? <IconArrowsMinimize size={16} aria-hidden="true" /> : <IconArrowsMaximize size={16} aria-hidden="true" />}
            {pe.actif ? "Quitter le plein écran" : "Plein écran"}
          </button>
        )}
      </header>
      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start">
        {onglets.length > 1 && (
          <div className="min-w-0 lg:w-52 lg:shrink-0">
            {/* w-0 min-w-full : la bande défilante ne dicte jamais la largeur de la page (elle défile dans sa boîte). */}
            <div className="w-0 min-w-full overflow-x-auto pb-1 lg:w-auto lg:overflow-visible lg:pb-0">
              <Onglets
                onglets={onglets}
                actif={actif}
                onChoisir={setActif}
                prefixe="complexes"
                etiquette="Simulations du laboratoire"
                grille="w-max grid-flow-col auto-cols-[7.5rem] lg:w-auto lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-1"
              />
            </div>
          </div>
        )}
        <div role="tabpanel" id={`complexes-panneau-${actif}`} aria-labelledby={`complexes-onglet-${actif}`} className="min-w-0 flex-1">
          <Panneau key={actif} id={actif} exemple={exemple} />
        </div>
      </div>
    </div>
  );
}
