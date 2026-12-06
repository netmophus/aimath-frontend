"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

import { etatAnimation, NB_ETAPES } from "@/lib/rcc/animation";
import { comptagesEtape, ETAPES } from "@/lib/rcc/moteur";
import { QUESTIONS_RC } from "@/lib/rcc/questions";
import { CadreActivite, Bouton, Groupe, Panneau, Pastille, useMouvementReduit, type PropsActivite } from "@/components/labo-adn/ui";
import { COULEUR, Chromatide, ENCRE, Etiquette } from "./dessins";

type TypeCellule = "animale" | "vegetale";

const EXPLICATIONS: readonly string[] = [
  "Interphase, avant duplication : le noyau est délimité par son enveloppe et la chromatine est peu condensée. Le modèle compte 4 chromosomes à une chromatide.",
  "Interphase, après duplication complète : chaque chromosome possède maintenant deux chromatides sœurs (sans développer ici le mécanisme de la copie). Il y a toujours 4 chromosomes, mais 8 chromatides.",
  "Prophase : les chromosomes se condensent et deviennent visibles, le fuseau mitotique s'organise. À la fin de la prophase, l'enveloppe nucléaire se désorganise progressivement.",
  "Métaphase : les quatre chromosomes dupliqués s'alignent individuellement dans la région équatoriale ; les deux chromatides sœurs de chacun sont reliées aux pôles opposés. Les homologues ne sont pas appariés.",
  "Anaphase : les chromatides sœurs se séparent et deviennent des chromosomes fils indépendants. Huit chromosomes migrent vers les pôles : chaque pôle reçoit A1, A2, B1 et B2.",
  "Télophase : deux noyaux fils se reforment aux pôles et les chromosomes se décondensent progressivement. La division du cytoplasme commence.",
  "Cytodiérèse : le cytoplasme se divise. Chaque cellule fille possède 4 chromosomes à une chromatide : A1, A2, B1 et B2.",
];

