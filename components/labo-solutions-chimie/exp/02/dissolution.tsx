"use client";

import { useEffect, useRef, useState } from "react";

import { Becher, Saccharose, clamp01, douceur } from "@/components/labo-chimie-eau/Particules";
import { COMPOSES, IONS, type ComposeId, type IonId } from "@/lib/solutionsChimie/donnees";
import { Btn, CurseurNombre, IonSvg, STYLE_IONS, useAnimation, useReduit } from "../../commun";

/** Moteur d'animation par phases partagé par les expériences 2, 3 et 4 (dissolution schématique dans un bécher). */

export type Pt = [number, number];
export interface Rect { x0: number; y0: number; x1: number; y1: number }
export type Nature = IonId | "sucre";

export interface Part {
  nature: Nature;
  /** Une position par phase (1 à 6). */
  wps: Pt[];
  /** Vrai si la particule est au bord du cristal (elle est solvatée dès la phase 3). */
  bord: boolean;
  dirCristal: Pt;
  dirDisp: Pt;
}

export const hash = (k: number) => {
  const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Progression animée vers la phase cible (nombre réel entre 1 et le nombre de phases) ; saute directement si le mouvement est réduit. */
export function useProgres(cible: number, reduit: boolean): number {
  const [p, setP] = useState(cible);
  useAnimation(!reduit && Math.abs(p - cible) > 0.002, (dt) =>
    setP((v) => {
      const pas = (1.3 * dt) / 1000;
      return Math.abs(cible - v) <= pas ? cible : v + Math.sign(cible - v) * pas;
    }),
  );
  return reduit ? cible : p;
}

/** Position à la progression `prog` (1 = première phase) par interpolation adoucie entre les positions de phase. */
export function position(wps: Pt[], prog: number): Pt {
  const n = wps.length;
  const t = Math.min(n - 1, Math.max(0, prog - 1));
  const i = Math.min(n - 2, Math.floor(t));
  const u = douceur(t - i);
  return [wps[i][0] + (wps[i + 1][0] - wps[i][0]) * u, wps[i][1] + (wps[i + 1][1] - wps[i][1]) * u];
}

/** Ordre des ions d'un motif (une unité formulaire) : anions et cations alternés. */
export function motif(id: ComposeId): IonId[] {
  const c = COMPOSES[id];
  const cat = c.cation.ion;
  const an = c.anion.ion;
  if (c.cation.nu === 1 && c.anion.nu === 1) return [cat, an];
  if (c.anion.nu >= c.cation.nu) return [an, cat, an];
  return [cat, an, cat];
}

/** Disposition schématique du cristal ionique (n unités formulaires), centrée sur (cx ; cy). */
export function cristal(id: ComposeId, n: number, cx: number, cy: number, pasX: number, largeurMax: number): Array<{ ion: IonId; x: number; y: number }> {
  const m = motif(id);
  const larg = m.length * pasX + (m.length > 2 ? 10 : 0);
  const cols = Math.max(1, Math.min(n, Math.floor(largeurMax / larg)));
  const rows = Math.ceil(n / cols);
  const pasY = pasX * 1.1;
  const sortie: Array<{ ion: IonId; x: number; y: number }> = [];
  for (let k = 0; k < n; k++) {
    const r = Math.floor(k / cols);
    const c = k % cols;
    const dansLigne = r === rows - 1 ? n - (rows - 1) * cols : cols;
    const seq = r % 2 === 1 ? [...m].reverse() : m;
    const x0 = cx - (dansLigne * larg) / 2 + c * larg + pasX / 2;
    const y = cy + (r - (rows - 1) / 2) * pasY;
    seq.forEach((ion, j) => sortie.push({ ion, x: x0 + j * pasX, y }));
  }
  return sortie;
}

/** Points répartis dans un rectangle (grille irrégulière déterministe), `count` points distincts. */
export function dispersion(count: number, r: Rect, graine: number): Pt[] {
  const l = r.x1 - r.x0;
  const h = r.y1 - r.y0;
  const cols = Math.max(1, Math.ceil(Math.sqrt((count * l) / h)));
  const rows = Math.max(1, Math.ceil(count / cols));
  const cw = l / cols;
  const ch = h / rows;
  const cellules: Array<{ i: number; j: number; ordre: number }> = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) cellules.push({ i, j, ordre: hash(i * 31 + j * 17 + graine * 7) });
  cellules.sort((a, b) => a.ordre - b.ordre);
  return cellules.slice(0, count).map((c, k) => [
    r.x0 + (c.i + 0.5) * cw + (hash(k + graine * 3 + 1) - 0.5) * cw * 0.45,
    r.y0 + (c.j + 0.5) * ch + (hash(k + graine * 5 + 2) - 0.5) * ch * 0.45,
  ]);
}

