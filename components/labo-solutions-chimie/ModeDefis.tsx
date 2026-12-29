"use client";

import { useMemo, useState } from "react";

import { NIVEAUX_LIBELLES, type Defi, type ExperienceDef, type Niveau } from "@/lib/solutionsChimie/types";
import { verifierChoix, verifierEtat, verifierNombre, type Verdict } from "@/lib/solutionsChimie/defis";
import { creerRng, graineAleatoire } from "@/lib/solutionsChimie/rng";
import { Btn, ChampNombre, Riche } from "./commun";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ExperienceDef<any>;
const NIVEAUX: Niveau[] = ["decouverte", "application", "raisonnement"];

/** Mode « Défis » : filtre de niveau, tirage reproductible (graine), indices progressifs, correction après une tentative. */
export default function ModeDefis({ def, reduit, libelleNouveau = "Nouveau tirage" }: { def: Def; reduit: boolean; libelleNouveau?: string }) {
  const [niveau, setNiveau] = useState<Niveau>("decouverte");
  const [graine, setGraine] = useState<number>(() => graineAleatoire());
  const [essai, setEssai] = useState(0);
  // Plusieurs générateurs par niveau (laboratoire HCl/NaOH) : choix reproductible par la graine ; un seul générateur : comportement inchangé.
  const gens = def.defis.filter((g) => g.niveau === niveau);
  const gen = gens.length > 0 ? gens[graine % gens.length] : undefined;
  const defi = useMemo<Defi<unknown> | null>(() => (gen ? gen.tirer(creerRng(graine)) : null), [gen, graine]);
  const choisirNiveau = (n: Niveau) => {
    setNiveau(n);
    setGraine(graineAleatoire());
    setEssai(0);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3" data-mode-panneau="defis">
      <div role="group" aria-label="Niveau du défi" className="flex flex-wrap items-center gap-2">
        {NIVEAUX.map((n) => (
          <Btn key={n} pressed={niveau === n} plein={niveau === n} onClick={() => choisirNiveau(n)}>{NIVEAUX_LIBELLES[n]}</Btn>
        ))}
      </div>
      {defi ? (
        <UnDefi
          key={`${niveau}-${graine}-${essai}`}
          def={def}
          defi={defi}
          reduit={reduit}
          reessayer={() => setEssai((x) => x + 1)}
          nouveau={() => { setGraine(graineAleatoire()); setEssai(0); }}
          libelleNouveau={libelleNouveau}
        />
      ) : (
        <p role="status" className="m-0 text-sm">Aucun défi de ce niveau pour cette expérience.</p>
      )}
    </div>
  );
}

function UnDefi({ def, defi, reduit, reessayer, nouveau, libelleNouveau }: { def: Def; defi: Defi<unknown>; reduit: boolean; reessayer: () => void; nouveau: () => void; libelleNouveau: string }) {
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
  const Scene = def.Scene;
  const Controles = def.Controles;
  const verifier = () => {
    const v = defi.saisie === "nombre" ? verifierNombre(defi, saisie) : defi.saisie === "choix" ? verifierChoix(defi, choix) : verifierEtat(defi, e as never);
    setVerdict(v);
    if (v.etat !== "invalide") setTente(true);
  };
  const couleur = verdict?.etat === "juste" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : verdict?.etat === "faux" ? "border-rose-300 bg-rose-50 text-rose-900" : "border-amber-300 bg-amber-50 text-amber-900";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section aria-label="Énoncé du défi" className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <h4 className="m-0 text-base font-bold text-[#102A66]"><Riche texte={defi.titre} /></h4>
        <p className="m-0 text-sm font-semibold text-fh-ardoise"><Riche texte={defi.consigne} /></p>
        {defi.donnees.length > 0 && (
          <ul aria-label="Données" className="!m-0 !list-disc !pl-5 text-sm text-fh-ardoise">
            {defi.donnees.map((d, k) => <li key={k} className="!mb-0.5"><Riche texte={d} /></li>)}
          </ul>
        )}
      </section>
      {defi.saisie === "etat" && (
        <>
          <Scene e={e} set={set} mode="defis" reduit={reduit} />
          {defi.etat?.consigneCommande && <p className="m-0 text-sm text-fh-ardoise"><Riche texte={defi.etat.consigneCommande} /></p>}
          <Controles e={e} set={set} interactif mode="defis" />
        </>
      )}
      {defi.saisie === "nombre" && defi.nombre && (
        <ChampNombre
          etiquette="Ta réponse"
          valeur={saisie}
          onChange={(b) => { setSaisie(b); setVerdict(null); }}
          onEntree={verifier}
          unite={defi.nombre.unite}
          invite={defi.nombre.invite}
        />
      )}
      {defi.saisie === "choix" && defi.choix && (
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold text-[#102A66]">Ta réponse</legend>
          {defi.choix.options.map((o, k) => (
            <label key={k} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${choix === k ? "border-[#2563EB] bg-white ring-2 ring-[#2563EB]/25" : "border-[#c9d8f5] bg-white"}`}>
              <input type="radio" name="defi-choix" checked={choix === k} onChange={() => { setChoix(k); setVerdict(null); }} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
              <span className="min-w-0 max-w-full overflow-x-auto"><Riche texte={o} /></span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Btn plein onClick={verifier}>Vérifier</Btn>
        <Btn onClick={() => setNbIndices((n) => Math.min(defi.indices.length, n + 1))} disabled={nbIndices >= defi.indices.length}>Voir un indice</Btn>
        <Btn onClick={() => setCorrection((v) => !v)} disabled={!tente}>{correction ? "Masquer la correction" : "Voir la correction"}</Btn>
        <Btn onClick={reessayer}>Réessayer</Btn>
        <Btn onClick={nouveau}>{libelleNouveau}</Btn>
      </div>
      <div aria-live="polite" role="status" className="min-w-0">
        {verdict && <p data-verdict={verdict.etat} className={`m-0 rounded-lg border px-3 py-2 text-sm font-semibold ${couleur}`}>{verdict.etat === "juste" ? "Juste. " : verdict.etat === "faux" ? "Pas encore. " : "Saisie à corriger. "}{verdict.message}</p>}
      </div>
      {!tente && <p className="m-0 text-sm text-fh-ardoise/80">La correction détaillée devient disponible après ta première tentative.</p>}
      {nbIndices > 0 && (
        <ol aria-label="Indices" className="!m-0 flex !list-none flex-col gap-1 !p-0">
          {defi.indices.slice(0, nbIndices).map((t, k) => (
            <li key={k} className="!mb-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900"><strong>Indice {k + 1}.</strong> <Riche texte={t} /></li>
          ))}
        </ol>
      )}
      {tente && correction && (
        <section aria-label="Correction détaillée" className="min-w-0 whitespace-pre-line rounded-xl border border-violet-200 bg-violet-50 p-3 text-sm text-fh-ardoise">
          <h5 className="m-0 mb-1 text-sm font-bold text-violet-800">Correction</h5>
          <Riche texte={defi.correction} />
        </section>
      )}
    </div>
  );
}
