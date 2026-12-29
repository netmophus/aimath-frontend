"use client";

/**
 * Récipient schématique (bécher ou fiole) : `niveau` entre 0 et 1, étiquette sous le récipient. La couleur du liquide est une
 * convention graphique (les solutions étudiées sont incolores) ; la quantité est lue sur le niveau et sur le texte.
 */
export function Becher({ x, y, largeur = 90, hauteur = 110, niveau, etiquette, fiole = false, couleur = "#BAE6FD" }: { x: number; y: number; largeur?: number; hauteur?: number; niveau: number; etiquette?: string; fiole?: boolean; couleur?: string }) {
  const n = Number.isFinite(niveau) ? Math.min(1, Math.max(0, niveau)) : 0;
  const h = hauteur * n;
  if (fiole) {
    const col = largeur * 0.28;
    return (
      <g>
        <path d={`M${x + largeur / 2 - col / 2} ${y} v${hauteur * 0.32} L${x + 4} ${y + hauteur - 6} q-2 6 6 6 h${largeur - 20} q8 0 6 -6 L${x + largeur / 2 + col / 2} ${y + hauteur * 0.32} V${y}`} fill="none" stroke="#102A66" strokeWidth={2.5} />
        <path d={`M${x + 6} ${y + hauteur - 6} q-1 4 4 4 h${largeur - 20} q5 0 4 -4 L${x + largeur / 2 + col / 2 + 6} ${y + hauteur - hauteur * 0.62 * n - 4} H${x + largeur / 2 - col / 2 - 6} Z`} fill={couleur} fillOpacity={n > 0 ? 0.8 : 0} />
        <line x1={x + largeur / 2 - col / 2 - 4} x2={x + largeur / 2 + col / 2 + 4} y1={y + hauteur * 0.12} y2={y + hauteur * 0.12} stroke="#102A66" strokeWidth={2} />
        {etiquette && <text x={x + largeur / 2} y={y + hauteur + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill="#102A66">{etiquette}</text>}
      </g>
    );
  }
  return (
    <g>
      <rect x={x} y={y + hauteur - h} width={largeur} height={h} fill={couleur} fillOpacity={0.8} />
      <path d={`M${x} ${y} V${y + hauteur} H${x + largeur} V${y}`} fill="none" stroke="#102A66" strokeWidth={2.5} />
      {etiquette && <text x={x + largeur / 2} y={y + hauteur + 18} textAnchor="middle" fontSize={12} fontWeight={700} fill="#102A66">{etiquette}</text>}
    </g>
  );
}
