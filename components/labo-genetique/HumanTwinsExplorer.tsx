"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";

import {
  ETAPES_DIZYGOTES,
  ETAPES_MONOZYGOTES,
  MESSAGE_DIZYGOTES,
  MESSAGE_EMPREINTES,
  MESSAGE_ENVIRONNEMENT,
  MESSAGE_MONOZYGOTES,
  QUESTIONS_JUMEAUX,
  TABLEAU_JUMEAUX,
  comparerConditions,
  type ActiviteJumeau,
} from "@/lib/laboGenetique";
import { Bouton, CadreSimulation, GC, Groupe, Oeuf, Pastille, Personne, Questions } from "./ui";

type Mode = "monozygotes" | "dizygotes" | "environnement";

function Spermato({ x, y, couleur = GC.pere }: { x: number; y: number; couleur?: string }) {
  return (
    <g>
      <path d={`M${x - 8} ${y} q-14 -16 -28 0 t-24 0`} fill="none" stroke={couleur} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={x} cy={y} rx={11} ry={8} fill={GC.pereFond} stroke={couleur} strokeWidth={2.5} />
    </g>
  );
}

function Ovocyte({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={26} fill={GC.mereFond} stroke={GC.mere} strokeWidth={3} />
      <ellipse cx={x} cy={y} rx={9} ry={7} fill="#fff" stroke={GC.mere} strokeWidth={2} />
    </g>
  );
}

function Amas({ x, y, r = 12 }: { x: number; y: number; r?: number }) {
  const pts: Array<[number, number]> = [[0, 0], [-1.6, -0.9], [1.6, -0.9], [-0.9, 1.5], [0.9, 1.5], [-1.9, 1.0], [1.9, 1.0]];
  return (
    <g>
      {pts.map(([dx, dy], i) => (
        <circle key={i} cx={x + dx * r} cy={y + dy * r} r={r * 0.95} fill="#FEF3C7" stroke="#B45309" strokeWidth={2} />
      ))}
    </g>
  );
}

function Fleche({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={GC.gris} strokeWidth={3} markerEnd="url(#fj)" />;
}

function Defs() {
  return (
    <defs>
      <marker id="fj" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
        <path d="M0 0 L10 5 L0 10 z" fill={GC.gris} />
      </marker>
    </defs>
  );
}

function SceneMono({ etape }: { etape: number }) {
  return (
    <svg viewBox="0 0 600 360" role="img" aria-label={`Jumeaux monozygotes, étape ${etape + 1} sur 5 : ${ETAPES_MONOZYGOTES[etape].titre}`} className="block h-auto w-full">
      <Defs />
      <text x={300} y={28} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>
        {etape + 1}. {ETAPES_MONOZYGOTES[etape].titre}
      </text>
      {etape === 0 && (
        <g>
          <Ovocyte x={380} y={190} />
          <Spermato x={250} y={160} />
          <Spermato x={240} y={230} couleur="#94A3B8" />
          <text x={380} y={250} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.mere}>Ovocyte</text>
          <text x={190} y={275} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.pere}>Spermatozoïdes</text>
        </g>
      )}
      {etape === 1 && (
        <g>
          <Oeuf x={300} y={190} r={52} />
          <text x={300} y={275} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Une seule cellule-œuf</text>
        </g>
      )}
      {etape === 2 && (
        <g>
          <Amas x={300} y={190} r={20} />
          <text x={300} y={275} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Plusieurs cellules issues de la cellule-œuf</text>
        </g>
      )}
      {etape === 3 && (
        <g>
          <Oeuf x={300} y={80} r={20} />
          <text x={345} y={86} fontSize={17} fill={GC.encre}>origine commune</text>
          <Fleche x1={270} y1={110} x2={170} y2={175} />
          <Fleche x1={330} y1={110} x2={430} y2={175} />
          <Amas x={160} y={220} r={14} />
          <Amas x={440} y={220} r={14} />
          <text x={160} y={280} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.encre}>Embryon 1</text>
          <text x={440} y={280} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.encre}>Embryon 2</text>
          <text x={300} y={330} textAnchor="middle" fontSize={16} fill={GC.gris}>Le moment de la séparation varie : il n&apos;est pas représenté.</text>
        </g>
      )}
      {etape === 4 && (
        <g>
          <Oeuf x={300} y={70} r={18} />
          <Fleche x1={285} y1={92} x2={210} y2={130} />
          <Fleche x1={315} y1={92} x2={390} y2={130} />
          <Personne x={190} base={320} h={170} peau={GC.peau[2]} haut="#0EA5E9" titre="Premier jumeau" />
          <Personne x={410} base={320} h={170} peau={GC.peau[2]} haut="#F97316" titre="Second jumeau" />
          <text x={190} y={344} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.encre}>Jumeau 1</text>
          <text x={410} y={344} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.encre}>Jumeau 2</text>
        </g>
      )}
    </svg>
  );
}

