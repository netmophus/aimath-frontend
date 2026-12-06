"use client";

import { useState, type KeyboardEvent } from "react";

import { comptageStructure, type EtatStructure } from "@/lib/rcc/moteur";
import { QUESTIONS_RC } from "@/lib/rcc/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "@/components/labo-adn/ui";
import { COULEUR, CONTOUR, ENCRE } from "./dessins";

type Onglet = "structures" | "condensation" | "chromosome" | "permanence";

// ─── A. Niveaux ──────────────────────────────────────────────────────────────────────────────────────────
type Niveau = "cellule" | "chromatine" | "nucleosomes" | "adn" | "chromosome";
const NIVEAUX: readonly { id: Niveau; nom: string; definition: string }[] = [
  { id: "cellule", nom: "Cellule et noyau", definition: "Le noyau d'une cellule eucaryote contient la majeure partie de l'ADN de la cellule, entouré d'une enveloppe nucléaire." },
  { id: "chromatine", nom: "Chromatine", definition: "La chromatine est l'ensemble constitué principalement d'ADN nucléaire associé à des protéines, notamment les histones. Elle est peu condensée en interphase." },
  { id: "nucleosomes", nom: "Nucléosomes et histones", definition: "Un nucléosome est une unité d'organisation de la chromatine : une portion d'ADN enroulée autour d'un complexe d'histones, comme des perles sur un fil." },
  { id: "adn", nom: "Molécule d'ADN", definition: "L'ADN est une molécule en double hélice formée de deux brins complémentaires : c'est le support de l'information génétique. Le dessin est très simplifié." },
  { id: "chromosome", nom: "Chromosome condensé", definition: "Pendant la division, la chromatine se condense : chaque chromosome devient une structure compacte, visible au microscope optique, constituée d'ADN associé à des protéines." },
];

function NiveauDessin({ n }: { n: Niveau }) {
  switch (n) {
    case "cellule":
      return (
        <g>
          <ellipse cx={200} cy={110} rx={170} ry={95} fill="#fffbe8" stroke="#94a3b8" strokeWidth={3} />
          <circle cx={200} cy={110} r={52} fill="#eef2ff" stroke="#4f46e5" strokeWidth={3} />
          <circle cx={215} cy={100} r={9} fill="#a78bfa" />
          <path d="M170 120 q10 -14 20 0 t20 0 t20 0" fill="none" stroke="#6366f1" strokeWidth={2} />
          <text x={200} y={192} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Cellule (cytoplasme) · noyau au centre</text>
        </g>
      );
    case "chromatine":
      return (
        <g>
          <circle cx={200} cy={105} r={90} fill="#eef2ff" stroke="#4f46e5" strokeWidth={3} />
          <path d="M140 80 q20 -30 40 0 t40 5 t30 -10 M130 120 q25 25 45 0 t45 5 t30 -5 M155 150 q20 -25 40 0 t40 -5 M165 60 q30 10 20 35 t30 20" fill="none" stroke="#6366f1" strokeWidth={3} strokeLinecap="round" />
          <text x={200} y={212} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Chromatine : fibres peu condensées</text>
        </g>
      );
    case "nucleosomes":
      return (
        <g>
          <path d="M20 110 Q80 70 120 110 T220 110 T320 110 T385 110" fill="none" stroke="#475569" strokeWidth={3} />
          {[75, 135, 195, 255, 315].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy={110 + (i % 2 ? 6 : -6)} r={22} fill="#fbbf24" stroke="#92400e" strokeWidth={2} />
              <path d={`M${x - 18} ${100 + (i % 2 ? 6 : -6)} q18 -14 36 0 M${x - 18} ${118 + (i % 2 ? 6 : -6)} q18 14 36 0`} fill="none" stroke="#1d4ed8" strokeWidth={3} />
            </g>
          ))}
          <text x={200} y={175} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Histones (jaune) · ADN enroulé (bleu)</text>
        </g>
      );
    case "adn":
      return (
        <g>
          {Array.from({ length: 16 }, (_, i) => {
            const x = 30 + i * 22;
            const y1 = 110 + 38 * Math.sin(i * 0.7);
            const y2 = 110 - 38 * Math.sin(i * 0.7);
            return <line key={i} x1={x} y1={y1} x2={x} y2={y2} stroke="#94a3b8" strokeWidth={3} />;
          })}
          <path d={Array.from({ length: 80 }, (_, i) => `${i ? "L" : "M"}${30 + i * 4.4} ${110 + 38 * Math.sin(i * 0.14)}`).join(" ")} fill="none" stroke="#2563EB" strokeWidth={4} />
          <path d={Array.from({ length: 80 }, (_, i) => `${i ? "L" : "M"}${30 + i * 4.4} ${110 - 38 * Math.sin(i * 0.14)}`).join(" ")} fill="none" stroke="#dc2626" strokeWidth={4} />
          <text x={200} y={190} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Double hélice (schéma simplifié)</text>
        </g>
      );
    case "chromosome":
      return (
        <g>
          {[-9, 9].map((dx) => (
            <g key={dx} transform={`translate(${200 + dx} 100)`}>
              <rect x={-9} y={-70} width={18} height={140} rx={9} fill={COULEUR.A1} stroke={CONTOUR.A1} strokeWidth={1.5} />
              <rect x={-10} y={-18} width={20} height={5} fill="#fff" />
            </g>
          ))}
          <text x={200} y={192} textAnchor="middle" fontSize={12} fontWeight={700} fill={ENCRE}>Chromosome condensé, à deux chromatides</text>
        </g>
      );
  }
}

