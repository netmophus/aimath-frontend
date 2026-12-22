"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { IconChevronDown, IconFlask } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { EXPERIENCES_LAB, FAMILLES_LAB, estIdLab, experienceLab, type IdLab, type ModeLab } from "@/lib/moivre12/registre";
import { consommerDemandeSimulation, consommerExempleSimulation, ecouterDemandesSimulation, peutConsommer } from "@/lib/lecon/simulerNotion";

export interface PropsExperience {
  mode: ModeLab;
  onMode: (m: ModeLab) => void;
  exemple: number;
}

const Chargement = () => <p role="status" className="m-0 rounded-lg border border-fh-sable bg-white p-4 text-sm text-fh-ardoise">Chargement de l&apos;expérience…</p>;
const charger = (f: () => Promise<{ default: ComponentType<PropsExperience> }>) => dynamic(f, { loading: Chargement });

/** Une expérience = un module chargé à la demande : seule l'expérience affichée est téléchargée et montée. */
const EXPERIENCES: Record<IdLab, ComponentType<PropsExperience>> = {
  "moivre-formule": charger(() => import("./exp/E01")),
  "moivre-puissances": charger(() => import("./exp/E02")),
  "moivre-negatives": charger(() => import("./exp/E03")),
  "euler-formules": charger(() => import("./exp/E04")),
  "euler-angles-multiples": charger(() => import("./exp/E05")),
  "euler-cos-sin-nx": charger(() => import("./exp/E06")),
  "lin-puissances": charger(() => import("./exp/E07")),
  "lin-mixtes": charger(() => import("./exp/E08")),
  "lin-courbes": charger(() => import("./exp/E09")),
  "racines-unite": charger(() => import("./exp/E10")),
  "racines-quelconque": charger(() => import("./exp/E11")),
  "racines-equation": charger(() => import("./exp/E12")),
};

export default function Lab12({ depart, exemple }: { depart: IdLab; exemple: number }) {
  const [demandee] = useState<{ id: IdLab; exemple: number } | null>(() => {
    const d = peutConsommer();
    if (d === null || !estIdLab(d)) return null;
    consommerDemandeSimulation();
    return { id: d, exemple: consommerExempleSimulation() };
  });
  const [actif, setActif] = useState<IdLab>(demandee?.id ?? depart);
  const [ex, setEx] = useState(demandee?.exemple ?? exemple);
  const [mode, setMode] = useState<ModeLab>("explorer");
  const [ouvert, setOuvert] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);

  useEffect(
    () =>
      ecouterDemandesSimulation((d) => {
        if (estIdLab(d)) {
          consommerDemandeSimulation();
          setActif(d);
          setEx(consommerExempleSimulation());
          setMode("explorer");
          setOuvert(false);
        }
      }),
    [],
  );

  const choisir = (id: IdLab) => {
    setActif(id);
    setEx(0);
    setMode("explorer");
    setOuvert(false);
  };
  const courante = experienceLab(actif) ?? EXPERIENCES_LAB[0];
  const Experience = EXPERIENCES[actif];

  const liste = (
    <nav aria-label="Expériences du laboratoire" className="flex min-w-0 flex-col gap-3">
      {FAMILLES_LAB.map((f) => (
        <div key={f.id} className="flex min-w-0 flex-col gap-1">
          <p className="m-0 text-[0.7rem] font-extrabold uppercase tracking-wide text-fh-ardoise/60">Famille {f.id} · {f.titre}</p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {EXPERIENCES_LAB.filter((e) => e.famille === f.id).map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-current={e.id === actif ? "page" : undefined}
                  onClick={() => choisir(e.id)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-lg border px-2 text-left text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                    e.id === actif ? "border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise hover:bg-sky-50"
                  }`}
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fh-bleu-vif text-xs font-bold text-white" aria-hidden="true">{e.numero}</span>
                  <span className="min-w-0">{e.court}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <CadreLabo icone={<IconFlask size={24} />} titre="Laboratoire : applications de la forme trigonométrique" sousTitre="12 expériences · explore, comprends, expérimente, relève des défis">
      <div className="grid min-w-0 gap-3 text-fh-ardoise md:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="hidden md:block">{liste}</div>
        <div className="md:hidden">
          <button
            ref={declencheur}
            type="button"
            aria-expanded={ouvert}
            aria-controls="lab12-tiroir"
            onClick={() => setOuvert((o) => !o)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOuvert(false);
            }}
            className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-fh-bleu-vif bg-white px-3 text-left text-sm font-bold text-fh-bleu focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
          >
            <span className="min-w-0">Expérience {courante.numero} · {courante.court}</span>
            <IconChevronDown size={18} aria-hidden="true" className={ouvert ? "rotate-180" : ""} />
          </button>
          {ouvert && (
            <div
              id="lab12-tiroir"
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setOuvert(false);
                  declencheur.current?.focus();
                }
              }}
              className="mt-2 max-h-[60vh] overflow-y-auto rounded-xl border border-fh-sable bg-white p-2"
            >
              {liste}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <h4 className="m-0 mb-2 text-base font-extrabold text-fh-bleu">Expérience {courante.numero} · {courante.titre}</h4>
          <Experience key={actif + ex} mode={mode} onMode={setMode} exemple={ex} />
        </div>
      </div>
    </CadreLabo>
  );
}
