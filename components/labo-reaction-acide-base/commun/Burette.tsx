"use client";

/** Burette virtuelle : niveau, graduation lue, robinet (goutte à goutte ou débit continu), sans dépasser la capacité. */
import { useEffect, useState } from "react";

import { fr } from "@/lib/reactionAcideBase/labo";
import { Btn } from "./base";

export const GOUTTE = 0.05;
export const borner = (v: number, capacite: number) => Math.min(capacite, Math.max(0, Math.round(v * 100) / 100));

export function Burette({ v, capacite = 25, onChange, disabled, reduit, titrant = "solution titrante", couleurBecher, libelleBecher, montrerVolume = true }: {
  /** Volume versé (mL). */
  v: number;
  capacite?: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  reduit?: boolean;
  titrant?: string;
  couleurBecher?: string;
  libelleBecher?: string;
  /** false : l'élève lit lui-même la graduation (aucune valeur écrite). */
  montrerVolume?: boolean;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [debit, setDebit] = useState(0.5);
  const coule = ouvert && !disabled && !reduit && v < capacite;
  useEffect(() => {
    if (!coule) return;
    const t = window.setTimeout(() => onChange(borner(v + debit / 5, capacite)), 200);
    return () => window.clearTimeout(t);
  }, [coule, v, debit, capacite, onChange]);
  const Y = (x: number) => 12 + (x / capacite) * 190;
  // Loupe : graduations à ±1 mL du niveau, lues de haut (0) en bas.
  const debut = Math.max(0, Math.floor((v - 1) * 10) / 10);
  const L = (x: number) => 20 + (x - (v - 1)) * 60;
  return (
    <div className="flex min-w-0 flex-col gap-2" data-burette>
      <div className="flex min-w-0 items-start justify-center gap-3">
        <svg viewBox="0 0 120 290" role="img" aria-label={`Burette de ${capacite} mL contenant la ${titrant}${montrerVolume ? `, ${fr(v)} mL versés` : ""} ; robinet ${coule ? "ouvert" : "fermé"}`} className="h-auto w-[42%] max-w-[150px] rounded-lg bg-white">
          <rect x="50" y={Y(v)} width="20" height={202 - Y(v)} fill="#93C5FD" />
          <rect x="50" y="12" width="20" height="190" fill="none" stroke="#102A66" strokeWidth="1.5" />
          {Array.from({ length: Math.floor(capacite / 5) + 1 }, (_, k) => k * 5).map((g) => (
            <g key={g}><line x1="50" x2="60" y1={Y(g)} y2={Y(g)} stroke="#102A66" /><text x="46" y={Y(g) + 4} textAnchor="end" fontSize="11" fill="#102A66">{g}</text></g>
          ))}
          <path d="M55 202 L58 214 H62 L65 202 Z" fill="#CBD5E1" stroke="#102A66" />
          <rect x={coule ? 58 : 50} y="205" width={coule ? 4 : 20} height="5" fill="#102A66" />
          <path d="M59 214 L59 224 M61 214 L61 224" stroke="#102A66" />
          {coule && <line x1="60" y1="224" x2="60" y2="252" stroke="#60A5FA" strokeWidth="2" strokeDasharray="4 3" />}
          <path d="M36 232 v40 q0 8 8 8 h32 q8 0 8 -8 v-40" fill="none" stroke="#102A66" strokeWidth="2" />
          <rect x="38" y="252" width="44" height="26" fill={couleurBecher ?? "#DBEAFE"} />
          {libelleBecher && <text x="60" y="289" textAnchor="middle" fontSize="10" fill="#102A66">{libelleBecher}</text>}
        </svg>
        <svg viewBox="0 0 110 140" role="img" aria-label={montrerVolume ? `Loupe sur la graduation : ${fr(v)} mL` : "Loupe sur la graduation : lis le bas du ménisque"} className="h-auto w-[40%] max-w-[140px] self-center rounded-lg border border-[#c9d8f5] bg-white" data-loupe>
          <path d={`M30 ${L(v) - 8} Q 55 ${L(v) + 8} 80 ${L(v) - 8} V140 H30 Z`} fill="#BFDBFE" stroke="#1D4ED8" />
          {Array.from({ length: 31 }, (_, k) => Math.round((debut + k / 10) * 10) / 10).filter((g) => L(g) >= 6 && L(g) <= 136 && g <= capacite).map((g) => (
            <g key={g}>
              <line x1="30" x2={Number.isInteger(g) ? 56 : Math.round(g * 10) % 5 === 0 ? 48 : 40} y1={L(g)} y2={L(g)} stroke="#102A66" />
              {Math.round(g * 10) % 5 === 0 && <text x="26" y={L(g) + 4} textAnchor="end" fontSize="10" fill="#102A66">{fr(g, 1)}</text>}
            </g>
          ))}
        </svg>
      </div>
      {montrerVolume && <p className="m-0 text-center text-sm font-bold text-[#102A66]" data-volume>Volume versé : {fr(v)} mL (capacité {capacite} mL)</p>}
      {!disabled && (
        <div className="flex flex-col gap-2" role="group" aria-label="Commandes de la burette">
          <div className="flex flex-wrap justify-center gap-2">
            <Btn onClick={() => onChange(borner(v + GOUTTE, capacite))} disabled={v >= capacite} label="Ajouter une goutte de 0,05 mL">+ 1 goutte</Btn>
            <Btn onClick={() => onChange(borner(v + 0.5, capacite))} disabled={v >= capacite} label="Ajouter 0,5 mL">+ 0,5 mL</Btn>
            <Btn onClick={() => onChange(borner(v + 1, capacite))} disabled={v >= capacite} label="Ajouter 1 mL">+ 1 mL</Btn>
            <Btn onClick={() => onChange(borner(v + 5, capacite))} disabled={v >= capacite} label="Ajouter 5 mL">+ 5 mL</Btn>
            <Btn onClick={() => { setOuvert(false); onChange(0); }} disabled={v === 0}>Remplir à zéro</Btn>
          </div>
          {!reduit && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Btn pressed={coule} plein={coule} onClick={() => setOuvert((x) => !x)} disabled={v >= capacite}>{coule ? "Fermer le robinet" : "Ouvrir le robinet"}</Btn>
              <label className="flex items-center gap-2 text-sm font-semibold text-[#102A66]">
                Débit
                <select value={debit} onChange={(ev) => setDebit(Number(ev.target.value))} className="min-h-11 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base">
                  <option value={0.25}>lent</option>
                  <option value={0.5}>moyen</option>
                  <option value={2}>rapide</option>
                </select>
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
