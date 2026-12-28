"use client";

import { useRef, type PointerEvent as PE } from "react";

import { ANGLE_HOH_DEGRES } from "@/lib/solutionsChimie/donnees";
import { fr } from "@/lib/solutionsChimie/chimie";
import { borner } from "@/lib/solutionsChimie/saisie";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { Btn, CurseurNombre, Riche, ResultatsTable } from "../../commun";
import { ecartAngle, modulo360 } from "../02/partage";

/** État de l'expérience 1 : rotation de la molécule et éléments affichés. */
export interface E1 {
  /** Rotation en degrés, sens horaire, dans [−180 ; 180]. */
  angle: number;
  charges: boolean;
  liaisons: boolean;
  dipoles: boolean;
  arc: boolean;
}

export const DEFAUT_E1: E1 = { angle: 0, charges: false, liaisons: true, dipoles: false, arc: false };

const CX = 300;
const CY = 165;
const L = 112;
const R_O = 30;
const R_H = 19;
type Pt = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const tourne = (x: number, y: number, angle: number): Pt => {
  const c = Math.cos(rad(angle));
  const s = Math.sin(rad(angle));
  return [x * c - y * s, x * s + y * c];
};
const ajoute = (p: Pt, v: Pt, k = 1): Pt => [p[0] + v[0] * k, p[1] + v[1] * k];

/** Géométrie de la molécule (repère SVG, y vers le bas). L'axe de symétrie (O vers le milieu des H) vaut (0 ; 1) quand angle = 0. */
export function geometrie(angle: number) {
  const demi = ANGLE_HOH_DEGRES / 2;
  const O: Pt = [CX, CY];
  const u1 = tourne(-Math.sin(rad(demi)), Math.cos(rad(demi)), angle);
  const u2 = tourne(Math.sin(rad(demi)), Math.cos(rad(demi)), angle);
  const b = tourne(0, 1, angle);
  return { O, u1, u2, b, H1: ajoute(O, u1, L), H2: ajoute(O, u2, L) };
}

/** Direction (en toutes lettres) du côté « oxygène » de la molécule, pour une rotation donnée (0 = vers le haut). */
export function directionDipole(angle: number): string {
  const a = modulo360(angle);
  const nommees: Array<[number, string]> = [[0, "le haut"], [90, "la droite"], [180, "le bas"], [270, "la gauche"]];
  for (const [v, nom] of nommees) if (ecartAngle(a, v) <= 7.5) return nom;
  return `une direction tournée de ${fr(a, 0)}° dans le sens horaire à partir du haut`;
}

const normalise = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

