"use client";

import { lazy, Suspense, useState, type ReactNode } from "react";
import { Calculator, Check, Dna, Microscope, Play, Rows3, Timer, Workflow } from "lucide-react";

import CadreLabo from "@/components/labo-commun/CadreLabo";
import { FICHES_RC, type DonneesReproConforme, type IdActiviteRc, type VueRc } from "@/lib/laboReproConforme";

const MitoseMicroscopeExplorer = lazy(() => import("./MitoseMicroscopeExplorer"));
const MitoseAnimation = lazy(() => import("./MitoseAnimation"));
const ChromosomeStructureExplorer = lazy(() => import("./ChromosomeStructureExplorer"));
const ChromosomeCounter = lazy(() => import("./ChromosomeCounter"));
const CaryotypeBuilder = lazy(() => import("./CaryotypeBuilder"));
const GeneticContinuityLab = lazy(() => import("./GeneticContinuityLab"));

const ICONES: Record<IdActiviteRc, ReactNode> = {
  microscope: <Microscope size={22} aria-hidden="true" />,
  mitose: <Play size={22} aria-hidden="true" />,
  adn: <Dna size={22} aria-hidden="true" />,
  compteur: <Calculator size={22} aria-hidden="true" />,
  caryotype: <Rows3 size={22} aria-hidden="true" />,
  reproduction: <Workflow size={22} aria-hidden="true" />,
};

type Scores = Partial<Record<IdActiviteRc, number>>;

function Accueil({ onChoisir, scores }: { onChoisir: (a: IdActiviteRc) => void; scores: Scores }) {
  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm text-[#102A66]">Choisis une activité : observe, manipule, puis vérifie tes connaissances.</p>
      <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 @3xl:grid-cols-3">
        {FICHES_RC.map((f) => {
          const score = scores[f.id];
          return (
            <li key={f.id} style={{ listStyle: "none" }} className="flex min-w-0">
              <button
                type="button"
                onClick={() => onChoisir(f.id)}
                aria-label={`Ouvrir l'activité ${f.ordre} : ${f.titreCourt}${score !== undefined ? ` (terminée : ${score} sur 3)` : ""}`}
                className="flex min-h-11 w-full min-w-0 flex-col items-start gap-1.5 rounded-2xl border border-[#c9d8f5] bg-white p-3 text-left shadow-sm transition-colors hover:bg-[#EFF6FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#DBEAFE] text-[#2563EB]">{ICONES[f.id]}</span>
                  <span className="text-xs font-bold text-[#102A66]/60">{f.ordre} / 6</span>
                </span>
                <span className="text-[0.95rem] font-extrabold leading-tight text-[#102A66]">{f.titreCourt}</span>
                <span className="min-w-0 text-xs leading-snug text-fh-ardoise [overflow-wrap:anywhere]">{f.description}</span>
                <span className="mt-auto flex w-full flex-wrap items-center justify-between gap-1 pt-1 text-xs font-semibold text-[#102A66]/70">
                  <span className="inline-flex items-center gap-1">
                    <Timer size={14} aria-hidden="true" />
                    {f.duree}
                  </span>
                  {score !== undefined && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-900">
                      <Check size={12} aria-hidden="true" />
                      {score} / 3
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="m-0 text-xs text-[#102A66]/80">Modèles pédagogiques simplifiés : les données fictives sont signalées et ne sont pas des résultats expérimentaux.</p>
    </div>
  );
}

function Chargement() {
  return (
    <p role="status" className="m-0 rounded-lg border border-dashed border-[#c9d8f5] bg-white px-3 py-3 text-sm text-[#102A66]/80">
      Chargement de l&apos;activité…
    </p>
  );
}

/** Laboratoire interactif de la reproduction conforme : six cartes, puis l'activité choisie (une seule est montée à la fois). */
export default function LaboReproConforme({ activite = "accueil" }: Partial<DonneesReproConforme>) {
  const [vue, setVue] = useState<VueRc>(activite);
  const [scores, setScores] = useState<Scores>({});
  const [cle, setCle] = useState(0);
  const commun = (id: IdActiviteRc) => ({
    onBilan: (n: number) => setScores((s) => ({ ...s, [id]: n })),
    onRecommencer: () => {
      setScores((s) => {
        const c = { ...s };
        delete c[id];
        return c;
      });
      setCle((k) => k + 1);
    },
    onRetour: () => setVue("accueil"),
  });
  return (
    <CadreLabo
      icone={<Dna size={24} />}
      titre="Mitose, chromosomes et caryotype"
      sousTitre="Observe les cellules en division, suis les chromosomes et vérifie la conservation du patrimoine génétique."
    >
      {vue === "accueil" && <Accueil onChoisir={setVue} scores={scores} />}
      <Suspense fallback={<Chargement />}>
        {vue === "microscope" && <MitoseMicroscopeExplorer key={cle} {...commun("microscope")} />}
        {vue === "mitose" && <MitoseAnimation key={cle} {...commun("mitose")} />}
        {vue === "adn" && <ChromosomeStructureExplorer key={cle} {...commun("adn")} />}
        {vue === "compteur" && <ChromosomeCounter key={cle} {...commun("compteur")} />}
        {vue === "caryotype" && <CaryotypeBuilder key={cle} {...commun("caryotype")} />}
        {vue === "reproduction" && <GeneticContinuityLab key={cle} {...commun("reproduction")} />}
      </Suspense>
    </CadreLabo>
  );
}
