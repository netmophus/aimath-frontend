"use client";

import { useEffect, useState } from "react";
import { IconPlayerPause, IconPlayerPlay, IconPlayerSkipBack, IconPlayerSkipForward, IconRefresh } from "@tabler/icons-react";

import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { Btn, Riche } from "./commun";
import { VITESSES, dureeEtape, estDerniere, etapePrecedente, etapeSuivante, etatEtape, libelleVitesse } from "./stepper";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceDef<any>;

const RUBRIQUES = [
  ["quoi", "Ce qui se passe"],
  ["pourquoi", "Pourquoi"],
  ["propriete", "Propriété utilisée"],
  ["resultat", "Résultat"],
] as const;

/** Mode « Comprendre » : étapes commentées ; la scène suit l'état de l'étape (non interactive). */
export default function ModeComprendre({ def, reduit }: { def: Def; reduit: boolean }) {
  const n = def.etapes.length;
  const [i, setI] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState<number>(1);
  const enLecture = lecture && !reduit && !estDerniere(i, n);

  useEffect(() => {
    if (!enLecture) return;
    const t = window.setTimeout(() => {
      setI((k) => etapeSuivante(k, n));
    }, dureeEtape(def.etapes[i], vitesse));
    return () => window.clearTimeout(t);
  }, [enLecture, i, vitesse, n, def.etapes]);

  if (n === 0) return <p role="status" className="m-0 text-sm">Cette expérience n&apos;a pas encore d&apos;étapes commentées.</p>;
  const et = def.etapes[i];
  const e = etatEtape(def.defaut, def.etapes, i);
  const set = () => {};
  const Scene = def.Scene;
  const Controles = def.Controles;
  const arreter = (f: () => void) => () => {
    setLecture(false);
    f();
  };
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="comprendre">
      <Scene e={e} set={set} mode="comprendre" reduit={reduit} />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Commandes du pas à pas">
        <Btn onClick={arreter(() => setI((k) => etapePrecedente(k, n)))} disabled={i === 0}><IconPlayerSkipBack size={18} aria-hidden="true" />Étape précédente</Btn>
        <Btn plein onClick={arreter(() => setI((k) => etapeSuivante(k, n)))} disabled={estDerniere(i, n)}>Étape suivante<IconPlayerSkipForward size={18} aria-hidden="true" /></Btn>
        {!reduit && (
          <Btn onClick={() => { if (estDerniere(i, n)) setI(0); setLecture((v) => !v); }} pressed={enLecture}>
            {enLecture ? <><IconPlayerPause size={18} aria-hidden="true" />Pause</> : <><IconPlayerPlay size={18} aria-hidden="true" />Lecture automatique</>}
          </Btn>
        )}
        <Btn onClick={arreter(() => setI(0))}><IconRefresh size={18} aria-hidden="true" />Réinitialiser</Btn>
      </div>
      {!reduit && (
        <div role="group" aria-label="Vitesse de la lecture automatique" className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#102A66]">Vitesse :</span>
          {VITESSES.map((v) => (
            <Btn key={v} pressed={vitesse === v} plein={vitesse === v} onClick={() => setVitesse(v)} label={`Vitesse ${libelleVitesse(v)}`}>{libelleVitesse(v)}</Btn>
          ))}
        </div>
      )}
      {reduit && <p className="m-0 text-sm text-fh-ardoise/80">Mouvement réduit : la lecture automatique est désactivée, avance étape par étape.</p>}
      <section aria-live="polite" aria-label={`Étape ${i + 1} sur ${n}`} className="flex min-w-0 flex-col gap-2 rounded-xl border border-sky-100 bg-sky-50 p-3 sm:p-4" data-etape={i + 1}>
        <h4 className="m-0 text-base font-bold text-[#102A66]">Étape {i + 1} / {n} — <Riche texte={et.titre} /></h4>
        <dl className="m-0 flex flex-col gap-2">
          {RUBRIQUES.map(([cle, lib]) => (
            <div key={cle} className="min-w-0">
              <dt className="text-sm font-bold text-[#2563EB]">{lib}</dt>
              <dd className="m-0 min-w-0 text-sm text-fh-ardoise"><Riche texte={et[cle]} /></dd>
            </div>
          ))}
        </dl>
      </section>
      <Controles e={e} set={set} interactif={false} mode="comprendre" />
    </div>
  );
}