function SceneDizy({ etape }: { etape: number }) {
  return (
    <svg viewBox="0 0 600 360" role="img" aria-label={`Jumeaux dizygotes, étape ${etape + 1} sur 5 : ${ETAPES_DIZYGOTES[etape].titre}`} className="block h-auto w-full">
      <Defs />
      <text x={300} y={28} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>
        {etape + 1}. {ETAPES_DIZYGOTES[etape].titre}
      </text>
      {etape <= 2 && (
        <g>
          <Ovocyte x={400} y={120} />
          <Ovocyte x={400} y={250} />
          <text x={470} y={125} fontSize={17} fontWeight={600} fill={GC.mere}>Ovocyte 1</text>
          <text x={470} y={255} fontSize={17} fontWeight={600} fill={GC.mere}>Ovocyte 2</text>
          {etape >= 1 && <Spermato x={230} y={120} />}
          {etape >= 1 && <Spermato x={230} y={250} />}
          {etape >= 1 && <text x={130} y={175} fontSize={17} fontWeight={600} fill={GC.pere}>Spermatozoïdes</text>}
          {etape >= 2 && <Fleche x1={250} y1={120} x2={366} y2={120} />}
          {etape >= 2 && <Fleche x1={250} y1={250} x2={366} y2={250} />}
          {etape >= 2 && <text x={310} y={190} textAnchor="middle" fontSize={17} fontWeight={700} fill={GC.encre}>Deux fécondations distinctes</text>}
        </g>
      )}
      {etape === 3 && (
        <g>
          <Oeuf x={220} y={190} r={40} />
          <Oeuf x={400} y={190} r={40} />
          <text x={220} y={260} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Cellule-œuf 1</text>
          <text x={400} y={260} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Cellule-œuf 2</text>
        </g>
      )}
      {etape === 4 && (
        <g>
          <Oeuf x={190} y={80} r={18} />
          <Oeuf x={410} y={80} r={18} />
          <Fleche x1={190} y1={104} x2={190} y2={140} />
          <Fleche x1={410} y1={104} x2={410} y2={140} />
          <Personne x={190} base={320} h={160} peau={GC.peau[0]} haut="#0EA5E9" titre="Premier individu" />
          <Personne x={410} base={320} h={150} peau={GC.peau[3]} haut="#A855F7" robe titre="Second individu" />
          <text x={190} y={344} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.encre}>Individu 1</text>
          <text x={410} y={344} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.encre}>Individu 2</text>
        </g>
      )}
    </svg>
  );
}

