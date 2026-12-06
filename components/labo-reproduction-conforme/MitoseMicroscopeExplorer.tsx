"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

import { CARACTERISTIQUES, cellulesModele, indiceMitotique, NOMS_PHASES, type PhaseCellule } from "@/lib/rcc/moteur";
import { QUESTIONS_RC } from "@/lib/rcc/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "@/components/labo-adn/ui";
import { COULEUR } from "./dessins";

const IMAGE = "/images/svt/terminale-d/reproduction-conforme/pourquoi/07-meristeme-oignon-microphotographie.jpg";
const PHASES: readonly PhaseCellule[] = ["interphase", "prophase", "metaphase", "anaphase", "telophase"];

/** Cellule végétale fictive d'une phase donnée (schéma 2n = 4, une orientation différente par cellule). */
function CelluleDessin({ phase, rot = 0 }: { phase: PhaseCellule; rot?: number }) {
  const bar = (id: "A1" | "A2" | "B1" | "B2", x: number, y: number, r = 0, l = id[0] === "A" ? 22 : 14) => (
    <g key={`${id}${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-2.6} y={-l / 2} width={5.2} height={l} rx={2.6} fill={COULEUR[id]} />
    </g>
  );
  return (
    <g transform={`rotate(${rot} 50 50)`}>
      <rect x={6} y={14} width={88} height={72} rx={10} fill="#fffbe8" stroke="#15803d" strokeWidth={3} />
      {phase === "interphase" && (
        <>
          <circle cx={50} cy={50} r={22} fill="#eef2ff" stroke="#4f46e5" strokeWidth={2} />
          <circle cx={56} cy={45} r={5} fill="#a78bfa" />
          <path d="M36 54 q6 -8 12 0 t12 0 M38 44 q6 -7 12 0" fill="none" stroke="#6366f1" strokeWidth={1.4} opacity={0.7} />
        </>
      )}
      {phase === "prophase" && (
        <>
          <circle cx={50} cy={50} r={25} fill="#eef2ff" fillOpacity={0.6} stroke="#4f46e5" strokeWidth={2} strokeDasharray="4 3" />
          {bar("A1", 40, 42, 30)}
          {bar("A2", 58, 40, -35)}
          {bar("B1", 42, 60, -20, 14)}
          {bar("B2", 58, 60, 25, 14)}
        </>
      )}
      {phase === "metaphase" && (
        <>
          {bar("A1", 50, 29)}
          {bar("B1", 50, 45)}
          {bar("A2", 50, 63, 0, 22)}
          {bar("B2", 50, 78, 0, 10)}
        </>
      )}
      {phase === "anaphase" && (
        <>
          {[28, 72].map((x) => (
            <g key={x}>
              {bar("A1", x, 30, 0, 16)}
              {bar("B1", x + 4, 47, 0, 11)}
              {bar("A2", x, 62, 0, 16)}
              {bar("B2", x - 4, 76, 0, 9)}
            </g>
          ))}
        </>
      )}
      {phase === "telophase" && (
        <>
          <ellipse cx={26} cy={50} rx={14} ry={24} fill="#eef2ff" fillOpacity={0.6} stroke="#4f46e5" strokeWidth={2} />
          <ellipse cx={74} cy={50} rx={14} ry={24} fill="#eef2ff" fillOpacity={0.6} stroke="#4f46e5" strokeWidth={2} />
          <path d="M20 44 q6 -6 12 0 t0 10 M68 44 q6 -6 12 0 t0 10" fill="none" stroke="#6366f1" strokeWidth={1.6} opacity={0.8} />
          <rect x={48.5} y={34} width={3} height={32} fill="#15803d" opacity={0.8} />
        </>
      )}
    </g>
  );
}

function ObservationReelle() {
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const vue = useRef<HTMLDivElement>(null);
  const glisse = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  const borner = (x: number, y: number, z: number) => {
    const w = vue.current?.clientWidth ?? 0;
    const h = vue.current?.clientHeight ?? 0;
    return { x: Math.min(0, Math.max(-(z - 1) * w, x)), y: Math.min(0, Math.max(-(z - 1) * h, y)) };
  };
  const changerZoom = (z2: number) => {
    const z = Math.min(4, Math.max(1, z2));
    const w = vue.current?.clientWidth ?? 0;
    const h = vue.current?.clientHeight ?? 0;
    const r = z / zoom;
    setPos(borner(w / 2 - (w / 2 - pos.x) * r, h / 2 - (h / 2 - pos.y) * r, z));
    setZoom(z);
  };
  const debut = (e: PointerEvent<HTMLDivElement>) => {
    glisse.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const deplace = (e: PointerEvent<HTMLDivElement>) => {
    const g = glisse.current;
    if (!g) return;
    setPos(borner(g.x + e.clientX - g.px, g.y + e.clientY - g.py, zoom));
  };
  const fin = () => {
    glisse.current = null;
  };
  const clavier = (e: KeyboardEvent<HTMLDivElement>) => {
    const pas = 40;
    const d: Record<string, [number, number]> = { ArrowLeft: [pas, 0], ArrowRight: [-pas, 0], ArrowUp: [0, pas], ArrowDown: [0, -pas] };
    const v = d[e.key];
    if (v) {
      e.preventDefault();
      setPos(borner(pos.x + v[0], pos.y + v[1], zoom));
    } else if (e.key === "+" || e.key === "=") changerZoom(zoom + 0.5);
    else if (e.key === "-") changerZoom(zoom - 0.5);
    else if (e.key === "0") {
      setZoom(1);
      setPos({ x: 0, y: 0 });
    }
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
          <div
            ref={vue}
            tabIndex={0}
            role="group"
            aria-label="Microphotographie du méristème racinaire d'oignon. Flèches : déplacer ; plus et moins : zoom ; zéro : réinitialiser."
            onPointerDown={debut}
            onPointerMove={deplace}
            onPointerUp={fin}
            onPointerCancel={fin}
            onKeyDown={clavier}
            className="relative w-full cursor-grab touch-none select-none overflow-hidden rounded-lg bg-slate-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:cursor-grabbing"
            style={{ aspectRatio: "1280 / 819" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={IMAGE}
              alt="Microphotographie réelle de cellules du méristème d'une racine d'oignon (préparation écrasée colorée), montrant des cellules à différents stades de la division. Une barre d'échelle de 50 micromètres est incluse dans l'image."
              draggable={false}
              className="pointer-events-none absolute left-0 top-0 h-full w-full max-w-none"
              style={{ transformOrigin: "0 0", transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom})` }}
            />
          </div>
          <p className="m-0 mt-2 text-xs text-[#102A66]/80">
            Auteur : Josef Reischig · licence CC BY-SA 3.0 · source : Wikimedia Commons (« Mitosis (261 13) Pressed; root meristem of onion »).
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <Panneau titre="Commandes">
            <div className="flex flex-wrap gap-2">
              <Bouton onClick={() => changerZoom(zoom - 0.5)} disabled={zoom <= 1} label="Réduire le zoom">
                <Minus size={18} aria-hidden="true" />
              </Bouton>
              <Bouton onClick={() => changerZoom(zoom + 0.5)} disabled={zoom >= 4} label="Augmenter le zoom">
                <Plus size={18} aria-hidden="true" />
              </Bouton>
              <Bouton
                onClick={() => {
                  setZoom(1);
                  setPos({ x: 0, y: 0 });
                }}
                label="Réinitialiser la vue"
              >
                <RotateCcw size={18} aria-hidden="true" />
                Réinitialiser
              </Bouton>
            </div>
            <p className="m-0 text-sm font-semibold text-[#102A66]" aria-live="polite">
              Zoom numérique : ×{zoom.toFixed(1)}
            </p>
            <p className="m-0 text-xs text-[#102A66]/80">Fais glisser l&apos;image pour te déplacer (ou utilise les flèches du clavier).</p>
          </Panneau>
          <Panneau titre="Échelle et précautions" ton="explication">
            <div className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66] [&>p]:m-0">
              <p>
                La barre d&apos;échelle de <strong>50 µm</strong> est incluse dans l&apos;image d&apos;origine : elle grandit avec l&apos;image, et la longueur qu&apos;elle représente reste 50 µm.
              </p>
              <p>Le zoom est purement numérique : il n&apos;indique aucun grossissement optique.</p>
              <p>Cherche des noyaux bien délimités et des cellules dont le matériel chromosomique paraît condensé. Aucune phase n&apos;est attribuée à ces cellules réelles : le mode « Modèle » te permet de t&apos;entraîner sur des cellules fictives.</p>
            </div>
          </Panneau>
        </div>
      </div>
    </div>
  );
}