function ActiviteStructures() {
  const [n, setN] = useState<Niveau>("cellule");
  const niveau = NIVEAUX.find((x) => x.id === n)!;
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
        <svg viewBox="0 0 400 220" role="img" aria-label={`Niveau : ${niveau.nom}`} className="block h-auto w-full">
          <rect width={400} height={220} fill="#f8fbff" />
          <NiveauDessin n={n} />
        </svg>
        <p className="m-0 mt-1 text-xs text-[#102A66]/80">Schémas non à l&apos;échelle : les niveaux ne représentent pas une succession obligatoire et universelle de compactions.</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Choisis une structure">
          <div className="flex flex-wrap gap-2">
            {NIVEAUX.map((x, i) => (
              <Pastille key={x.id} actif={n === x.id} onClick={() => setN(x.id)}>
                {i + 1}. {x.nom}
              </Pastille>
            ))}
          </div>
        </Panneau>
        <Panneau titre={niveau.nom} ton="resultat">
          <p aria-live="polite" className="m-0 text-sm text-[#102A66]">
            {niveau.definition}
          </p>
        </Panneau>
      </div>
    </div>
  );
}

// ─── B. Condensation ─────────────────────────────────────────────────────────────────────────────────────
const NB_PTS = 70;
function pointFil(i: number, c: number): [number, number] {
  const lache: [number, number] = [30 + (i * 340) / (NB_PTS - 1), 110 + 55 * Math.sin(i * 0.55) * Math.cos(i * 0.13)];
  const compact: [number, number] = [200 + 11 * Math.sin(i * 1.9), 30 + (i * 160) / (NB_PTS - 1)];
  return [lache[0] + (compact[0] - lache[0]) * c, lache[1] + (compact[1] - lache[1]) * c];
}
function ActiviteCondensation() {
  const [v, setV] = useState(0);
  const c = v / 100;
  const d = Array.from({ length: NB_PTS }, (_, i) => {
    const [x, y] = pointFil(i, c);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  const etat = v < 25 ? "chromatine peu condensée (type interphase)" : v < 75 ? "condensation intermédiaire" : "chromosome fortement condensé (type division)";
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
        <svg viewBox="0 0 400 220" role="img" aria-label={`Fil d'ADN du modèle, condensation ${v} %`} className="block h-auto w-full">
          <rect width={400} height={220} fill="#f8fbff" />
          <path d={d} fill="none" stroke={COULEUR.A1} strokeWidth={4 + c * 3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Commande">
          <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
            Condensation : {v} %
            <input type="range" min={0} max={100} step={1} value={v} onChange={(e) => setV(Number(e.target.value))} className="min-h-11 w-full accent-[#2563EB]" />
          </label>
        </Panneau>
        <Panneau titre="Observation" ton="resultat">
          <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
            <p className="m-0 font-bold">{etat}</p>
            <p className="m-0">Quantité d&apos;ADN du modèle : une molécule, inchangée. Identité de l&apos;ADN : inchangée.</p>
            <p className="m-0">Seule l&apos;organisation dans l&apos;espace du matériel génétique change : l&apos;ADN est replié et compacté, il ne disparaît pas.</p>
            <p className="m-0 text-xs text-[#102A66]/80">Modèle simplifié : il ne décrit pas une suite universelle et obligatoire de niveaux de compaction.</p>
          </div>
        </Panneau>
      </div>
    </div>
  );
}

// ─── C. Structure du chromosome ────────────────────────────────────────────────────────────────────────
type Partie = "chromatide" | "centromere" | "p" | "q" | "telomeres";
const PARTIES: readonly { id: Partie; nom: string; definition: string }[] = [
  { id: "chromatide", nom: "Chromatide", definition: "Unité structurale d'un chromosome contenant une molécule d'ADN chromosomique à deux brins associée à des protéines." },
  { id: "centromere", nom: "Centromère", definition: "Région particulière du chromosome participant à sa répartition ; elle correspond généralement à une constriction visible sur le chromosome condensé." },
  { id: "p", nom: "Bras court p", definition: "Bras court d'un chromosome : partie comprise entre le centromère et l'extrémité la plus proche (désignation cytogénétique p)." },
  { id: "q", nom: "Bras long q", definition: "Bras long d'un chromosome : partie comprise entre le centromère et l'autre extrémité (désignation cytogénétique q)." },
  { id: "telomeres", nom: "Télomères", definition: "Régions situées aux extrémités d'un chromosome nucléaire linéaire ; elles participent à sa protection." },
];

const H = 150; // hauteur d'une chromatide
const CEN = 52; // position du centromère depuis le haut

function UneChromatide({ x, sel }: { x: number; sel: Partie | null }) {
  const haut = 20;
  const surl = (p: Partie) => sel === p;
  return (
    <g transform={`translate(${x} ${haut})`}>
      <rect x={-9} y={0} width={18} height={H} rx={9} fill={COULEUR.A1} stroke={CONTOUR.A1} strokeWidth={1.5} />
      <rect x={-10} y={CEN - 3} width={20} height={6} fill="#fff" />
      {surl("chromatide") && <rect x={-13} y={-4} width={26} height={H + 8} rx={12} fill="none" stroke="#f59e0b" strokeWidth={3} strokeDasharray="5 3" />}
      {surl("p") && <rect x={-13} y={-4} width={26} height={CEN - 4} rx={10} fill="#f59e0b" opacity={0.45} />}
      {surl("q") && <rect x={-13} y={CEN + 4} width={26} height={H - CEN} rx={10} fill="#f59e0b" opacity={0.45} />}
      {surl("centromere") && <rect x={-14} y={CEN - 7} width={28} height={14} rx={4} fill="none" stroke="#f59e0b" strokeWidth={3.5} />}
      {surl("telomeres") && (
        <>
          <rect x={-13} y={-3} width={26} height={14} rx={7} fill="#f59e0b" opacity={0.7} />
          <rect x={-13} y={H - 11} width={26} height={14} rx={7} fill="#f59e0b" opacity={0.7} />
        </>
      )}
    </g>
  );
}

function ActiviteChromosome() {
  const [etat, setEtat] = useState<EtatStructure>("non-duplique");
  const [sel, setSel] = useState<Partie | null>(null);
  const cpt = comptageStructure(etat);
  const part = PARTIES.find((p) => p.id === sel);
  const xs = etat === "non-duplique" ? [200] : etat === "duplique" ? [191, 209] : [130, 270];
  const cle = (e: KeyboardEvent, p: Partie) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSel(p);
    }
  };
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
        <svg viewBox="0 0 400 220" role="img" aria-label={`Chromosome : ${cpt.chromosomes} chromosome(s), ${cpt.chromatides} chromatide(s)`} className="block h-auto w-full">
          <rect width={400} height={220} fill="#f8fbff" />
          {xs.map((x) => (
            <UneChromatide key={x} x={x} sel={sel} />
          ))}
          {/* zones sélectionnables (clavier et souris) */}
          {xs.map((x) => (
            <g key={`z${x}`}>
              <rect x={x - 12} y={16} width={24} height={34} fill="transparent" role="button" tabIndex={0} aria-label="Bras court p" onClick={() => setSel("p")} onKeyDown={(e) => cle(e, "p")} style={{ cursor: "pointer" }} />
              <rect x={x - 12} y={72} width={24} height={98} fill="transparent" role="button" tabIndex={0} aria-label="Bras long q" onClick={() => setSel("q")} onKeyDown={(e) => cle(e, "q")} style={{ cursor: "pointer" }} />
            </g>
          ))}
          <g fontSize={11} fontWeight={700} fill={ENCRE}>
            <text x={20} y={46}>p (bras court)</text>
            <text x={20} y={122}>q (bras long)</text>
            <text x={20} y={78}>centromère</text>
          </g>
        </svg>
        <p className="m-0 mt-1 text-xs text-[#102A66]/80">Un chromosome dupliqué est un seul chromosome à deux chromatides sœurs identiques.</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Commandes">
          <Groupe legende="État du chromosome">
            <Pastille actif={etat === "non-duplique"} onClick={() => setEtat("non-duplique")}>Non dupliqué</Pastille>
            <Pastille actif={etat === "duplique"} onClick={() => setEtat("duplique")}>Dupliqué</Pastille>
            <Pastille actif={etat === "separe"} onClick={() => setEtat("separe")}>Après séparation</Pastille>
          </Groupe>
          <Groupe legende="Partie à repérer">
            {PARTIES.map((p) => (
              <Pastille key={p.id} actif={sel === p.id} onClick={() => setSel(sel === p.id ? null : p.id)}>
                {p.nom}
              </Pastille>
            ))}
          </Groupe>
        </Panneau>
        <Panneau titre="Observation" ton="resultat">
          <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="text-xs text-[#102A66]/80">
                  <th className="py-1 pr-2">Chromosomes</th>
                  <th className="px-2">Chromatides</th>
                  <th className="pl-2">Molécules d&apos;ADN</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#c9d8f5] font-bold">
                  <td className="py-1 pr-2">{cpt.chromosomes}</td>
                  <td className="px-2">{cpt.chromatides}</td>
                  <td className="pl-2">{cpt.adn}</td>
                </tr>
              </tbody>
            </table>
            {part ? (
              <p className="m-0">
                <span className="font-bold">{part.nom} : </span>
                {part.definition}
              </p>
            ) : (
              <p className="m-0">Sélectionne une partie pour afficher sa définition.</p>
            )}
          </div>
        </Panneau>
      </div>
    </div>
  );
}

