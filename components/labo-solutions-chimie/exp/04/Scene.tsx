"use client";

import { useMemo } from "react";

import { equationDissolution, texEquation } from "@/lib/solutionsChimie/chimie";
import { COMPOSES, COMPOSES_IDS, IONS, SACCHAROSE, type ComposeId } from "@/lib/solutionsChimie/donnees";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { Btn, LegendeIons, ResultatsTable, Riche } from "../../commun";
import { BecherParticules, PanneauPhases, dispersion, fondEau, hash, particulesIoniques, useProgres, type BecherGeo, type Disposition, type Part, type Pt } from "../02/dissolution";

/** État de l'expérience 4 : composé ionique du bécher A, phase (1 à 4) et circuit de test fermé ou ouvert. */
export interface E4 {
  compose: ComposeId;
  phase: number;
  courant: boolean;
}
export const DEFAUT_E4: E4 = { compose: "NaCl", phase: 1, courant: false };
export const NB_UNITES_4 = 3;
export const NB_MOLECULES_4 = 4;

/** Progression du moteur à 6 phases correspondant aux 4 phases de l'expérience. */
const PROGRES: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 6 };

export const LEGENDES_PHASES_4 = [
  "les deux solides avant l'eau : un cristal ionique (A) et du sucre (B).",
  "les deux solides sont introduits dans l'eau.",
  "dans A les ions se séparent du cristal ; dans B les molécules de sucre se détachent.",
  "solutions obtenues : A contient des ions dispersés, B des molécules neutres dispersées.",
];

/** Niveau qualitatif du courant : 0 non, 1 faible, 2 oui. Le sucre ne libère aucune entité chargée. */
export function niveauCourant(phase: number, courant: boolean, solution: "A" | "B"): 0 | 1 | 2 {
  if (!courant || solution === "B") return 0;
  if (phase < 3) return 0;
  return phase === 3 ? 1 : 2;
}
export const TEXTE_COURANT = ["non", "faible", "oui"] as const;

const GEO_A: BecherGeo = { x: 40, y: 170, w: 220, h: 190, yEau: 205 };
const GEO_B: BecherGeo = { x: 340, y: 170, w: 220, h: 190, yEau: 205 };
const dispo = (cx: number): Disposition => ({ centre: [cx, 300], avant: [cx, 122], eau: { x0: cx - 62, y0: 228, x1: cx + 62, y1: 334 }, pas: 24, largeurMax: 140 });

function particulesSucre(cx: number): Part[] {
  const d = dispo(cx);
  const offs: Pt[] = [[-24, -22], [24, -22], [-24, 22], [24, 22]];
  const disp = dispersion(offs.length, d.eau, 4);
  return offs.map((o, k) => {
    const bas: Pt = [cx + o[0], 300 + o[1]];
    const p5 = disp[k];
    return {
      nature: "sucre" as const,
      bord: false,
      wps: [[cx + o[0], 122 + o[1] * 0.6], bas, bas, [cx + o[0] * 1.6, 296 + o[1]], p5, [p5[0] + (hash(k + 40) - 0.5) * 18, p5[1] + (hash(k + 80) - 0.5) * 16]] as Pt[],
      dirCristal: [0, -1] as Pt,
      dirDisp: [0, -1] as Pt,
    };
  });
}

function Ampoule({ cx, niveau, titre }: { cx: number; niveau: 0 | 1 | 2; titre: string }) {
  const rayons = niveau === 0 ? 0 : niveau === 1 ? 4 : 8;
  return (
    <g aria-hidden="true">
      {Array.from({ length: rayons }, (_, k) => {
        const a = (Math.PI * (k + 0.5) * (niveau === 1 ? 2 : 1)) / 8 + Math.PI;
        return <line key={k} x1={cx + Math.cos(a) * 30} y1={64 + Math.sin(a) * 30} x2={cx + Math.cos(a) * 44} y2={64 + Math.sin(a) * 44} stroke="#F59E0B" strokeWidth={4} strokeLinecap="round" />;
      })}
      <circle cx={cx} cy={64} r={22} fill={niveau === 0 ? "#E2E8F0" : niveau === 1 ? "#FDE68A" : "#FBBF24"} stroke="#475569" strokeWidth={3} />
      <path d={`M ${cx - 9} 70 L ${cx - 4} 58 L ${cx} 70 L ${cx + 4} 58 L ${cx + 9} 70`} fill="none" stroke="#475569" strokeWidth={2.5} />
      <text x={cx} y={26} textAnchor="middle" fontSize={26} fontWeight={800} fill="#102A66">{titre}</text>
    </g>
  );
}

function Electrodes({ cx }: { cx: number }) {
  return (
    <g aria-hidden="true" stroke="#475569" strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={cx - 88} y1={150} x2={cx - 88} y2={335} />
      <line x1={cx + 88} y1={150} x2={cx + 88} y2={335} />
      <path d={`M ${cx - 88} 150 L ${cx - 88} 64 L ${cx - 22} 64`} strokeWidth={3} />
      <path d={`M ${cx + 88} 150 L ${cx + 88} 64 L ${cx + 22} 64`} strokeWidth={3} />
    </g>
  );
}