const borne = (p: Pt, r: Rect): Pt => [Math.min(r.x1, Math.max(r.x0, p[0])), Math.min(r.y1, Math.max(r.y0, p[1]))];
const unitaire = (v: Pt): Pt => {
  const n = Math.hypot(v[0], v[1]);
  return n < 1e-6 ? [0, -1] : [v[0] / n, v[1] / n];
};

export interface Disposition {
  /** Centre du cristal sur le fond du bécher et position du cristal avant l'immersion. */
  centre: Pt;
  avant: Pt;
  eau: Rect;
  pas: number;
  largeurMax: number;
}

/** Particules d'un composé ionique (6 phases) ; chaque particule a une position par phase. */
export function particulesIoniques(id: ComposeId, n: number, d: Disposition): Part[] {
  const brut = cristal(id, n, 0, 0, d.pas, d.largeurMax);
  const disp = dispersion(brut.length, d.eau, 1);
  return brut.map((b, k) => {
    const voisins = brut.filter((o, j) => j !== k && Math.hypot(o.x - b.x, o.y - b.y) < d.pas * 1.25);
    const bord = voisins.length < 4;
    let dir: Pt = [0, 0];
    voisins.forEach((v) => (dir = [dir[0] + (b.x - v.x), dir[1] + (b.y - v.y)]));
    if (!bord || (dir[0] === 0 && dir[1] === 0)) dir = [b.x, b.y];
    const cristalPos: Pt = [d.centre[0] + b.x, d.centre[1] + b.y];
    const etire = borne([d.centre[0] + b.x * 1.8, d.centre[1] + b.y * 1.3 - 6], d.eau);
    const p5 = disp[k];
    const p6 = borne([p5[0] + (hash(k + 50) - 0.5) * 26, p5[1] + (hash(k + 90) - 0.5) * 22], d.eau);
    const angle = hash(k + 7) * Math.PI * 2;
    return {
      nature: b.ion,
      bord,
      wps: [[d.avant[0] + b.x, d.avant[1] + b.y], cristalPos, cristalPos, etire, p5, p6],
      dirCristal: unitaire(dir),
      dirDisp: [Math.cos(angle), Math.sin(angle)],
    };
  });
}

