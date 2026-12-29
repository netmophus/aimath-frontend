"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { IconFlask } from "@tabler/icons-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import type { LaboHclNaohData, ModeHclNaoh } from "@/lib/laboHclNaoh";
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { Btn, Riche, Avertissement, useReduit } from "../labo-solutions-chimie/commun";
import { CHARGEURS } from "./chargeurs";
import { FAMILLES, experiencesDe, familleDe, meta } from "./registre";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceDef<any>;
const Chargement = () => <p className="m-0 p-3 text-sm text-fh-ardoise/80" role="status">Chargement…</p>;
// Les trois modes secondaires ne sont chargés qu'à la demande ; un seul module d'expérience est monté à la fois.
const ModeComprendre = dynamic(() => import("../labo-solutions-chimie/ModeComprendre"), { loading: Chargement });
const ModeGuidee = dynamic(() => import("./ModeGuideeHn"), { loading: Chargement });
const ModeDefis = dynamic(() => import("../labo-solutions-chimie/ModeDefis"), { loading: Chargement });

const MODES: Array<{ id: ModeHclNaoh; libelle: string }> = [
  { id: "explorer", libelle: "Explorer" },
  { id: "comprendre", libelle: "Comprendre" },
  { id: "guidee", libelle: "Expérience guidée" },
  { id: "defis", libelle: "Défis" },
];

/** Hook de chargement : une seule expérience en mémoire à la fois ; le résultat est lié au numéro demandé. */
function useExperience(num: number) {
  const [etat, setEtat] = useState<{ cle: string; def?: Def; erreur?: boolean } | null>(null);
  const cle = `exp-${num}`;
  useEffect(() => {
    let vivant = true;
    CHARGEURS[num]()
      .then((m) => vivant && setEtat({ cle, def: m.default }))
      .catch(() => vivant && setEtat({ cle, erreur: true }));
    return () => {
      vivant = false;
    };
  }, [cle, num]);
  return etat && etat.cle === cle ? etat : null;
}

