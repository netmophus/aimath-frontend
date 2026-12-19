"use client";

import { useId, useState } from "react";

import { diviser, type DivisionData } from "@/lib/division";
import { lireEntierBorne } from "@/lib/simArith";
import { CadreSimulation, ChampEntier, MessageEntree, Tex, entierTex } from "./SimArithBase";

/**
 * Division euclidienne dans ℤ : a = b·q + r avec 0 ⩽ r < |b|, exacte pour a < 0 et b < 0 (voir lib/simArith.ts).
 * La droite montre les multiples de b autour de a : a est coincé entre b·q et b·q + |b|, et r est la distance à gauche.
 */

const COULEUR_MULTIPLE = "#1e2b6a";
const COULEUR_A = "#d14205";

function DroiteDivision({ a, b, r, gauche }: { a: number; b: number; r: number; gauche: number }) {
  const pas = Math.abs(b);
  // Fenêtre de 6 multiples consécutifs de |b| autour de a.
  const premier = gauche - 2 * pas;
  const nb = 6;
  const L = 640;
  const marge = 40;
  const echelle = (L - 2 * marge) / ((nb - 1) * pas);
  const x = (v: number) => marge + (v - premier) * echelle;
  const y = 70;
  const multiples = Array.from({ length: nb }, (_, i) => premier + i * pas);
  const zeroVisible = 0 >= premier && 0 <= premier + (nb - 1) * pas;
  return (
    <div className="overflow-x-auto [contain:inline-size]">
      <svg
        viewBox={`0 0 ${L} 160`}
        className="min-w-[560px] w-full"
        role="img"
        aria-label={`Droite graduée : ${a} est situé entre les multiples consécutifs ${gauche} et ${gauche + pas} de ${b}, à la distance ${r} du premier.`}
      >
        <line x1={marge - 20} y1={y} x2={L - marge + 20} y2={y} stroke="#363032" strokeWidth="3" />
        {multiples.map((m) => (
          <g key={m}>
            <line x1={x(m)} y1={y - 12} x2={x(m)} y2={y + 12} stroke={COULEUR_MULTIPLE} strokeWidth="3" />
            <text x={x(m)} y={y + 34} textAnchor="middle" fontSize="17" fontWeight="700" fill={COULEUR_MULTIPLE}>
              {m.toLocaleString("fr-FR").replace(/-/g, "−")}
            </text>
            <text x={x(m)} y={y + 56} textAnchor="middle" fontSize="14" fill="#363032">
              {`${b}×${m / b}`.replace(/-/g, "−")}
            </text>
          </g>
        ))}
        {zeroVisible && (
          <text x={x(0)} y={y - 22} textAnchor="middle" fontSize="15" fontWeight="700" fill="#363032">
            0
          </text>
        )}
        <path d={`M${x(gauche)} ${y - 18} H${x(a)}`} stroke="#15803D" strokeWidth="5" />
        <text x={(x(gauche) + x(a)) / 2 - 6} y={y - 28} textAnchor="middle" fontSize="16" fontWeight="700" fill="#15803D">
          {`r = ${r}`}
        </text>
        <circle cx={x(a)} cy={y} r="9" fill={COULEUR_A} />
        <text x={x(a)} y={y - 56} textAnchor="middle" fontSize="18" fontWeight="700" fill={COULEUR_A}>
          {`a = ${a}`.replace(/-/g, "−")}
        </text>
      </svg>
    </div>
  );
}

export default function DivisionEuclidienne({ data }: { data: DivisionData }) {
  const id = useId();
  const [saisieA, setSaisieA] = useState(String(data.a));
  const [saisieB, setSaisieB] = useState(String(data.b));
  const a = lireEntierBorne(saisieA);
  const b = lireEntierBorne(saisieB);
  const bNul = b === 0;
  const ok = a !== null && b !== null && !bNul;
  const res = ok ? diviser(a, b) : null;

  return (
    <CadreSimulation titre="Division euclidienne dans ℤ">
      <aside className="rounded-xl border-l-4 border-fh-orange bg-fh-creme px-4 py-3 text-sm leading-relaxed text-fh-ardoise">
        Diviser <Tex expr="a" /> par <Tex expr="b \neq 0" />, c&apos;est trouver le <strong>quotient</strong> <Tex expr="q" /> et le{" "}
        <strong>reste</strong> <Tex expr="r" /> tels que <Tex expr="a = bq + r" /> avec <Tex expr="0 \leqslant r < |b|" />. Le reste n&apos;est
        jamais négatif, même si <Tex expr="a" /> ou <Tex expr="b" /> est négatif.
      </aside>

      <div className="flex flex-wrap gap-3">
        <ChampEntier id={`${id}-a`} etiquette="Dividende a (entier relatif)" valeur={saisieA} onChange={setSaisieA} invalide={a === null} />
        <ChampEntier id={`${id}-b`} etiquette="Diviseur b (entier relatif non nul)" valeur={saisieB} onChange={setSaisieB} invalide={b === null || bNul} />
      </div>

      {bNul && <MessageEntree>On ne peut pas diviser par 0 : choisis un diviseur b différent de 0.</MessageEntree>}
      {!ok && !bNul && <MessageEntree>Entre deux entiers relatifs a et b (valeurs absolues inférieures ou égales à 10¹²).</MessageEntree>}

      {ok && res && a !== null && b !== null && (
        <div className="flex flex-col gap-3 text-fh-bleu" aria-live="polite">
          <div className="overflow-x-auto [contain:inline-size] text-lg">
            <Tex expr={`${a} = ${entierTex(b)} \\times ${entierTex(res.q)} + ${res.r}`} />
          </div>
          <ul className="flex flex-col gap-1 text-sm text-fh-ardoise">
            <li>
              Quotient <Tex expr={`q = ${res.q}`} /> et reste <Tex expr={`r = ${res.r}`} />.
            </li>
            <li>
              Condition sur le reste : <Tex expr={`0 \\leqslant ${res.r} < |${b}| = ${Math.abs(b)}`} /> ✓
            </li>
            <li>
              Vérification : <Tex expr={`${entierTex(b)} \\times ${entierTex(res.q)} + ${res.r} = ${b * res.q} + ${res.r} = ${b * res.q + res.r}`} /> ✓
            </li>
            {res.r === 0 && (
              <li>
                Le reste est nul : <Tex expr={`${b} \\mid ${a}`} />, c&apos;est-à-dire que {a} est un multiple de {b}.
              </li>
            )}
          </ul>
          <p className="rounded-lg bg-fh-creme px-3 py-2 text-sm text-fh-ardoise">
            {b > 0
              ? "Ici b > 0 : le quotient est q = ⌊a / b⌋ (le plus grand entier inférieur ou égal à a / b)."
              : "Ici b < 0 : on cherche le multiple de b situé à gauche de a, à une distance inférieure à |b| ; le quotient est q = ⌈a / b⌉."}
            {a < 0 && " Comme a est négatif, le quotient est négatif (ou nul) et le reste se calcule par r = a − bq, toujours positif."}
          </p>
          <DroiteDivision a={a} b={b} r={res.r} gauche={res.gauche} />
          <p className="text-xs text-fh-ardoise/70">
            Sur la droite, les repères sont les multiples consécutifs de {b} (de pas {Math.abs(b)}). L&apos;entier a se trouve toujours
            entre un multiple et le suivant (le suivant étant exclu), et r est la distance entre a et le multiple de gauche.
          </p>
        </div>
      )}
    </CadreSimulation>
  );
}
