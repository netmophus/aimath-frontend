"use client";

import { useState } from "react";

import { Bouton, Choix, Panneau } from "../labo-pesanteur/ui";
import { EXPERIENCES, type Experience, type ModuleId, type Scenario } from "./experiences";
import { QUESTIONS, type Question } from "./questions";

/** Expériences guidées du module actif : chaque bouton « Charger » place réellement les paramètres dans le module. */
export function PanneauExperiences({ module, onCharger }: { module: ModuleId; onCharger: (m: ModuleId, s: Scenario) => void }) {
  const liste = EXPERIENCES.filter((e) => e.module === module);
  const [ouverte, setOuverte] = useState<number | null>(null);
  return (
    <Panneau titre="Expériences guidées" ton="explication">
      <ul className="!m-0 flex !list-none flex-col gap-2 !p-0">
        {liste.map((e) => (
          <li key={e.n} className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-sm text-fh-ardoise">
            <button type="button" aria-expanded={ouverte === e.n} onClick={() => setOuverte(ouverte === e.n ? null : e.n)} className="flex min-h-11 w-full items-center gap-2 text-left font-bold text-[#102A66]">
              <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs text-sky-800">{e.n}</span>
              <span>Expérience {e.n} — {e.titre}</span>
            </button>
            {ouverte === e.n && <Detail e={e} onCharger={onCharger} />}
          </li>
        ))}
      </ul>
    </Panneau>
  );
}

function Detail({ e, onCharger }: { e: Experience; onCharger: (m: ModuleId, s: Scenario) => void }) {
  return (
    <div className="mt-1 flex flex-col gap-2 pl-8">
      <p className="m-0"><span className="font-bold">Objectif. </span>{e.objectif}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Scénarios">
        {e.scenarios.map((s) => <Bouton key={s.libelle} variante="plein" onClick={() => onCharger(e.module, s)}>{s.libelle}</Bouton>)}
      </div>
      <ol className="!m-0 list-decimal !pl-5">{e.consignes.map((c) => <li key={c}>{c}</li>)}</ol>
      <p className="m-0"><span className="font-bold">À observer. </span>{e.observation}</p>
      <p className="m-0"><span className="font-bold">Question. </span>{e.question}</p>
      <details>
        <summary className="min-h-8 cursor-pointer text-xs font-semibold text-[#2563EB]">Résultat attendu et explication</summary>
        <p className="mt-1"><span className="font-bold">Résultat. </span>{e.attendu}</p>
        <p className="m-0"><span className="font-bold">Explication. </span>{e.explication}</p>
      </details>
    </div>
  );
}

/** Autoévaluation : quatre questions du module actif, état local uniquement (rien n'est enregistré). */
export function PanneauQuestions({ module }: { module: ModuleId }) {
  const liste = QUESTIONS.filter((q) => q.module === module);
  return (
    <Panneau titre="Questions pour s'autoévaluer" ton="explication">
      <p className="m-0 text-xs text-fh-ardoise/70">Tes réponses ne sont pas enregistrées : elles disparaissent quand tu quittes la page.</p>
      <ol className="!m-0 flex !list-none flex-col gap-3 !p-0">{liste.map((q) => <Carte key={`${module}-${q.n}`} q={q} />)}</ol>
    </Panneau>
  );
}

function Carte({ q }: { q: Question }) {
  const [rep, setRep] = useState<number | null>(null);
  // Ordre des propositions décalé selon le numéro de la question : la bonne réponse n'est pas toujours la première.
  const ordre = q.choix.map((_, i) => (i + q.n) % q.choix.length);
  return (
    <li className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-sm text-fh-ardoise">
      <p className="m-0 font-semibold">{q.n}. {q.texte}</p>
      <div role="group" aria-label={`Réponses à la question ${q.n}`} className="mt-1.5 flex flex-wrap gap-2">
        {ordre.map((i) => <Choix key={i} actif={rep === i} onClick={() => setRep(i)}>{q.choix[i]}</Choix>)}
      </div>
      {rep !== null && (
        <p role="status" className={`mt-1.5 rounded px-2 py-1 text-sm ${rep === q.bonne ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          <span className="font-bold">{rep === q.bonne ? "Correct. " : `Pas tout à fait. Réponse attendue : ${q.choix[q.bonne]}. `}</span>
          {q.retour}
        </p>
      )}
    </li>
  );
}
