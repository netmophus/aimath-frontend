"use client";

import { positionDeviation, etatPlaques, type ConfigDeviation, type TrajetDeviation } from "@/lib/champElectrique";
import { FlechePx, Graphique, GraphiqueXY, Panneau, type SerieGraphique } from "../labo-pesanteur/ui";
import { COL, fmt, prefixe, type Affichage } from "./commun";

/** Durée d'animation (s) de toute trajectoire : le temps physique est réétalonné sur cette durée (facteur affiché à l'élève). */
export const DUREE_ANIM = 6;

/** Temps physique total de la séquence animée. */
export function tempsTotal(c: ConfigDeviation, tr: TrajetDeviation): number {
  if (tr.evenement === "invalide" || tr.evenement === "immobile") return 1e-12;
  if (tr.evenement !== "sortie") return Math.max(tr.tEvt, 1e-15);
  if (c.D !== null) return Math.max(tr.tEcran, tr.tS * 1.0001);
  return tr.tS * 1.5;
}

const W = 560;
const H = 300;
const MX = 46;
const MY = 20;

/** Vue d'ensemble : échelles horizontale et verticale indépendantes (indiquées), échelle figée par les paramètres géométriques seulement. */
export function SceneTransverse({ c, tr, tau, aff, titre }: { c: ConfigDeviation; tr: TrajetDeviation; tau: number; aff: Affichage; titre: string }) {
  const xMax = c.l + (c.D ?? c.l * 0.5);
  const demiEcran = c.D !== null && Number.isFinite(c.hEcran) ? c.hEcran / 2 : 0;
  const yMax = Math.max(c.d / 2, demiEcran) * 1.25;
  const X = (x: number) => MX + (x / xMax) * (W - MX - 14);
  const Y = (y: number) => H / 2 - (y / yMax) * (H / 2 - MY);
  const ok = tr.evenement !== "invalide" && tr.evenement !== "immobile";
  const T = Math.max(tempsTotal(c, tr), 1e-300);
  const p = ok ? positionDeviation(c, tr, tau) : { x: 0, y: c.y0, vx: 0, vy: 0, phase: "fin" as const };
  const N = 80;
  const tFinPlaques = tr.evenement === "sortie" ? tr.tS : tr.tEvt;
  const dedans = ok ? Array.from({ length: N + 1 }, (_, i) => {
    const t = Math.min(tau, tFinPlaques) * (i / N);
    const e = etatPlaques(c, tr.ay, t);
    return `${X(e.x)},${Y(e.y)}`;
  }).join(" ") : "";
  const dehors = ok && tr.evenement === "sortie" && tau > tr.tS ? `${X(c.l)},${Y(tr.yS)} ${X(p.x)},${Y(p.y)}` : "";
  const fin = ok && tr.evenement !== "sortie" && tau >= tr.tEvt - 1e-18;
  const echH = (xMax * 100) / (W - MX - 14) * 50; // cm représentés par 50 px
  const echV = ((yMax * 100) / (H / 2 - MY)) * 50;
  const ecranX = c.D !== null ? X(c.l + c.D) : 0;
  return (
    <Panneau titre={titre}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Trajectoire : ${fmt(p.x * 100)} cm en x, ${fmt(p.y * 1000)} mm en y à cet instant`} className="mx-auto block h-auto w-full select-none rounded-xl border border-[#dbe7ff] bg-white">
        <defs>
          <clipPath id="cadre-scene"><rect x={MX - 2} y={4} width={W - MX - 6} height={H - 8} /></clipPath>
        </defs>
        {/* axes : O au milieu de l'entrée */}
        <line x1={MX - 6} y1={Y(0)} x2={W - 8} y2={Y(0)} stroke={COL.gris} strokeWidth={1} strokeDasharray="4 3" />
        <line x1={X(0)} y1={8} x2={X(0)} y2={H - 8} stroke={COL.gris} strokeWidth={1} strokeDasharray="4 3" />
        <text x={X(0) - 6} y={Y(0) + 15} textAnchor="end" fontSize={12} fontWeight={700} fill={COL.gris}>O</text>
        <text x={W - 10} y={Y(0) - 6} textAnchor="end" fontSize={12} fill={COL.gris}>x →</text>
        <text x={X(0) + 6} y={16} fontSize={12} fill={COL.gris}>y ↑</text>
        {/* plaques */}
        <rect x={X(0)} y={Y(c.d / 2) - 5} width={X(c.l) - X(0)} height={5} fill={COL.gris} />
        <rect x={X(0)} y={Y(-c.d / 2)} width={X(c.l) - X(0)} height={5} fill={COL.gris} />
        <text x={(X(0) + X(c.l)) / 2} y={Y(c.d / 2) - 9} textAnchor="middle" fontSize={11} fontWeight={700} fill={COL.gris}>plaque haute · l = {fmt(c.l * 100)} cm</text>
        <text x={(X(0) + X(c.l)) / 2} y={Y(-c.d / 2) + 18} textAnchor="middle" fontSize={11} fontWeight={700} fill={COL.gris}>plaque basse · d = {fmt(c.d * 100)} cm</text>
        {aff.champ && Number.isFinite(tr.Ey) && tr.Ey !== 0 && [0.2, 0.5, 0.8].map((f) => {
          const x = X(c.l * f);
          const dir = tr.Ey > 0 ? -1 : 1;
          const a = Y(c.d / 2) + 10;
          const b = Y(-c.d / 2) - 4;
          return <FlechePx key={f} x1={x} y1={dir < 0 ? b : a} x2={x} y2={dir < 0 ? a : b} couleur={COL.champ} epaisseur={1.8} pointille />;
        })}
        {/* écran */}
        {c.D !== null && (
          <g>
            <line x1={ecranX} y1={Number.isFinite(c.hEcran) ? Y(c.hEcran / 2) : 6} x2={ecranX} y2={Number.isFinite(c.hEcran) ? Y(-c.hEcran / 2) : H - 6} stroke={COL.profond} strokeWidth={4} />
            <text x={ecranX - 6} y={Number.isFinite(c.hEcran) ? Y(c.hEcran / 2) - 4 : 16} textAnchor="end" fontSize={11} fontWeight={700} fill={COL.profond}>écran {Number.isFinite(c.hEcran) ? `(${fmt(c.hEcran * 100)} cm)` : "idéal"}</text>
          </g>
        )}
        <g clipPath="url(#cadre-scene)">
          {aff.trajectoire && ok && dedans && <polyline points={dedans} fill="none" stroke={COL.dedans} strokeWidth={3} />}
          {aff.trajectoire && dehors && <line x1={X(c.l)} y1={Y(tr.yS)} x2={X(p.x)} y2={Y(p.y)} stroke={tr.etat === "ecran_manque" ? COL.gris : COL.dehors} strokeWidth={3} strokeDasharray={tr.etat === "ecran_manque" ? "6 4" : undefined} />}
          {c.D !== null && ok && tr.evenement === "sortie" && tr.etat !== "sans_ecran" && (
            <line x1={X(c.l)} y1={Y(tr.yS)} x2={ecranX} y2={Y(tr.Y)} stroke={COL.dehors} strokeWidth={1} strokeDasharray="2 4" opacity={0.6} />
          )}
        </g>
        {aff.positions && ok && (
          <g>
            <circle cx={X(p.x)} cy={Y(p.y)} r={6} fill={fin ? COL.rouge : "#fff"} stroke={fin ? COL.rouge : COL.dedans} strokeWidth={3} />
            {aff.vitesse && p.phase !== "fin" && (() => {
              const dx = p.vx * ((W - MX - 14) / xMax);
              const dy = -p.vy * ((H / 2 - MY) / yMax);
              const n = Math.hypot(dx, dy) || 1;
              return <FlechePx x1={X(p.x)} y1={Y(p.y)} x2={X(p.x) + (dx / n) * 36} y2={Y(p.y) + (dy / n) * 36} couleur={COL.dehors} epaisseur={2.4} />;
            })()}
            {aff.acceleration && p.phase === "plaques" && tr.ay !== 0 && (
              <FlechePx x1={X(p.x) - 10} y1={Y(p.y)} x2={X(p.x) - 10} y2={Y(p.y) - Math.sign(tr.ay) * 34} couleur={COL.force} epaisseur={2.6} />
            )}
            {aff.force && p.phase === "plaques" && tr.ay !== 0 && (
              <FlechePx x1={X(p.x) + 10} y1={Y(p.y)} x2={X(p.x) + 10} y2={Y(p.y) - Math.sign(tr.ay) * 40} couleur={COL.force} epaisseur={3.2} />
            )}
          </g>
        )}
        {fin && (
          <text x={X(p.x)} y={Y(p.y) + (p.y < 0 ? -12 : 20)} textAnchor="middle" fontSize={13} fontWeight={800} fill={COL.rouge}>✕ collision</text>
        )}
        {aff.coordonnees && ok && (
          <text x={W - 10} y={H - 8} textAnchor="end" fontSize={12} fill={COL.profond}>x = {fmt(p.x * 100)} cm · y = {fmt(p.y * 1000)} mm</text>
        )}
        <text x={MX} y={H - 8} fontSize={11} fill={COL.gris}>Échelles : 50 px = {fmt(echH)} cm (x) et {fmt(echV)} cm (y), différentes</text>
      </svg>
      <p className="m-0 text-xs text-fh-ardoise/70">
        <span style={{ color: COL.dedans }}>Violet</span> : dans les plaques · <span style={{ color: COL.dehors }}>vert</span> : hors des plaques (trajectoire valide) · <span style={{ color: COL.rouge }}>rouge ✕</span> : collision · gris pointillé : écran manqué. Temps physique ≈ {fmt(T)} s, animation sur {DUREE_ANIM} s (facteur {fmt(T / DUREE_ANIM)}).
      </p>
    </Panneau>
  );
}

/** Graphiques temporels synchronisés (curseur = instant animé), en unités à préfixe SI. */
export function GraphesTemps({ c, tr, tau, tauFin, onTau, choix }: { c: ConfigDeviation; tr: TrajetDeviation; tau: number; tauFin: number; onTau: (tau: number) => void; choix: Array<"x" | "y" | "vx" | "vy" | "ay"> }) {
  const ok = tr.evenement !== "invalide" && tr.evenement !== "immobile";
  if (!ok) return null;
  const pt = prefixe(tauFin, "s");
  const val = (k: "x" | "y" | "vx" | "vy" | "ay", t: number) => {
    const e = positionDeviation(c, tr, t);
    return k === "ay" ? (e.phase === "plaques" || t <= tFin(tr) ? tr.ay : 0) : e[k];
  };
  const info: Record<string, { titre: string; unite: string; couleur: string; max: number }> = {
    x: { titre: "Abscisse x(t)", unite: "m", couleur: COL.dedans, max: Math.max(c.l + (c.D ?? 0), 1e-12) },
    y: { titre: "Ordonnée y(t)", unite: "m", couleur: COL.dedans, max: Math.max(c.d / 2, Math.abs(tr.Y) || 0, 1e-12) },
    vx: { titre: "Vitesse v_x(t)", unite: "m/s", couleur: COL.dehors, max: Math.abs(c.v0x) },
    vy: { titre: "Vitesse v_y(t)", unite: "m/s", couleur: COL.dehors, max: Math.max(Math.abs(c.v0y), Math.abs(tr.vSy) || 0, Math.abs(tr.vyEvt) || 0, 1e-12) },
    ay: { titre: "Accélération a_y(t)", unite: "m/s²", couleur: COL.force, max: Math.abs(tr.ay) },
  };
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2 [&>*:last-child:nth-child(odd)]:md:col-span-2">
      {choix.map((k) => {
        const i = info[k];
        const pv = prefixe(i.max, i.unite);
        const s: SerieGraphique = { f: (u) => val(k, u / pt.k) * pv.k, couleur: i.couleur, libelle: i.titre };
        return <Graphique key={k} titre={`${i.titre} (${pv.u}) — t en ${pt.u}`} unite={`${k} (${pv.u})`} series={[s]} duree={tauFin * pt.k} t={tau * pt.k} onT={(u) => onTau(u / pt.k)} adaptatif />;
      })}
    </div>
  );
}

const tFin = (tr: TrajetDeviation) => (tr.evenement === "sortie" ? tr.tS : tr.tEvt);

/** y(x) avec marqueur au point animé. */
export function GrapheTrajectoire({ c, tr, tau }: { c: ConfigDeviation; tr: TrajetDeviation; tau: number }) {
  if (tr.evenement === "invalide" || tr.evenement === "immobile") return null;
  const T = tempsTotal(c, tr);
  const pts: Array<[number, number]> = Array.from({ length: 121 }, (_, i) => {
    const e = positionDeviation(c, tr, (T * i) / 120);
    return [e.x * 100, e.y * 1000];
  });
  const p = positionDeviation(c, tr, tau);
  return <GraphiqueXY titre="Trajectoire y(x)" xLabel="x (cm)" yLabel="y (mm)" series={[{ pts, couleur: COL.dedans, libelle: "y(x)" }]} marqueurs={[{ x: p.x * 100, y: p.y * 1000, couleur: COL.force }]} zeroY={false} />;
}