type Mode = "apprentissage" | "entrainement";

function ModeleFictif() {
  const cellules = useMemo(() => cellulesModele(), []);
  const [mode, setMode] = useState<Mode>("apprentissage");
  const [choix, setChoix] = useState<number | null>(null);
  const [vues, setVues] = useState<ReadonlySet<number>>(new Set());
  const [reponses, setReponses] = useState<Readonly<Record<number, PhaseCellule>>>({});
  const [indice, setIndice] = useState(false);
  const selection = cellules.find((c) => c.id === choix) ?? null;
  const classees = Object.keys(reponses).length;
  const bonnes = cellules.filter((c) => reponses[c.id] === c.phase).length;
  const idx = indiceMitotique(cellules);

  const choisir = (id: number) => {
    setChoix(id);
    setVues((v) => new Set(v).add(id));
  };
  const repondre = (phase: PhaseCellule) => {
    if (!selection || reponses[selection.id]) return;
    setReponses((r) => ({ ...r, [selection.id]: phase }));
  };
  const reinit = () => {
    setChoix(null);
    setVues(new Set());
    setReponses({});
    setIndice(false);
  };
  const reponse = selection ? reponses[selection.id] : undefined;
  const afficherPhase = selection && (mode === "apprentissage" || reponse !== undefined);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="m-0 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
        Données fictives : ces 30 cellules sont un modèle pédagogique, pas des résultats expérimentaux.
      </p>
      <Groupe legende="Mode">
        <Pastille
          actif={mode === "apprentissage"}
          onClick={() => {
            setMode("apprentissage");
          }}
        >
          Apprentissage
        </Pastille>
        <Pastille
          actif={mode === "entrainement"}
          onClick={() => {
            setMode("entrainement");
          }}
        >
          Entraînement
        </Pastille>
      </Groupe>
      <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
          <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-5 gap-1.5 p-0 sm:grid-cols-6">
            {cellules.map((c) => {
              const r = reponses[c.id];
              const juste = r !== undefined && r === c.phase;
              return (
                <li key={c.id} style={{ listStyle: "none" }} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => choisir(c.id)}
                    aria-pressed={choix === c.id}
                    aria-label={`Cellule ${c.id}${r !== undefined ? (juste ? ", classée juste" : ", classée faux") : vues.has(c.id) ? ", déjà observée" : ""}`}
                    className={`relative block min-h-11 w-full rounded-lg border-2 bg-[#f8fbff] p-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${choix === c.id ? "border-[#2563EB]" : "border-transparent hover:border-[#c9d8f5]"}`}
                  >
                    <svg viewBox="0 0 100 100" className="block h-auto w-full" aria-hidden="true">
                      <CelluleDessin phase={c.phase} rot={(c.id * 37) % 4 === 0 ? 0 : ((c.id * 37) % 4) * 90} />
                    </svg>
                    <span className="absolute left-1 top-0.5 text-[10px] font-bold text-[#102A66]">{c.id}</span>
                    {r !== undefined && <span className={`absolute bottom-0.5 right-1 text-xs font-extrabold ${juste ? "text-emerald-700" : "text-red-700"}`}>{juste ? "✓" : "✗"}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <Panneau titre={selection ? `Cellule ${selection.id} agrandie` : "Cellule agrandie"} ton="explication">
            {selection ? (
              <div className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">
                <svg viewBox="0 0 100 100" role="img" aria-label={`Cellule ${selection.id} agrandie`} className="mx-auto block h-auto w-full max-w-[220px] rounded-lg bg-[#f8fbff]">
                  <CelluleDessin phase={selection.phase} rot={(selection.id * 37) % 4 === 0 ? 0 : ((selection.id * 37) % 4) * 90} />
                </svg>
                {afficherPhase ? (
                  <div aria-live="polite" className="flex flex-col gap-1">
                    <p className="m-0 text-base font-extrabold">{NOMS_PHASES[selection.phase]}</p>
                    <p className="m-0">{CARACTERISTIQUES[selection.phase]}</p>
                    {mode === "entrainement" && reponse !== undefined && (
                      <p className="m-0 font-bold">{reponse === selection.phase ? "Bonne réponse." : `Ta réponse : ${NOMS_PHASES[reponse]}. Compare avec les caractéristiques ci-dessus.`}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <p className="m-0 font-semibold">Quelle est la phase de cette cellule ?</p>
                    <div className="flex flex-wrap gap-2">
                      {PHASES.map((p) => (
                        <Bouton key={p} onClick={() => repondre(p)}>
                          {NOMS_PHASES[p]}
                        </Bouton>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="m-0 text-sm text-[#102A66]">Sélectionne une cellule de la grille pour l&apos;agrandir.</p>
            )}
          </Panneau>
          <Panneau titre="Compteurs" ton="resultat">
            <dl aria-live="polite" className="m-0 grid grid-cols-2 gap-x-3 gap-y-1 text-sm text-[#102A66]">
              <dt>Cellules observées</dt>
              <dd className="m-0 font-bold" data-testid="obs">
                {vues.size}
              </dd>
              <dt>Cellules classées</dt>
              <dd className="m-0 font-bold">{classees}</dd>
              <dt>Bonnes réponses</dt>
              <dd className="m-0 font-bold text-emerald-800">{bonnes}</dd>
              <dt>Mauvaises réponses</dt>
              <dd className="m-0 font-bold text-red-800">{classees - bonnes}</dd>
            </dl>
          </Panneau>
          <Panneau titre="Indice mitotique (modèle fictif)">
            <div className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">
              <p className="m-0">Indice mitotique = cellules en mitose ÷ cellules observées × 100.</p>
              {indice ? (
                <p className="m-0 text-base font-extrabold" data-testid="indice">
                  {idx.mitose} / {idx.total} × 100 = {idx.pourcentage} %
                </p>
              ) : (
                <Bouton onClick={() => setIndice(true)}>Calculer l&apos;indice mitotique</Bouton>
              )}
              {indice && <p className="m-0">Sur ces 30 cellules fictives, {idx.mitose} sont en mitose (prophase, métaphase, anaphase ou télophase) et {idx.total - idx.mitose} en interphase.</p>}
            </div>
          </Panneau>
          <div>
            <Bouton onClick={reinit}>
              <RotateCcw size={18} aria-hidden="true" />
              Remettre les compteurs à zéro
            </Bouton>
          </div>
        </div>
      </div>
    </div>
  );
}


/** Microscope virtuel : observation réelle (Reischig) et modèle fictif de 30 cellules. */
export default function MitoseMicroscopeExplorer(props: PropsActivite) {
  const [onglet, setOnglet] = useState<"reel" | "modele">("reel");
  return (
    <CadreActivite
      titre="Microscope virtuel"
      objectif="observer les cellules d'un méristème racinaire et reconnaître les phases de la mitose."
      introduction={<p>Un méristème contient de nombreuses cellules capables de se diviser. Observe d&apos;abord une vraie préparation, puis entraîne-toi sur un modèle de 30 cellules fictives.</p>}
      consigne="choisis un mode, observe, puis classe les cellules du modèle selon leur phase."
      selecteur={
        <Groupe legende="Mode d'observation">
          <Pastille actif={onglet === "reel"} onClick={() => setOnglet("reel")}>
            Observation réelle
          </Pastille>
          <Pastille actif={onglet === "modele"} onClick={() => setOnglet("modele")}>
            Modèle (30 cellules)
          </Pastille>
        </Groupe>
      }
      corps={onglet === "reel" ? <ObservationReelle /> : <ModeleFictif />}
      questions={QUESTIONS_RC.microscope}
      onBilan={props.onBilan}
      onRecommencer={props.onRecommencer}
      onRetour={props.onRetour}
      limites={
        <>
          <p>La microphotographie est une image réelle ; aucune phase n&apos;est attribuée à ses cellules.</p>
          <p>Les 30 cellules du modèle sont fictives : leur répartition n&apos;est pas un résultat expérimental.</p>
          <p>Une proportion de cellules en mitose ne donne pas, à elle seule, la durée de la mitose.</p>
        </>
      }
    />
  );
}
