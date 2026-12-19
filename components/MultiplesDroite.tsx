"use client";

import { useId, useState } from "react";

import { diviser } from "@/lib/division";
import { estMultiple, lireModules, multiplesCommuns, type MultiplesData } from "@/lib/multiples";
import { lireEntierBorne, multipleCommunMin } from "@/lib/simArith";
import { CadreSimulation, ChampEntier, MessageEntree, Tex, entierTex } from "./SimArithBase";

/**
 * Droite graduée des multiples de n (ensemble nℤ). n et −n donnent le même ensemble. Avec plusieurs modules, une ligne
 * par module et une ligne pour les entiers multiples de tous les modules (intersection). Un clic sur un entier le teste.
 */

const COULEURS = ["#1D4ED8", "#d14205", "#15803D", "#7E22CE"];
const PAS_PX = 24;

function moins(v: number): string {
  return String(v).replace("-", "−");
}

interface DroiteProps {
  modules: number[];
  min: number;
  max: number;
  choisi: number | null;
  onChoix: (k: number) => void;
}

function Droite({ modules, min, max, choisi, onChoix }: DroiteProps) {
  const nbLignes = modules.length + (modules.length > 1 ? 1 : 0);
  const largeur = (max - min) * PAS_PX + 80;
  const hauteurLigne = 86;
  const hauteur = nbLignes * hauteurLigne + 12;
  const x = (k: number) => 40 + (k - min) * PAS_PX;
  const communs = modules.length > 1 ? new Set(multiplesCommuns(modules, min, max)) : null;
  const entiers = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const lignes = [...modules.map((m, i) => ({ m, couleur: COULEURS[i % COULEURS.length], commun: false })), ...(communs ? [{ m: 0, couleur: "#363032", commun: true }] : [])];
  return (
    <div className="overflow-x-auto [contain:inline-size] rounded-xl border border-fh-sable bg-fh-creme/40">
      <svg
        viewBox={`0 0 ${largeur} ${hauteur}`}
        width={largeur}
        height={hauteur}
        className="block max-w-none"
        role="img"
        aria-label={`Droite graduée de ${min} à ${max} : multiples de ${modules.join(", ")} mis en évidence.`}
      >
        {lignes.map((ligne, li) => {
          const y = 40 + li * hauteurLigne;
          return (
            <g key={li}>
              <text x="6" y={y - 22} fontSize="15" fontWeight="700" fill={ligne.couleur}>
                {ligne.commun ? `Multiples de chacun des modules : ${modules.map((m) => `${Math.abs(m)}ℤ`).join(" ∩ ")}` : `${Math.abs(ligne.m)}ℤ${ligne.m < 0 ? ` (= ${ligne.m}ℤ)`.replace("-", "−") : ""}`}
              </text>
              <line x1="20" y1={y} x2={largeur - 20} y2={y} stroke="#363032" strokeWidth="2.5" />
              {entiers.map((k) => {
                const multiple = ligne.commun ? communs!.has(k) : estMultiple(k, ligne.m);
                return (
                  <g key={k} onClick={() => onChoix(k)} className="cursor-pointer">
                    <rect x={x(k) - PAS_PX / 2} y={y - 22} width={PAS_PX} height="46" fill="transparent" />
                    <line x1={x(k)} y1={y - 6} x2={x(k)} y2={y + 6} stroke="#363032" strokeWidth="1.5" />
                    {multiple && <circle cx={x(k)} cy={y} r={choisi === k ? 10 : 7.5} fill={ligne.couleur} />}
                    {multiple && (
                      <text x={x(k)} y={y + 24} textAnchor="middle" fontSize="12" fontWeight="700" fill={ligne.couleur}>
                        {moins(k)}
                      </text>
                    )}
                  </g>
                );
              })}
              {choisi !== null && choisi >= min && choisi <= max && (
                <path d={`M${x(choisi)} ${y - 18} l-6 -9 h12 z`} fill="#363032" />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function MultiplesDroite({ data }: { data: MultiplesData }) {
  const id = useId();
  const [saisieModules, setSaisieModules] = useState(data.modules.join(", "));
  const [saisieK, setSaisieK] = useState("");
  const modules = lireModules(saisieModules);
  const k = lireEntierBorne(saisieK);
  const choisi = k !== null && k >= data.min && k <= data.max ? k : null;
  const m0 = modules?.[0];

  return (
    <CadreSimulation titre="Multiples sur la droite graduée">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Un entier <Tex expr="k" /> est un <strong>multiple</strong> de <Tex expr="n" /> s&apos;il existe un entier <Tex expr="q" /> tel que{" "}
        <Tex expr="k = nq" />. L&apos;ensemble des multiples de <Tex expr="n" /> se note <Tex expr="n\mathbb{Z}" /> ; il ne change pas
        quand on remplace <Tex expr="n" /> par <Tex expr="-n" /> : <Tex expr="n\mathbb{Z} = (-n)\mathbb{Z}" />. Clique sur un entier
        de la droite, ou saisis-le, pour savoir s&apos;il est un multiple.
      </aside>

      <div className="flex flex-wrap gap-3">
        <ChampEntier
          id={`${id}-n`}
          etiquette="Module(s) n (entiers non nuls, négatifs possibles)"
          aide="Un module (ex. −4) ou jusqu'à 4 modules séparés par des virgules (ex. 3, 4, 6)."
          valeur={saisieModules}
          onChange={setSaisieModules}
          invalide={modules === null}
        />
        <ChampEntier
          id={`${id}-k`}
          etiquette={`Entier k à tester (entre ${data.min} et ${data.max})`}
          valeur={saisieK}
          onChange={setSaisieK}
          invalide={saisieK.trim() !== "" && k === null}
        />
      </div>

      {modules === null ? (
        <MessageEntree>Entre un ou plusieurs entiers non nuls (valeur absolue ≤ 1000), séparés par des virgules.</MessageEntree>
      ) : (
        <>
          <Droite modules={modules} min={data.min} max={data.max} choisi={choisi} onChoix={(v) => setSaisieK(String(v))} />
          <div className="flex flex-col gap-2 text-sm text-fh-ardoise" aria-live="polite">
            {modules.length === 1 && m0 !== undefined && m0 < 0 && (
              <p>
                <Tex expr={`${m0}\\mathbb{Z} = ${-m0}\\mathbb{Z}`} /> : multiplier par {m0} ou par {-m0} donne les mêmes entiers, au signe près.
              </p>
            )}
            {modules.length > 1 && (() => {
              const ppcm = multipleCommunMin(modules);
              return (
                <p>
                  Un entier est dans l&apos;intersection <Tex expr={modules.map((m) => `${Math.abs(m)}\\mathbb{Z}`).join(" \\cap ")} /> s&apos;il
                  est multiple de chaque module. Ici, ces entiers sont exactement les multiples de <Tex expr={String(ppcm)} /> :{" "}
                  <Tex expr={`${modules.map((m) => `${Math.abs(m)}\\mathbb{Z}`).join(" \\cap ")} = ${ppcm}\\mathbb{Z}`} />.
                </p>
              );
            })()}
            {k !== null && choisi === null && <MessageEntree>Choisis un entier entre {data.min} et {data.max} pour le voir sur la droite.</MessageEntree>}
            {k !== null &&
              modules.map((m) => {
                const oui = estMultiple(k, m);
                const d = diviser(k, m);
                return (
                  <p key={m} className={oui ? "font-medium text-green-700" : "font-medium text-red-700"}>
                    {oui ? (
                      <>
                        {k} est un multiple de {m} : <Tex expr={`${k} = ${entierTex(m)} \\times ${entierTex(k / m)}`} />.
                      </>
                    ) : (
                      <>
                        {k} n&apos;est pas un multiple de {m} : <Tex expr={`${k} = ${entierTex(m)} \\times ${entierTex(d.q)} + ${d.r}`} />, le reste n&apos;est pas nul.
                      </>
                    )}
                  </p>
                );
              })}
          </div>
        </>
      )}
    </CadreSimulation>
  );
}
