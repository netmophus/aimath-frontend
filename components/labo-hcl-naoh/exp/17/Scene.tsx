"use client";

import { useState } from "react";

import { useAnimation } from "@/components/labo-solutions-chimie/commun";
import { FLACONS, ECHANTILLONS, affichageEcran, echantillonDe, type EtatTP } from "./machine";

const CENTRES = { ref4: 215, ref9: 315, robinet: 415, echantillon: 515 } as const;
const LIQUIDES = { ref4: "#fde68a", ref9: "#c7d2fe", robinet: "#bae6fd", echantillon: "#bfdbfe" } as const;
const virgule = (x: number, d = 1) => x.toFixed(d).replace(".", ",");

/** Position de l'électrode : en l'air au repos, dans le bécher de l'échantillon quand elle est plongée. */
function cible(tp: EtatTP): { x: number; y: number } {
  return tp.immersion ? { x: CENTRES.echantillon, y: 96 } : { x: 365, y: 14 };
}

export function Scene17({ tp, ech, reduit }: { tp: EtatTP; ech: string; reduit: boolean }) {
  const c = cible(tp);
  const [pos, setPos] = useState(c);
  const bouge = Math.abs(pos.x - c.x) > 0.5 || Math.abs(pos.y - c.y) > 0.5;
  useAnimation(!reduit && bouge, (dt) => {
    const k = Math.min(1, dt / 140);
    setPos((p) => ({ x: p.x + (c.x - p.x) * k, y: p.y + (c.y - p.y) * k }));
  });
  const a = reduit || !bouge ? c : pos;
  const ecran = affichageEcran(tp);
  const choisi = echantillonDe(tp.immersion?.id ?? ech) ?? ECHANTILLONS[0];
  const T = tp.immersion ? echantillonDe(tp.immersion.id)?.T : undefined;
  const statut = !tp.allume ? "éteint" : !tp.immersion ? "prêt" : ecran.stable ? "stable" : "instable";
  const etat = tp.etalonnage === "aucun" ? "Non étalonné" : "Étalonné";
  const bulbe = tp.film !== null ? "#fdba74" : "#e2e8f0";
  return (
    <svg viewBox="0 0 600 382" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Poste de mesure du pH (simulation)</title>
      <desc>
        {`Un pH-mètre ${tp.allume ? "allumé" : "éteint"}, relié à une électrode. Sur la paillasse : l'étalon pH 4,01, l'étalon pH 9,18, de l'eau du robinet et l'échantillon virtuel identifié : ${choisi.nom}. ${tp.immersion ? `L'électrode est plongée dans l'échantillon depuis ${Math.round(tp.immersion.t)} secondes ; écran : ${ecran.texte}, affichage ${statut}.` : "L'électrode est hors des béchers."} ${tp.etalonnage === "aucun" ? "L'appareil n'est pas étalonné." : "L'appareil est étalonné."}`}
      </desc>
      {/* pH-mètre */}
      <rect x={8} y={14} width={150} height={246} rx={14} fill="#1e293b" />
      <rect x={20} y={28} width={126} height={84} rx={8} fill={tp.allume ? "#dcfce7" : "#0f172a"} stroke="#64748b" strokeWidth={2} />
      {tp.allume && <text x={83} y={80} textAnchor="middle" fontSize={40} fontWeight={700} fill="#14532d" fontFamily="monospace">{ecran.texte}</text>}
      {tp.allume && <text x={83} y={104} textAnchor="middle" fontSize={22} fill="#14532d">{statut}</text>}
      <text x={83} y={146} textAnchor="middle" fontSize={22} fill="#f8fafc">{tp.allume ? etat : "Éteint"}</text>
      <text x={83} y={178} textAnchor="middle" fontSize={22} fill="#f8fafc">{tp.temperatureSaisie === null ? "T : ---" : `T : ${virgule(tp.temperatureSaisie)} °C`}</text>
      <rect x={30} y={200} width={42} height={30} rx={6} fill="#475569" />
      <rect x={94} y={200} width={42} height={30} rx={6} fill="#475569" />
      <text x={83} y={250} textAnchor="middle" fontSize={22} fill="#cbd5e1">pH-mètre</text>
      {/* câble et électrode */}
      <path d={`M158 70 C 220 -10, ${a.x} ${a.y - 70}, ${a.x} ${a.y}`} fill="none" stroke="#334155" strokeWidth={4} />
      <rect x={a.x - 8} y={a.y} width={16} height={104} rx={4} fill="#f1f5f9" stroke="#334155" strokeWidth={2.5} />
      <circle cx={a.x} cy={a.y + 108} r={11} fill={bulbe} stroke="#334155" strokeWidth={2.5} strokeDasharray={tp.film !== null ? "4 3" : undefined} />
      {tp.eauResiduelle && !tp.immersion && (
        <g fill="#38bdf8" stroke="#0369a1" strokeWidth={1.5}>
          <circle cx={a.x - 15} cy={a.y + 126} r={4} />
          <circle cx={a.x + 14} cy={a.y + 132} r={3.5} />
        </g>
      )}
      {/* béchers */}
      {(["ref4", "ref9", "robinet", "echantillon"] as const).map((k) => {
        const cx = CENTRES[k];
        const nom = k === "echantillon" ? choisi.court : FLACONS[k].court;
        return (
          <g key={k}>
            <path d={`M${cx - 38} 156 L${cx - 36} 262 L${cx + 36} 262 L${cx + 38} 156`} fill="none" stroke="#102A66" strokeWidth={3} />
            <path d={`M${cx - 36.6} 196 L${cx - 36} 262 L${cx + 36} 262 L${cx + 36.6} 196 Z`} fill={LIQUIDES[k]} fillOpacity={0.9} />
            <text x={cx} y={290} textAnchor="middle" fontSize={nom.length > 9 ? 16 : 20} fontWeight={700} fill="#102A66">{nom}</text>
          </g>
        );
      })}
      {/* pissette et thermomètre */}
      <rect x={180} y={322} width={30} height={40} rx={8} fill="#e0f2fe" stroke="#0369a1" strokeWidth={2.5} />
      <line x1={195} y1={322} x2={214} y2={308} stroke="#0369a1" strokeWidth={4} strokeLinecap="round" />
      <text x={222} y={352} fontSize={22} fill="#102A66">Pissette</text>
      <rect x={364} y={318} width={12} height={40} rx={6} fill="#fff" stroke="#9f1239" strokeWidth={2.5} />
      <circle cx={370} cy={360} r={7} fill="#e11d48" />
      <text x={388} y={344} fontSize={22} fill="#102A66">Thermomètre</text>
      <text x={388} y={369} fontSize={22} fontWeight={700} fill="#102A66">{T === undefined ? "—" : `${virgule(T)} °C`}</text>
    </svg>
  );
}
