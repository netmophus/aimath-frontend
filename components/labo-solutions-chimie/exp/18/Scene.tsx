"use client";

import { fr, sci } from "@/lib/solutionsChimie/chimie";
import { analyser, LIBELLE_CLASSE, pct, type E18 } from "./donnees";

const X0 = 30;
const LARG = 540;
const x = (ph: number) => X0 + (ph * LARG) / 14;

/** Figure : intervalle de pH sur l'axe, puis les trois valeurs de [H₃O⁺] (barres à l'échelle linéaire). */
export function Scene18({ e }: { e: E18 }) {
  const a = analyser(e);
  const { bornes: b } = a;
  const gauche = x(a.pH0 - a.dpH);
  const droite = x(a.pH0 + a.dpH);
  const largeur = Math.max(4, droite - gauche);
  const plus = Math.max(b.min, b.nominal, b.max);
  const H = 90;
  const barres = [
    { cle: "min", nom: "[H₃O⁺] min", centre: 110, v: b.min, rel: pct(b.relMin), motif: "url(#p18-diag)" },
    { cle: "nom", nom: "[H₃O⁺] nominale", centre: 300, v: b.nominal, rel: "référence", motif: "url(#p18-points)" },
    { cle: "max", nom: "[H₃O⁺] max", centre: 490, v: b.max, rel: pct(b.relMax), motif: "url(#p18-croix)" },
  ];
  return (
    <svg viewBox="0 0 600 410" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Incertitude sur le pH et concentration en ions hydronium</title>
      <desc>
        {`Le pH mesuré vaut ${fr(a.pH0, 1)} avec une incertitude de ${fr(a.dpH, 2)}. La concentration en ions hydronium est comprise entre ${sci(b.min)} et ${sci(b.max)} mol par litre, autour de ${sci(b.nominal)}. Classification : ${LIBELLE_CLASSE[a.classe]}.`}
      </desc>
      <defs>
        <pattern id="p18-diag" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#93c5fd" /><line x1="0" y1="0" x2="0" y2="8" stroke="#1e3a8a" strokeWidth="3" /></pattern>
        <pattern id="p18-points" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#bfdbfe" /><circle cx="4" cy="4" r="1.8" fill="#1e3a8a" /></pattern>
        <pattern id="p18-croix" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#60a5fa" /><path d="M0 0L8 8M8 0L0 8" stroke="#1e3a8a" strokeWidth="1.6" /></pattern>
      </defs>
      {/* axe du pH */}
      <line x1={X0} y1={105} x2={X0 + LARG} y2={105} stroke="#102A66" strokeWidth={2} />
      {[0, 2, 4, 6, 8, 10, 12, 14].map((k) => (
        <g key={k}>
          <line x1={x(k)} y1={101} x2={x(k)} y2={111} stroke="#102A66" strokeWidth={2} />
          <text x={x(k)} y={136} textAnchor="middle" fontSize={22} fill="#102A66">{k}</text>
        </g>
      ))}
      <line x1={x(a.neutre)} y1={30} x2={x(a.neutre)} y2={112} stroke="#9a3412" strokeWidth={2.5} strokeDasharray="6 4" />
      <text x={x(a.neutre)} y={24} textAnchor="middle" fontSize={22} fill="#9a3412">{`neutre ${fr(a.neutre, 1)}`}</text>
      <rect x={gauche} y={55} width={largeur} height={50} fill="url(#p18-croix)" stroke="#1e3a8a" strokeWidth={2} rx={3} />
      <line x1={x(a.pH0)} y1={45} x2={x(a.pH0)} y2={105} stroke="#102A66" strokeWidth={4} />
      <text x={X0} y={166} fontSize={22} fill="#102A66">← plus acide</text>
      <text x={X0 + LARG} y={166} textAnchor="end" fontSize={22} fill="#102A66">plus basique →</text>
      <text x={300} y={204} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">
        {`pH entre ${fr(a.pH0 - a.dpH, 2)} et ${fr(a.pH0 + a.dpH, 2)} : ${LIBELLE_CLASSE[a.classe].split(" (")[0]}`}
      </text>
      {/* barres de [H3O+] */}
      <line x1={20} y1={345} x2={580} y2={345} stroke="#102A66" strokeWidth={2} />
      {barres.map((m) => {
        const h = Math.max(3, (H * m.v) / plus);
        return (
          <g key={m.cle}>
            <rect x={m.centre - 55} y={345 - h} width={110} height={h} fill={m.motif} stroke="#1e3a8a" strokeWidth={2} />
            <text x={m.centre} y={345 - h - 28} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">{sci(m.v)}</text>
            <text x={m.centre} y={345 - h - 6} textAnchor="middle" fontSize={22} fill="#102A66">{m.rel}</text>
            <text x={m.centre} y={372} textAnchor="middle" fontSize={22} fill="#102A66">{m.nom}</text>
            <text x={m.centre} y={398} textAnchor="middle" fontSize={22} fill="#102A66">mol·L⁻¹</text>
          </g>
        );
      })}
    </svg>
  );
}
