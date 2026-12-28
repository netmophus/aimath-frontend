"use client";

import { IONS, IONS_ORDRE, type IonId } from "@/lib/solutionsChimie/donnees";
import { CC } from "@/components/labo-chimie-eau/ui";

/** Couleurs et rayons relatifs (unités du viewBox 600 de large ; convention graphique, pas une mesure). */
export const STYLE_IONS: Record<IonId, { fill: string; r: number; texteFonce?: boolean }> = {
  Na: { fill: CC.sodium, r: 9 },
  K: { fill: "#0E7490", r: 12.5 },
  Ca: { fill: CC.calcium, r: 11 },
  Mg: { fill: "#0F766E", r: 8.5 },
  Cl: { fill: CC.chlorure, r: 12 },
  NO3: { fill: "#BE185D", r: 13 },
  SO4: { fill: CC.sulfate, r: 14 },
  H3O: { fill: "#EA580C", r: 10 },
  OH: { fill: CC.moins, r: 9.5 },
};

/** Symbole de charge dessiné dans le disque : « + », « 2+ », « − », « 2− ». */
export function symboleCharge(z: number): string {
  const n = Math.abs(z);
  return `${n > 1 ? n : ""}${z > 0 ? "+" : "−"}`;
}

/**
 * Ion générique (tous les IonId de donnees.ts) : disque coloré avec son symbole de charge (toujours dessiné),
 * rayon relatif ; `echelle` multiplie le rayon ; `formule` affiche le texte brut sous le disque.
 */
export function IonSvg({ ion, x, y, echelle = 1, o = 1, formule = false }: { ion: IonId; x: number; y: number; echelle?: number; o?: number; formule?: boolean }) {
  const s = STYLE_IONS[ion];
  const r = s.r * echelle;
  const c = symboleCharge(IONS[ion].z);
  return (
    <g opacity={o} aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill={s.fill} stroke="#fff" strokeWidth={1.4} />
      <text x={x} y={y + r * 0.4} textAnchor="middle" fontSize={r * (c.length > 1 ? 1.05 : 1.3)} fontWeight={800} fill="#fff">{c}</text>
      {formule && (
        <text x={x} y={y + r + 14} textAnchor="middle" fontSize={12} fontWeight={700} fill={CC.encre}>{IONS[ion].texte}</text>
      )}
    </g>
  );
}

/** Légende des ions présents (disque + charge + nom + formule) : jamais seulement la couleur. */
export function LegendeIons({ ions = IONS_ORDRE as readonly IonId[], note }: { ions?: readonly IonId[]; note?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <ul aria-label="Légende des ions" className="!m-0 !grid !list-none grid-cols-2 gap-x-3 gap-y-1 !p-0 text-sm text-fh-ardoise min-[520px]:grid-cols-3">
        {ions.map((id) => (
          <li key={id} className="!mb-0 flex min-w-0 items-center gap-1.5">
            <svg width={30} height={30} viewBox="0 0 30 30" aria-hidden="true" className="shrink-0">
              <IonSvg ion={id} x={15} y={15} echelle={Math.min(1, 13 / STYLE_IONS[id].r)} />
            </svg>
            <span className="min-w-0"><span className="font-bold">{IONS[id].texte}</span> <span className="text-fh-ardoise/80">{IONS[id].nom}</span></span>
          </li>
        ))}
      </ul>
      {note && <p className="m-0 text-sm text-fh-ardoise/80">{note}</p>}
    </div>
  );
}
