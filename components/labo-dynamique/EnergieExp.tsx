"use client";

import { useMemo, useState } from "react";
import { IconBolt } from "@tabler/icons-react";

import {
  CIRCULAIRE_DEFAUT,
  HORIZONTAL_DEFAUT,
  INCLINE_COURS_ENERGIE,
  INCLINE_ENERGIE_DEFAUT,
  LIBELLE_FORCE,
  SYMBOLE_FORCE,
  analyserEnergie,
  cascadeEnergie,
  etatEnergie,
  forceDecollage,
  modeleCirculaire,
  modeleHorizontal,
  modeleIncline,
  periodeCirculaire,
  reactionHorizontale,
  type ConfigurationEnergie,
  type EtatEnergie,
  type IdForce,
  type InitialEnergie,
  type ModeleEnergie,
  type ParamsCirculaire,
  type ParamsHorizontal,
  type ParamsInclineE,
} from "@/lib/dynamiqueEnergie";
import { CONF_CIRCULAIRE, CONF_INCLINE, activitesEnergie, type ReglagesEnergie } from "@/lib/dynamiquePhase3Activites";
import { Curseur, Graphique, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, CourbeParametrique, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const rad = (d: number) => (d * Math.PI) / 180;

const SCENARIOS: Array<{ id: string; libelle: string; conf: ConfigurationEnergie; horizontal?: Partial<ParamsHorizontal>; incline?: Partial<ParamsInclineE>; circulaire?: Partial<ParamsCirculaire> }> = [
  { id: "moteur", libelle: "Travail moteur", conf: "horizontal", horizontal: { m: 2, v0: 0, F: 6, beta: 0, mus: 0, muk: 0, g: 10, d: 4 } },
  { id: "resistant", libelle: "Travail résistant", conf: "horizontal", horizontal: { m: 2, v0: 4, F: 0, beta: 0, mus: 0.5, muk: 0.4, g: 10, d: 20 } },
  { id: "nul", libelle: "Travail nul (résultante ≠ 0)", conf: "circulaire", circulaire: { m: 1, R: 2, v: 4, g: 10 } },
  { id: "descente", libelle: "Descente sans frottement", conf: "incline", incline: { ...INCLINE_COURS_ENERGIE } },
  { id: "descente-frottement", libelle: "Descente avec frottement", conf: "incline", incline: { ...INCLINE_COURS_ENERGIE, mus: 0.3, muk: 0.2 } },
  { id: "arret", libelle: "Freinage jusqu'à l'arrêt", conf: "incline", incline: { m: 2, alpha: 10, g: 10, mus: 0.8, muk: 0.6, v0: -3, x0: 7, L: 12, Fplan: 0 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "Ec", etiquette: "E_c", unite: "J", decimales: 3 },
  { id: "dEc", etiquette: "ΔE_c", unite: "J", decimales: 3 },
  { id: "Wtot", etiquette: "ΣW", unite: "J", decimales: 3 },
  { id: "d", etiquette: "distance", unite: "m", decimales: 3 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = {
  m: "m = {v} kg",
  g: "g = {v} m/s²",
  v0: "v₀ = {v} m/s",
  mus: "μs = {v}",
  muk: "μc = {v}",
  F: "F = {v} N",
  beta: "β = {v}°",
  d: "d disponible = {v} m",
  alpha: "α = {v}°",
  L: "longueur du plan = {v} m",
  x0: "départ à {v} m du sommet",
  Fplan: "F∥ = {v} N",
  R: "R = {v} m",
  v: "v = {v} m/s",
};

const STYLE_FORCE: Record<IdForce, { couleur: string; pointille: boolean }> = {
  F: { couleur: CS.force, pointille: false },
  P: { couleur: CS.forceB, pointille: true },
  N: { couleur: CS.forceB, pointille: false },
  f: { couleur: CS.force, pointille: true },
  Rres: { couleur: CS.force, pointille: false },
};

interface Opts {
  forces: boolean;
  vitesse: boolean;
  deplacement: boolean;
}

// ===========================================================================================================================
// Scènes
// ===========================================================================================================================

function bloc(x: number, y: number, w: number, h: number, angleDeg: number) {
  return `translate(${x} ${y}) rotate(${angleDeg})`;
}

function SceneHorizontale({ W, p, m, e, o, kF, kV }: { W: number; p: ParamsHorizontal; m: ModeleEnergie; e: EtatEnergie; o: Opts; kF: number; kV: number }) {
  const H = 296;
  const sol = H - 80;
  const k = (W - 40 - 120) / (2 * p.d);
  const X = (x: number) => 40 + (x + p.d) * k;
  const w = 56;
  const h = 40;
  const cx = X(e.position.x);
  const cyB = sol - h / 2;
  const F = e.forces.F!;
  const f = e.forces.f!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide de ${fmt(p.m, 2)} kg sur un plan horizontal soumis à une force de ${fmt(p.F, 1)} N inclinée de ${fmt(p.beta, 0)} degrés ; à t = ${fmt(e.t)} s, position ${fmt(e.position.x, 2)} m, vitesse ${fmt(e.vitesse.x, 2)} m/s, énergie cinétique ${fmt(e.Ec, 2)} J`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={W - 12} y={20} fontSize={14} fontWeight={700} fill={CS.profond} textAnchor="end">
        t = {fmt(e.t)} s · {e.regime}
      </text>
      <line x1={14} y1={sol} x2={W - 14} y2={sol} stroke="#334155" strokeWidth={2.6} />
      <line x1={X(0)} y1={sol} x2={X(0)} y2={sol + 10} stroke={CS.gris} strokeWidth={1.6} />
      <text x={X(0)} y={sol + 26} fontSize={13} fill="#475569" textAnchor="middle">
        départ
      </text>
      <text x={X(0) + e.position.x * k} y={sol + 64} fontSize={13} fontWeight={700} fill={CS.profond} textAnchor="middle">
        x = {fmt(e.position.x, 2)} m
      </text>
      {o.deplacement && Math.abs(e.position.x) > 0.01 && <line x1={X(0)} y1={sol + 6} x2={cx} y2={sol + 6} stroke={CS.profond} strokeWidth={3} />}
      <rect x={cx - w / 2} y={sol - h} width={w} height={h} rx={5} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      <text x={cx} y={cyB + 5} fontSize={14} fontWeight={700} fill="#fff" textAnchor="middle">
        {fmt(p.m, 1)} kg
      </text>
      {o.forces && (
        <g>
          <Vecteur x={cx - 14} y={cyB} dx={0} dy={-e.forces.P!.y * kF} couleur={STYLE_FORCE.P.couleur} symbole="P" pointille />
          <Vecteur x={cx + 14} y={sol} dx={0} dy={-e.forces.N!.y * kF} couleur={STYLE_FORCE.N.couleur} symbole="R_N" />
          {Math.abs(p.F) > 1e-9 && <Vecteur x={cx} y={cyB} dx={F.x * kF} dy={-F.y * kF} couleur={STYLE_FORCE.F.couleur} symbole="F" />}
          {Math.abs(f.x) > 1e-9 && <Vecteur x={cx} y={sol - 3} dx={f.x * kF} dy={0} couleur={STYLE_FORCE.f.couleur} symbole="f" pointille />}
        </g>
      )}
      {o.vitesse && <Vecteur x={cx} y={sol - h - 14} dx={e.vitesse.x * kV} dy={0} couleur={CS.vitesse} symbole="v" />}
      {m.fin === "butee" && e.t >= m.tFin - 1e-9 && (
        <text x={14} y={20} fontSize={13} fontWeight={700} fill="#475569">
          butée : fin de l&apos;expérience
        </text>
      )}
    </svg>
  );
}

function SceneIncline({ W, p, m, e, o, kF, kV }: { W: number; p: ParamsInclineE; m: ModeleEnergie; e: EtatEnergie; o: Opts; kF: number; kV: number }) {
  const al = rad(p.alpha);
  const H = 320;
  const k = Math.min((W - 70) / Math.max(p.L * Math.cos(al), 0.5), (H - 110) / Math.max(p.L * Math.sin(al), 0.5), 60);
  const xB = W - 28;
  const yB = H - 44;
  const topX = xB - p.L * Math.cos(al) * k;
  const topY = yB - p.L * Math.sin(al) * k;
  const s = e.abscisse; // m depuis le sommet
  const Gx = topX + s * Math.cos(al) * k;
  const Gy = topY + s * Math.sin(al) * k;
  // centre du bloc décalé vers l'extérieur (normale)
  const hb = 38;
  const wb = 54;
  const nx = Math.sin(al);
  const ny = -Math.cos(al);
  const bx = Gx + nx * (hb / 2 + 2);
  const by = Gy + ny * (hb / 2 + 2);
  const centre = { x: bx, y: by };
  const F = e.forces.F!;
  const f = e.forces.f!;
  const N = e.forces.N!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide de ${fmt(p.m, 2)} kg sur un plan incliné de ${fmt(p.alpha, 0)} degrés ; à t = ${fmt(e.t)} s, distance parcourue ${fmt(e.distance, 2)} m, vitesse ${fmt(e.v, 2)} m/s, énergie cinétique ${fmt(e.Ec, 2)} J`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={20} fontSize={14} fontWeight={700} fill={CS.profond}>
        t = {fmt(e.t)} s · {e.regime}
      </text>
      <polygon points={`${topX},${topY} ${xB},${yB} ${topX},${yB}`} fill="#e7eefc" stroke="#334155" strokeWidth={2.2} strokeLinejoin="round" />
      <line x1={10} y1={yB} x2={W - 10} y2={yB} stroke="#334155" strokeWidth={2.4} />
      {p.alpha > 1 && (
        <g>
          <path d={`M${xB - 46} ${yB} A 46 46 0 0 0 ${xB - 46 * Math.cos(al)} ${yB - 46 * Math.sin(al)}`} fill="none" stroke={CS.angle} strokeWidth={2.2} />
          <text x={xB - 112} y={yB - 6} fontSize={14} fontWeight={700} fill={CS.angle}>
            α = {fmt(p.alpha, 0)}°
          </text>
        </g>
      )}
      <g transform={`${bloc(centre.x, centre.y, wb, hb, p.alpha)}`}>
        <rect x={-wb / 2} y={-hb / 2} width={wb} height={hb} rx={5} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
        <text x={0} y={5} fontSize={14} fontWeight={700} fill="#fff" textAnchor="middle">
          {fmt(p.m, 1)} kg
        </text>
      </g>
      {o.deplacement && s > p.x0 + 0.01 && <line x1={topX + p.x0 * Math.cos(al) * k + nx * 6} y1={topY + p.x0 * Math.sin(al) * k + ny * 6} x2={Gx + nx * 6} y2={Gy + ny * 6} stroke={CS.profond} strokeWidth={3} />}
      {o.forces && (
        <g>
          <Vecteur x={centre.x} y={centre.y} dx={0} dy={p.m * p.g * kF} couleur={STYLE_FORCE.P.couleur} symbole="P" pointille />
          <Vecteur x={Gx} y={Gy} dx={N.x * kF} dy={-N.y * kF} couleur={STYLE_FORCE.N.couleur} symbole="R_N" />
          {Math.abs(f.x) + Math.abs(f.y) > 1e-9 && <Vecteur x={Gx} y={Gy} dx={f.x * kF} dy={-f.y * kF} couleur={STYLE_FORCE.f.couleur} symbole="f" pointille />}
          {Math.abs(p.Fplan) > 1e-9 && <Vecteur x={centre.x} y={centre.y} dx={F.x * kF} dy={-F.y * kF} couleur={STYLE_FORCE.F.couleur} symbole="F" />}
        </g>
      )}
      {o.vitesse && e.v > 1e-9 && <Vecteur x={centre.x + nx * 22} y={centre.y + ny * 22} dx={e.vitesse.x * kV} dy={-e.vitesse.y * kV} couleur={CS.vitesse} symbole="v" />}
      {m.fin === "butee" && e.t >= m.tFin - 1e-9 && (
        <text x={12} y={H - 10} fontSize={13} fontWeight={700} fill="#475569">
          bout du plan : fin de l&apos;expérience
        </text>
      )}
    </svg>
  );
}

function SceneCirculaire({ W, p, e, o, kV, kF }: { W: number; p: ParamsCirculaire; e: EtatEnergie; o: Opts; kV: number; kF: number }) {
  const H = Math.min(W, 340);
  const cx = W / 2;
  const cy = H / 2 + 6;
  const r = Math.min(W, H) / 2 - 54;
  const px = cx + (e.position.x / p.R) * r;
  const py = cy - (e.position.y / p.R) * r;
  const F = e.forces.Rres!;
  // déplacement élémentaire : petit arc parcouru pendant dt
  const dt = 0.08;
  const w = p.v / p.R;
  const th = Math.atan2(e.position.y, e.position.x);
  const px2 = cx + r * Math.cos(th + w * dt);
  const py2 = cy - r * Math.sin(th + w * dt);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide de ${fmt(p.m, 2)} kg en mouvement circulaire uniforme de rayon ${fmt(p.R, 2)} m à ${fmt(p.v, 2)} m/s ; à t = ${fmt(e.t)} s, résultante ${fmt(Math.hypot(F.x, F.y), 2)} N perpendiculaire à la vitesse, puissance ${fmt(e.Ptot, 3)} W, énergie cinétique ${fmt(e.Ec, 2)} J`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={W - 12} y={20} fontSize={14} fontWeight={700} fill={CS.profond} textAnchor="end">
        t = {fmt(e.t)} s
      </text>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={CS.profond} strokeWidth={2} strokeDasharray="7 6" />
      <circle cx={cx} cy={cy} r={4} fill="#334155" />
      <text x={cx + 8} y={cy - 8} fontSize={13} fontWeight={700} fill="#475569">
        O
      </text>
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={CS.gris} strokeWidth={1.4} />
      <circle cx={px} cy={py} r={9} fill="#2563EB" stroke="#fff" strokeWidth={2} />
      {o.deplacement && (
        <g>
          <line x1={px} y1={py} x2={px2} y2={py2} stroke={CS.gris} strokeWidth={4} strokeLinecap="round" />
          <text x={(px + px2) / 2 + 14 * Math.cos(th)} y={(py + py2) / 2 - 14 * Math.sin(th) + 4} fontSize={13} fontWeight={700} fill="#475569">
            d𝓁
          </text>
        </g>
      )}
      {o.vitesse && <Vecteur x={px} y={py} dx={e.vitesse.x * kV} dy={-e.vitesse.y * kV} couleur={CS.vitesse} symbole="v" />}
      {o.forces && <Vecteur x={px} y={py} dx={F.x * kF} dy={-F.y * kF} couleur={STYLE_FORCE.Rres.couleur} symbole="ΣF" />}
    </svg>
  );
}

// ===========================================================================================================================
// Diagramme en cascade
// ===========================================================================================================================

/** Disposition horizontale pour les écrans étroits : un libellé par ligne (à gauche), la barre à droite, la valeur signée au bout. */
function CascadeEtroite({ W, barres }: { W: number; barres: ReturnType<typeof cascadeEnergie> }) {
  const LX = 112;
  const VR = 74;
  const LH = 34;
  const MT = 10;
  const H = MT + barres.length * LH + 30;
  const vals = barres.flatMap((b) => [b.y0, b.y1]).concat(0);
  const vmax = Math.max(...vals, 1e-9);
  const vmin = Math.min(...vals, 0);
  const etendue = vmax - vmin < 1e-9 ? 1 : vmax - vmin;
  const X = (v: number) => LX + ((v - vmin) / etendue) * (W - LX - VR);
  const idMotif = "hachures-negatif-etroit";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Diagramme énergétique en cascade : ${barres.map((b) => `${b.libelle} ${fmt(b.type === "energie" ? b.y1 : b.y1 - b.y0, 2)} joules`).join(", ")}`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-white">
      <defs>
        <pattern id={idMotif} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={7} height={7} fill="#fecaca" />
          <line x1={0} y1={0} x2={0} y2={7} stroke={CS.force} strokeWidth={3} />
        </pattern>
      </defs>
      <line x1={X(0)} y1={MT - 4} x2={X(0)} y2={MT + barres.length * LH} stroke="#334155" strokeWidth={1.6} />
      {barres.map((b, i) => {
        const y = MT + i * LH;
        const delta = b.y1 - b.y0;
        const negatif = b.type === "travail" && delta < 0;
        const x0 = Math.min(X(b.y0), X(b.y1));
        const larg = Math.max(Math.abs(X(b.y1) - X(b.y0)), 2);
        const symbole = b.type === "energie" ? "" : negatif ? " ▼" : delta > 1e-9 ? " ▲" : " =";
        const lbl = b.type === "energie" ? `${fmt(b.y1, 1)} J` : `${delta >= 0 ? "+" : "−"}${fmt(Math.abs(delta), 1)} J`;
        const finLbl = x0 + larg + 6;
        const aGauche = finLbl > W - VR + 8;
        return (
          <g key={b.id}>
            <text x={6} y={y + LH / 2 + 4} fontSize={13} fontWeight={600} fill="#334155">
              {b.libelle}
              {symbole}
            </text>
            <rect x={x0} y={y + 6} width={larg} height={LH - 12} rx={2} fill={b.type === "energie" ? "#94a3b8" : negatif ? `url(#${idMotif})` : "#fca5a5"} stroke={b.type === "energie" ? "#475569" : CS.force} strokeWidth={1.8} />
            <text x={aGauche ? x0 - 6 : finLbl} y={y + LH / 2 + 4} fontSize={13} fontWeight={700} fill={b.type === "energie" ? "#334155" : CS.force} textAnchor={aGauche ? "end" : "start"}>
              {lbl}
            </text>
          </g>
        );
      })}
      <text x={6} y={H - 9} fontSize={13} fill="#475569">
        ▲ moteur · ▼ résistant · = nul
      </text>
    </svg>
  );
}

function Cascade({ W, e, ids }: { W: number; e: EtatEnergie; ids: IdForce[] }) {
  const barres = cascadeEnergie(e).filter((b) => b.type === "energie" || ids.includes(b.id as IdForce));
  if (W < 460) return <CascadeEtroite W={W} barres={barres} />;
  const H = 250;
  const ML = 62;
  const MR = 10;
  const MT = 26;
  const MB = 46;
  const vals = barres.flatMap((b) => [b.y0, b.y1]).concat(0);
  let vmax = Math.max(...vals);
  let vmin = Math.min(...vals);
  if (vmax - vmin < 1e-9) {
    vmax += 1;
    vmin -= 1;
  }
  const marge = (vmax - vmin) * 0.12;
  vmax += marge;
  vmin = vmin < 0 ? vmin - marge : 0;
  const Y = (v: number) => MT + ((vmax - v) / (vmax - vmin)) * (H - MT - MB);
  const n = barres.length;
  const pas = (W - ML - MR) / n;
  const lb = Math.min(52, pas * 0.62);
  const idMotif = "hachures-negatif";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Diagramme énergétique en cascade : ${barres.map((b) => `${b.libelle} ${fmt(b.type === "energie" ? b.y1 : b.y1 - b.y0, 2)} joules`).join(", ")}`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-white">
      <defs>
        <pattern id={idMotif} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={7} height={7} fill="#fecaca" />
          <line x1={0} y1={0} x2={0} y2={7} stroke={CS.force} strokeWidth={3} />
        </pattern>
      </defs>
      <text x={ML} y={16} fontSize={13} fontWeight={700} fill="#334155">
        J
      </text>
      <line x1={ML} y1={Y(0)} x2={W - MR} y2={Y(0)} stroke="#334155" strokeWidth={1.6} />
      <line x1={ML} y1={MT - 6} x2={ML} y2={H - MB + 6} stroke="#334155" strokeWidth={1.4} />
      {[vmin, 0, vmax].map((v, i) => (
        <text key={i} x={ML - 6} y={Y(v) + 4} fontSize={13} fill="#475569" textAnchor="end">
          {fmt(v, 0)}
        </text>
      ))}
      {barres.map((b, i) => {
        const x = ML + pas * i + (pas - lb) / 2;
        const haut = Math.min(Y(b.y0), Y(b.y1));
        const hauteur = Math.max(Math.abs(Y(b.y0) - Y(b.y1)), 1.5);
        const delta = b.y1 - b.y0;
        const negatif = b.type === "travail" && delta < 0;
        const lbl = b.type === "energie" ? fmt(b.y1, 1) : `${delta >= 0 ? "+" : "−"}${fmt(Math.abs(delta), 1)}`;
        const suivante = barres[i + 1];
        return (
          <g key={b.id}>
            <rect x={x} y={haut} width={lb} height={hauteur} rx={2} fill={b.type === "energie" ? "#94a3b8" : negatif ? `url(#${idMotif})` : "#fca5a5"} stroke={b.type === "energie" ? "#475569" : CS.force} strokeWidth={1.8} />
            <text x={x + lb / 2} y={Math.max(haut - 5, 12)} fontSize={13} fontWeight={700} fill={b.type === "energie" ? "#334155" : CS.force} textAnchor="middle">
              {lbl}
            </text>
            <text x={x + lb / 2} y={H - 24} fontSize={13} fill="#334155" textAnchor="middle">
              {b.libelle.length > 11 ? b.libelle.replace("E_c ", "E_c ") : b.libelle}
            </text>
            <text x={x + lb / 2} y={H - 8} fontSize={13} fill="#475569" textAnchor="middle">
              {b.type === "travail" ? (negatif ? "▼ résistant" : delta > 1e-9 ? "▲ moteur" : "nul") : "J"}
            </text>
            {suivante && b.type === "travail" ? <line x1={x + lb} y1={Y(b.y1)} x2={x + pas} y2={Y(b.y1)} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 3" /> : null}
            {suivante && b.type === "energie" && i === 0 ? <line x1={x + lb} y1={Y(b.y1)} x2={x + pas} y2={Y(b.y1)} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 3" /> : null}
          </g>
        );
      })}
    </svg>
  );
}

