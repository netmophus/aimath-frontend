"use client";

import type { Pt } from "@/lib/barycentre29/moteur";
import { num } from "@/lib/barycentre29/rationnel";
import type { Outils29 } from "./Plan29";

/** Vecteur fléché entre deux points exacts. Trait plein (ou pointillé), pointe pleine ; ne trace rien si le vecteur est nul. */
export function Fleche29({ o, de, vers, couleur, epaisseur = 2.5, pointille = false, etiquette }: { o: Outils29; de: Pt; vers: Pt; couleur: string; epaisseur?: number; pointille?: boolean; etiquette?: string }) {
  const a = o.px(de);
  const b = o.px(vers);
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  if (L < 1) return null;
  const ux = (b.x - a.x) / L;
  const uy = (b.y - a.y) / L;
  const t = Math.min(11, L * 0.4);
  const bx = b.x - ux * t;
  const by = b.y - uy * t;
  const r = (v: number) => Math.round(v * 100) / 100;
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={r(bx)} y2={r(by)} stroke={couleur} strokeWidth={epaisseur} strokeDasharray={pointille ? "6 4" : undefined} strokeLinecap="round" />
      <polygon points={`${b.x},${b.y} ${r(bx - uy * t * 0.45)},${r(by + ux * t * 0.45)} ${r(bx + uy * t * 0.45)},${r(by - ux * t * 0.45)}`} fill={couleur} />
      {etiquette && (
        <text x={r((a.x + b.x) / 2 - uy * 12)} y={r((a.y + b.y) / 2 + ux * 12)} textAnchor="middle" fontSize={11} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">{etiquette}</text>
      )}
    </g>
  );
}

/** Segment (ou droite prolongée si `prolonge`) entre deux points exacts. */
export function Segment29({ o, de, vers, couleur, epaisseur = 2, pointille = false, prolonge = false }: { o: Outils29; de: Pt; vers: Pt; couleur: string; epaisseur?: number; pointille?: boolean; prolonge?: boolean }) {
  const a = o.px(de);
  const b = o.px(vers);
  if (a.x === b.x && a.y === b.y) return null;
  let [x1, y1, x2, y2] = [a.x, a.y, b.x, b.y];
  if (prolonge) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const k = 2000 / Math.hypot(dx, dy);
    [x1, y1, x2, y2] = [a.x - dx * k, a.y - dy * k, b.x + dx * k, b.y + dy * k];
  }
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={couleur} strokeWidth={epaisseur} strokeDasharray={pointille ? "6 4" : undefined} strokeLinecap="round" />;
}

/** Étiquette de texte libre posée sur le plan (pixels déduits d'un point exact). */
export function Texte29({ o, p, texte, couleur, dx = 8, dy = -8 }: { o: Outils29; p: Pt; texte: string; couleur: string; dx?: number; dy?: number }) {
  const { x, y } = o.px(p);
  return <text x={x + dx} y={y + dy} fontSize={12} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">{texte}</text>;
}

/** Polygone (triangle, quadrilatère) à sommets exacts. */
export function Polygone29({ o, sommets, couleur, remplissage = 0.06, epaisseur = 2 }: { o: Outils29; sommets: Pt[]; couleur: string; remplissage?: number; epaisseur?: number }) {
  return <polygon points={sommets.map((s) => o.P(s)).join(" ")} fill={couleur} fillOpacity={remplissage} stroke={couleur} strokeWidth={epaisseur} strokeLinejoin="round" />;
}

export { num };
