"use client";

import { useId } from "react";

import { Ke, fr, pKe, sci } from "@/lib/solutionsChimie/chimie";
import { etat11, exposants, moins, nomNature, type E11 } from "./donnees";

const X0 = 40;
const L = 520;
const E_MIN = -16;
const E_MAX = 1;
const px = (exp: number) => X0 + ((Math.min(E_MAX, Math.max(E_MIN, exp)) - E_MIN) / (E_MAX - E_MIN)) * L;
const SUP = ["⁻¹⁶", "⁻¹²", "⁻⁸", "⁻⁴", "⁰"];

export function Scene11({ e }: { e: E11; set: (p: Partial<E11>) => void; mode: string; reduit: boolean }) {
  const id = useId().replace(/:/g, "");
  const s = etat11(e);
  const x = exposants(e);
  const ticks = [-16, -12, -8, -4, 0];
  const desc = `À ${e.T} °C : concentration en ions H₃O⁺ ${sci(s.h, 2)} mol par litre, en ions OH⁻ ${sci(s.oh, 2)} mol par litre ; leur produit vaut Ke, soit ${sci(Ke(e.T), 1)}. La solution est ${nomNature(s.nature)}.`;
  return (
    <svg viewBox="0 0 600 325" width="100%" role="img" style={{ height: "auto", display: "block", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Produit ionique de l’eau : deux barres à l’échelle logarithmique</title>
      <desc>{desc}</desc>
      <defs>
        <pattern id={`h${id}`} width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={10} height={10} fill="#2563EB" />
          <line x1={0} y1={0} x2={0} y2={10} stroke="#fff" strokeWidth={4} />
        </pattern>
      </defs>
      {ticks.map((t, i) => (
        <g key={t}>
          <line x1={px(t)} y1={30} x2={px(t)} y2={216} stroke="#BFDBFE" strokeWidth={2} />
          <text x={px(t)} y={246} textAnchor="middle" fontSize={22} fill="#102A66">10{SUP[i]}</text>
        </g>
      ))}
      <text x={300} y={276} textAnchor="middle" fontSize={22} fill="#475569">concentration en mol·L⁻¹ (échelle logarithmique)</text>
      <line x1={px(-pKe(e.T) / 2)} y1={30} x2={px(-pKe(e.T) / 2)} y2={216} stroke="#16A34A" strokeWidth={3} strokeDasharray="7 5" />
      <text x={px(-pKe(e.T) / 2)} y={22} textAnchor="middle" fontSize={20} fontWeight={700} fill="#166534">eau pure</text>
      <text x={X0} y={62} fontSize={22} fontWeight={800} fill="#C2410C">[H₃O⁺] = {sci(s.h, 2)}</text>
      <rect x={X0} y={70} width={Math.max(2, px(x.h) - X0)} height={46} fill="#EA580C" stroke="#7C2D12" strokeWidth={2} rx={4} />
      <text x={X0 + 8} y={101} fontSize={22} fontWeight={800} fill="#fff">H₃O⁺ +</text>
      <text x={X0} y={152} fontSize={22} fontWeight={800} fill="#1D4ED8">[OH⁻] = {sci(s.oh, 2)}</text>
      <rect x={X0} y={160} width={Math.max(2, px(x.oh) - X0)} height={46} fill={`url(#h${id})`} stroke="#1E3A8A" strokeWidth={2} rx={4} />
      <rect x={X0 + 4} y={168} width={92} height={30} rx={4} fill="#fff" opacity={0.92} />
      <text x={X0 + 10} y={191} fontSize={22} fontWeight={800} fill="#1E3A8A">OH⁻ −</text>
      <text x={300} y={314} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">{moins(`pH = ${fr(s.ph, 2)}`)} · solution {nomNature(s.nature)}</text>
    </svg>
  );
}