/** Empreinte fictive agrandie : crêtes concentriques. La variante B diffère par quelques détails (interruption, crête supplémentaire, centre décalé). */
function Empreinte({ cx, cy, variante, differences, nom }: { cx: number; cy: number; variante: "A" | "B"; differences: boolean; nom: string }) {
  const clip = useId();
  const dx = variante === "B" ? 7 : 0;
  const dy = variante === "B" ? -4 : 0;
  const crêtes = Array.from({ length: 8 }, (_, k) => k);
  return (
    <g role="img" aria-label={`Empreinte digitale fictive de ${nom}`}>
      <clipPath id={clip}>
        <ellipse cx={cx} cy={cy} rx={92} ry={112} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={92} ry={112} fill="#FDF2E9" stroke="#92400E" strokeWidth={3} />
      <g clipPath={`url(#${clip})`} fill="none" stroke="#7C2D12" strokeWidth={3} strokeLinecap="round">
        {crêtes.map((k) => (
          <ellipse
            key={k}
            cx={cx + dx}
            cy={cy + dy + 6}
            rx={11 + k * 11.5}
            ry={14 + k * 14}
            strokeDasharray={variante === "B" && k === 3 ? "60 30 400" : undefined}
          />
        ))}
        {variante === "B" && <path d={`M${cx + 28} ${cy - 40} q14 -6 26 6`} />}
        {variante === "B" && <path d={`M${cx - 52} ${cy + 36} q-8 12 -2 26`} />}
        {variante === "A" && <path d={`M${cx - 54} ${cy + 36} q-4 14 0 28`} />}
      </g>
      {differences && (
        <g fill="none" stroke="#C026D3" strokeWidth={3} strokeDasharray="5 4">
          <circle cx={cx + 40} cy={cy - 38} r={20} />
          <circle cx={cx - 52} cy={cy + 48} r={20} />
          <circle cx={cx + 2} cy={cy - 48} r={20} />
        </g>
      )}
    </g>
  );
}

function SceneEmpreintes({ differences }: { differences: boolean }) {
  return (
    <svg viewBox="0 0 600 330" role="img" aria-label="Deux empreintes digitales fictives agrandies, celles de deux jumeaux monozygotes" className="block h-auto w-full">
      <text x={300} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>Deux empreintes fictives agrandies</text>
      <Empreinte cx={150} cy={160} variante="A" differences={differences} nom="Jumeau 1" />
      <Empreinte cx={450} cy={160} variante="B" differences={differences} nom="Jumeau 2" />
      <text x={150} y={304} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Jumeau 1</text>
      <text x={450} y={304} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Jumeau 2</text>
    </svg>
  );
}

function SceneConditions({ a, b }: { a: ActiviteJumeau | null; b: ActiviteJumeau | null }) {
  const lib = (x: ActiviteJumeau | null) => (x === "reguliere" ? "Activité physique régulière" : x === "faible" ? "Activité physique plus faible" : "Conditions à choisir");
  return (
    <svg viewBox="0 0 600 330" role="img" aria-label="Deux jumeaux monozygotes fictifs aux conditions de vie choisies" className="block h-auto w-full">
      <text x={300} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>Deux jumeaux monozygotes fictifs</text>
      <Personne x={160} base={250} h={170} peau={GC.peau[2]} haut="#0EA5E9" titre="Jumeau 1" />
      <Personne x={440} base={250} h={170} peau={GC.peau[2]} haut="#F97316" titre="Jumeau 2" />
      <text x={160} y={276} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Jumeau 1</text>
      <text x={440} y={276} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>Jumeau 2</text>
      <text x={160} y={300} textAnchor="middle" fontSize={17} fill={GC.gris}>{lib(a)}</text>
      <text x={440} y={300} textAnchor="middle" fontSize={17} fill={GC.gris}>{lib(b)}</text>
    </svg>
  );
}

function Stepper({ etape, setEtape, total }: { etape: number; setEtape: (e: number) => void; total: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Bouton onClick={() => setEtape(etape - 1)} disabled={etape === 0}>
        <ChevronLeft size={18} aria-hidden="true" />
        Étape précédente
      </Bouton>
      <Bouton variante="plein" onClick={() => setEtape(etape + 1)} disabled={etape === total - 1}>
        Étape suivante
        <ChevronRight size={18} aria-hidden="true" />
      </Bouton>
    </div>
  );
}

