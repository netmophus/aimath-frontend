"use client";

import { useMemo, useState } from "react";

import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { ChampReponse, MessageVerdict } from "@/components/labo-moivre/lab12/Guidee";
import { Bouton, Zone } from "@/components/labo-moivre/ui";
import { libelleNiveauDefi } from "@/lib/barycentre29/registre";
import type { ExperienceSpec29, Verdict } from "../types29";

/**
 * Mode « Défis » : trois niveaux (Découverte, Application, Raisonnement), réponse saisie ou manipulation, bouton « Vérifier »,
 * indices progressifs, retour pédagogique, correction détaillée seulement après une tentative, « Réessayer » et « Nouveau tirage ».
 */
export default function Defis29<P>({ spec }: { spec: ExperienceSpec29<P> }) {
  const nb = spec.defis.length;
  const [rang, setRang] = useState(0);
  const [graine, setGraine] = useState(1);
  const d = useMemo(() => spec.defis[rang](graine), [spec, rang, graine]);
  return <UnDefi key={`${rang}-${graine}`} spec={spec} d={d} rang={rang} nb={nb} onRang={setRang} onNouveau={() => setGraine((g) => g + 1)} />;
}

function UnDefi<P>({ spec, d, rang, nb, onRang, onNouveau }: { spec: ExperienceSpec29<P>; d: ReturnType<ExperienceSpec29<P>["defis"][number]>; rang: number; nb: number; onRang: (r: number) => void; onNouveau: () => void }) {
  const [rep, setRep] = useState("");
  const [p, setP] = useState<P>(d.manip?.preset ?? spec.defaut);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [essais, setEssais] = useState(0);
  const [nbIndices, setNbIndices] = useState(0);
  const [correction, setCorrection] = useState(false);
  const nomNiveau = libelleNiveauDefi(d.niveau);
  const reessayer = () => {
    setRep("");
    setP(d.manip?.preset ?? spec.defaut);
    setVerdict(null);
  };
  return (
    <section aria-label="Défis" className="flex min-w-0 flex-col gap-3 rounded-xl border border-violet-300 bg-violet-50 p-3 sm:p-4">
      <div role="group" aria-label="Choix du défi" className="flex flex-wrap gap-2">
        {Array.from({ length: nb }, (_, k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === rang}
            onClick={() => onRang(k)}
            className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-violet-700 ${k === rang ? "border-violet-700 bg-violet-700 text-white" : "border-violet-300 bg-white text-violet-800 hover:bg-violet-100"}`}
          >
            Défi {k + 1}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="m-0 text-sm font-bold text-violet-800">Défi {rang + 1} sur {nb} · niveau « {nomNiveau} »</h4>
        <span aria-hidden="true" className="text-violet-600">{"●".repeat(d.niveau)}{"○".repeat(5 - d.niveau)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-violet-200 bg-white p-3">
        <Mixte t={d.enonce} className="text-sm font-semibold text-fh-bleu" />
        {d.manip ? (
          <div className="flex min-w-0 flex-col gap-2">
            <Mixte t={d.manip.consigne} className="text-sm text-fh-ardoise" />
            <spec.Vue p={p} setP={setP} etape={null} />
            <spec.Controles p={p} setP={setP} />
          </div>
        ) : (
          <ChampReponse saisie={d.saisie} valeur={rep} onChange={setRep} etiquette="Ta réponse au défi" />
        )}
        <div className="flex flex-wrap gap-2">
          <Bouton
            variante="plein"
            onClick={() => {
              if (d.manip) {
                setEssais((e) => e + 1);
                setVerdict(d.manip.verifier(p));
                return;
              }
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
          <Bouton onClick={reessayer} disabled={essais === 0}>Réessayer</Bouton>
          <Bouton onClick={() => setCorrection(true)} disabled={correction || (essais === 0 && !verdict?.ok)}>Voir la correction</Bouton>
          <Bouton onClick={onNouveau}>Nouveau tirage</Bouton>
        </div>
        {essais === 0 && <p className="m-0 text-xs text-fh-ardoise/70">Réfléchis d&apos;abord : la correction se débloque après ta première tentative.</p>}
        {verdict && <MessageVerdict v={verdict} />}
        {nbIndices > 0 && (
          <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-sm text-fh-ardoise" aria-label="Indices">
            {d.indices.slice(0, nbIndices).map((x, i) => <li key={i}><Mixte t={x} className="inline" /></li>)}
          </ol>
        )}
        {correction && <Zone titre="Correction détaillée" ton="resultat"><Mixte t={d.correction} className="text-sm text-fh-ardoise" /></Zone>}
      </div>
    </section>
  );
}
