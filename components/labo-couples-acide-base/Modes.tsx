"use client";

/** Modes « Comprendre », « Expérience guidée » et « Défis » du laboratoire « Couples acide-base ». */
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { NIVEAUX_LIBELLES } from "@/lib/solutionsChimie/types";
import { verifierChoix, verifierEtat, verifierNombre, type Verdict } from "@/lib/solutionsChimie/defis";
import { creerRng, graineAleatoire } from "@/lib/solutionsChimie/rng";
import type { Defi, DefiGen, ExperienceCab, Qcm } from "@/lib/couplesAcideBase/types";
import { Btn, ChampNombre, Riche } from "./commun";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceCab<any>;

function Bloc({ titre, children, ton }: { titre: string; children: ReactNode; ton?: "ok" | "ko" }) {
  const style = ton === "ok" ? "border-emerald-200 bg-emerald-50" : ton === "ko" ? "border-amber-200 bg-amber-50" : "border-[#dbe7ff] bg-white";
  return (
    <section className={`flex min-w-0 flex-col gap-2 rounded-xl border p-3 text-sm text-fh-ardoise ${style}`}>
      <h5 className="m-0 text-sm font-bold text-[#2563EB]">{titre}</h5>
      {children}
    </section>
  );
}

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

/** Étapes commentées, avec lecture automatique contrôlable (désactivée en mouvement réduit). */
export function Comprendre({ def, reduit }: { def: Def; reduit: boolean }) {
  const n = def.etapes.length;
  const [i, setI] = useState(0);
  const [lecture, setLecture] = useState(false);
  const enLecture = lecture && !reduit && i < n - 1;
  useEffect(() => {
    if (!enLecture) return;
    const t = window.setTimeout(() => setI((k) => Math.min(n - 1, k + 1)), 6000);
    return () => window.clearTimeout(t);
  }, [enLecture, i, n]);
  const et = def.etapes[i];
  const e = { ...def.defaut, ...(et.etat ?? {}) };
  const Atelier = def.Atelier;
  const aller = (k: number) => {
    setLecture(false);
    setI(k);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="comprendre">
      <section aria-live="polite" aria-label={`Étape ${i + 1} sur ${n}`} data-etape={i + 1} className="flex min-w-0 flex-col gap-2 rounded-xl border border-sky-100 bg-sky-50 p-3 text-sm text-fh-ardoise">
        <h4 className="m-0 text-base font-bold text-[#102A66]">Étape {i + 1} / {n} — <Riche texte={et.question} /></h4>
        {et.equation && <div className="min-w-0 max-w-full overflow-x-auto text-center"><Riche texte={et.equation} /></div>}
        <p className="m-0"><Riche texte={et.explication} /></p>
        {et.relation && <div className="min-w-0 max-w-full overflow-x-auto rounded-lg bg-white px-2 py-1 text-center"><Riche texte={et.relation} /></div>}
        <p className="m-0 font-semibold text-[#102A66]"><Riche texte={et.conclusion} /></p>
      </section>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Commandes du pas à pas">
        <Btn onClick={() => aller(Math.max(0, i - 1))} disabled={i === 0}>Étape précédente</Btn>
        <Btn plein onClick={() => aller(Math.min(n - 1, i + 1))} disabled={i === n - 1}>Étape suivante</Btn>
        {!reduit && <Btn pressed={enLecture} onClick={() => { if (enLecture) { setLecture(false); return; } if (i === n - 1) setI(0); setLecture(true); }}>{enLecture ? "Pause" : "Lecture"}</Btn>}
        <Btn onClick={() => aller(0)}>Recommencer</Btn>
      </div>
      {reduit && <p className="m-0 text-sm text-fh-ardoise/80">Mouvement réduit : avance étape par étape.</p>}
      <Atelier key={i} e={e} set={() => {}} interactif={false} mode="comprendre" reduit={reduit} />
    </div>
  );
}

/**
 * Expérience guidée en 8 temps. La scène et les résultats ne sont montés qu'après l'enregistrement de la prédiction ;
 * l'observation, l'exploitation et la conclusion viennent après la manipulation.
 */