export function Scene({ e, reduit }: { e: E4; set: (p: Partial<E4>) => void; mode: ModeLabo; reduit: boolean }) {
  const prog = useProgres(PROGRES[e.phase] ?? 1, reduit);
  const partsA = useMemo(() => particulesIoniques(e.compose, NB_UNITES_4, dispo(150)), [e.compose]);
  const partsB = useMemo(() => particulesSucre(450), []);
  const fondA = useMemo(() => fondEau(16, { x0: 60, y0: 220, x1: 240, y1: 338 }, 5), []);
  const fondB = useMemo(() => fondEau(16, { x0: 360, y0: 220, x1: 540, y1: 338 }, 9), []);
  const nA = niveauCourant(e.phase, e.courant, "A");
  const nB = niveauCourant(e.phase, e.courant, "B");
  return (
    <svg viewBox="0 0 600 400" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>{"Sel et sucre dans l'eau, avec un circuit de test (schéma)"}</title>
      <desc>{`Phase ${e.phase} sur 4. ${LEGENDES_PHASES_4[e.phase - 1]} Bécher A : ${COMPOSES[e.compose].nom}, courant ${TEXTE_COURANT[nA]}. Bécher B : saccharose, courant ${TEXTE_COURANT[nB]}.`}</desc>
      <Electrodes cx={150} />
      <Electrodes cx={450} />
      <Ampoule cx={150} niveau={nA} titre="A" />
      <Ampoule cx={450} niveau={nB} titre="B" />
      <BecherParticules geo={GEO_A} parts={partsA} prog={prog} fond={fondA} />
      <BecherParticules geo={GEO_B} parts={partsB} prog={prog} fond={fondB} echelleSucre={0.75} />
      <text x={150} y={392} textAnchor="middle" fontSize={24} fontWeight={800} fill="#102A66">Courant : {e.courant ? TEXTE_COURANT[nA] : "circuit ouvert"}</text>
      <text x={450} y={392} textAnchor="middle" fontSize={24} fontWeight={800} fill="#102A66">Courant : {e.courant ? TEXTE_COURANT[nB] : "circuit ouvert"}</text>
    </svg>
  );
}

export function Controles({ e, set, interactif }: { e: E4; set: (p: Partial<E4>) => void; interactif: boolean; mode: ModeLabo }) {
  const c = COMPOSES[e.compose];
  const nA = niveauCourant(e.phase, e.courant, "A");
  const nB = niveauCourant(e.phase, e.courant, "B");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm font-semibold text-[#102A66]">Bécher A : composé ionique</p>
      <div role="group" aria-label="Composé ionique du bécher A" className="grid grid-cols-2 gap-2 min-[460px]:grid-cols-4">
        {COMPOSES_IDS.map((id) => (
          <Btn key={id} onClick={() => set({ compose: id })} pressed={e.compose === id} plein={e.compose === id} disabled={!interactif}>{COMPOSES[id].texte}</Btn>
        ))}
      </div>
      <PanneauPhases phase={e.phase} max={4} set={set} interactif={interactif} legendes={LEGENDES_PHASES_4} />
      <Btn onClick={() => set({ courant: !e.courant })} pressed={e.courant} plein={e.courant} disabled={!interactif}>{e.courant ? "Ouvrir le circuit de test" : "Fermer le circuit de test"}</Btn>
      <p className="m-0 text-xs text-fh-ardoise/80">Montage virtuel à très basse tension. Ne fais jamais un tel test avec le courant du secteur.</p>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm">
        <Riche texte={`A : $${texEquation(equationDissolution(e.compose))}$`} />
      </div>
      <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm">
        <Riche texte={`B : $${SACCHAROSE.tex}_{(\\mathrm{s})}\\longrightarrow${SACCHAROSE.tex}_{(\\mathrm{aq})}$`} />
      </div>
      <ResultatsTable
        titre="Comparaison qualitative (phase finale)"
        lignes={[
          { grandeur: "A : entités dispersées", valeur: `ions ${IONS[c.cation.ion].texte} et ${IONS[c.anion.ion].texte}` },
          { grandeur: "A : charge des entités", valeur: "positive ou négative" },
          { grandeur: "B : entités dispersées", valeur: "molécules neutres" },
          { grandeur: "B : charge des entités", valeur: "nulle" },
          { grandeur: "Courant dans A", valeur: e.courant ? TEXTE_COURANT[nA] : "circuit ouvert" },
          { grandeur: "Courant dans B", valeur: e.courant ? TEXTE_COURANT[nB] : "circuit ouvert" },
        ]}
      />
      <LegendeIons ions={[c.cation.ion, c.anion.ion]} note="Molécule de saccharose : hexagone jaune sans signe de charge (neutre). Schéma : le nombre de particules dessinées ne représente pas le nombre réel." />
    </div>
  );
}