// ─── D. Permanence de l'ADN ────────────────────────────────────────────────────────────────────────────
function ActivitePermanence() {
  const [revele, setRevele] = useState(false);
  const fond = revele ? "#c026d3" : "#cbd5e1";
  const bord = revele ? "#86198f" : "#94a3b8";
  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
        <svg viewBox="0 0 600 190" role="img" aria-label={revele ? "ADN révélé en magenta dans les trois états" : "Trois états cellulaires avant la révélation de l'ADN"} className="block h-auto w-full">
          <rect width={600} height={190} fill="#f8fbff" />
          {/* noyau interphasique */}
          <circle cx={100} cy={85} r={55} fill="#fff" stroke="#4f46e5" strokeWidth={2.5} />
          <path d="M65 70 q12 -18 24 0 t24 0 t24 0 M65 95 q12 18 24 0 t24 0 M72 112 q14 -10 28 0 t28 0" fill="none" stroke={fond} strokeWidth={6} strokeLinecap="round" />
          {/* chromosomes métaphasiques */}
          {[[260, 70, 8], [280, 70, 10], [300, 70, 8], [320, 70, 10], [270, 110, 8], [290, 112, 10], [310, 110, 8]].map(([x, y, h], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x={-4.5} y={-h * 2.2} width={9} height={h * 4.4} rx={4.5} fill={fond} stroke={bord} strokeWidth={1} />
            </g>
          ))}
          {/* noyaux fils */}
          <ellipse cx={460} cy={85} rx={36} ry={52} fill="#fff" stroke="#4f46e5" strokeWidth={2.5} />
          <ellipse cx={540} cy={85} rx={36} ry={52} fill="#fff" stroke="#4f46e5" strokeWidth={2.5} />
          <path d="M440 75 q10 -14 20 0 t20 0 M440 98 q10 14 20 0 t20 0 M520 75 q10 -14 20 0 t20 0 M520 98 q10 14 20 0 t20 0" fill="none" stroke={fond} strokeWidth={6} strokeLinecap="round" />
          <g fontSize={12} fontWeight={700} fill={ENCRE} textAnchor="middle">
            <text x={100} y={168}>Noyau interphasique</text>
            <text x={290} y={168}>Chromosomes métaphasiques</text>
            <text x={500} y={168}>Noyaux fils en formation</text>
          </g>
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton variante="plein" onClick={() => setRevele((r) => !r)} pressed={revele}>
          {revele ? "Masquer l'ADN" : "Révéler l'ADN"}
        </Bouton>
      </div>
      <Panneau titre="Observation" ton="resultat">
        <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
          <p className="m-0">{revele ? "L'ADN est révélé en magenta dans le noyau interphasique, dans les chromosomes de la métaphase et dans les noyaux fils : il est présent à chaque stade, seule son organisation change." : "Avant la révélation, on distingue les structures nucléaires, mais pas encore leur contenu en ADN."}</p>
          <p className="m-0 text-xs text-[#102A66]/80">Modèle pédagogique qualitatif d&apos;une coloration de Feulgen : la couleur indique la présence d&apos;ADN, pas sa quantité. L&apos;intensité de la coloration n&apos;est pas une mesure de la quantité d&apos;ADN.</p>
        </div>
      </Panneau>
    </div>
  );
}