function ChromatinePaires({ x, y, echelle, duplication }: { x: number; y: number; echelle: number; duplication: number }) {
  const ids = ["A1", "A2", "B1", "B2"] as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`} fill="none" strokeLinecap="round">
      {ids.map((id, i) => {
        const dy = (i - 1.5) * 30;
        const d = `M-62 ${dy} q15 -16 30 0 t30 0 t30 0 t30 0`;
        return (
          <g key={id}>
            <path d={d} stroke={COULEUR[id]} strokeWidth={3} />
            <path d={d} transform="translate(0 6)" stroke={COULEUR[id]} strokeWidth={3} opacity={duplication} />
          </g>
        );
      })}
    </g>
  );
}

function Centrosome({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#475569" stroke="#1e293b" strokeWidth={0.8}>
      <rect x={-3} y={-9} width={6} height={13} rx={2.5} />
      <rect x={-9} y={3} width={13} height={6} rx={2.5} />
    </g>
  );
}

function Scene({ p, type }: { p: number; type: TypeCellule }) {
  const e = etatAnimation(p);
  const animale = type === "animale";
  const d = e.sillon;
  const pince = d * 140;
  const contour = animale
    ? `M300 ${40 + pince} C200 40 40 80 40 180 C40 280 200 320 300 ${320 - pince} C400 320 560 280 560 180 C560 80 400 40 300 ${40 + pince} Z`
    : "M70 40 H530 Q560 40 560 70 V290 Q560 320 530 320 H70 Q40 320 40 290 V70 Q40 40 70 40 Z";
  const gauches = e.chromatides.filter((c) => c.copie === 0);
  const droites = e.chromatides.filter((c) => c.copie === 1);
  return (
    <svg viewBox="0 0 600 360" role="img" aria-label={`Cellule ${animale ? "animale" : "végétale"} du modèle 2n = 4 : ${ETAPES[Math.round(p)].titre}`} className="block h-auto w-full">
      <rect x={0} y={0} width={600} height={360} fill="#f8fbff" />
      {/* cytoplasme et membrane / paroi */}
      <path d={contour} fill="#fffbe8" stroke={animale ? "#94a3b8" : "#15803d"} strokeWidth={animale ? 3 : 6} />
      {!animale && <rect x={297} y={40} width={6} height={280} fill="#15803d" opacity={0.85} style={{ transformBox: "fill-box", transformOrigin: "center", transform: `scaleY(${d})` }} />}
      {/* fuseau mitotique */}
      <g stroke="#64748b" strokeWidth={1.2} opacity={e.fuseau} fill="none">
        {gauches.map((c) => (
          <line key={`fl-${c.id}`} x1={75} y1={180} x2={c.x} y2={c.y} />
        ))}
        {droites.map((c) => (
          <line key={`fr-${c.id}`} x1={525} y1={180} x2={c.x} y2={c.y} />
        ))}
      </g>
      {animale && (
        <g opacity={e.poles}>
          <Centrosome x={75} y={180} />
          <Centrosome x={525} y={180} />
        </g>
      )}
      {/* noyau central */}
      <g opacity={e.enveloppeCentre}>
        <ellipse cx={300} cy={180} rx={118} ry={108} fill="#eef2ff" fillOpacity={0.55} stroke="#4f46e5" strokeWidth={2.5} strokeDasharray={e.enveloppeCentre < 0.99 ? "7 5" : undefined} />
        <circle cx={352} cy={150} r={11} fill="#a78bfa" opacity={e.chromatineCentre > 0.5 ? 1 : 0} />
      </g>
      <g opacity={e.chromatineCentre}>
        <ChromatinePaires x={290} y={182} echelle={1} duplication={e.duplication} />
      </g>
      {/* noyaux fils */}
      <g opacity={e.enveloppeFilles}>
        <ellipse cx={150} cy={180} rx={62} ry={96} fill="#eef2ff" fillOpacity={0.55} stroke="#4f46e5" strokeWidth={2.5} />
        <ellipse cx={450} cy={180} rx={62} ry={96} fill="#eef2ff" fillOpacity={0.55} stroke="#4f46e5" strokeWidth={2.5} />
      </g>
      <g opacity={e.chromatineFilles}>
        <ChromatinePaires x={150} y={182} echelle={0.8} duplication={0} />
        <ChromatinePaires x={450} y={182} echelle={0.8} duplication={0} />
      </g>
      {/* chromosomes condensés (une chromatide chacune ; deux chromatides sœurs côte à côte avant l'anaphase) */}
      <g opacity={e.chromosomes}>
        {e.chromatides.map((c) => (
          <g key={`${c.id}-${c.copie}`} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`}>
            <Chromatide id={c.id} largeur={8 * e.largeur} />
          </g>
        ))}
        {e.chromatides
          .filter((c) => c.copie === 0 || p >= 3.4)
          .map((c) => {
            const sep = p >= 3.4;
            const g = c.copie === 0;
            if (!sep && !g) return null;
            const dx = sep ? (g ? -11 : 11) : -13;
            return (
              <g key={`t-${c.id}-${c.copie}`} opacity={p >= 3.4 || p <= 2.6 ? 1 : 0.9}>
                <Etiquette x={c.x + dx} y={c.y + 4} ancre={sep ? (g ? "end" : "start") : "end"} taille={11}>
                  {c.id}
                </Etiquette>
              </g>
            );
          })}
      </g>
      {/* légendes de la cellule */}
      <Etiquette x={300} y={346} taille={12}>
        {animale ? "Cellule animale (modèle fictif 2n = 4)" : "Cellule végétale (modèle fictif 2n = 4)"}
      </Etiquette>
      <text x={20} y={22} fontSize={11} fill={ENCRE} fontFamily="system-ui, sans-serif">
        {p >= 5.5 ? "Cytodiérèse" : p >= 1.9 ? "Mitose" : "Interphase"}
      </text>
    </svg>
  );
}

