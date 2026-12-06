import type { IdChromosome } from "@/lib/rcc/moteur";

/** Couleurs communes aux six simulations : A = long (bleus), B = court (oranges) ; foncé = chromosome 1, clair = chromosome 2. */
export const COULEUR: Record<IdChromosome, string> = { A1: "#1e3a8a", A2: "#60a5fa", B1: "#c2410c", B2: "#fdba74" };
export const CONTOUR: Record<IdChromosome, string> = { A1: "#0f1f4d", A2: "#1d4ed8", B1: "#7c2d12", B2: "#c2410c" };
export const LONGUEUR: Record<IdChromosome, number> = { A1: 56, A2: 56, B1: 34, B2: 34 };
export const ENCRE = "#102A66";

/** Une chromatide (capsule) centrée sur (0,0), avec constriction centromérique. À placer dans un <g transform>. */
export function Chromatide({ id, largeur = 8, longueur, opacite = 1 }: { id: IdChromosome; largeur?: number; longueur?: number; opacite?: number }) {
  const L = longueur ?? LONGUEUR[id];
  return (
    <g opacity={opacite}>
      <rect x={-largeur / 2} y={-L / 2} width={largeur} height={L} rx={largeur / 2} fill={COULEUR[id]} stroke={CONTOUR[id]} strokeWidth={1} />
      <rect x={-largeur / 2 - 0.5} y={-1.2} width={largeur + 1} height={2.4} fill="#ffffff" opacity={0.95} />
    </g>
  );
}

/** Chromosome à une ou deux chromatides sœurs, en place (jamais en X pour un chromosome fils). */
export function Chromosome({ id, x, y, rot = 0, chromatides = 1, echelle = 1 }: { id: IdChromosome; x: number; y: number; rot?: number; chromatides?: 1 | 2; echelle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${echelle})`}>
      {chromatides === 1 ? (
        <Chromatide id={id} />
      ) : (
        <>
          <g transform="translate(-4.5 0)">
            <Chromatide id={id} />
          </g>
          <g transform="translate(4.5 0)">
            <Chromatide id={id} />
          </g>
        </>
      )}
    </g>
  );
}

/** Étiquette lisible sur fond clair (jamais la couleur seule : l'identifiant est écrit). */
export function Etiquette({ x, y, children, ancre = "middle", taille = 11 }: { x: number; y: number; children: string; ancre?: "start" | "middle" | "end"; taille?: number }) {
  return (
    <text x={x} y={y} textAnchor={ancre} fontSize={taille} fontWeight={700} fill={ENCRE} fontFamily="system-ui, sans-serif">
      {children}
    </text>
  );
}
