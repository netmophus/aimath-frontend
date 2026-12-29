"use client";

import { useState } from "react";

import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { Btn, Riche } from "../labo-solutions-chimie/commun";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceDef<any>;

const TITRES = ["1. Situation", "2. Prédiction", "3. Manipulation", "4. Observation", "5. Vérification", "6. Explication", "7. Conclusion"];

/**
 * Mode « Expérience guidée » du laboratoire HCl/NaOH : parcours en 7 temps. La prédiction se fait AVANT la manipulation (les commandes
 * restent verrouillées tant qu'aucune prédiction n'est choisie) ; l'observation, la vérification et l'explication n'apparaissent
 * qu'après « Vérifier », donc après un essai réel de l'élève.
 */
export default function ModeGuideeHn({ def, reduit }: { def: Def; reduit: boolean }) {
  const [idx, setIdx] = useState<number | null>(null);
  const [e, setE] = useState(def.defaut);
  const [choix, setChoix] = useState<number | null>(null);
  const [verifie, setVerifie] = useState(false);
  const set = (p: Partial<typeof e>) => setE((s: typeof e) => ({ ...s, ...p }));
  const Scene = def.Scene;
  const Controles = def.Controles;

  if (def.guidees.length === 0) return <p role="status" className="m-0 text-sm">Cette expérience n&apos;a pas encore d&apos;activité guidée.</p>;

  const ouvrir = (k: number | null) => {
    setIdx(k);
    setChoix(null);
    setVerifie(false);
    setE(k === null ? def.defaut : { ...def.defaut, ...def.guidees[k].depart });
  };

  if (idx === null) {
    return (
      <div className="flex min-w-0 flex-col gap-2" data-mode-panneau="guidee">
        <p className="m-0 text-sm font-semibold text-[#102A66]">Choisis une activité guidée :</p>
        <ul aria-label="Activités guidées" className="!m-0 !grid !list-none gap-2 !p-0">
          {def.guidees.map((g, k) => (
            <li key={g.id} className="!mb-0">
              <button type="button" data-activite={k + 1} onClick={() => ouvrir(k)} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-[#c9d8f5] bg-white px-3 py-2 text-left text-sm font-semibold text-[#102A66] hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-[#2563EB]">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">{k + 1}</span>
                <span className="min-w-0"><Riche texte={g.titre} /></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const g = def.guidees[idx];
  const fait = g.manipulee ? g.manipulee(e) : true;
  const pret = choix !== null;
  const peutVerifier = fait && pret;
  const bonne = choix === g.prediction.bonne;
  const setGarde = pret && !verifie ? set : () => {};
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="guidee">
      <h4 className="m-0 text-base font-bold text-[#102A66]"><Riche texte={g.titre} /></h4>
      <Bloc titre={TITRES[0]}><Riche texte={g.situation} /></Bloc>
      <Bloc titre={TITRES[1]}>
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold text-fh-ardoise"><Riche texte={g.prediction.question} /></legend>
          {g.prediction.choix.map((c, k) => (
            <label key={k} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${choix === k ? "border-[#2563EB] bg-white ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white"}`}>
              <input type="radio" name="prediction" checked={choix === k} disabled={verifie || fait} onChange={() => setChoix(k)} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
              <span className="min-w-0 max-w-full overflow-x-auto"><Riche texte={c} /></span>
            </label>
          ))}
        </fieldset>
        {!pret && <p role="status" className="m-0 text-sm text-amber-800">Choisis ta prédiction : les commandes se débloquent ensuite.</p>}
        {pret && fait && !verifie && <p className="m-0 text-sm text-fh-ardoise/80">Ta prédiction est enregistrée : elle ne peut plus être modifiée.</p>}
      </Bloc>
      <Scene e={e} set={setGarde} mode="guidee" reduit={reduit} />
      <Bloc titre={TITRES[2]}><Riche texte={g.manipulation} /></Bloc>
      <div className={pret && !verifie ? "" : "pointer-events-none opacity-60"} aria-disabled={!pret || verifie} data-commandes={pret && !verifie ? "actives" : "verrouillees"}>
        <Controles e={e} set={setGarde} interactif={pret && !verifie} mode="guidee" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Btn plein onClick={() => setVerifie(true)} disabled={!peutVerifier || verifie} describedBy="aide-verifier">Vérifier</Btn>
        <Btn onClick={() => ouvrir(idx)}>Recommencer</Btn>
        <Btn onClick={() => ouvrir(null)}>Autre activité</Btn>
      </div>
      {!verifie && !peutVerifier && (
        <p id="aide-verifier" role="status" className="m-0 text-sm text-amber-800">
          {!pret ? "Choisis d'abord une prédiction." : "Réalise la manipulation demandée avec les commandes."}
        </p>
      )}
      {verifie && (
        <>
          <Bloc titre={TITRES[3]}><span aria-live="polite"><Riche texte={g.observation(e)} /></span></Bloc>
          <Bloc titre={TITRES[4]} ton={bonne ? "ok" : "ko"}>
            <p role="status" className="m-0 font-semibold">{bonne ? "Ta prédiction est confirmée." : "Ta prédiction ne correspond pas à l'observation."}</p>
            <p className="m-0"><Riche texte={g.verification} /></p>
          </Bloc>
          <Bloc titre={TITRES[5]}><Riche texte={g.explication} /></Bloc>
          <Bloc titre={TITRES[6]}><Riche texte={g.conclusion} /></Bloc>
        </>
      )}
    </div>
  );
}

function Bloc({ titre, children, ton }: { titre: string; children: React.ReactNode; ton?: "ok" | "ko" }) {
  const style = ton === "ok" ? "border-emerald-200 bg-emerald-50" : ton === "ko" ? "border-amber-200 bg-amber-50" : "border-[#dbe7ff] bg-white";
  return (
    <section className={`flex min-w-0 flex-col gap-1 rounded-xl border p-3 text-sm text-fh-ardoise ${style}`}>
      <h5 className="m-0 text-sm font-bold text-[#2563EB]">{titre}</h5>
      {children}
    </section>
  );
}
