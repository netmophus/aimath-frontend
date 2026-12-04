"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Split } from "lucide-react";

import {
  ETAPES_PEAU,
  GENERATION_MAX,
  MESSAGE_COPIE,
  QUESTIONS_CLONE,
  TABLE_DIVISIONS,
  generationPrecedente,
  generationSuivante,
  nombreCellules,
  peutDiviser,
  peutRevenir,
  type PhaseDivision,
} from "@/lib/laboGenetique";
import { Bouton, CadreSimulation, Cellule, GC, Groupe, Pastille, Questions, SymboleAdn, useMouvementReduit, useTemporisateurs } from "./ui";

const L = 600;
const H = 330;

/** Disposition en grille des cellules d'une génération (au plus 8 colonnes). */
export function dispositionCellules(n: number): { x: number; y: number; r: number }[] {
  const cols = Math.min(n, 8);
  const rows = Math.ceil(n / cols);
  const r = Math.min((L - 40) / cols / 2.5, (H - 70) / rows / 2.5, 40);
  const pas = (L - 40) / cols;
  const pasY = (H - 70) / rows;
  return Array.from({ length: n }, (_, i) => ({ x: 20 + pas * (i % cols) + pas / 2, y: 55 + pasY * Math.floor(i / cols) + pasY / 2, r }));
}

function SceneDivision({ g, phase }: { g: number; phase: PhaseDivision }) {
  const n = nombreCellules(g);
  const cellules = dispositionCellules(n);
  return (
    <svg viewBox={`0 0 ${L} ${H + 40}`} role="img" aria-label={`Cellules humaines après ${g} génération${g > 1 ? "s" : ""} de divisions : ${n} cellule${n > 1 ? "s" : ""}, toutes porteuses du même symbole de l'information génétique`} className="block h-auto w-full">
      <text x={L / 2} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>
        {n} cellule{n > 1 ? "s" : ""} · génération {g}
      </text>
      {cellules.map((c, i) => {
        if (phase === "copie") {
          return (
            <g key={i}>
              <circle cx={c.x} cy={c.y} r={c.r} fill="#FCE7F3" stroke="#9D174D" strokeWidth={Math.max(1.5, c.r * 0.12)} />
              <circle cx={c.x} cy={c.y} r={c.r * 0.55} fill={GC.noyau} stroke={GC.adn} strokeWidth={2.5} strokeDasharray="4 3" />
              <SymboleAdn x={c.x} y={c.y - c.r * 0.12} taille={c.r * 0.7} epaisseur={Math.max(1.2, c.r * 0.08)} />
              <SymboleAdn x={c.x} y={c.y + c.r * 0.16} taille={c.r * 0.7} epaisseur={Math.max(1.2, c.r * 0.08)} />
            </g>
          );
        }
        if (phase === "repartition") {
          const rr = c.r * 0.66;
          return (
            <g key={i}>
              <Cellule x={c.x - c.r * 0.55} y={c.y} r={rr} />
              <Cellule x={c.x + c.r * 0.55} y={c.y} r={rr} />
            </g>
          );
        }
        return <Cellule key={i} x={c.x} y={c.y} r={c.r} />;
      })}
      <g transform={`translate(20 ${H + 14})`}>
        <SymboleAdn x={14} y={0} taille={26} />
        <text x={36} y={5} fontSize={17} fill={GC.encre}>
          Symbole violet : information génétique
        </text>
      </g>
    </svg>
  );
}