export default function HumanTwinsExplorer({ modeInitial = "monozygotes", haut }: { modeInitial?: Mode; haut?: ReactNode }) {
  const [mode, setMode] = useState<Mode>(modeInitial);
  const [eMono, setEMono] = useState(0);
  const [eDizy, setEDizy] = useState(0);
  const [differences, setDifferences] = useState(false);
  const [empreintesVues, setEmpreintesVues] = useState(false);
  const [vue, setVue] = useState<"empreintes" | "conditions">("empreintes");
  const [a, setA] = useState<ActiviteJumeau | null>(null);
  const [b, setB] = useState<ActiviteJumeau | null>(null);

  const recommencer = () => {
    setEMono(0);
    setEDizy(0);
    setDifferences(false);
    setEmpreintesVues(false);
    setVue("empreintes");
    setA(null);
    setB(null);
  };

  const comparaison = a && b ? comparerConditions(a, b) : null;
  const fait = eMono >= 3 || eDizy >= 3 || empreintesVues || comparaison !== null;
  const colMono = mode !== "dizygotes";

  const cmd =
    mode === "monozygotes" ? (
      <Stepper etape={eMono} setEtape={setEMono} total={ETAPES_MONOZYGOTES.length} />
    ) : mode === "dizygotes" ? (
      <Stepper etape={eDizy} setEtape={setEDizy} total={ETAPES_DIZYGOTES.length} />
    ) : (
      <>
        <Groupe legende="Observation">
          <Pastille actif={vue === "empreintes"} onClick={() => setVue("empreintes")}>Empreintes digitales</Pastille>
          <Pastille actif={vue === "conditions"} onClick={() => setVue("conditions")}>Conditions de vie</Pastille>
        </Groupe>
        {vue === "empreintes" ? (
          <Bouton
            variante="plein"
            onClick={() => {
              setDifferences((d) => !d);
              setEmpreintesVues(true);
            }}
            pressed={differences}
          >
            <Eye size={18} aria-hidden="true" />
            {differences ? "Masquer les différences" : "Mettre en évidence les différences"}
          </Bouton>
        ) : (
          <>
            <Groupe legende="Jumeau 1 (bleu)">
              <Pastille actif={a === "reguliere"} onClick={() => setA("reguliere")}>Activité physique régulière</Pastille>
              <Pastille actif={a === "faible"} onClick={() => setA("faible")}>Activité physique plus faible</Pastille>
            </Groupe>
            <Groupe legende="Jumeau 2 (orange)">
              <Pastille actif={b === "reguliere"} onClick={() => setB("reguliere")}>Activité physique régulière</Pastille>
              <Pastille actif={b === "faible"} onClick={() => setB("faible")}>Activité physique plus faible</Pastille>
            </Groupe>
          </>
        )}
      </>
    );

  const observation =
    mode === "monozygotes" ? (
      <>
        <p className="m-0 font-bold">{ETAPES_MONOZYGOTES[eMono].titre}</p>
        <p className="m-0">{ETAPES_MONOZYGOTES[eMono].texte}</p>
        {eMono >= 3 && <p className="m-0 font-semibold">{MESSAGE_MONOZYGOTES}</p>}
      </>
    ) : mode === "dizygotes" ? (
      <>
        <p className="m-0 font-bold">{ETAPES_DIZYGOTES[eDizy].titre}</p>
        <p className="m-0">{ETAPES_DIZYGOTES[eDizy].texte}</p>
        {eDizy >= 3 && <p className="m-0 font-semibold">{MESSAGE_DIZYGOTES}</p>}
      </>
    ) : vue === "empreintes" ? (
      <>
        <p className="m-0">Compare les deux empreintes : repère les détails qui diffèrent, puis mets les différences en évidence pour vérifier.</p>
        {empreintesVues && <p className="m-0 font-semibold">{MESSAGE_EMPREINTES}</p>}
        <p className="m-0 text-xs text-[#102A66]/70">Empreintes entièrement fictives : aucune donnée biométrique réelle n&apos;est utilisée.</p>
      </>
    ) : comparaison ? (
      <>
        <p className="m-0 font-bold">{comparaison.titre}</p>
        <p className="m-0">{comparaison.texte}</p>
        <p className="m-0 font-semibold">{MESSAGE_ENVIRONNEMENT}</p>
      </>
    ) : (
      <p className="m-0">Choisis les conditions de vie de chacun des deux jumeaux pour afficher la comparaison.</p>
    );

  return (
    <CadreSimulation
      haut={haut}
      titre="Pourquoi les vrais jumeaux se ressemblent-ils autant ?"
      objectif="comprendre l'origine des jumeaux monozygotes et dizygotes, et la relation entre proximité génétique et caractères observables."
      introduction={
        <>
          <p>Certains jumeaux proviennent initialement d&apos;une même cellule-œuf, tandis que d&apos;autres proviennent de deux cellules-œufs différentes. Leur origine embryonnaire permet de comprendre leur proximité génétique.</p>
          <p>Cependant, une grande proximité génétique ne signifie pas que tous leurs caractères sont parfaitement identiques.</p>
        </>
      }
      consigne="choisis un mode, puis parcours les étapes ou manipule les commandes."
      scene={mode === "monozygotes" ? <SceneMono etape={eMono} /> : mode === "dizygotes" ? <SceneDizy etape={eDizy} /> : vue === "empreintes" ? <SceneEmpreintes differences={differences} /> : <SceneConditions a={a} b={b} />}
      commandes={
        <>
          <Groupe legende="Mode">
            <Pastille actif={mode === "monozygotes"} onClick={() => setMode("monozygotes")}>Vrais jumeaux</Pastille>
            <Pastille actif={mode === "dizygotes"} onClick={() => setMode("dizygotes")}>Faux jumeaux</Pastille>
            <Pastille actif={mode === "environnement"} onClick={() => setMode("environnement")}>Influence de l&apos;environnement</Pastille>
          </Groupe>
          {cmd}
        </>
      }
      observation={
        <>
          {observation}
          <div className="min-w-0 overflow-x-auto pt-1">
            <table className="w-full min-w-[22rem] border-collapse text-left text-xs">
              <caption className="mb-1 text-left font-bold text-[#102A66]">Tableau comparatif</caption>
              <thead>
                <tr className="text-[#102A66]/70">
                  <th scope="col" className="border-b border-[#c9d8f5] px-1.5 py-1">Critère</th>
                  <th scope="col" className={`border-b border-[#c9d8f5] px-1.5 py-1 ${colMono ? "bg-[#DBEAFE] text-[#102A66]" : ""}`}>Jumeaux monozygotes</th>
                  <th scope="col" className={`border-b border-[#c9d8f5] px-1.5 py-1 ${!colMono ? "bg-[#EDE9FE] text-[#102A66]" : ""}`}>Jumeaux dizygotes</th>
                </tr>
              </thead>
              <tbody>
                {TABLEAU_JUMEAUX.map((l) => (
                  <tr key={l.critere}>
                    <th scope="row" className="border-b border-[#e2e8f0] px-1.5 py-1 font-semibold">{l.critere}</th>
                    <td className={`border-b border-[#e2e8f0] px-1.5 py-1 ${colMono ? "bg-[#DBEAFE]/60 font-bold" : ""}`}>{l.monozygotes}</td>
                    <td className={`border-b border-[#e2e8f0] px-1.5 py-1 ${!colMono ? "bg-[#EDE9FE]/60 font-bold" : ""}`}>{l.dizygotes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
      questions={<Questions questions={QUESTIONS_JUMEAUX} deverrouille={fait} consigneVerrou="Parcours d'abord les étapes d'un mode (ou observe les empreintes ou les conditions de vie) : les questions apparaissent ensuite." />}
      conclusion="Une origine génétique commune explique la grande proximité génétique des jumeaux monozygotes. Cependant, la réalisation de nombreux caractères dépend également des conditions de développement et de l'environnement."
      conclusionVisible={fait}
      onRecommencer={recommencer}
      limites={
        <>
          <p>La séparation embryonnaire des jumeaux monozygotes n&apos;intervient pas nécessairement juste après la première division : son moment varie et n&apos;est pas représenté.</p>
          <p>Les empreintes et les conditions de vie sont fictives. Aucun effet de l&apos;activité physique n&apos;est présenté comme systématique ou garanti, et aucune masse musculaire, taille ou poids n&apos;est calculé.</p>
        </>
      }
    />
  );
}
