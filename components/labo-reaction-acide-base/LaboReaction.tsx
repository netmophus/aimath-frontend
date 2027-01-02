"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { IconFlask } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboReactionData, ModeReaction } from "@/lib/laboReactionAcideBase";
import type { ExperienceRab } from "@/lib/reactionAcideBase/types";
import { Avertissement, Riche, useReduit } from "./commun";
import { CHARGEURS } from "./chargeurs";
import { FAMILLES, experiencesDe, meta } from "./registre";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceRab<any>;
const Chargement = () => <p className="m-0 p-3 text-sm text-fh-ardoise/80" role="status">Chargement…</p>;
const Comprendre = dynamic(() => import("../labo-couples-acide-base/Modes").then((m) => m.Comprendre), { loading: Chargement });
const Guidee = dynamic(() => import("../labo-couples-acide-base/Modes").then((m) => m.Guidee), { loading: Chargement });
const Defis = dynamic(() => import("./Defis").then((m) => m.Defis), { loading: Chargement });

const MODES: Array<{ id: ModeReaction; libelle: string }> = [
  { id: "explorer", libelle: "Explorer" },
  { id: "comprendre", libelle: "Comprendre" },
  { id: "guidee", libelle: "Expérience guidée" },
  { id: "defis", libelle: "Défis" },
];

/** Une seule expérience en mémoire à la fois : le résultat chargé est lié au numéro demandé. */
function useExperience(num: number) {
  const [etat, setEtat] = useState<{ num: number; def?: Def } | null>(null);
  useEffect(() => {
    let vivant = true;
    CHARGEURS[num]()
      .then((m) => vivant && setEtat({ num, def: m.default }))
      .catch(() => vivant && setEtat({ num }));
    return () => {
      vivant = false;
    };
  }, [num]);
  return etat && etat.num === num ? etat : null;
}

function Explorer({ def, reduit }: { def: Def; reduit: boolean }) {
  const [e, setE] = useState(def.defaut);
  const [version, setVersion] = useState(0);
  const set = (p: Partial<typeof e>) => setE((s: typeof e) => ({ ...s, ...p }));
  const Atelier = def.Atelier;
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="explorer">
      <Atelier key={version} e={e} set={set} interactif mode="explorer" reduit={reduit} />
      <div>
        <button type="button" onClick={() => { setE(def.defaut); setVersion((v) => v + 1); }} className="inline-flex min-h-11 items-center rounded-full border border-[#c9d8f5] bg-white px-4 text-sm font-semibold text-[#102A66] hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-[#2563EB]">Réinitialiser</button>
      </div>
    </div>
  );
}

function Corps({ def, mode, reduit }: { def: Def; mode: ModeReaction; reduit: boolean }) {
  if (mode === "explorer") return <Explorer def={def} reduit={reduit} />;
  if (mode === "comprendre") return <Comprendre def={def} reduit={reduit} />;
  if (mode === "guidee") return <Guidee def={def} reduit={reduit} />;
  return <Defis def={def} reduit={reduit} />;
}

