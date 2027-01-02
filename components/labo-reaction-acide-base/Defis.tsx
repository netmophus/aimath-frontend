"use client";

/** Mode « Défis » : reprise du laboratoire « Couples acide-base », avec deux règles de plus : un réglage laissé tel quel
 * n'est pas une tentative, et l'atelier peut servir de support de lecture à une réponse saisie. */
import { useMemo, useState } from "react";

import { NIVEAUX_LIBELLES } from "@/lib/solutionsChimie/types";
import { verifierChoix, verifierEtat, verifierNombre, type Verdict } from "@/lib/solutionsChimie/defis";
import { creerRng, graineAleatoire } from "@/lib/solutionsChimie/rng";
import type { DefiRab, DefiRabGen, ExperienceRab, Qcm } from "@/lib/reactionAcideBase/types";
import { Btn, ChampNombre, Riche } from "./commun/base";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceRab<any>;

function Choix({ nom, qcm, valeur, onChange, disabled }: { nom: string; qcm: Qcm; valeur: number | null; onChange: (k: number) => void; disabled?: boolean }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-1 text-sm font-semibold text-[#102A66]"><Riche texte={qcm.question} /></legend>
      {qcm.choix.map((c, k) => (
        <label key={k} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${valeur === k ? "border-[#2563EB] bg-white ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white"}`}>
          <input type="radio" name={nom} checked={valeur === k} disabled={disabled} onChange={() => onChange(k)} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
          <span className="min-w-0 max-w-full overflow-x-auto"><Riche texte={c} /></span>
        </label>
      ))}
    </fieldset>
  );
}

const libelleDefi = (g: DefiRabGen<unknown>, k: number) => `${k + 1}. ${NIVEAUX_LIBELLES[g.niveau]}`;

/** Six défis choisis un par un ; correction disponible après une première tentative ; nouveau tirage reproductible. */
export function Defis({ def, reduit }: { def: Def; reduit: boolean }) {
  const [k, setK] = useState(0);
  const [graine, setGraine] = useState<number>(() => graineAleatoire());
  const [essai, setEssai] = useState(0);
  const gen = def.defis[k];
  const defi = useMemo<DefiRab<unknown>>(() => gen.tirer(creerRng(graine)), [gen, graine]);
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="defis">
      <div role="group" aria-label="Choisir un défi" className="grid grid-cols-2 gap-2 min-[620px]:grid-cols-3">
        {def.defis.map((g, i) => (
          <Btn key={g.id} pressed={i === k} plein={i === k} onClick={() => { setK(i); setEssai(0); }}>{libelleDefi(g, i)}</Btn>
        ))}
      </div>
      <UnDefi key={`${k}-${graine}-${essai}`} def={def} defi={defi} reduit={reduit} reessayer={() => setEssai((x) => x + 1)} nouveau={() => { setGraine(graineAleatoire()); setEssai(0); }} />
    </div>
  );
}

function UnDefi({ def, defi, reduit, reessayer, nouveau }: { def: Def; defi: DefiRab<unknown>; reduit: boolean; reessayer: () => void; nouveau: () => void }) {
  const [e, setE] = useState(() => ({ ...def.defaut, ...(defi.etat?.depart ?? {}) }));
  const [initial] = useState(() => JSON.stringify(e));
  const [saisie, setSaisie] = useState("");
  const [choix, setChoix] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [tente, setTente] = useState(false);
  const [nbIndices, setNbIndices] = useState(0);
  const [correction, setCorrection] = useState(false);
  const set = (p: Partial<typeof e>) => {
    setE((s: typeof e) => ({ ...s, ...p }));
    setVerdict(null);
  };
  const Atelier = def.Atelier;
  const verifier = () => {
    const v: Verdict = defi.saisie === "nombre" ? verifierNombre(defi as never, saisie) : defi.saisie === "choix" ? verifierChoix(defi as never, choix)
      : JSON.stringify(e) === initial ? { etat: "invalide", message: "Réalise d'abord la manipulation demandée." } : verifierEtat(defi as never, e as never);
    setVerdict(v);
    if (v.etat !== "invalide") setTente(true);
  };
  const couleur = verdict?.etat === "juste" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : verdict?.etat === "faux" ? "border-rose-300 bg-rose-50 text-rose-900" : "border-amber-300 bg-amber-50 text-amber-900";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section aria-label="Énoncé du défi" className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3 text-sm text-fh-ardoise">
        <h4 className="m-0 text-base font-bold text-[#102A66]"><Riche texte={defi.titre} /></h4>
        <p className="m-0 font-semibold"><Riche texte={defi.consigne} /></p>
        {defi.donnees.length > 0 && (
          <ul aria-label="Données" className="!m-0 !list-disc !pl-5">
            {defi.donnees.map((d, i) => <li key={i} className="!mb-0.5 min-w-0 overflow-x-auto"><Riche texte={d} /></li>)}
          </ul>
        )}
      </section>
      {defi.etat && (
        <>
          {defi.etat.consigneCommande && <p className="m-0 text-sm text-fh-ardoise"><Riche texte={defi.etat.consigneCommande} /></p>}
          <Atelier e={e} set={set} interactif mode="defis" reduit={reduit} />
        </>
      )}
      {defi.saisie === "nombre" && defi.nombre && (
        <ChampNombre etiquette={`Ta réponse${defi.nombre.unite ? ` (${defi.nombre.unite})` : ""}`} valeur={saisie} onChange={(b) => { setSaisie(b); setVerdict(null); }} onEntree={verifier} unite={defi.nombre.unite} invite={defi.nombre.invite} />
      )}
      {defi.saisie === "choix" && defi.choix && (
        <Choix nom="defi-choix" qcm={{ question: "Ta réponse", choix: defi.choix.options, bonne: defi.choix.bonne }} valeur={choix} onChange={(i) => { setChoix(i); setVerdict(null); }} />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Btn plein onClick={verifier}>Vérifier</Btn>
        <Btn onClick={() => setNbIndices((n) => Math.min(defi.indices.length, n + 1))} disabled={nbIndices >= defi.indices.length}>Voir un indice</Btn>
        <Btn onClick={() => setCorrection((v) => !v)} disabled={!tente}>{correction ? "Masquer la correction" : "Voir la correction"}</Btn>
        <Btn onClick={reessayer}>Réessayer</Btn>
        <Btn onClick={nouveau}>Nouveau tirage</Btn>
      </div>
      <div aria-live="polite" role="status" className="min-w-0">
        {verdict && <p data-verdict={verdict.etat} className={`m-0 rounded-lg border px-3 py-2 text-sm font-semibold ${couleur}`}>{verdict.etat === "juste" ? "Juste. " : verdict.etat === "faux" ? "Pas encore. " : "Saisie à corriger. "}{verdict.message}</p>}
      </div>
      {!tente && <p className="m-0 text-sm text-fh-ardoise/80">La correction détaillée devient disponible après ta première tentative.</p>}
      {nbIndices > 0 && (
        <ol aria-label="Indices" className="!m-0 flex !list-none flex-col gap-1 !p-0">
          {defi.indices.slice(0, nbIndices).map((t, i) => (
            <li key={i} className="!mb-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900"><strong>Indice {i + 1}.</strong> <Riche texte={t} /></li>
          ))}
        </ol>
      )}
      {tente && correction && (
        <section aria-label="Correction détaillée" className="min-w-0 overflow-x-auto whitespace-pre-line rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-fh-ardoise">
          <h5 className="m-0 mb-1 text-sm font-bold text-violet-800">Correction</h5>
          <Riche texte={defi.correction} />
        </section>
      )}
    </div>
  );
}