/** Animation interactive : étapes, lecture, vitesse, cellule animale ou végétale, compteurs. */
export default function MitoseAnimation(props: PropsActivite) {
  const reduit = useMouvementReduit();
  const [type, setType] = useState<TypeCellule>("animale");
  const [cible, setCible] = useState(0);
  const [progres, setProgres] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const progresRef = useRef(0);
  const cibleRef = useRef(0);
  const vitesseRef = useRef(1);
  const lectureRef = useRef(false);
  const attente = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    cibleRef.current = cible;
  }, [cible]);
  useEffect(() => {
    vitesseRef.current = vitesse;
  }, [vitesse]);
  useEffect(() => {
    lectureRef.current = lecture;
  }, [lecture]);

  // boucle de rendu : s'arrête quand la cible est atteinte ; nettoyée au démontage
  useEffect(() => {
    if (reduit) return;
    let raf = 0;
    let dernier = performance.now();
    const boucle = (t: number) => {
      const dt = Math.min(60, t - dernier);
      dernier = t;
      const ecart = cibleRef.current - progresRef.current;
      if (Math.abs(ecart) > 0.001) {
        const pas = (dt / 900) * vitesseRef.current * 1.4;
        progresRef.current = Math.abs(ecart) <= pas ? cibleRef.current : progresRef.current + Math.sign(ecart) * pas;
        setProgres(progresRef.current);
      }
      raf = requestAnimationFrame(boucle);
    };
    raf = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(raf);
  }, [reduit, cible]);

  // lecture automatique : avance d'une étape après une pause proportionnelle à la vitesse
  useEffect(() => {
    if (!lecture) return;
    if (cible >= NB_ETAPES - 1) {
      attente.current = setTimeout(() => setLecture(false), 0);
    } else {
      attente.current = setTimeout(() => setCible((c) => Math.min(NB_ETAPES - 1, c + 1)), (reduit ? 2200 : 2300) / vitesse);
    }
    return () => {
      if (attente.current) clearTimeout(attente.current);
      attente.current = null;
    };
  }, [lecture, cible, vitesse, reduit]);

  const aller = (i: number) => {
    setLecture(false);
    setCible(Math.max(0, Math.min(NB_ETAPES - 1, i)));
  };
  const etape = ETAPES[cible];
  const comptages = comptagesEtape(etape.id);
  const groupes = ["Interphase", "Prophase", "Métaphase", "Anaphase", "Télophase", "Cytodiérèse"] as const;
  const indexFrise = (g: (typeof groupes)[number]) => ETAPES.findIndex((x) => x.frise === g);
  const friseActive = etape.frise;

  const commandes = (
    <div className="flex min-w-0 flex-col gap-3">
      <Groupe legende="Type de cellule">
        <Pastille actif={type === "animale"} onClick={() => setType("animale")}>
          Animale
        </Pastille>
        <Pastille actif={type === "vegetale"} onClick={() => setType("vegetale")}>
          Végétale
        </Pastille>
      </Groupe>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => aller(cible - 1)} disabled={cible === 0} label="Étape précédente">
          <ChevronLeft size={18} aria-hidden="true" />
          Précédente
        </Bouton>
        <Bouton
          variante="plein"
          onClick={() => {
            if (!lecture && cible >= NB_ETAPES - 1) setCible(0);
            setLecture((l) => !l);
          }}
          label={lecture ? "Pause" : "Lecture"}
        >
          {lecture ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {lecture ? "Pause" : "Lecture"}
        </Bouton>
        <Bouton onClick={() => aller(cible + 1)} disabled={cible >= NB_ETAPES - 1} label="Étape suivante">
          Suivante
          <ChevronRight size={18} aria-hidden="true" />
        </Bouton>
        <Bouton
          onClick={() => {
            setLecture(false);
            setCible(0);
          }}
          label="Réinitialiser l'animation"
        >
          <RotateCcw size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
      </div>
      <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
        Vitesse : ×{vitesse}
        <input type="range" min={0.5} max={2} step={0.5} value={vitesse} onChange={(ev) => setVitesse(Number(ev.target.value))} className="min-h-11 w-full accent-[#2563EB]" />
      </label>
      <Groupe legende="Aller directement à une phase">
        {groupes.map((g) => (
          <Pastille key={g} actif={friseActive === g} onClick={() => aller(indexFrise(g))}>
            {g}
          </Pastille>
        ))}
      </Groupe>
    </div>
  );

  const observation = (
    <>
      <p className="m-0 text-xs font-bold uppercase tracking-wide text-[#102A66]/70">
        {etape.groupe} · étape {cible + 1} sur {NB_ETAPES}
      </p>
      <p className="m-0 text-base font-extrabold">{etape.titre}</p>
      <p className="m-0">{EXPLICATIONS[cible]}</p>
      {cible >= 5 && (
        <p className="m-0">
          {type === "animale"
            ? "Cellule animale : un sillon de division progresse vers l'intérieur et étrangle la cellule."
            : "Cellule végétale : une plaque cellulaire progresse du centre vers la périphérie ; il n'y a ni sillon ni centriole."}
        </p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Compteurs de l&apos;étape</caption>
          <thead>
            <tr className="text-xs text-[#102A66]/80">
              <th className="py-1 pr-2 font-bold">Décompte</th>
              <th className="px-2 font-bold">Chromosomes</th>
              <th className="px-2 font-bold">Chromatides</th>
              <th className="pl-2 font-bold">ADN chromosomique</th>
            </tr>
          </thead>
          <tbody>
            {comptages.map((c) => (
              <tr key={c.libelle} className="border-t border-[#c9d8f5]">
                <td className="py-1 pr-2 font-semibold">{c.libelle}</td>
                <td className="px-2" data-testid="cpt-chromosomes">
                  {c.chromosomes}
                </td>
                <td className="px-2">{c.chromatides}</td>
                <td className="pl-2">{c.adn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-xs text-[#102A66]/80">Convention scolaire : un chromosome non dupliqué a une chromatide et une molécule d&apos;ADN chromosomique.</p>
    </>
  );

  return (
    <CadreActivite
      titre="Animation de la mitose"
      objectif="comprendre la succession des phases et la répartition normale des chromosomes."
      introduction={<p>Une cellule fictive possède quatre chromosomes (2n = 4) : A1 long bleu foncé, A2 long bleu clair, B1 court orange foncé, B2 court orange clair. A1 et A2 sont homologues ; B1 et B2 aussi.</p>}
      consigne="lance l'animation ou avance étape par étape, puis relève le nombre de chromosomes et de chromatides à chaque étape."
      corps={
        <div className="flex min-w-0 flex-col gap-3.5">
          <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
            <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-2 lg:sticky lg:top-4">
              <Scene p={reduit ? cible : progres} type={type} />
              <ol aria-label="Frise des phases" className="m-0 flex list-none flex-wrap gap-1 p-0 text-xs font-bold" style={{ listStyle: "none" }}>
                {groupes.map((g, i) => (
                  <li key={g} style={{ listStyle: "none" }} className={`rounded-full px-2 py-1 ${friseActive === g ? "bg-[#2563EB] text-white" : "bg-[#EFF6FF] text-[#102A66]"}`}>
                    {i + 1}. {g}
                  </li>
                ))}
              </ol>
              <p className="m-0 text-xs text-[#102A66]/80">Interphase, mitose (quatre phases) et cytodiérèse sont trois temps distincts du cycle de division.</p>
            </div>
            <div className="flex min-w-0 flex-col gap-3.5">
              <Panneau titre="Commandes">{commandes}</Panneau>
              <Panneau titre="Observation" ton="resultat">
                <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">
                  {observation}
                </div>
              </Panneau>
            </div>
          </div>
        </div>
      }
      questions={QUESTIONS_RC.mitose}
      onBilan={props.onBilan}
      onRecommencer={props.onRecommencer}
      onRetour={props.onRetour}
      limites={
        <>
          <p>Modèle fictif 2n = 4 : les chromosomes sont simplifiés (sans bandes ni vraie taille) et le mécanisme de la duplication n&apos;est pas développé.</p>
          <p>Les chromosomes fils sont dessinés à une chromatide ; les homologues ne s&apos;apparient pas pendant la mitose.</p>
          <p>Les durées sont arbitraires et ne correspondent à aucune durée réelle.</p>
        </>
      }
    />
  );
}