// ===========================================================================================================================
// Composant principal
// ===========================================================================================================================

const NOMS_CONF: Record<ConfigurationEnergie, string> = { horizontal: "Plan horizontal", incline: "Plan incliné", circulaire: "Mouvement circulaire" };

export default function EnergieExp({ initial }: { initial?: InitialEnergie }) {
  const [conf, setConf] = useState<ConfigurationEnergie>(initial?.configuration ?? "horizontal");
  const [ph, setPh] = useState<ParamsHorizontal>(initial?.horizontal ?? HORIZONTAL_DEFAUT);
  const [pi, setPi] = useState<ParamsInclineE>(initial?.incline ?? INCLINE_ENERGIE_DEFAUT);
  const [pc, setPc] = useState<ParamsCirculaire>(initial?.circulaire ?? CIRCULAIRE_DEFAUT);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ forces: true, vitesse: true, deplacement: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const [refus, setRefus] = useState<string | null>(null);

  const modele = useMemo(() => (conf === "horizontal" ? modeleHorizontal(ph) : conf === "incline" ? modeleIncline(pi) : modeleCirculaire(pc)), [conf, ph, pi, pc]);
  const analyse = useMemo(() => analyserEnergie(modele), [modele]);
  const duree = Math.max(modele.tFin, 0.1);
  const h = useHorloge(duree);
  const t = h.t;
  const e = etatEnergie(analyse, t);
  const idsForces = Object.keys(e.forces) as IdForce[];

  const ks = useMemo(() => {
    let fm = 1e-6;
    let vm = 1e-6;
    for (let i = 0; i <= 40; i++) {
      const s = etatEnergie(analyse, (duree * i) / 40);
      vm = Math.max(vm, s.v);
      for (const id of Object.keys(s.forces) as IdForce[]) fm = Math.max(fm, Math.hypot(s.forces[id]!.x, s.forces[id]!.y));
    }
    return { kF: 56 / fm, kV: 52 / vm };
  }, [analyse, duree]);

  // distance parcourue → énergie cinétique (distance strictement croissante)
  const ecSelonDistance = useMemo(() => {
    const pts: Array<{ s: number; ec: number }> = [];
    const n = 300;
    for (let i = 0; i <= n; i++) {
      const s = etatEnergie(analyse, (duree * i) / n);
      pts.push({ s: s.distance, ec: s.Ec });
    }
    return pts;
  }, [analyse, duree]);
  const dMax = ecSelonDistance[ecSelonDistance.length - 1].s;
  const ecDe = (x: number) => {
    let lo = 0;
    let hi = ecSelonDistance.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (ecSelonDistance[mid].s <= x) lo = mid;
      else hi = mid;
    }
    const a = ecSelonDistance[lo];
    const b = ecSelonDistance[hi];
    return b.s > a.s ? a.ec + ((x - a.s) / (b.s - a.s)) * (b.ec - a.ec) : a.ec;
  };

  const arreter = () => {
    h.arreter();
    setScen(null);
  };
  const majH = (m: Partial<ParamsHorizontal>) => {
    const n = { ...ph, ...m };
    n.muk = Math.min(n.muk, n.mus);
    if (reactionHorizontale(n) < -1e-9) {
      const fmax = forceDecollage({ ...n, F: 1 });
      setRefus(`Modification refusée : avec F = ${fmt(n.F, 1)} N et β = ${fmt(n.beta, 0)}°, R_N = m g − F sin β serait négative (${fmt(reactionHorizontale(n), 1)} N) : le solide se soulèverait et le modèle de contact ne s'applique plus.${fmax ? ` Pour β = ${fmt(n.beta, 0)}°, il faut F ≤ ${fmt(fmax * n.m * n.g, 1)} N.` : ""}`);
      return;
    }
    setRefus(null);
    setPh(n);
    arreter();
  };
  const majI = (m: Partial<ParamsInclineE>) => {
    const n = { ...pi, ...m };
    n.muk = Math.min(n.muk, n.mus);
    n.x0 = Math.min(n.x0, n.L);
    setPi(n);
    arreter();
  };
  const majC = (m: Partial<ParamsCirculaire>) => {
    setPc((q) => ({ ...q, ...m }));
    arreter();
  };
  const choisir = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    setConf(s.conf);
    if (s.horizontal) setPh({ ...HORIZONTAL_DEFAUT, ...s.horizontal });
    if (s.incline) setPi({ ...INCLINE_ENERGIE_DEFAUT, ...s.incline });
    if (s.circulaire) setPc({ ...CIRCULAIRE_DEFAUT, ...s.circulaire });
    setRefus(null);
    setScen(id);
    h.arreter();
  };
  const reprendre = () => {
    setConf(initial?.configuration ?? "horizontal");
    setPh(initial?.horizontal ?? HORIZONTAL_DEFAUT);
    setPi(initial?.incline ?? INCLINE_ENERGIE_DEFAUT);
    setPc(initial?.circulaire ?? CIRCULAIRE_DEFAUT);
    setRefus(null);
    setScen(null);
    h.arreter();
  };
  const appliquerActivite = (r: Partial<ReglagesEnergie>) => {
    const c = r.conf === CONF_INCLINE ? "incline" : r.conf === CONF_CIRCULAIRE ? "circulaire" : "horizontal";
    setConf(c);
    if (c === "horizontal") setPh((q) => ({ ...HORIZONTAL_DEFAUT, ...q, ...pick(r, ["m", "g", "v0", "mus", "muk", "F", "beta", "d"]) }));
    if (c === "incline") setPi((q) => ({ ...INCLINE_ENERGIE_DEFAUT, ...q, ...pick(r, ["m", "g", "v0", "mus", "muk", "alpha", "L", "x0", "Fplan"]) }));
    if (c === "circulaire") setPc((q) => ({ ...CIRCULAIRE_DEFAUT, ...q, ...pick(r, ["m", "g", "R", "v"]) }));
    setRefus(null);
    setScen(null);
    h.arreter();
  };
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { Ec: e.Ec, dEc: e.dEc, Wtot: e.Wtot, d: e.distance }]));

  const avecFrott = conf !== "circulaire" && (conf === "horizontal" ? ph.mus > 0 : pi.mus > 0);
  const etapes = [
    { titre: "Théorème de l'énergie cinétique", contenu: <Tex bloc expr={String.raw`E_c(B) - E_c(A) = \sum W_{A\to B}(\vec F_{\text{ext}})`} /> },
    { titre: "Énergie cinétique et travaux", contenu: <Tex bloc expr={String.raw`E_c = \tfrac12 m v^2 \qquad \mathcal P = \vec F\cdot\vec v \qquad W_F(t)=\int_0^t \vec F\cdot\vec v\,\mathrm dt`} /> },
    {
      titre: "Cette expérience",
      contenu:
        conf === "horizontal" ? (
          <>
            <Tex bloc expr={String.raw`R_N = m g - F\sin\beta \qquad W(\vec F) = F\,d\cos\beta \qquad W(\vec P)=W(\vec R_N)=0`} />
            {avecFrott && <Tex bloc expr={String.raw`W(\vec f) = -f\,d_{\text{parcourue}}`} />}
          </>
        ) : conf === "incline" ? (
          <>
            <Tex bloc expr={String.raw`W(\vec P) = m g d\sin\alpha \qquad W(\vec R_N)=0 \qquad W(\vec f) = -f\,d_{\text{parcourue}}`} />
            <p>Si le solide change de sens, le travail du frottement porte sur la distance totale parcourue, pas sur le déplacement algébrique.</p>
          </>
        ) : (
          <>
            <Tex bloc expr={String.raw`\vec F_{\text{rés}}\cdot\vec v = 0 \;\Rightarrow\; W_{\text{total}} = 0 \;\Rightarrow\; \Delta E_c = 0`} />
            <p>La résultante n&apos;est pas nulle (norme m v² / R) : c&apos;est son produit scalaire avec la vitesse qui est nul.</p>
          </>
        ),
    },
    { titre: "Vérification numérique", contenu: <Tex bloc expr={String.raw`\varepsilon = \Delta E_c - \sum W_F = ${fmt(e.ecart, 6)}\ \text{J}`} /> },
  ];
  const decollage = conf === "horizontal" && ph.beta > 0 ? forceDecollage(ph) : null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Configuration de l'expérience" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-fh-ardoise/80">Configuration :</span>
        {(["horizontal", "incline", "circulaire"] as const).map((c) => (
          <Pastille
            key={c}
            actif={conf === c}
            onClick={() => {
              setConf(c);
              setScen(null);
              setRefus(null);
              h.arreter();
            }}
          >
            {NOMS_CONF[c]}
          </Pastille>
        ))}
      </div>
      <CadreExperience
        titre={`Travail et énergie cinétique : ${NOMS_CONF[conf].toLowerCase()}`}
        icone={<IconBolt size={20} aria-hidden="true" className="text-amber-600" />}
        principe={
          <>
            <b>ΔE_c = ΣW</b> : l&apos;énergie cinétique est calculée à partir de la vitesse, les travaux à partir des forces et du déplacement (intégrale de F·v). Les deux méthodes sont calculées séparément : l&apos;écart ε mesure la vérification numérique du théorème.
          </>
        }
        scene={
          <>
            <ZoneScene>
              {(W) =>
                conf === "horizontal" ? (
                  <SceneHorizontale W={W} p={ph} m={modele} e={e} o={o} kF={ks.kF} kV={ks.kV} />
                ) : conf === "incline" ? (
                  <SceneIncline W={W} p={pi} m={modele} e={e} o={o} kF={ks.kF} kV={ks.kV} />
                ) : (
                  <SceneCirculaire W={W} p={pc} e={e} o={o} kF={ks.kF} kV={ks.kV} />
                )
              }
            </ZoneScene>
            <Legende
              elements={[
                ...(o.forces
                  ? idsForces.map((id) => ({ symbole: SYMBOLE_FORCE[id], libelle: LIBELLE_FORCE[id] + (STYLE_FORCE[id].pointille ? " (pointillé)" : ""), couleur: STYLE_FORCE[id].couleur }))
                  : []),
                ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse", couleur: CS.vitesse }] : []),
                ...(o.deplacement ? [{ symbole: conf === "circulaire" ? "d𝓁" : "d", libelle: conf === "circulaire" ? "déplacement élémentaire" : "déplacement du centre d'inertie", couleur: conf === "circulaire" ? CS.gris : CS.profond }] : []),
              ]}
            />
            <Echelles
              items={[
                ...(o.forces ? [{ k: ks.kF, unite: "N", couleur: CS.force, libelle: "Forces" }] : []),
                ...(o.vitesse ? [{ k: ks.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ]}
            />
            <p className="m-0 text-sm font-semibold text-[#102A66]">Diagramme énergétique en cascade (à l&apos;instant observé)</p>
            <ZoneScene>{(W) => <Cascade W={W} e={e} ids={idsForces} />}</ZoneScene>
          </>
        }
        commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
        scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
        scenarioActif={scen}
        onScenario={choisir}
        onReprendre={reprendre}
        alerte={
          refus ? (
            <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
              {refus}
            </p>
          ) : conf === "horizontal" && decollage !== null && reactionHorizontale(ph) < 1e-6 && ph.F > 0 ? (
            <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              R_N = 0 : contact marginal. Le solide est à la limite du décollage ; le frottement est nul et au-delà de cette force le modèle de contact n&apos;est plus valable.
            </p>
          ) : modele.fin === "butee" ? (
            <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
              Le solide atteint la limite du dispositif à t = {fmt(modele.tFin, 2)} s : l&apos;expérience s&apos;arrête.
            </p>
          ) : undefined
        }
        parametres={
          conf === "horizontal" ? (
            <>
              <Curseur etiquette="Masse m" valeur={ph.m} min={0.5} max={10} pas={0.5} onChange={(v) => majH({ m: v })} unite="kg" decimales={1} />
              <Curseur etiquette="Vitesse initiale (+ vers la droite)" valeur={ph.v0} min={-10} max={10} pas={0.5} onChange={(v) => majH({ v0: v })} unite="m/s" decimales={1} />
              <Curseur etiquette="Force appliquée F (algébrique)" valeur={ph.F} min={-30} max={30} pas={1} onChange={(v) => majH({ F: v })} unite="N" decimales={0} />
              <Curseur etiquette="Angle β de la force (vers le haut)" valeur={ph.beta} min={-80} max={80} pas={5} onChange={(v) => majH({ beta: v })} unite="°" decimales={0} />
              <Curseur etiquette="Frottement statique μs" valeur={ph.mus} min={0} max={1} pas={0.05} onChange={(v) => majH({ mus: v })} decimales={2} />
              <Curseur etiquette="Frottement cinétique μc (≤ μs)" valeur={ph.muk} min={0} max={Math.max(ph.mus, 0.05)} pas={0.05} onChange={(v) => majH({ muk: v })} decimales={2} />
              <Curseur etiquette="Distance disponible (de chaque côté)" valeur={ph.d} min={1} max={20} pas={0.5} onChange={(v) => majH({ d: v })} unite="m" decimales={1} />
              <Curseur etiquette="Pesanteur g" valeur={ph.g} min={1} max={20} pas={0.01} onChange={(v) => majH({ g: v })} unite="m/s²" decimales={2} />
            </>
          ) : conf === "incline" ? (
            <>
              <Curseur etiquette="Masse m" valeur={pi.m} min={0.5} max={10} pas={0.5} onChange={(v) => majI({ m: v })} unite="kg" decimales={1} />
              <Curseur etiquette="Angle α du plan" valeur={pi.alpha} min={0} max={80} pas={1} onChange={(v) => majI({ alpha: v })} unite="°" decimales={0} />
              <Curseur etiquette="Vitesse initiale (− vers le haut)" valeur={pi.v0} min={-10} max={10} pas={0.5} onChange={(v) => majI({ v0: v })} unite="m/s" decimales={1} />
              <Curseur etiquette="Frottement statique μs" valeur={pi.mus} min={0} max={1.5} pas={0.05} onChange={(v) => majI({ mus: v })} decimales={2} />
              <Curseur etiquette="Frottement cinétique μc (≤ μs)" valeur={pi.muk} min={0} max={Math.max(pi.mus, 0.05)} pas={0.05} onChange={(v) => majI({ muk: v })} decimales={2} />
              <Curseur etiquette="Longueur du plan" valeur={pi.L} min={1} max={20} pas={0.5} onChange={(v) => majI({ L: v })} unite="m" decimales={2} />
              <Curseur etiquette="Position de départ (depuis le sommet)" valeur={pi.x0} min={0} max={pi.L} pas={0.5} onChange={(v) => majI({ x0: v })} unite="m" decimales={1} />
              <Curseur etiquette="Force parallèle au plan (+ vers le bas)" valeur={pi.Fplan} min={-20} max={20} pas={1} onChange={(v) => majI({ Fplan: v })} unite="N" decimales={0} />
              <Curseur etiquette="Pesanteur g" valeur={pi.g} min={1} max={20} pas={0.01} onChange={(v) => majI({ g: v })} unite="m/s²" decimales={2} />
            </>
          ) : (
            <>
              <Curseur etiquette="Masse m" valeur={pc.m} min={0.5} max={10} pas={0.5} onChange={(v) => majC({ m: v })} unite="kg" decimales={1} />
              <Curseur etiquette="Rayon R" valeur={pc.R} min={0.5} max={10} pas={0.5} onChange={(v) => majC({ R: v })} unite="m" decimales={1} />
              <Curseur etiquette="Vitesse v (constante en norme)" valeur={pc.v} min={0.5} max={15} pas={0.5} onChange={(v) => majC({ v })} unite="m/s" decimales={1} />
            </>
          )
        }
        options={
          <>
            <Interrupteur etiquette="Forces" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
            <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
            <Interrupteur etiquette="Déplacement" coche={o.deplacement} onChange={(c) => setO((q) => ({ ...q, deplacement: c }))} />
          </>
        }
        resultats={
          <GrilleResultats>
            <Valeur etiquette="Énergie cinétique initiale">{fmt(e.Ec0, 3)} J</Valeur>
            <Valeur etiquette="Énergie cinétique E_c = ½ m v²">{fmt(e.Ec, 3)} J</Valeur>
            <Valeur etiquette="Variation ΔE_c">{fmt(e.dEc, 3)} J</Valeur>
            {e.W.F !== undefined && conf !== "circulaire" && <Valeur etiquette="Travail de la force appliquée">{fmt(e.W.F, 3)} J</Valeur>}
            {e.W.P !== undefined && <Valeur etiquette="Travail du poids">{fmt(e.W.P, 3)} J</Valeur>}
            {e.W.N !== undefined && <Valeur etiquette="Travail de la réaction normale">{fmt(e.W.N, 3)} J</Valeur>}
            {e.W.f !== undefined && <Valeur etiquette="Travail des frottements">{fmt(e.W.f, 3)} J</Valeur>}
            {e.W.Rres !== undefined && <Valeur etiquette="Travail de la résultante">{fmt(e.W.Rres, 3)} J</Valeur>}
            <Valeur etiquette="Travail total ΣW">{fmt(e.Wtot, 3)} J</Valeur>
            <Valeur etiquette="Puissance instantanée ΣF·v">{fmt(e.Ptot, 3)} W</Valeur>
            <Valeur etiquette="Écart ε = ΔE_c − ΣW">{Math.abs(e.ecart) < 5e-7 ? "≈ 0 (< 10⁻⁶ J)" : `${fmt(e.ecart, 6)} J`}</Valeur>
            <Valeur etiquette="Distance parcourue">{fmt(e.distance, 3)} m</Valeur>
            <Valeur etiquette="Vitesse v">{fmt(e.v, 3)} m/s</Valeur>
            {conf === "circulaire" && <Valeur etiquette="Période d'un tour">{fmt(periodeCirculaire(pc), 2)} s</Valeur>}
          </GrilleResultats>
        }
        graphiques={
          <GrilleGraphiques>
            <Graphique compact adaptatif titre="Énergie cinétique E_c(t)" unite="J" series={[{ f: (u) => etatEnergie(analyse, u).Ec, couleur: CS.quantite, libelle: "E_c" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
            <CourbeParametrique
              titre="Énergie cinétique selon la distance parcourue"
              abscisse="distance parcourue (m)"
              unite="J"
              min={0}
              max={Math.max(dMax, 0.1)}
              series={[{ f: ecDe, couleur: CS.quantite, libelle: "E_c" }]}
              points={[{ x: e.distance, couleur: CS.quantite }]}
              constantes="la distance est le chemin réellement parcouru ∫|v|dt (elle ne diminue jamais)"
            />
            <Graphique
              compact
              adaptatif
              titre="Travaux cumulés W(t)"
              unite="J"
              series={idsForces.map((id) => ({ f: (u: number) => etatEnergie(analyse, u).W[id] ?? 0, couleur: STYLE_FORCE[id].couleur, pointille: STYLE_FORCE[id].pointille, libelle: `W(${SYMBOLE_FORCE[id]})` }))}
              duree={duree}
              t={t}
              onT={(u) => { h.pause(); h.setT(u); }}
            />
            <Graphique
              compact
              adaptatif
              titre="ΔE_c et ΣW"
              unite="J"
              series={[
                { f: (u) => etatEnergie(analyse, u).dEc, couleur: CS.quantite, libelle: "ΔE_c (vitesse)" },
                { f: (u) => etatEnergie(analyse, u).Wtot, couleur: CS.gris, libelle: "ΣW (forces)", pointille: true },
              ]}
              duree={duree}
              t={t}
              onT={(u) => { h.pause(); h.setT(u); }}
            />
          </GrilleGraphiques>
        }
        releve={
          <ReleveMesures
            colonnes={COLONNES}
            lignes={lignes}
            onReleve={releve}
            onEffacer={() => setLignes([])}
            onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
            aide={
              <>
                Relève <b>E_c</b>, <b>ΔE_c</b> et <b>ΣW</b> à plusieurs instants : les deux dernières colonnes restent égales. Une conservation de E_c entre deux instants ne signifie pas que la vitesse est restée constante entre ces instants.
              </>
            }
          />
        }
        activites={<ActivitesGuidees activites={activitesEnergie()} appliquer={appliquerActivite} etiquettes={ETIQUETTES_REGLAGES} />}
        etapes={etapes}
      />
    </div>
  );
}

function pick<T extends object>(r: Partial<ReglagesEnergie>, cles: Array<keyof ReglagesEnergie>): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const k of cles) if (r[k] !== undefined) out[k as string] = r[k];
  return out as Partial<T>;
}
