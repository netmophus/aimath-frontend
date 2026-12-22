"use client";

import { useState } from "react";

import { Bouton, Message, Zone } from "@/components/labo-moivre/ui";
import { Tex } from "@/components/labo-moivre/ui";
import Mixte from "./Mixte";
import type { ExperienceSpec, Saisie, Verdict } from "./types";

/** Champ de réponse commun aux défis et aux questions guidées (texte libre ou choix unique). */
export function ChampReponse({ saisie, valeur, onChange, etiquette }: { saisie: Saisie; valeur: string; onChange: (v: string) => void; etiquette: string }) {
  if (saisie.type === "choix") {
    return (
      <div role="radiogroup" aria-label={etiquette} className="flex flex-wrap gap-2">
        {saisie.options?.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={valeur === o.id}
            onClick={() => onChange(o.id)}
            className={`inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              valeur === o.id ? "border-violet-600 bg-violet-600 text-white" : "border-violet-300 bg-white text-violet-800 hover:bg-violet-50"
            }`}
          >
            <Mixte t={o.libelle} className="inline" />
          </button>
        ))}
      </div>
    );
  }
  return (
    <input
      type="text"
      aria-label={etiquette}
      autoComplete="off"
      spellCheck={false}
      value={valeur}
      placeholder={saisie.placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-11 w-full max-w-sm rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
    />
  );
}

export function MessageVerdict({ v }: { v: Verdict }) {
  return (
    <Message type={v.ok ? "ok" : "erreur"}>
      <Mixte t={v.message} className="inline" />
    </Message>
  );
}

/** Mode « Expérience guidée » : objectif, consigne, manipulation, observation, question, vérification, explication, propriété. */
export default function Guidee<P>({ spec }: { spec: ExperienceSpec<P> }) {
  const [i, setI] = useState(0);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Choix de l'expérience guidée" className="flex flex-wrap gap-2">
        {spec.guidees.map((g, k) => (
          <button
            key={g.titre}
            type="button"
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              k === i ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"
            }`}
          >
            {k + 1}. {g.titre}
          </button>
        ))}
      </div>
      <UneGuidee key={i} spec={spec} g={spec.guidees[i]} />
    </div>
  );
}

function UneGuidee<P>({ spec, g }: { spec: ExperienceSpec<P>; g: ExperienceSpec<P>["guidees"][number] }) {
  const [p, setP] = useState<P>(g.preset);
  const [obs, setObs] = useState("");
  const [rep, setRep] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="1. Objectif"><Mixte t={g.objectif} className="text-sm text-fh-ardoise" /></Zone>
      <Zone titre="2. Consigne"><Mixte t={g.consigne} className="text-sm text-fh-ardoise" /></Zone>
      <Zone titre="3. Manipulation">
        <Mixte t={g.manipulation} className="text-sm text-fh-ardoise" />
        <spec.Vue p={p} setP={setP} etape={null} />
        <spec.Controles p={p} setP={setP} />
        <div className="flex flex-wrap gap-2"><Bouton onClick={() => setP(g.preset)}>Revenir au réglage de départ</Bouton></div>
        <spec.Lecture p={p} />
      </Zone>
      <Zone titre="4. Ton observation">
        <Mixte t={g.observation} className="text-sm text-fh-ardoise" />
        <label className="sr-only" htmlFor={`obs-${g.titre}`}>Ton observation</label>
        <textarea
          id={`obs-${g.titre}`}
          value={obs}
          onChange={(e) => setObs(e.target.value)}
          rows={3}
          placeholder="Écris ici ce que tu remarques, avec tes mots."
          className="w-full rounded-lg border border-fh-sable bg-white p-2 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
        />
      </Zone>
      <Zone titre="5. Question">
        <Mixte t={g.question.enonce} className="text-sm font-semibold text-fh-bleu" />
        <ChampReponse saisie={g.question.saisie} valeur={rep} onChange={setRep} etiquette="Ta réponse" />
        <div className="flex flex-wrap gap-2">
          <Bouton
            variante="plein"
            onClick={() => setVerdict(obs.trim() === "" ? { ok: false, message: "Avant de répondre, écris ce que tu as observé (même une phrase courte)." } : rep === "" ? { ok: false, message: "Écris ou choisis ta réponse." } : g.question.verifier(rep))}
          >
            6. Vérifier
          </Bouton>
        </div>
        {verdict && <MessageVerdict v={verdict} />}
      </Zone>
      {verdict?.ok && (
        <>
          <Zone titre="7. Explication" ton="explication"><Mixte t={g.explication} className="text-sm text-fh-ardoise" /></Zone>
          <Zone titre="8. Propriété illustrée" ton="resultat"><Tex expr={g.propriete} bloc /></Zone>
        </>
      )}
      {verdict && !verdict.ok && <p className="m-0 text-xs text-fh-ardoise/70">Réessaie : l&apos;explication et la propriété s&apos;affichent dès que ta réponse est juste.</p>}
    </div>
  );
}
