/** Données de l'explorateur du noyau (cellule humaine épithéliale nucléée, schéma simplifié non à l'échelle). */
export type IdStructure = "enveloppe" | "pores" | "nucleoplasme" | "nucleole" | "chromatine";
export const STRUCTURES: readonly IdStructure[] = ["enveloppe", "pores", "nucleoplasme", "nucleole", "chromatine"];

export interface FicheStructure {
  id: IdStructure;
  nom: string;
  description: string;
  composition: string;
  fonction: string;
  /** Repère numérique du mode « reconnaître » (1 à 5, ordre mélangé volontairement par rapport à la liste). */
  repere: number;
  indice: string;
  explicationReconnaissance: string;
}

export const FICHES_STRUCTURES: Readonly<Record<IdStructure, FicheStructure>> = {
  enveloppe: {
    id: "enveloppe",
    nom: "Enveloppe nucléaire",
    description: "Elle est constituée de deux membranes séparant le noyau du cytoplasme.",
    composition: "Notamment des lipides et des protéines.",
    fonction: "Délimitation du noyau et participation à la régulation des échanges.",
    repere: 3,
    indice: "Cherche la structure qui entoure le noyau : elle comporte deux membranes.",
    explicationReconnaissance: "L'enveloppe nucléaire sépare le noyau du cytoplasme ; elle comprend deux membranes.",
  },
  pores: {
    id: "pores",
    nom: "Pores nucléaires",
    description: "Complexes protéiques traversant l'enveloppe nucléaire.",
    composition: "Principalement des protéines.",
    fonction: "Permettre des échanges contrôlés entre le noyau et le cytoplasme.",
    repere: 4,
    indice: "Cherche une structure qui traverse l'enveloppe, d'un côté à l'autre.",
    explicationReconnaissance: "Les pores nucléaires traversent les deux membranes de l'enveloppe et permettent des échanges contrôlés.",
  },
  nucleoplasme: {
    id: "nucleoplasme",
    nom: "Nucléoplasme",
    description: "Milieu intérieur du noyau.",
    composition: "Eau, ions et diverses molécules organiques.",
    fonction: "Constituer un milieu favorable aux activités nucléaires.",
    repere: 5,
    indice: "Cherche le milieu qui remplit l'intérieur du noyau autour des autres structures.",
    explicationReconnaissance: "Le nucléoplasme est le milieu intérieur du noyau, dans lequel baignent chromatine et nucléole.",
  },
  nucleole: {
    id: "nucleole",
    nom: "Nucléole",
    description: "Région dense du noyau dépourvue de membrane.",
    composition: "Notamment des ARN et des protéines.",
    fonction: "Participer à la production des ARN ribosomiques et à l'assemblage des constituants des ribosomes.",
    repere: 1,
    indice: "Cherche une région dense, sans membrane, à l'intérieur du noyau.",
    explicationReconnaissance: "Le nucléole est une région dense du noyau, dépourvue de membrane.",
  },
  chromatine: {
    id: "chromatine",
    nom: "Chromatine",
    description: "ADN associé à des protéines, notamment les histones.",
    composition: "ADN et protéines (notamment les histones).",
    fonction: "Organisation du matériel génétique nucléaire.",
    repere: 2,
    indice: "Cherche les zones sombres de matériel filamenteux : l'ADN associé à des protéines.",
    explicationReconnaissance: "La chromatine correspond à l'ADN nucléaire associé à des protéines, notamment les histones.",
  },
};

export const ETATS_CHROMATINE = [
  { nom: "Euchromatine", texte: "Généralement moins condensée." },
  { nom: "Hétérochromatine", texte: "Généralement plus condensée." },
] as const;
export const NOTE_CHROMATINE = "Une chromatine plus condensée n'est pas nécessairement dépourvue de toute activité : ce n'est qu'une tendance générale.";

// ─── Niveaux d'observation ─────────────────────────────────────────────────────────────────────────────────────────

export type NiveauNoyau = "cellule" | "noyau" | "ultrastructure";
export const NIVEAUX: ReadonlyArray<{ id: NiveauNoyau; nom: string }> = [
  { id: "cellule", nom: "1. Cellule humaine" },
  { id: "noyau", nom: "2. Noyau" },
  { id: "ultrastructure", nom: "3. Ultrastructure" },
];

export interface Vue {
  /** Point de la scène (viewBox 0 0 400 300) ramené au centre de l'affichage. */
  fx: number;
  fy: number;
  echelle: number;
}

export const CENTRE = { x: 200, y: 150 } as const;
export const NOYAU = { cx: 200, cy: 150, r: 70 } as const;
const ANGLE_FOCUS = (-35 * Math.PI) / 180;
export const POINT_FOCUS_ULTRA = { x: NOYAU.cx + NOYAU.r * Math.cos(ANGLE_FOCUS), y: NOYAU.cy + NOYAU.r * Math.sin(ANGLE_FOCUS) } as const;

