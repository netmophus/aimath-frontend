"use client";

import { A_MAX_HORIZONTAL, L0_BANC } from "@/lib/oscillateurs";
import { fmt } from "@/components/labo-dynamique/ui";
import { Vecteur } from "@/components/labo-dynamique/ui";
import { CO, Ressort, Support } from "./commun";

export interface OptionsBanc {
  poids: boolean;
  reaction: boolean;
  rappel: boolean;
  vitesse: boolean;
  acceleration: boolean;
}
export const OPTIONS_BANC: OptionsBanc = { poids: true, reaction: true, rappel: true, vitesse: true, acceleration: true };

/** Largeur des mètres affichés : mur → équilibre O = ℓ₀ + demi-largeur du solide ; marge à droite pour l'amplitude maximale. */
const DEMI_BLOC = 0.05;
const ETENDUE_M = L0_BANC + DEMI_BLOC + A_MAX_HORIZONTAL + 0.06;

export interface EchellesBanc {
  kF: number;
  kV: number;
  kA: number;
}
/** Échelles (pixels par unité) stables pendant l'animation : elles dépendent des paramètres, pas de l'instant. */
export function echellesBanc(m: number, k: number, A: number, vmax: number, amax: number, g = 9.8): EchellesBanc {
  return { kF: 34 / Math.max(m * g, k * Math.max(A, 0.02), 1), kV: 46 / Math.max(vmax, 0.05), kA: 46 / Math.max(amax, 0.5) };
}

/**
 * Solide posé sur un banc horizontal, relié au mur par un ressort. x : abscisse du centre du solide par rapport à la position d'équilibre O.
 * `amortisseur` ajoute un piston (oscillations amorties). Les vecteurs sont dessinés avec leur propre échelle (légende HTML hors du SVG).
 */
export function SceneBanc({
  W,
  x,
  P,
  F,
  v,
  a,
  o,
  ks,
  amortisseur = false,
  trace,
  titreAria,
}: {
  W: number;
  x: number;
  P: number;
  F: number;
  v: number;
  a: number;
  o: OptionsBanc;
  ks: EchellesBanc;
  amortisseur?: boolean;
  /** positions passées (m) dessinées comme petite trace sur le sol */
  trace?: number[];
  titreAria: string;
}) {
  const H = 285;
  const s = (W - 28) / ETENDUE_M;
  const xmur = 14;
  const xO = xmur + (L0_BANC + DEMI_BLOC) * s;
  const yc = 132;
  const bw = Math.max(36, 2 * DEMI_BLOC * s);
  const xc = xO + x * s;
  const bh = 38;
  const yTop = yc - bh / 2;
  const yBas = yc + bh / 2;
  const yAxe = yBas + 52;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={titreAria} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <Support x={xmur} y={yc - 44} longueur={88} orientation="mur-gauche" />
      <line x1={xmur} y1={yBas} x2={W - 8} y2={yBas} stroke="#334155" strokeWidth={2.4} />
      {Array.from({ length: Math.floor((W - xmur) / 14) }, (_, i) => (
        <line key={i} x1={xmur + 8 + i * 14} y1={yBas} x2={xmur + i * 14} y2={yBas + 7} stroke="#94a3b8" strokeWidth={1.2} />
      ))}
      <Ressort x1={xmur} y1={yc} x2={xc - bw / 2} y2={yc} />
      {amortisseur && (
        <g stroke="#475569" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${xmur},${yTop - 14} H${xmur + 12}`} />
          <rect x={xmur + 12} y={yTop - 24} width={Math.max(36, (xc - bw / 2 - xmur) * 0.5)} height={20} rx={3} fill="#e2e8f0" />
          <path d={`M${xmur + 12 + Math.max(36, (xc - bw / 2 - xmur) * 0.5) - 10},${yTop - 22} v16`} />
          <path d={`M${xmur + 12 + Math.max(36, (xc - bw / 2 - xmur) * 0.5) - 10},${yTop - 14} H${xc - bw / 2 + 6} V${yTop}`} />
        </g>
      )}
      <rect x={xc - bw / 2} y={yTop} width={bw} height={bh} rx={4} fill={CO.solide} stroke="#334155" strokeWidth={2.2} />
      <circle cx={xc} cy={yc} r={3.5} fill="#334155" />
      <text x={xc + 7} y={yc + 14} fontSize={13} fontWeight={700} fill="#334155">
        G
      </text>
      {trace?.map((tx, i) => (
        <circle key={i} cx={xO + tx * s} cy={yBas + 4} r={1.6} fill="#94a3b8" />
      ))}
      {/* forces appliquées en G */}
      {o.poids && <Vecteur x={xc - 10} y={yc} dx={0} dy={P * ks.kF} couleur={CO.force} symbole="P" />}
      {o.reaction && <Vecteur x={xc + 10} y={yc} dx={0} dy={-P * ks.kF} couleur={CO.reaction} symbole="R" />}
      {o.rappel && <Vecteur x={xc} y={yc} dx={F * ks.kF} dy={0} couleur={CO.force} symbole="F" />}
      {o.vitesse && <Vecteur x={xc} y={yTop - 50} dx={v * ks.kV} dy={0} couleur={CO.vitesse} symbole="v" />}
      {o.acceleration && <Vecteur x={xc} y={yTop - 74} dx={a * ks.kA} dy={0} couleur={CO.acceleration} symbole="a" />}
      {/* axe orienté, position d'équilibre O et abscisse instantanée */}
      <line x1={xmur + 20} y1={yAxe} x2={W - 16} y2={yAxe} stroke="#334155" strokeWidth={1.8} />
      <polygon points={`${W - 10},${yAxe} ${W - 20},${yAxe - 5} ${W - 20},${yAxe + 5}`} fill="#334155" />
      <text x={W - 12} y={yAxe - 8} textAnchor="end" fontSize={13} fontWeight={700} fill="#334155">
        x
      </text>
      <line x1={xO} y1={yAxe - 7} x2={xO} y2={yAxe + 7} stroke="#334155" strokeWidth={2} />
      <text x={xO} y={yAxe + 22} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">
        O (x = 0)
      </text>
      <line x1={xc} y1={yBas + 8} x2={xc} y2={yAxe} stroke={CO.position} strokeWidth={1.4} strokeDasharray="3 3" />
      <circle cx={xc} cy={yAxe} r={4.5} fill={CO.position} stroke="#fff" strokeWidth={1.5} />
      <text x={Math.min(Math.max(xc, 60), W - 60)} y={yAxe + 38} textAnchor="middle" fontSize={13} fontWeight={700} fill={CO.position}>
        x = {fmt(x, 3)} m
      </text>
    </svg>
  );
}