/** Explorer : scène + commandes interactives, hypothèses, avertissement ; Réinitialiser et Exemple suivant. */
function Explorer({ def, reduit }: { def: Def; reduit: boolean }) {
  const [e, setE] = useState(def.defaut);
  const [rang, setRang] = useState(-1);
  const set = (p: Partial<typeof e>) => setE((s: typeof e) => ({ ...s, ...p }));
  const Scene = def.Scene;
  const Controles = def.Controles;
  const exemples = def.exemples ?? [];
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="explorer">
      <Scene e={e} set={set} mode="explorer" reduit={reduit} />
      <Controles e={e} set={set} interactif mode="explorer" />
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={() => { setE(def.defaut); setRang(-1); }}>Réinitialiser</Btn>
        {exemples.length > 0 && (
          <Btn onClick={() => { const k = (rang + 1) % exemples.length; setRang(k); setE({ ...def.defaut, ...exemples[k].etat }); }}>Exemple suivant</Btn>
        )}
        {rang >= 0 && exemples[rang] && <span role="status" className="text-sm font-semibold text-[#102A66]"><Riche texte={exemples[rang].titre} /></span>}
      </div>
      {def.avertissement && <Avertissement texte={def.avertissement} />}
      {def.hypotheses.length > 0 && (
        <section aria-label="Hypothèses" className="rounded-xl border border-[#dbe7ff] bg-white p-3">
          <h4 className="m-0 mb-1 text-sm font-bold text-[#102A66]">Hypothèses</h4>
          <ul className="!m-0 !list-disc !pl-5 text-sm text-fh-ardoise">
            {def.hypotheses.map((h, k) => <li key={k} className="!mb-0.5"><Riche texte={h} /></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Corps monté avec la clé « numéro + mode » : tout état (animation, saisie, défi) disparaît au changement. */
function Corps({ def, mode, reduit }: { def: Def; mode: ModeHclNaoh; reduit: boolean }) {
  if (mode === "explorer") return <Explorer def={def} reduit={reduit} />;
  if (mode === "comprendre") return <ModeComprendre def={def} reduit={reduit} />;
  if (mode === "guidee") return <ModeGuidee def={def} reduit={reduit} />;
  return <ModeDefis def={def} reduit={reduit} libelleNouveau="Nouveau défi" />;
}

/**
 * Laboratoire « HCl et NaOH » (leçon 102, Terminales C et D) : coque commune de 18 expériences chargées à la demande,
 * quatre modes (Explorer, Comprendre, Expérience guidée, Défis).
 */
export default function LaboHclNaoh({ data }: { data: LaboHclNaohData }) {
  const [num, setNum] = useState(data.experience);
  const [famille, setFamille] = useState(familleDe(data.experience).id);
  const [mode, setMode] = useState<ModeHclNaoh>(data.mode);
  const reduit = useReduit();
  const charge = useExperience(num);
  const m = meta(num);
  return (
    <CadreLabo icone={<IconFlask size={24} />} titre="Laboratoire virtuel — HCl et NaOH" sousTitre="18 expériences : acides et bases, ions, pH, dilution et mesures">
      <p role="note" className="m-0 rounded-lg bg-[#102A66] px-3 py-1.5 text-center text-sm font-bold text-white">Résultats simulés</p>
      <nav aria-label="Familles d'expériences" className="flex min-w-0 flex-col gap-2">
        <ul className="!m-0 !grid !list-none grid-cols-2 gap-2 !p-0 min-[620px]:grid-cols-5">
          {FAMILLES.map((f, k) => (
            <li key={f.id} className={`!mb-0 min-w-0 ${k === FAMILLES.length - 1 ? "col-span-2 min-[620px]:col-span-1" : ""}`}>
              <button
                type="button"
                data-famille={f.id}
                aria-pressed={famille === f.id}
                onClick={() => { setFamille(f.id); if (meta(num).famille !== f.id) setNum(f.de); }}
                className={`flex min-h-12 w-full min-w-0 flex-col items-center justify-center rounded-xl border px-1.5 py-1.5 text-center text-sm font-bold leading-tight transition focus-visible:outline-2 focus-visible:outline-[#2563EB] ${famille === f.id ? "border-[#2563EB] bg-white text-[#102A66] shadow-sm ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white/70 text-[#102A66] hover:bg-white"}`}
              >
                <span>{f.lettre} — {f.court}</span>
                <span className="text-xs font-semibold text-fh-ardoise/70">{f.de}–{f.a}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="m-0 text-sm font-semibold text-[#102A66]">{FAMILLES.find((f) => f.id === famille)?.titre}</p>
        <ul aria-label="Expériences de la famille" className="!m-0 !grid !list-none grid-cols-2 gap-2 !p-0 min-[700px]:grid-cols-3">
          {experiencesDe(famille).map((x) => (
            <li key={x.num} className="!mb-0 min-w-0">
              <button
                type="button"
                data-exp={x.num}
                aria-pressed={num === x.num}
                onClick={() => setNum(x.num)}
                className={`flex min-h-11 w-full min-w-0 items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left text-sm font-semibold leading-tight transition focus-visible:outline-2 focus-visible:outline-[#2563EB] ${num === x.num ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"}`}
              >
                <span className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${num === x.num ? "bg-white text-[#2563EB]" : "bg-[#EFF6FF] text-[#2563EB]"}`}>{x.num}</span>
                <span className="min-w-0">{x.titre}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div role="tablist" aria-label="Mode d'utilisation" className="grid grid-cols-2 gap-2 min-[520px]:grid-cols-4">
        {MODES.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`labo-hn-onglet-${x.id}`}
            data-mode={x.id}
            aria-selected={mode === x.id}
            aria-controls="labo-hn-panneau"
            onClick={() => setMode(x.id)}
            className={`min-h-11 rounded-full border px-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-[#2563EB] ${mode === x.id ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"}`}
          >
            {x.libelle}
          </button>
        ))}
      </div>
      <div id="labo-hn-panneau" role="tabpanel" aria-labelledby={`labo-hn-onglet-${mode}`} className="flex min-w-0 flex-col gap-3">
        {!charge ? (
          <Chargement />
        ) : charge.erreur || !charge.def ? (
          <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">Cette expérience n&apos;est pas disponible pour le moment. Choisis-en une autre ou recharge la page.</p>
        ) : (
          <>
            <header className="flex min-w-0 flex-col gap-1">
              <h4 className="m-0 text-base font-bold text-[#102A66]">Expérience {num} — {charge.def.titre}</h4>
              <p className="m-0 text-sm text-fh-ardoise"><Riche texte={charge.def.resume} /></p>
              <p className="m-0 text-xs font-semibold text-fh-ardoise/70">Objectifs du programme : {m.objectifs.map((o) => `O${o}`).join(", ")}</p>
            </header>
            <Corps key={`${num}-${mode}`} def={charge.def} mode={mode} reduit={reduit} />
          </>
        )}
      </div>
    </CadreLabo>
  );
}