export const VUES: Readonly<Record<NiveauNoyau | "reconnaissance", Vue>> = {
  cellule: { fx: 200, fy: 150, echelle: 1 },
  noyau: { fx: 200, fy: 150, echelle: 1.9 },
  ultrastructure: { fx: POINT_FOCUS_ULTRA.x, fy: POINT_FOCUS_ULTRA.y, echelle: 5.5 },
  reconnaissance: { fx: 222, fy: 128, echelle: 2.6 },
};

/** Position à l'écran (repère 400 × 300) d'un point de la scène pour une vue donnée. */
export function projeter(v: Vue, x: number, y: number): { x: number; y: number } {
  return { x: CENTRE.x + (x - v.fx) * v.echelle, y: CENTRE.y + (y - v.fy) * v.echelle };
}

/** Un point est-il visible dans la vue (marge de 12 unités d'écran) ? */
export function estVisible(v: Vue, x: number, y: number): boolean {
  const p = projeter(v, x, y);
  return p.x >= 12 && p.x <= 388 && p.y >= 12 && p.y <= 288;
}

/** Points d'ancrage des cinq repères dans la scène (coordonnées de la scène, avant projection). */
export const ANCRES: Readonly<Record<IdStructure, { x: number; y: number }>> = {
  nucleole: { x: 190, y: 140 },
  chromatine: { x: 222, y: 168 },
  enveloppe: { x: NOYAU.cx + NOYAU.r * Math.cos((-125 * Math.PI) / 180), y: NOYAU.cy + NOYAU.r * Math.sin((-125 * Math.PI) / 180) },
  pores: { x: NOYAU.cx + NOYAU.r * Math.cos((-48 * Math.PI) / 180), y: NOYAU.cy + NOYAU.r * Math.sin((-48 * Math.PI) / 180) },
  nucleoplasme: { x: 215, y: 138 },
};

// ─── Composition chimique ──────────────────────────────────────────────────────────────────────────────────────────

export type Categorie = "toutes" | "adn" | "arn" | "proteines" | "lipides";
export const CATEGORIES: ReadonlyArray<{ id: Categorie; nom: string }> = [
  { id: "toutes", nom: "Toutes les structures" },
  { id: "adn", nom: "ADN" },
  { id: "arn", nom: "ARN" },
  { id: "proteines", nom: "Protéines" },
  { id: "lipides", nom: "Lipides" },
];

export type ZoneScene = IdStructure | "cytoplasme" | "mitochondries" | "membrane-plasmique";

export type VueGlobale = "cellule" | "noyau";

/** Zones à mettre en évidence pour une catégorie. Les ARN et ADN mitochondriaux n'apparaissent que dans la vue globale de la cellule. */
export function zonesCategorie(c: Categorie, vue: VueGlobale): ZoneScene[] {
  const globale = vue === "cellule";
  switch (c) {
    case "toutes":
      return globale
        ? ["enveloppe", "pores", "nucleoplasme", "nucleole", "chromatine", "cytoplasme", "mitochondries", "membrane-plasmique"]
        : ["enveloppe", "pores", "nucleoplasme", "nucleole", "chromatine"];
    case "adn":
      return globale ? ["chromatine", "mitochondries"] : ["chromatine"];
    case "arn":
      return globale ? ["nucleole", "nucleoplasme", "cytoplasme", "mitochondries"] : ["nucleole", "nucleoplasme"];
    case "proteines":
      return globale
        ? ["chromatine", "pores", "nucleole", "enveloppe", "nucleoplasme", "cytoplasme", "mitochondries", "membrane-plasmique"]
        : ["chromatine", "pores", "nucleole", "enveloppe", "nucleoplasme"];
    case "lipides":
      return globale ? ["enveloppe", "membrane-plasmique", "mitochondries"] : ["enveloppe"];
  }
}

export const LEGENDE_CATEGORIE: Readonly<Record<Categorie, string>> = {
  toutes: "Toutes les structures sont affichées.",
  adn: "L'ADN est surtout présent dans la chromatine nucléaire ; les mitochondries possèdent aussi leur propre ADN (vue globale de la cellule).",
  arn: "L'ARN est notamment présent dans le nucléole, le nucléoplasme, certaines régions du cytoplasme et les mitochondries (vue globale).",
  proteines: "Les protéines sont présentes dans de nombreuses structures nucléaires et cellulaires : ce ne sont pas les seules structures à en contenir.",
  lipides: "Les lipides constituent principalement les membranes (enveloppe nucléaire, membrane plasmique, membranes des mitochondries).",
};
export const AVERTISSEMENT_COMPOSITION =
  "Cette visualisation représente des localisations biologiques générales connues, et non les résultats d'une coloration particulière.";

export function estCorrect(cible: IdStructure, choisi: IdStructure): boolean {
  return cible === choisi;
}