export function Guidee({ def, reduit }: { def: Def; reduit: boolean }) {
  const [idx, setIdx] = useState<number | null>(null);
  const [hypothese, setHypothese] = useState("");
  const [prediction, setPrediction] = useState<number | null>(null);
  const [validee, setValidee] = useState(false);
  const [e, setE] = useState(def.defaut);
  const [observe, setObserve] = useState(false);
  const [releve, setReleve] = useState(def.defaut);
  const [reponse, setReponse] = useState<number | null>(null);
  const [exploite, setExploite] = useState(false);
  const set = (p: Partial<typeof e>) => setE((s: typeof e) => ({ ...s, ...p }));
  const Atelier = def.Atelier;

  const ouvrir = (k: number | null) => {
    setIdx(k);
    setHypothese("");
    setPrediction(null);
    setValidee(false);
    setObserve(false);
    setReponse(null);
    setExploite(false);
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
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="guidee">
      <h4 className="m-0 text-base font-bold text-[#102A66]"><Riche texte={g.titre} /></h4>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => ouvrir(idx)}>Recommencer</Btn>
        <Btn onClick={() => ouvrir(null)}>Autre activité</Btn>
      </div>
      <Bloc titre="1. Situation"><p className="m-0"><Riche texte={g.situation} /></p></Bloc>
      <Bloc titre="2. Ton hypothèse">
        <label className="flex min-w-0 flex-col gap-1">
          <span><Riche texte={g.hypothese} /></span>
          <textarea value={hypothese} onChange={(ev) => setHypothese(ev.target.value)} disabled={validee} rows={2} placeholder="Écris ton idée (elle n'est pas notée)." className="w-full min-w-0 rounded-lg border border-[#c9d8f5] bg-white p-2 text-base text-[#102A66] focus-visible:outline-2 focus-visible:outline-[#2563EB]" />
        </label>
      </Bloc>
      <Bloc titre="3. Ta prédiction">
        <Choix nom={`prediction-${g.id}`} qcm={g.prediction} valeur={prediction} onChange={setPrediction} disabled={validee} />
      </Bloc>
      <Bloc titre="4. Validation de la prédiction">
        <div><Btn plein onClick={() => setValidee(true)} disabled={validee || prediction === null || hypothese.trim() === ""}>Enregistrer ma prédiction</Btn></div>
        <p role="status" className="m-0">{validee ? "Prédiction enregistrée : tu peux manipuler." : "Écris une hypothèse et choisis une prédiction pour débloquer la manipulation."}</p>
      </Bloc>
      {validee && (
        <>
          <Bloc titre="5. Manipulation"><p className="m-0"><Riche texte={g.manipulation} /></p></Bloc>
          <Atelier e={e} set={set} interactif mode="guidee" reduit={reduit} />
          <div><Btn plein onClick={() => { setReleve(e); setObserve(true); }} disabled={!fait || observe}>Relever l&apos;observation</Btn></div>
          {!fait && !observe && <p role="status" className="m-0 text-sm text-amber-800">Réalise d&apos;abord la manipulation demandée.</p>}
        </>
      )}
      {observe && (
        <>
          <Bloc titre="6. Observation" ton={prediction === g.prediction.bonne ? "ok" : "ko"}>
            <p className="m-0" aria-live="polite"><Riche texte={g.observation(releve)} /></p>
            <p className="m-0 font-semibold">{prediction === g.prediction.bonne ? "Ta prédiction est confirmée." : <Riche texte={`Ta prédiction n'est pas confirmée : la réponse était « ${g.prediction.choix[g.prediction.bonne]} ».`} />}</p>
          </Bloc>
          <Bloc titre="7. Exploitation">
            <Choix nom={`exploitation-${g.id}`} qcm={g.exploitation} valeur={reponse} onChange={(k) => { setReponse(k); setExploite(false); }} />
            <div><Btn plein onClick={() => setExploite(true)} disabled={reponse === null}>Vérifier</Btn></div>
            {exploite && (
              <p role="status" className="m-0"><strong>{reponse === g.exploitation.bonne ? "Juste. " : "Pas encore. "}</strong>{reponse === g.exploitation.bonne ? <Riche texte={g.exploitation.explication} /> : "Relis les résultats puis choisis une autre réponse."}</p>
            )}
          </Bloc>
        </>
      )}
      {exploite && reponse === g.exploitation.bonne && <Bloc titre="8. Conclusion" ton="ok"><p className="m-0"><Riche texte={g.conclusion} /></p></Bloc>}
    </div>
  );
}

const libelleDefi = (g: DefiGen<unknown>, k: number) => `${k + 1}. ${NIVEAUX_LIBELLES[g.niveau]}`;

/** Six défis choisis un par un ; correction disponible après une première tentative ; nouveau tirage reproductible. */
export function Defis({ def, reduit }: { def: Def; reduit: boolean }) {
  const [k, setK] = useState(0);
  const [graine, setGraine] = useState<number>(() => graineAleatoire());
  const [essai, setEssai] = useState(0);
  const gen = def.defis[k];
  const defi = useMemo<Defi<unknown>>(() => gen.tirer(creerRng(graine)), [gen, graine]);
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

function UnDefi({ def, defi, reduit, reessayer, nouveau }: { def: Def; defi: Defi<unknown>; reduit: boolean; reessayer: () => void; nouveau: () => void }) {
  const [e, setE] = useState(() => ({ ...def.defaut, ...(defi.etat?.depart ?? {}) }));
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
    const v = defi.saisie === "nombre" ? verifierNombre(defi, saisie) : defi.saisie === "choix" ? verifierChoix(defi, choix) : verifierEtat(defi, e as never);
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
      {defi.saisie === "etat" && (
        <>
          {defi.etat?.consigneCommande && <p className="m-0 text-sm text-fh-ardoise"><Riche texte={defi.etat.consigneCommande} /></p>}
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