/** Coupe simplifiée de la peau : épiderme (rangée de cellules) sur le derme, avec une petite lésion. */
function ScenePeau({ etape }: { etape: 0 | 1 | 2 }) {
  const cases = 13;
  const w = 40;
  const x0 = (L - cases * w) / 2;
  const lesion = [5, 6, 7];
  return (
    <svg viewBox={`0 0 ${L} 300`} role="img" aria-label={`Coupe simplifiée de la peau, étape ${etape + 1} sur 3 : ${ETAPES_PEAU[etape].titre}`} className="block h-auto w-full">
      <text x={L / 2} y={28} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>
        Réparation de la peau
      </text>
      <rect x={x0 - 10} y={150} width={cases * w + 20} height={80} rx={6} fill="#FDE68A" stroke="#B45309" strokeWidth={2} />
      <text x={L / 2} y={196} textAnchor="middle" fontSize={18} fill="#92400E">
        derme
      </text>
      {Array.from({ length: cases }, (_, i) => {
        const cx = x0 + i * w + w / 2;
        const dansLesion = lesion.includes(i);
        const voisine = i === 4 || i === 8;
        if (dansLesion && etape === 0) return null;
        if (dansLesion && etape === 1) return i === 6 ? <Cellule key={i} x={cx} y={124} r={13} /> : null;
        if (voisine && etape === 1) {
          const dir = i === 4 ? 1 : -1;
          return (
            <g key={i}>
              <Cellule x={cx - 8 * dir} y={124} r={13} />
              <Cellule x={cx + 12 * dir} y={124} r={13} />
              <path d={`M${cx + 28 * dir} 92 L${cx + 56 * dir} 92`} stroke={GC.gris} strokeWidth={3} markerEnd="url(#fp)" />
            </g>
          );
        }
        return <Cellule key={i} x={cx} y={124} r={14} />;
      })}
      <defs>
        <marker id="fp" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={GC.gris} />
        </marker>
      </defs>
      {etape === 0 && (
        <text x={L / 2} y={98} textAnchor="middle" fontSize={17} fill="#9D174D" fontWeight={700}>
          lésion superficielle
        </text>
      )}
      <g transform="translate(40 262)">
        <SymboleAdn x={14} y={0} taille={26} />
        <text x={36} y={5} fontSize={17} fill={GC.encre}>
          Violet : information génétique (coupe schématique)
        </text>
      </g>
    </svg>
  );
}

