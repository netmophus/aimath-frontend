"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ComponentType } from "react";
import { IconChevronDown, IconFlask } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { EXPERIENCES_B29, FAMILLES_B29, experienceB29, type IdB29, type ModeB29 } from "@/lib/barycentre29/registre";

export interface PropsExperience29 {
  mode: ModeB29;
  onMode: (m: ModeB29) => void;
  exemple: number;
}

const Chargement = () => <p role="status" className="m-0 rounded-lg border border-fh-sable bg-white p-4 text-sm text-fh-ardoise">Chargement de l&apos;expérience…</p>;
const charger = (f: () => Promise<{ default: ComponentType<PropsExperience29> }>) => dynamic(f, { loading: Chargement });

/** Une expérience = un module chargé à la demande : seule l'expérience affichée est téléchargée et montée (les autres ne le sont jamais ensemble). */
const EXPERIENCES: Record<IdB29, ComponentType<PropsExperience29>> = {
  planche: charger(() => import("./exp/E01")),
  "deux-points": charger(() => import("./exp/E02")),
  "position-signes": charger(() => import("./exp/E03")),
  "construction-thales": charger(() => import("./exp/E04")),
  "trois-points": charger(() => import("./exp/E05")),
  "centre-gravite": charger(() => import("./exp/E06")),
  "n-points": charger(() => import("./exp/E07")),
  "somme-nulle": charger(() => import("./exp/E08")),
  "existence-unicite": charger(() => import("./exp/E09")),
  homogeneite: charger(() => import("./exp/E10")),
  associativite: charger(() => import("./exp/E11")),
  "regroupement-valide": charger(() => import("./exp/E12")),
  coordonnees: charger(() => import("./exp/E13")),
  "plan-complexe": charger(() => import("./exp/E14")),
  "relation-fondamentale": charger(() => import("./exp/E15")),
  alignement: charger(() => import("./exp/E16")),
  concours: charger(() => import("./exp/E17")),
  quadrilatere: charger(() => import("./exp/E18")),
};

export default function Labo29({ depart, exemple }: { depart: IdB29; exemple: number }) {
  const [actif, setActif] = useState<IdB29>(depart);
  const [ex, setEx] = useState(exemple);
  const [mode, setMode] = useState<ModeB29>("explorer");
  const [ouvert, setOuvert] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);

  const choisir = (id: IdB29) => {
    // Un seul montage à la fois : la clé change, l'expérience précédente est démontée (animations, écouteurs et temporisations libérés).
    setActif(id);
    setEx(0);
    setMode("explorer");
    setOuvert(false);
  };
  const courante = experienceB29(actif) ?? EXPERIENCES_B29[0];
  const Experience = EXPERIENCES[actif];

  const liste = (
    <nav aria-label="Expériences du laboratoire" className="flex min-w-0 flex-col gap-3">
      {FAMILLES_B29.map((f) => (
        <div key={f.id} className="flex min-w-0 flex-col gap-1">
          <p className="m-0 text-[0.7rem] font-extrabold uppercase tracking-wide text-fh-ardoise/60">Famille {f.id} · {f.titre}</p>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {EXPERIENCES_B29.filter((e) => e.famille === f.id).map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-current={e.id === actif ? "page" : undefined}
                  onClick={() => choisir(e.id)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-lg border px-2 text-left text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${e.id === actif ? "border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise hover:bg-sky-50"}`}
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
    <CadreLabo icone={<IconFlask size={24} />} titre="Laboratoire : le barycentre de n points" sousTitre="18 expériences · explore, comprends, laisse-toi guider, relève des défis">
      <div className="grid min-w-0 gap-3 text-fh-ardoise md:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="hidden md:block">{liste}</div>
        <div className="md:hidden">
          <button
            ref={declencheur}
            type="button"
            aria-expanded={ouvert}
            aria-controls="b29-tiroir"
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
              id="b29-tiroir"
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
