"use client";

import { useState } from "react";

import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { ChampReponse, MessageVerdict } from "@/components/labo-moivre/lab12/Guidee";
import { Bouton, Zone } from "@/components/labo-moivre/ui";
import type { ExperienceSpec29, Guidee29 as TGuidee, Verdict } from "../types29";

/** Mode « Expérience guidée » : situation, manipulation, observation, prédiction AVANT les valeurs, vérification, explication, conclusion. */
export default function Guidee29<P>({ spec }: { spec: ExperienceSpec29<P> }) {
  const [i, setI] = useState(0);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Choix de l'activité guidée" className="flex flex-wrap gap-2">
        {spec.guidees.map((g, k) => (
          <button
            key={g.titre}
            type="button"
            aria-pressed={k === i}
            onClick={() => setI(k)}
            className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${k === i ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}
          >
            {k + 1}. {g.titre}
          </button>
        ))}
      </div>
      <UneGuidee key={i} spec={spec} g={spec.guidees[i]} />
    </div>
  );
}

function UneGuidee<P>({ spec, g }: { spec: ExperienceSpec29<P>; g: TGuidee<P> }) {
  const [p, setP] = useState<P>(g.preset);
  const [obs, setObs] = useState("");
  const [rep, setRep] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [essais, setEssais] = useState(0);
  const [explique, setExplique] = useState(false);
  const verifie = essais > 0;
  const montrerFin = verdict?.ok || explique;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="1. Situation de départ"><Mixte t={g.situation} className="text-sm text-fh-ardoise" /></Zone>
      <Zone titre="2. Manipulation">
        <Mixte t={g.manipulation} className="text-sm text-fh-ardoise" />
        <spec.Vue p={p} setP={setP} etape={null} />
        <spec.Controles p={p} setP={setP} />
        <div className="flex flex-wrap gap-2"><Bouton onClick={() => setP(g.preset)}>Revenir au réglage de départ</Bouton></div>
      </Zone>
      <Zone titre="3. Question d'observation">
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
      <Zone titre="4. Ta prédiction">
        <p className="m-0 text-xs text-fh-ardoise/70">Fais ta prédiction avant de voir les valeurs : elles s&apos;affichent après la vérification.</p>
        <Mixte t={g.prediction.enonce} className="text-sm font-semibold text-fh-bleu" />
        <ChampReponse saisie={g.prediction.saisie} valeur={rep} onChange={setRep} etiquette="Ta prédiction" />
        <div className="flex flex-wrap gap-2">
          <Bouton
            variante="plein"
            onClick={() => {
              if (obs.trim() === "") return setVerdict({ ok: false, message: "Avant de prédire, écris ce que tu as observé (même une phrase courte)." });
              if (rep.trim() === "") return setVerdict({ ok: false, message: "Écris ta prédiction avant de vérifier." });
              setEssais((e) => e + 1);
              setVerdict(g.prediction.verifier(rep));
            }}
          >
            5. Vérifier ma prédiction
          </Bouton>
          {verifie && !montrerFin && <Bouton onClick={() => setExplique(true)}>Afficher l&apos;explication</Bouton>}
        </div>
        {verdict && <MessageVerdict v={verdict} />}
      </Zone>
      {verifie && (
        <Zone titre="Valeurs lues sur la figure (vérification)">
          <spec.Lecture p={p} />
        </Zone>
      )}
      {montrerFin && (
        <>
          <Zone titre="6. Explication mathématique" ton="explication"><Mixte t={g.explication} className="text-sm text-fh-ardoise" /></Zone>
          <Zone titre="7. À retenir" ton="resultat"><Mixte t={g.conclusion} className="text-sm text-fh-ardoise" /></Zone>
        </>
      )}
      {verdict && !verdict.ok && !montrerFin && <p className="m-0 text-xs text-fh-ardoise/70">Réessaie : l&apos;explication s&apos;affiche dès que ta prédiction est juste, ou avec « Afficher l&apos;explication ».</p>}
    </div>
  );
}