/** Laboratoire « Réaction acide-base » : 18 expériences chargées à la demande, quatre modes. */
export default function LaboReaction({ data }: { data: LaboReactionData }) {
  const [num, setNum] = useState(data.experience);
  const [famille, setFamille] = useState(meta(data.experience).famille);
  const [mode, setMode] = useState<ModeReaction>(data.mode);
  const [catalogue, setCatalogue] = useState(true);
  const reduit = useReduit();
  const charge = useExperience(num);
  const m = meta(num);
  return (
    <CadreLabo icone={<IconFlask size={24} />} titre="Laboratoire virtuel — Réaction acide-base" sousTitre="18 expériences : transferts de protons, dosages, courbes, indicateurs, tangentes et demi-équivalence">
      <p role="note" className="m-0 rounded-lg bg-[#102A66] px-3 py-1.5 text-center text-sm font-bold text-white">Modèles simulés à 25 °C — ce ne sont pas des mesures réelles. Toute manipulation réelle se fait avec le professeur.</p>
      <nav aria-label="Catalogue des expériences" className="flex min-w-0 flex-col gap-2">
        <button type="button" aria-expanded={catalogue} data-catalogue onClick={() => setCatalogue((v) => !v)} className="min-h-11 rounded-xl border border-[#c9d8f5] bg-white px-3 text-left text-sm font-bold text-[#102A66] focus-visible:outline-2 focus-visible:outline-[#2563EB]">
          {catalogue ? "Masquer le catalogue" : "Changer d'expérience"}
        </button>
        {catalogue && (
          <>
            <ul aria-label="Familles" className="!m-0 !grid !list-none grid-cols-2 gap-2 !p-0 min-[620px]:grid-cols-3">
              {FAMILLES.map((f) => (
                <li key={f.id} className="!mb-0 min-w-0">
                  <button type="button" data-famille={f.id} aria-pressed={famille === f.id} onClick={() => setFamille(f.id)} className={`min-h-12 w-full min-w-0 rounded-xl border px-1.5 py-1.5 text-center text-sm font-bold leading-tight focus-visible:outline-2 focus-visible:outline-[#2563EB] ${famille === f.id ? "border-[#2563EB] bg-white text-[#102A66] ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white/70 text-[#102A66]"}`}>
                    {f.lettre} — {f.court}
                  </button>
                </li>
              ))}
            </ul>
            <p className="m-0 text-sm font-semibold text-[#102A66]">{FAMILLES.find((f) => f.id === famille)?.titre} · chaque expérience : Explorer, Comprendre, Expérience guidée, Défis</p>
            <ul aria-label="Expériences de la famille" className="!m-0 !grid !list-none grid-cols-1 gap-2 !p-0 min-[620px]:grid-cols-2">
              {experiencesDe(famille).map((x) => (
                <li key={x.num} className="!mb-0 min-w-0">
                  <button type="button" data-exp={x.num} aria-pressed={num === x.num} onClick={() => { setNum(x.num); setCatalogue(false); }} className={`flex h-full min-h-11 w-full min-w-0 flex-col items-start gap-0.5 rounded-xl border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-[#2563EB] ${num === x.num ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"}`}>
                    <span className="text-sm font-bold">{x.num}. {x.titre}</span>
                    <span className="text-sm">{x.description}</span>
                    <span className="text-xs font-semibold">Objectifs {x.objectifs.map((o) => `O${o}`).join(", ")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>
      <div role="tablist" aria-label="Mode d'utilisation" className="grid grid-cols-2 gap-2 min-[520px]:grid-cols-4">
        {MODES.map((x) => (
          <button key={x.id} type="button" role="tab" id={`labo-rab-onglet-${x.id}`} data-mode={x.id} aria-selected={mode === x.id} aria-controls="labo-rab-panneau" onClick={() => setMode(x.id)} className={`min-h-11 rounded-full border px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#2563EB] ${mode === x.id ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"}`}>
            {x.libelle}
          </button>
        ))}
      </div>
      <div id="labo-rab-panneau" role="tabpanel" aria-labelledby={`labo-rab-onglet-${mode}`} className="flex min-w-0 flex-col gap-3">
        {!charge ? (
          <Chargement />
        ) : !charge.def ? (
          <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">Cette expérience n&apos;est pas disponible pour le moment. Choisis-en une autre ou recharge la page.</p>
        ) : (
          <>
            <header className="flex min-w-0 flex-col gap-1">
              <h4 className="m-0 text-base font-bold text-[#102A66]">Expérience {num} — {charge.def.titre}</h4>
              <p className="m-0 text-sm text-fh-ardoise"><Riche texte={charge.def.resume} /></p>
              <p className="m-0 text-xs font-semibold text-fh-ardoise/70">Objectifs du programme : {m.objectifs.map((o) => `O${o}`).join(", ")}</p>
            </header>
            {charge.def.avertissement && <Avertissement texte={charge.def.avertissement} />}
            <Corps key={`${num}-${mode}`} def={charge.def} mode={mode} reduit={reduit} />
            {charge.def.hypotheses.length > 0 && (
              <details className="rounded-xl border border-[#dbe7ff] bg-white p-3 text-sm text-fh-ardoise">
                <summary className="min-h-6 cursor-pointer font-bold text-[#102A66]">Hypothèses et limites du modèle</summary>
                <ul className="!m-0 !list-disc !pl-5">
                  {charge.def.hypotheses.map((h, k) => <li key={k} className="!mb-0.5"><Riche texte={h} /></li>)}
                </ul>
              </details>
            )}
          </>
        )}
      </div>
    </CadreLabo>
  );
}
