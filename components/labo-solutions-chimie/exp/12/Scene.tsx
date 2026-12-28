"use client";

import { IonSvg } from "../../commun";
import { pHNeutre, sci } from "@/lib/solutionsChimie/chimie";
import { TEMPERATURES } from "@/lib/solutionsChimie/donnees";
import { PAIRES, PH_TEST_MAX, PH_TEST_MIN, etat12, fmtPH, type E12 } from "./donnees";

const COLS = [100, 300, 500];
const phX = (p: number) => 40 + ((Math.min(PH_TEST_MAX, Math.max(PH_TEST_MIN, p)) - PH_TEST_MIN) / (PH_TEST_MAX - PH_TEST_MIN)) * 520;

/** Position (grille 8 × 6 mélangée) de la particule i dans un bécher dont le coin haut-gauche est (bx, by). */
const cellule = (i: number, bx: number, by: number) => {
  const c = (i * 17) % 48;
  return { x: bx + 10 + (c % 8) * 18.4 + 9, y: by + 12 + Math.floor(c / 8) * 17.5 + 9 };
};

export function Scene12({ e }: { e: E12; set: (p: Partial<E12>) => void; mode: string; reduit: boolean }) {
  const s = etat12(e);
  return (
    <svg viewBox="0 0 600 392" width="100%" role="img" style={{ height: "auto", display: "block", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Eau pure à 0, 25 et 60 degrés Celsius : concentrations des ions et pH de neutralité</title>
      <desc>
        {`Trois béchers d’eau pure. Plus la température est élevée, plus Ke est grand et plus l’eau pure contient d’ions H₃O⁺ et OH⁻ en nombre égal. Température choisie : ${e.T} °C, Ke = ${sci(s.Ke, 1)}, pH neutre = ${fmtPH(s.phN)}. Une solution de pH ${fmtPH(e.pHtest)} y est ${s.nature}.`}
      </desc>
      {TEMPERATURES.map((T, k) => {
        const cx = COLS[k];
        const bx = cx - 75;
        const by = 48;
        const choisi = T === e.T;
        const n = PAIRES[T];
        return (
          <g key={T} opacity={choisi ? 1 : 0.55}>
            <text x={cx} y={30} textAnchor="middle" fontSize={22} fontWeight={800} fill="#102A66">{T} °C</text>
            <rect x={bx} y={by} width={150} height={130} rx={10} fill="#BAE6FD" fillOpacity={0.55} stroke={choisi ? "#2563EB" : "#64748B"} strokeWidth={choisi ? 5 : 2} />
            {Array.from({ length: 2 * n }, (_, i) => {
              const p = cellule(i + 3 * k, bx, by);
              return <IonSvg key={i} ion={i % 2 === 0 ? "H3O" : "OH"} x={p.x} y={p.y} echelle={0.78} />;
            })}
            <text x={cx} y={206} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">Ke = {sci(etat12({ T, pHtest: e.pHtest }).Ke, 1)}</text>
            <text x={cx} y={234} textAnchor="middle" fontSize={22} fill="#102A66">pH neutre {fmtPH(pHNeutre(T))}</text>
            {choisi && <text x={cx} y={262} textAnchor="middle" fontSize={20} fontWeight={800} fill="#2563EB">▲ choisi</text>}
          </g>
        );
      })}
      {/* Échelle de pH : positions du pH de neutralité et pH testé */}
      <line x1={40} y1={318} x2={560} y2={318} stroke="#475569" strokeWidth={3} />
      {[6, 7, 8].map((p) => (
        <g key={p}>
          <line x1={phX(p)} y1={312} x2={phX(p)} y2={324} stroke="#475569" strokeWidth={3} />
          <text x={phX(p)} y={348} textAnchor="middle" fontSize={22} fill="#102A66">{p}</text>
        </g>
      ))}
      {TEMPERATURES.map((T) => {
        const x = phX(pHNeutre(T));
        const choisi = T === e.T;
        return (
          <g key={T}>
            <circle cx={x} cy={318} r={choisi ? 11 : 7} fill={choisi ? "#16A34A" : "#fff"} stroke="#166534" strokeWidth={3} />
            <text x={x} y={296} textAnchor="middle" fontSize={20} fontWeight={choisi ? 800 : 600} fill="#166534">{T} °C</text>
          </g>
        );
      })}
      <polygon points={`${phX(e.pHtest)},326 ${phX(e.pHtest) - 9},342 ${phX(e.pHtest) + 9},342`} fill="#EA580C" />
      <text x={300} y={380} textAnchor="middle" fontSize={22} fontWeight={700} fill="#C2410C">pH testé {fmtPH(e.pHtest)} : solution {s.nature} à {e.T} °C</text>
    </svg>
  );
}
