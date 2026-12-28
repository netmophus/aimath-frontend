"use client";

import { COULEURS_ECHELLE, plage16, precision16, solutionDe, zonePapier, type E16 } from "./donnees";
import { fr } from "@/lib/solutionsChimie/chimie";

const motifDe = (z: number) => (z <= 6 ? "url(#p16-hach)" : z === 7 ? "url(#p16-pts)" : "url(#p16-croix)");

/** Atelier papier pH : bécher, bandelette, zone de lecture et échelle colorimétrique (couleur + numéro + motif). */
export function Scene16({ e }: { e: E16 }) {
  const s = solutionDe(e);
  const z = zonePapier(s.pH);
  const lu = e.lu >= 1 && e.lu <= 14 ? e.lu : 0;
  const prec = precision16(s);
  const [pmin, pmax] = lu ? plage16(lu, prec) : [0, 0];
  return (
    <svg viewBox="0 0 600 340" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Atelier papier pH</title>
      <desc>
        {`Solution choisie : ${s.nom}. ${e.trempe ? `La bandelette trempée a pris la zone ${z} de l'échelle.` : "La bandelette est encore sèche."} ${lu ? `Tu as lu la zone ${lu} : le pH est compris entre ${fr(pmin, 1)} et ${fr(pmax, 1)}.` : "Aucune lecture n'est faite."}`}
      </desc>
      <defs>
        <pattern id="p16-hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#000" strokeOpacity="0.55" strokeWidth="2.4" /></pattern>
        <pattern id="p16-pts" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.8" fill="#000" fillOpacity="0.6" /></pattern>
        <pattern id="p16-croix" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8M8 0L0 8" stroke="#000" strokeOpacity="0.5" strokeWidth="1.6" /></pattern>
      </defs>
      {/* bécher */}
      <path d="M85 30 L90 190 Q90 205 105 205 L215 205 Q230 205 230 190 L235 30" fill="none" stroke="#102A66" strokeWidth={3} />
      <path d="M92 90 L229 90 L230 190 Q230 205 215 205 L105 205 Q90 205 91 190 Z" fill={s.coloree ? "#f87171" : "#bfdbfe"} fillOpacity={0.75} />
      <line x1={92} y1={90} x2={229} y2={90} stroke="#102A66" strokeWidth={2} />
      <text x={160} y={238} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">{s.nom.length > 22 ? "Sirop de grenadine" : s.nom}</text>
      {/* bandelette */}
      <rect x={330} y={30} width={64} height={190} rx={6} fill={e.trempe ? COULEURS_ECHELLE[z - 1] : "#f5ecd7"} stroke="#102A66" strokeWidth={2.5} />
      {e.trempe && <rect x={330} y={30} width={64} height={190} rx={6} fill={motifDe(z)} />}
      {e.trempe && s.coloree && <rect x={330} y={30} width={64} height={190} rx={6} fill="#b91c1c" fillOpacity={0.35} />}
      <text x={420} y={66} fontSize={22} fill="#102A66">Bandelette</text>
      <text x={420} y={94} fontSize={22} fontWeight={700} fill="#102A66">{e.trempe ? "trempée" : "sèche"}</text>
      <text x={420} y={140} fontSize={22} fill="#102A66">{e.trempe ? `zone ${z}` : "pas de zone"}</text>
      {e.trempe && s.coloree && <text x={420} y={170} fontSize={22} fill="#7f1d1d">couleur mêlée</text>}
      {e.trempe && s.coloree && <text x={420} y={196} fontSize={22} fill="#7f1d1d">à la teinte</text>}
      {/* échelle */}
      {COULEURS_ECHELLE.map((c, i) => {
        const x = 20 + i * 40;
        const k = i + 1;
        return (
          <g key={k}>
            <rect x={x} y={256} width={40} height={40} fill={c} stroke={lu === k ? "#102A66" : "#475569"} strokeWidth={lu === k ? 5 : 1} />
            <rect x={x} y={256} width={40} height={40} fill={motifDe(k)} />
            <text x={x + 20} y={326} textAnchor="middle" fontSize={22} fontWeight={lu === k ? 700 : 400} fill="#102A66">{k}</text>
          </g>
        );
      })}
      {lu > 0 && <text x={20 + (lu - 1) * 40 + 20} y={250} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">▼</text>}
    </svg>
  );
}
