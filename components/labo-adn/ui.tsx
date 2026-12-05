"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowLeft, Check, ChevronDown, RotateCcw, X } from "lucide-react";

import { bilanQuiz, estBonneReponse, type QuestionAdn } from "@/lib/adn/questions";
import { Bouton, Panneau, ZoneManipulation } from "@/components/labo-genetique/ui";

export { Bouton, Groupe, Panneau, Pastille, useMouvementReduit, useTemporisateurs, ZoneManipulation } from "@/components/labo-genetique/ui";

/** Séries de trois questions : validation question par question, retour spécifique, bilan sur 3 et connaissances à revoir. */
function CarteQuestion({
  q,
  numero,
  choix,
  valide,
  onChoix,
  onValider,
  onRefaire,
}: {
  q: QuestionAdn;
  numero: number;
  choix: number | undefined;
  valide: boolean;
  onChoix: (i: number) => void;
  onValider: () => void;
  onRefaire: () => void;
}) {
  const id = useId();
  const juste = valide && estBonneReponse(q, choix ?? null);
  return (
    <li style={{ listStyle: "none" }} className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
      <p className="m-0 min-w-0 text-sm font-semibold text-[#102A66]">
        <span className="mr-1 text-[#2563EB]">Question {numero}.</span>
        {q.enonce}
      </p>
      <fieldset className="m-0 flex min-w-0 flex-col gap-0.5 border-0 p-0">
        <legend className="sr-only">Réponses possibles à la question {numero}</legend>
        {q.options.map((o, i) => (
          <label key={o} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#102A66]">
            <input type="radio" name={`${id}-choix`} checked={choix === i} disabled={valide} onChange={() => onChoix(i)} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
            <span className="min-w-0">
              <span className="mr-1 font-bold">{String.fromCharCode(65 + i)}.</span>
              {o}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={onValider} disabled={choix === undefined || valide}>
          <Check size={18} aria-hidden="true" />
          Valider
        </Bouton>
        <Bouton onClick={onRefaire} disabled={!valide}>
          <RotateCcw size={18} aria-hidden="true" />
          Réessayer
        </Bouton>
      </div>
      {valide && choix !== undefined && (
        <div role="status" className={`flex min-w-0 flex-col gap-1.5 rounded-lg px-3 py-2 text-sm ${juste ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          <p className="m-0 flex items-center gap-2 font-bold">
            {juste ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
            {juste ? "Bonne réponse." : "Ce n'est pas la bonne réponse. Lis l'explication, puis réessaie."}
          </p>
          <p className="m-0">{q.retours[choix]}</p>
          <p className="m-0">
            <span className="font-bold">Explication : </span>
            {q.explication}
          </p>
        </div>
      )}
    </li>
  );
}

export function Quiz({ questions, onBilan }: { questions: readonly QuestionAdn[]; onBilan?: (correctes: number) => void }) {
  const [choix, setChoix] = useState<Record<string, number | undefined>>({});
  const [valides, setValides] = useState<Record<string, boolean>>({});
  const toutes = questions.every((q) => valides[q.id]);
  const bilan = bilanQuiz(questions, Object.fromEntries(questions.map((q) => [q.id, valides[q.id] ? choix[q.id] : undefined])));
  const valider = (q: QuestionAdn) => {
    const v = { ...valides, [q.id]: true };
    setValides(v);
    if (questions.every((x) => v[x.id])) {
      const b = bilanQuiz(questions, Object.fromEntries(questions.map((x) => [x.id, choix[x.id]])));
      onBilan?.(b.correctes);
    }
  };
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <ol style={{ listStyle: "none" }} className="m-0 flex min-w-0 list-none flex-col gap-2.5 p-0">
        {questions.map((q, i) => (
          <CarteQuestion
            key={q.id}
            q={q}
            numero={i + 1}
            choix={choix[q.id]}
            valide={valides[q.id] === true}
            onChoix={(n) => setChoix((c) => ({ ...c, [q.id]: n }))}
            onValider={() => valider(q)}
            onRefaire={() => {
              setValides((v) => ({ ...v, [q.id]: false }));
              setChoix((c) => ({ ...c, [q.id]: undefined }));
            }}
          />
        ))}
      </ol>
      {toutes && (
        <div role="status" aria-live="polite" data-testid="bilan-quiz" className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-[#c9d8f5] bg-[#EFF6FF] px-3 py-2.5 text-sm text-[#102A66]">
          <p className="m-0 font-extrabold">
            {bilan.correctes} réponse{bilan.correctes > 1 ? "s" : ""} correcte{bilan.correctes > 1 ? "s" : ""} sur {bilan.total}
          </p>
          {bilan.arevoir.length === 0 ? (
            <p className="m-0">Aucune connaissance à revoir pour cette activité.</p>
          ) : (
            <div>
              <p className="m-0 font-bold">Connaissances à revoir :</p>
              <ul className="m-0 mt-1 list-disc pl-5">
                {bilan.arevoir.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Cadre commun d'une activité : objectif, consigne, manipulation, observation, explication, questions, boutons. */
export function CadreActivite({
  titre,
  objectif,
  introduction,
  consigne,
  scene,
  commandes,
  observation,
  explication,
  selecteur,
  corps,
  questions,
  onBilan,
  onRecommencer,
  onRetour,
  limites,
}: {
  titre: string;
  objectif: string;
  introduction: ReactNode;
  consigne: string;
  scene?: ReactNode;
  commandes?: ReactNode;
  observation?: ReactNode;
  explication?: ReactNode;
  selecteur?: ReactNode;
  /** Remplace la zone de manipulation standard. */
  corps?: ReactNode;
  questions: readonly QuestionAdn[];
  onBilan: (correctes: number) => void;
  onRecommencer: () => void;
  onRetour: () => void;
  limites: ReactNode;
}) {
  return (
    <article aria-label={titre} className="@container flex min-w-0 flex-col gap-3.5">
      <div>
        <Bouton onClick={onRetour} label="Retour aux six activités">
          <ArrowLeft size={18} aria-hidden="true" />
          Retour aux activités
        </Bouton>
      </div>
      <header className="flex min-w-0 flex-col gap-2">
        <h4 className="m-0 text-lg font-extrabold leading-snug text-[#102A66]">{titre}</h4>
        <p className="m-0 text-sm font-semibold text-[#2563EB]">Objectif : {objectif}</p>
        <div className="min-w-0 text-sm leading-relaxed text-fh-ardoise [&>p]:m-0 [&>p+p]:mt-2">{introduction}</div>
        <p className="m-0 rounded-lg bg-[#EFF6FF] px-3 py-2 text-sm font-semibold text-[#102A66]">Consigne : {consigne}</p>
      </header>
      {selecteur}
      {corps ?? <ZoneManipulation scene={scene} commandes={commandes} observation={observation} />}
      {explication}
      <Panneau titre="Vérifie tes connaissances (3 questions)" ton="neutre">
        <Quiz questions={questions} onBilan={onBilan} />
      </Panneau>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={onRecommencer}>
          <RotateCcw size={18} aria-hidden="true" />
          Recommencer
        </Bouton>
        <Bouton onClick={onRetour}>
          <ArrowLeft size={18} aria-hidden="true" />
          Retour aux activités
        </Bouton>
      </div>
      <details className="group rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-bold">
          Limites de ce modèle pédagogique
          <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="flex min-w-0 flex-col gap-1.5 pb-2 [&>p]:m-0">{limites}</div>
      </details>
    </article>
  );
}

export interface PropsActivite {
  onBilan: (correctes: number) => void;
  onRecommencer: () => void;
  onRetour: () => void;
}

/** Texte avec indice ou exposant simple (ex. n<sub>GC</sub>). */
export function Sub({ children }: { children: ReactNode }) {
  return <sub className="text-[0.75em]">{children}</sub>;
}