function Fleche({ de, vers, couleur, epais }: { de: Pt; vers: Pt; couleur: string; epais: number }) {
  const dx = vers[0] - de[0];
  const dy = vers[1] - de[1];
  const n = Math.hypot(dx, dy) || 1;
  const ux = dx / n;
  const uy = dy / n;
  const t = epais * 2.6;
  const base: Pt = [vers[0] - ux * t, vers[1] - uy * t];
  const p1: Pt = [base[0] - uy * t * 0.55, base[1] + ux * t * 0.55];
  const p2: Pt = [base[0] + uy * t * 0.55, base[1] - ux * t * 0.55];
  return (
    <g aria-hidden="true">
      <line x1={de[0]} y1={de[1]} x2={base[0]} y2={base[1]} stroke={couleur} strokeWidth={epais} strokeLinecap="round" />
      <polygon points={`${vers[0]},${vers[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={couleur} />
    </g>
  );
}

const T = (n: number) => n.toFixed(1);

export function Scene({ e, set, mode }: { e: E1; set: (p: Partial<E1>) => void; mode: ModeLabo; reduit: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef<{ p0: number; a0: number } | null>(null);
  const interactif = mode !== "comprendre";
  const g = geometrie(e.angle);
  const { O, u1, u2, b, H1, H2 } = g;

  const angleSouris = (ev: PE): number => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || r.width === 0) return 0;
    const px = ((ev.clientX - r.left) * 600) / r.width;
    const py = ((ev.clientY - r.top) * 350) / r.height;
    return (Math.atan2(py - CY, px - CX) * 180) / Math.PI;
  };
  const demarre = (ev: PE) => {
    if (!interactif) return;
    drag.current = { p0: angleSouris(ev), a0: e.angle };
    (ev.currentTarget as Element).setPointerCapture?.(ev.pointerId);
  };
  const bouge = (ev: PE) => {
    if (!drag.current) return;
    set({ angle: Math.round(normalise(drag.current.a0 + angleSouris(ev) - drag.current.p0)) });
  };
  const fin = () => {
    drag.current = null;
  };

  const cote = (p: Pt, v: Pt, d: number): Pt => ajoute(p, v, d);
  const posDeltaO = cote(O, b, -(R_O + 48));
  const posDeltaH1 = cote(H1, u1, R_H + 30);
  const posDeltaH2 = cote(H2, u2, R_H + 30);

  // Arc de l'angle H–O–H (rayon 62)
  const a1 = ajoute(O, u1, 70);
  const a2 = ajoute(O, u2, 70);
  const croix = u1[0] * u2[1] - u1[1] * u2[0];
  const balayage = croix > 0 ? 1 : 0;
  const posAngle = ajoute(O, b, 108);

  // Dipôles de liaison : flèches décalées perpendiculairement vers l'extérieur
  const perp = (u: Pt, ref2: Pt): Pt => {
    const p: Pt = [-u[1], u[0]];
    return p[0] * ref2[0] + p[1] * ref2[1] > 0 ? [-p[0], -p[1]] : p;
  };
  const dec1 = perp(u1, u2);
  const dec2 = perp(u2, u1);
  const fl1de = ajoute(ajoute(O, u1, 92), dec1, 22);
  const fl1vers = ajoute(ajoute(O, u1, 40), dec1, 22);
  const fl2de = ajoute(ajoute(O, u2, 92), dec2, 22);
  const fl2vers = ajoute(ajoute(O, u2, 40), dec2, 22);
    const totalDe = ajoute(O, b, 40);
  const totalVers = ajoute(O, b, -(R_O + 34));

  const desc =
    `Molécule d'eau coudée : un atome d'oxygène au centre et deux atomes d'hydrogène, angle H–O–H d'environ ${fr(ANGLE_HOH_DEGRES, 1)} degrés. ` +
    `Rotation de ${e.angle} degrés. ${e.charges ? "Charge partielle négative sur l'oxygène, positive sur chaque hydrogène. " : ""}${e.dipoles ? "Les dipôles des deux liaisons s'additionnent : la molécule est polaire. " : ""}`;

  return (
    <svg
      ref={ref}
      viewBox="0 0 600 350"
      width="100%"
      role="img"
      onPointerDown={demarre}
      onPointerMove={bouge}
      onPointerUp={fin}
      onPointerCancel={fin}
      style={{ height: "auto", background: "#EFF6FF", borderRadius: 12, touchAction: "pan-y", cursor: interactif ? "grab" : "default", userSelect: "none" }}
    >
      <title>{"Molécule d'eau H₂O (schéma)"}</title>
      <desc>{desc}</desc>
      {e.charges && (
        <g aria-hidden="true">
          <circle cx={O[0]} cy={O[1]} r={50} fill="#2563EB" opacity={0.14} stroke="#2563EB" strokeWidth={2} strokeDasharray="5 4" />
          <circle cx={H1[0]} cy={H1[1]} r={34} fill="#DC2626" opacity={0.14} stroke="#DC2626" strokeWidth={2} strokeDasharray="5 4" />
          <circle cx={H2[0]} cy={H2[1]} r={34} fill="#DC2626" opacity={0.14} stroke="#DC2626" strokeWidth={2} strokeDasharray="5 4" />
        </g>
      )}
      {e.liaisons && (
        <g aria-hidden="true" stroke="#475569" strokeWidth={9} strokeLinecap="round">
          <line x1={O[0]} y1={O[1]} x2={H1[0]} y2={H1[1]} />
          <line x1={O[0]} y1={O[1]} x2={H2[0]} y2={H2[1]} />
        </g>
      )}
      {e.arc && (
        <g aria-hidden="true">
          <path d={`M ${T(a1[0])} ${T(a1[1])} A 70 70 0 0 ${balayage} ${T(a2[0])} ${T(a2[1])}`} fill="none" stroke="#B45309" strokeWidth={4} />
          <text x={posAngle[0]} y={posAngle[1]} textAnchor="middle" dominantBaseline="central" fontSize={24} fontWeight={800} fill="#B45309">{fr(ANGLE_HOH_DEGRES, 1)}°</text>
        </g>
      )}
      <g aria-hidden="true">
        {[H1, H2].map((h, k) => (
          <g key={k}>
            <circle cx={h[0]} cy={h[1]} r={R_H} fill="#F8FAFC" stroke="#64748B" strokeWidth={3} />
            <text x={h[0]} y={h[1]} textAnchor="middle" dominantBaseline="central" fontSize={24} fontWeight={800} fill="#102A66">H</text>
          </g>
        ))}
        <circle cx={O[0]} cy={O[1]} r={R_O} fill="#DC2626" stroke="#7F1D1D" strokeWidth={3} />
        <text x={O[0]} y={O[1]} textAnchor="middle" dominantBaseline="central" fontSize={32} fontWeight={800} fill="#fff">O</text>
      </g>
      {e.dipoles && (
        <g>
          <Fleche de={fl1de} vers={fl1vers} couleur="#6D28D9" epais={4} />
          <Fleche de={fl2de} vers={fl2vers} couleur="#6D28D9" epais={4} />
          <Fleche de={totalDe} vers={totalVers} couleur="#EA580C" epais={7} />
        </g>
      )}
      {e.charges && (
        <g aria-hidden="true" fontSize={26} fontWeight={800}>
          <text x={posDeltaO[0]} y={posDeltaO[1]} textAnchor="middle" dominantBaseline="central" fill="#1D4ED8">δ⁻</text>
          <text x={posDeltaH1[0]} y={posDeltaH1[1]} textAnchor="middle" dominantBaseline="central" fill="#B91C1C">δ⁺</text>
          <text x={posDeltaH2[0]} y={posDeltaH2[1]} textAnchor="middle" dominantBaseline="central" fill="#B91C1C">δ⁺</text>
        </g>
      )}
    </svg>
  );
}

export function Controles({ e, set, interactif }: { e: E1; set: (p: Partial<E1>) => void; interactif: boolean; mode: ModeLabo }) {
  const tourner = (d: number) => set({ angle: Math.round(normalise(e.angle + d)) });
  const bascule = (cle: "charges" | "liaisons" | "dipoles" | "arc") => set({ [cle]: !e[cle] } as Partial<E1>);
  const lignes = [
    { grandeur: "Angle $\\widehat{\\mathrm{HOH}}$", valeur: `environ ${fr(ANGLE_HOH_DEGRES, 1)}`, unite: "°" },
    { grandeur: "Rotation", valeur: `${fr(e.angle, 0)}`, unite: "°" },
    { grandeur: "Charges partielles", valeur: e.charges ? "$\\delta^- + 2\\delta^+ = 0$" : "masquées" },
    { grandeur: "Molécule", valeur: e.charges ? "globalement neutre" : "—" },
    { grandeur: "Polarité", valeur: e.dipoles ? "polaire (dipôles non compensés)" : "—" },
    { grandeur: "Côté de l'oxygène", valeur: e.dipoles ? directionDipole(e.angle) : "—" },
  ];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <CurseurNombre etiquette="Rotation de la molécule" valeur={e.angle} onChange={(angle) => set({ angle: borner(angle, -180, 180) })} min={-180} max={180} pas={5} unite="°" disabled={!interactif} />
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => tourner(-15)} disabled={!interactif} label="Tourner de 15 degrés vers la gauche">↺ −15°</Btn>
        <Btn onClick={() => tourner(15)} disabled={!interactif} label="Tourner de 15 degrés vers la droite">↻ +15°</Btn>
        <Btn onClick={() => set({ angle: 0 })} disabled={!interactif}>Angle à 0°</Btn>
      </div>
      <p className="m-0 text-xs text-fh-ardoise/80">Tu peux aussi faire pivoter la molécule en la faisant glisser sur la figure.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Éléments affichés">
        <Btn onClick={() => bascule("charges")} pressed={e.charges} disabled={!interactif}>Charges partielles</Btn>
        <Btn onClick={() => bascule("liaisons")} pressed={e.liaisons} disabled={!interactif}>Liaisons O–H</Btn>
        <Btn onClick={() => bascule("dipoles")} pressed={e.dipoles} disabled={!interactif}>Dipôles</Btn>
        <Btn onClick={() => bascule("arc")} pressed={e.arc} disabled={!interactif}>Angle H–O–H</Btn>
      </div>
      <ResultatsTable titre="Lecture de la molécule" lignes={lignes} />
      <ul aria-label="Légende" className="!m-0 !list-disc !pl-5 text-sm text-fh-ardoise">
        <li className="!mb-0.5"><strong>O</strong> : atome d&apos;oxygène (disque rouge, le plus gros) ; <strong>H</strong> : atome d&apos;hydrogène (disque clair).</li>
        <li className="!mb-0.5"><Riche texte="$\delta^-$ (disque pointillé bleu) : charge partielle négative ; $\delta^+$ (disque pointillé rouge) : charge partielle positive." /></li>
        <li className="!mb-0.5">Flèches violettes fines : chaque liaison O–H est polarisée vers O. Flèche orange épaisse : somme des deux, orientée du côté de O.</li>
      </ul>
    </div>
  );
}