/** ADN, chromatine et chromosomes : quatre activités (structures, condensation, structure chromosomique, permanence). */
export default function ChromosomeStructureExplorer(props: PropsActivite) {
  const [o, setO] = useState<Onglet>("structures");
  const onglets: readonly { id: Onglet; nom: string }[] = [
    { id: "structures", nom: "A. Structures" },
    { id: "condensation", nom: "B. Condensation" },
    { id: "chromosome", nom: "C. Chromosome" },
    { id: "permanence", nom: "D. Permanence" },
  ];
  return (
    <CadreActivite
      titre="ADN et chromosomes"
      objectif="comprendre la relation entre ADN, chromatine et chromosomes."
      introduction={<p>L&apos;ADN est le support de l&apos;information génétique. Selon le moment du cycle cellulaire, il est peu condensé (chromatine) ou fortement condensé (chromosome).</p>}
      consigne="choisis une activité, manipule le modèle, puis lis l'observation."
      selecteur={
        <Groupe legende="Activité">
          {onglets.map((t) => (
            <Pastille key={t.id} actif={o === t.id} onClick={() => setO(t.id)}>
              {t.nom}
            </Pastille>
          ))}
        </Groupe>
      }
      corps={o === "structures" ? <ActiviteStructures /> : o === "condensation" ? <ActiviteCondensation /> : o === "chromosome" ? <ActiviteChromosome /> : <ActivitePermanence />}
      questions={QUESTIONS_RC.adn}
      onBilan={props.onBilan}
      onRecommencer={props.onRecommencer}
      onRetour={props.onRetour}
      limites={
        <>
          <p>Les schémas sont simplifiés et non à l&apos;échelle ; ils ne représentent pas une succession universelle de niveaux de compaction.</p>
          <p>La coloration magenta est un modèle qualitatif : elle ne mesure pas la quantité d&apos;ADN.</p>
        </>
      }
    />
  );
}