/** Molécule d'eau schématique : O (disque rouge, plus gros) et deux H (disques clairs). Côté O vers le haut quand rot = 0. */
export function EauMini({ x, y, rot = 0, o = 1, s = 1 }: { x: number; y: number; rot?: number; o?: number; s?: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`} opacity={o} aria-hidden="true">
      <circle cx={-9.9} cy={7.7} r={4.8} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={1.2} />
      <circle cx={9.9} cy={7.7} r={4.8} fill="#F8FAFC" stroke="#94A3B8" strokeWidth={1.2} />
      <circle cx={0} cy={0} r={8} fill="#DC2626" stroke="#7F1D1D" strokeWidth={1} />
    </g>
  );
}

/** Molécules d'eau du fond (décor : le nombre réel est incomparablement plus grand). */
export function fondEau(count: number, r: Rect, graine = 11): Pt[] {
  return dispersion(count, r, graine);
}

function Coque({ p, prog }: { p: Part; prog: number }) {
  if (p.nature === "sucre") return null;
  const o = p.bord ? clamp01(prog - 2) : clamp01(prog - 4);
  if (o < 0.02) return null;
  const pos = position(p.wps, prog);
  const k = douceur(clamp01(prog - 4));
  const d = unitaire([p.dirCristal[0] * (1 - k) + p.dirDisp[0] * k, p.dirCristal[1] * (1 - k) + p.dirDisp[1] * k]);
  const dist = STYLE_IONS[p.nature].r + 14;
  const ux = -d[0];
  const uy = -d[1];
  const versIon = (Math.atan2(ux, -uy) * 180) / Math.PI;
  const rot = IONS[p.nature].z > 0 ? versIon : versIon + 180;
  return <EauMini x={pos[0] + d[0] * dist} y={pos[1] + d[1] * dist} rot={rot} o={o * 0.95} />;
}

export function Particule({ p, prog, echelleSucre = 0.8 }: { p: Part; prog: number; echelleSucre?: number }) {
  const [x, y] = position(p.wps, prog);
  return p.nature === "sucre" ? <Saccharose x={x} y={y} s={echelleSucre} /> : <IonSvg ion={p.nature} x={x} y={y} />;
}

export interface BecherGeo { x: number; y: number; w: number; h: number; yEau: number }

/** Bécher + eau + particules + molécules d'eau orientées (phases 3 et suivantes). */
export function BecherParticules({ geo, parts, prog, fond, coques = true, echelleSucre }: { geo: BecherGeo; parts: Part[]; prog: number; fond: Pt[]; coques?: boolean; echelleSucre?: number }) {
  return (
    <g>
      <Becher x={geo.x} y={geo.y} w={geo.w} h={geo.h} yEau={geo.yEau} />
      <g aria-hidden="true">
        {fond.map((f, k) => (
          <EauMini key={k} x={f[0]} y={f[1]} rot={hash(k + 3) * 360} o={0.5} />
        ))}
      </g>
      {coques && parts.map((p, k) => <Coque key={`c${k}`} p={p} prog={prog} />)}
      {parts.map((p, k) => (
        <Particule key={k} p={p} prog={prog} echelleSucre={echelleSucre} />
      ))}
    </g>
  );
}

/** Lecture automatique d'une suite de phases (une phase toutes les 2,2 s) ; l'intervalle est nettoyé au démontage. */
export function useLecture(phase: number, max: number, set: (p: { phase: number }) => void) {
  const [en, setEn] = useState(false);
  const refPhase = useRef(phase);
  const refSet = useRef(set);
  useEffect(() => {
    refPhase.current = phase;
    refSet.current = set;
  });
  useEffect(() => {
    if (!en) return;
    const id = window.setInterval(() => {
      if (refPhase.current >= max) {
        setEn(false);
        return;
      }
      refPhase.current += 1;
      refSet.current({ phase: refPhase.current });
    }, 2200);
    return () => window.clearInterval(id);
  }, [en, max]);
  const lancer = () => {
    if (!en && refPhase.current >= max) {
      refPhase.current = 1;
      refSet.current({ phase: 1 });
    }
    setEn((v) => !v);
  };
  return { en, lancer, arreter: () => setEn(false) };
}

/** Commandes de phase : curseur, phase précédente/suivante, animation, légende de la phase courante. */
export function PanneauPhases({ phase, max, set, interactif, legendes }: { phase: number; max: number; set: (p: { phase: number }) => void; interactif: boolean; legendes: string[] }) {
  const reduit = useReduit();
  const { en, lancer, arreter } = useLecture(phase, max, set);
  const aller = (v: number) => {
    arreter();
    set({ phase: Math.min(max, Math.max(1, v)) });
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <CurseurNombre etiquette="Phase" valeur={phase} onChange={aller} min={1} max={max} pas={1} unite={`sur ${max}`} disabled={!interactif} />
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => aller(phase - 1)} disabled={!interactif || phase <= 1}>← Phase précédente</Btn>
        <Btn onClick={() => aller(phase + 1)} disabled={!interactif || phase >= max}>Phase suivante →</Btn>
        {!reduit && <Btn onClick={lancer} disabled={!interactif} pressed={en}>{en ? "Arrêter l'animation" : "Lancer l'animation"}</Btn>}
      </div>
      <p className="m-0 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm font-semibold text-[#102A66]" aria-live="polite">
        Phase {phase} sur {max} : {legendes[Math.min(max, Math.max(1, phase)) - 1]}
      </p>
    </div>
  );
}

/** Dénombrement des ions libérés par n unités formulaires et charge totale correspondante. */
export function comptes(id: ComposeId, n: number): { cation: number; anion: number; charge: number } {
  const c = COMPOSES[id];
  const cation = c.cation.nu * n;
  const anion = c.anion.nu * n;
  return { cation, anion, charge: cation * IONS[c.cation.ion].z + anion * IONS[c.anion.ion].z };
}

/** Géométries du bécher principal (viewBox 600 × 360). */
export const BECHER_GRAND: BecherGeo = { x: 150, y: 120, w: 300, h: 210, yEau: 165 };
export const DISPOSITION_GRAND: Disposition = {
  centre: [300, 262],
  avant: [300, 66],
  eau: { x0: 172, y0: 192, x1: 428, y1: 306 },
  pas: 28,
  largeurMax: 250,
};
export const EAU_GRAND: Rect = { x0: 166, y0: 178, x1: 434, y1: 316 };
