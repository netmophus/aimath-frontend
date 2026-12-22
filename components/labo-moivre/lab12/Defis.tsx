"use client";

import { useMemo, useState } from "react";

import { Bouton, Zone } from "@/components/labo-moivre/ui";
import { ChampReponse, MessageVerdict } from "./Guidee";
import Mixte from "./Mixte";
import type { ExperienceSpec, Verdict } from "./types";

/** Mode « Défis » : difficulté progressive, indices facultatifs, vérification automatique, correction après un essai, « Nouveau défi ». */
export default function Defis<P>({ spec }: { spec: ExperienceSpec<P> }) {
  const [rang, setRang] = useState(0);
  const [graine, setGraine] = useState(1);
  const [rep, setRep] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [essais, setEssais] = useState(0);
  const [nbIndices, setNbIndices] = useState(0);
  const [correction, setCorrection] = useState(false);
  const nb = spec.defis.length;
  const d = useMemo(() => spec.defis[rang % nb](graine), [spec, rang, graine, nb]);

  const suivant = () => {
    const r = rang + 1;
    setRang(r % nb);
    if (r % nb === 0) setGraine((g) => g + 1);
    setRep("");
    setVerdict(null);
    setEssais(0);
    setNbIndices(0);
    setCorrection(false);
  };
  return (
    <section aria-label="Défis" className="flex min-w-0 flex-col gap-3 rounded-xl border border-violet-300 bg-violet-50 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="m-0 text-sm font-bold text-violet-800">
          Défi {(rang % nb) + 1} sur {nb} · niveau {d.niveau}/5
        </h4>
        <span aria-hidden="true" className="text-violet-600">{"●".repeat(d.niveau)}{"○".repeat(5 - d.niveau)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-violet-200 bg-white p-3">
        <Mixte t={d.enonce} className="text-sm font-semibold text-fh-bleu" />
        <ChampReponse saisie={d.saisie} valeur={rep} onChange={setRep} etiquette="Ta réponse au défi" />
        <div className="flex flex-wrap gap-2">
          <Bouton
            variante="plein"
            onClick={() => {
              if (rep.trim() === "") return setVerdict({ ok: false, message: "Écris d'abord ta réponse." });
              setEssais((e) => e + 1);
              setVerdict(d.verifier(rep));
            }}
          >
            Vérifier
          </Bouton>
          <Bouton onClick={() => setNbIndices((n) => Math.min(d.indices.length, n + 1))} disabled={nbIndices >= d.indices.length}>
            Indice ({nbIndices}/{d.indices.length})
          </Bouton>
          <Bouton onClick={() => setCorrection(true)} disabled={correction || (essais === 0 && !verdict?.ok)}>
            Voir la correction
          </Bouton>
          <Bouton onClick={suivant}>Nouveau défi</Bouton>
        </div>
        {essais === 0 && <p className="m-0 text-xs text-fh-ardoise/70">Réfléchis d&apos;abord : la correction se débloque après ta première tentative.</p>}
        {verdict && <MessageVerdict v={verdict} />}
        {nbIndices > 0 && (
          <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-sm text-fh-ardoise" aria-label="Indices">
            {d.indices.slice(0, nbIndices).map((x, i) => <li key={i}><Mixte t={x} className="inline" /></li>)}
          </ol>
        )}
        {correction && (
          <Zone titre="Correction détaillée" ton="resultat"><Mixte t={d.correction} className="text-sm text-fh-ardoise" /></Zone>
        )}
      </div>
    </section>
  );
}