export default function HumanCellCloning({ modeInitial = "division", haut }: { modeInitial?: "division" | "peau"; haut?: ReactNode }) {
  const reduit = useMouvementReduit();
  const { planifier, annuler } = useTemporisateurs();
  const [mode, setMode] = useState<"division" | "peau">(modeInitial);
  const [g, setG] = useState(0);
  const [phase, setPhase] = useState<PhaseDivision>("repos");
  const [auto, setAuto] = useState(false);
  const [etapePeau, setEtapePeau] = useState<0 | 1 | 2>(0);
  const [peauVue, setPeauVue] = useState(false);
  const [derniere, setDerniere] = useState(false);

  const diviser = () => {
    if (phase !== "repos" || !peutDiviser(g)) return;
    setDerniere(true);
    if (reduit) {
      setG(generationSuivante);
      return;
    }
    setPhase("copie");
    planifier(() => setPhase("repartition"), 1000);
    planifier(() => {
      setG(generationSuivante);
      setPhase("repos");
    }, 2000);
  };

  // Lecture automatique : une division à la fois ; s'arrête d'elle-même à la génération maximale.
  useEffect(() => {
    if (!auto || !peutDiviser(g) || phase !== "repos") return;
    const t = setTimeout(diviser, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, g, phase]);

  const precedente = () => {
    annuler();
    setAuto(false);
    setPhase("repos");
    setG(generationPrecedente);
  };

  const recommencer = () => {
    annuler();
    setAuto(false);
    setPhase("repos");
    setG(0);
    setEtapePeau(0);
    setPeauVue(false);
    setDerniere(false);
  };

  const choisirEtapePeau = (e: 0 | 1 | 2) => {
    setEtapePeau(e);
    if (e >= 1) setPeauVue(true);
  };

  const lecture = auto && peutDiviser(g);
  const fait = g >= 1 || peauVue;
  const n = nombreCellules(g);

  const modes = (
    <Groupe legende="Mode d'observation">
      <Pastille actif={mode === "division"} onClick={() => setMode("division")}>
        Divisions successives
      </Pastille>
      <Pastille actif={mode === "peau"} onClick={() => setMode("peau")}>
        Réparation de la peau
      </Pastille>
    </Groupe>
  );

  return (
    <CadreSimulation
      haut={haut}
      titre="Observe la formation d'un clone cellulaire"
      objectif="comprendre que les divisions successives d'une cellule humaine permettent généralement la conservation de son programme génétique."
      introduction={
        <>
          <p>Les cellules de notre organisme peuvent se multiplier pour participer à la croissance, au renouvellement et à la réparation des tissus.</p>
          <p>Lorsqu&apos;une cellule donne naissance à plusieurs cellules descendantes, celles-ci conservent généralement son information génétique. Tu vas observer la formation progressive d&apos;un clone de cellules humaines.</p>
        </>
      }
      consigne={mode === "division" ? "clique sur « Diviser » et observe ce que deviennent les cellules et leur information génétique." : "parcours les trois étapes de la réparation d'une petite lésion de la peau."}
      scene={mode === "division" ? <SceneDivision g={g} phase={phase} /> : <ScenePeau etape={etapePeau} />}
      commandes={
        <>
          {modes}
          {mode === "division" ? (
            <div className="flex flex-wrap gap-2">
              <Bouton variante="plein" onClick={diviser} disabled={phase !== "repos" || !peutDiviser(g)}>
                <Split size={18} aria-hidden="true" />
                Diviser
              </Bouton>
              <Bouton onClick={precedente} disabled={!peutRevenir(g)}>
                <ChevronLeft size={18} aria-hidden="true" />
                Étape précédente
              </Bouton>
              <Bouton onClick={() => setAuto(!lecture)} disabled={!peutDiviser(g)} pressed={lecture}>
                {lecture ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                {lecture ? "Pause" : "Lecture automatique"}
              </Bouton>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Bouton onClick={() => choisirEtapePeau(Math.max(0, etapePeau - 1) as 0 | 1 | 2)} disabled={etapePeau === 0}>
                <ChevronLeft size={18} aria-hidden="true" />
                Étape précédente
              </Bouton>
              <Bouton variante="plein" onClick={() => choisirEtapePeau(Math.min(2, etapePeau + 1) as 0 | 1 | 2)} disabled={etapePeau === 2}>
                Étape suivante
                <ChevronRight size={18} aria-hidden="true" />
              </Bouton>
            </div>
          )}
          {mode === "division" && !peutDiviser(g) && <p className="m-0 text-xs font-semibold text-[#102A66]/80">Maximum atteint : {GENERATION_MAX} générations de divisions.</p>}
        </>
      }
      observation={
        mode === "division" ? (
          <>
            <p className="m-0">
              <span className="font-bold">Nombre de cellules : </span>
              <span data-testid="nb-cellules">{n}</span>
            </p>
            <p className="m-0">
              <span className="font-bold">Générations de divisions : </span>
              <span data-testid="generation">{g}</span>
            </p>
            <p className="m-0">
              <span className="font-bold">Origine : </span>
              une cellule humaine initiale
            </p>
            {phase === "copie" && <p className="m-0 font-bold text-[#C026D3]">{MESSAGE_COPIE}</p>}
            {phase === "repartition" && <p className="m-0 font-bold text-[#C026D3]">Le matériel génétique est réparti entre les deux cellules filles.</p>}
            {phase === "repos" && derniere && g > 0 && <p className="m-0">Chaque cellule a donné deux cellules filles qui portent la même information génétique (même symbole violet).</p>}
            <table className="w-full table-fixed border-collapse text-center text-xs">
              <caption className="sr-only">Nombre de cellules selon la génération de divisions</caption>
              <thead>
                <tr className="text-[#102A66]/70">
                  <th scope="col" className="border-b border-[#c9d8f5] py-1">Génération</th>
                  {TABLE_DIVISIONS.map((t) => (
                    <th key={t.generation} scope="col" className="border-b border-[#c9d8f5] py-1">{t.generation}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="py-1 font-semibold">Cellules</th>
                  {TABLE_DIVISIONS.map((t) => (
                    <td key={t.generation} className={`py-1 font-bold ${t.generation === g ? "rounded bg-[#2563EB] text-white" : ""}`}>{t.cellules}</td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="m-0 text-xs text-[#102A66]/70">Le compteur sert seulement à visualiser les divisions, supposées synchronisées, sans mutation ni perte de cellule.</p>
          </>
        ) : (
          <>
            <p className="m-0 font-bold">
              Étape {etapePeau + 1} / 3 : {ETAPES_PEAU[etapePeau].titre}
            </p>
            <p className="m-0">{ETAPES_PEAU[etapePeau].texte}</p>
            <p className="m-0 rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs text-amber-950">La cicatrisation fait aussi intervenir d&apos;autres mécanismes biologiques : la multiplication cellulaire n&apos;en est pas l&apos;unique.</p>
          </>
        )
      }
      questions={<Questions questions={QUESTIONS_CLONE} deverrouille={fait} consigneVerrou="Fais d'abord au moins une division (ou parcours les étapes de la réparation de la peau) : les questions apparaissent ensuite." />}
      conclusion="La multiplication cellulaire conforme permet généralement la conservation du programme génétique initial. Un ensemble de cellules provenant d'une même cellule initiale constitue un clone cellulaire."
      conclusionVisible={fait}
      onRecommencer={recommencer}
      limites={
        <>
          <p>Les cellules humaines ne se divisent pas toutes simultanément, et certaines n&apos;ont pas la capacité de se multiplier. Des mutations peuvent aussi apparaître au cours de divisions successives.</p>
          <p>La simulation représente un modèle simplifié, et non une culture cellulaire réelle. Les phases de la division et la copie de l&apos;ADN ne sont pas détaillées.</p>
        </>
      }
    />
  );
}
