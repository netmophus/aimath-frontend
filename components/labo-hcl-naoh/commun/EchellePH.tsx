"use client";

import { fr } from "@/lib/hclNaoh/moteur";

/**
 * Échelle du pH de 0 à 14 avec repère mobile. La nature (acide, neutre, basique) est écrite en toutes lettres :
 * aucune information n'est portée par la seule couleur. `neutre` vaut pKe/2 (7 à 25 °C, jamais fixé à 7 pour toutes les températures).
 */
export function EchellePH({ pH, neutre = 7, etiquette = "pH" }: { pH: number; neutre?: number; etiquette?: string }) {
  const L = 600, g = 20, d = 20;
  const x = (v: number) => g + (Math.min(14, Math.max(0, v)) / 14) * (L - g - d);
  const ok = Number.isFinite(pH);
  const nature = !ok ? "indisponible" : Math.abs(pH - neutre) < 1e-9 ? "neutre" : pH < neutre ? "acide" : "basique";
  return (
    <svg viewBox={`0 0 ${L} 96`} width="100%" role="img" style={{ height: "auto" }}>
      <title>Échelle du pH</title>
      <desc>{ok ? `${etiquette} = ${fr(pH, 2)} : solution ${nature} (pH de neutralité ${fr(neutre, 1)}).` : "Valeur du pH indisponible."}</desc>
      <rect x={x(0)} y={30} width={x(neutre) - x(0)} height={22} fill="#fecaca" stroke="#475569" />
      <rect x={x(neutre)} y={30} width={x(14) - x(neutre)} height={22} fill="#bfdbfe" stroke="#475569" />
      <text x={(x(0) + x(neutre)) / 2} y={46} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">acide</text>
      <text x={(x(neutre) + x(14)) / 2} y={46} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">basique</text>
      {Array.from({ length: 15 }, (_, k) => (
        <g key={k}>
          <line x1={x(k)} y1={52} x2={x(k)} y2={60} stroke="#102A66" />
          <text x={x(k)} y={74} textAnchor="middle" fontSize={12} fill="#102A66">{k}</text>
        </g>
      ))}
      <line x1={x(neutre)} y1={24} x2={x(neutre)} y2={60} stroke="#102A66" strokeWidth={2} strokeDasharray="3 3" />
      <text x={x(neutre)} y={20} textAnchor="middle" fontSize={11} fill="#102A66">neutre ({fr(neutre, 1)})</text>
      {ok && (
        <g>
          <path d={`M${x(pH)} 62 l-8 -12 h16 z`} fill="#102A66" />
          <text x={Math.min(L - 70, Math.max(70, x(pH)))} y={92} textAnchor="middle" fontSize={14} fontWeight={800} fill="#102A66">{etiquette} = {fr(pH, 2)} ({nature})</text>
        </g>
      )}
    </svg>
  );
}
