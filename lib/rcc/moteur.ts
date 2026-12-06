/**
 * Moteur scientifique du « Laboratoire interactif de la reproduction conforme » (Terminale D, SVT, leçon 95).
 * Fonctions pures, sans effet de bord : modèles pédagogiques simplifiés, convention scolaire du chromosome à une ou deux chromatides.
 */

// ─── Simulation 1 : microscope ──────────────────────────────────────────────────────────────────────────────
export type PhaseCellule = "interphase" | "prophase" | "metaphase" | "anaphase" | "telophase";

export const NOMS_PHASES: Record<PhaseCellule, string> = {
  interphase: "Interphase",
  prophase: "Prophase",
  metaphase: "Métaphase",
  anaphase: "Anaphase",
  telophase: "Télophase",
};

export const REPARTITION_MODELE: Readonly<Record<PhaseCellule, number>> = { interphase: 18, prophase: 5, metaphase: 3, anaphase: 2, telophase: 2 };

export const CARACTERISTIQUES: Record<PhaseCellule, string> = {
  interphase: "Noyau bien délimité, avec un nucléole ; chromatine peu condensée, chromosomes non individualisés.",
  prophase: "Chromosomes en cours de condensation, devenant visibles ; enveloppe nucléaire encore présente ou se désorganisant à la fin de la phase.",
  metaphase: "Chromosomes condensés, alignés individuellement dans la région équatoriale ; pas de noyau délimité.",
  anaphase: "Chromatides sœurs séparées : deux lots de chromosomes fils migrent vers les pôles opposés.",
  telophase: "Deux lots regroupés aux pôles ; reformation de deux noyaux fils, décondensation progressive des chromosomes.",
};

export interface CelluleModele {
  id: number;
  phase: PhaseCellule;
}

/** Trente cellules fictives, ordre mélangé de façon déterministe (aucune donnée expérimentale). */
export function cellulesModele(): CelluleModele[] {
  const ordre: PhaseCellule[] = [];
  (Object.keys(REPARTITION_MODELE) as PhaseCellule[]).forEach((p) => {
    for (let i = 0; i < REPARTITION_MODELE[p]; i++) ordre.push(p);
  });
  // permutation fixe : pas de hasard, mêmes cellules à chaque ouverture
  const res: PhaseCellule[] = new Array(ordre.length);
  const pas = 7;
  let k = 0;
  ordre.forEach((p) => {
    res[k % ordre.length] = p;
    k += pas;
  });
  return res.map((phase, i) => ({ id: i + 1, phase }));
}

export const estMitose = (p: PhaseCellule): boolean => p !== "interphase";

export function indiceMitotique(cellules: readonly CelluleModele[]): { mitose: number; total: number; pourcentage: number } {
  const total = cellules.length;
  const mitose = cellules.filter((c) => estMitose(c.phase)).length;
  return { mitose, total, pourcentage: total === 0 ? 0 : (mitose / total) * 100 };
}

// ─── Simulation 2 : animation 2n = 4 ───────────────────────────────────────────────────────────────────────
export type EtapeMitose = "interphase-avant" | "interphase-apres" | "prophase" | "metaphase" | "anaphase" | "telophase" | "cytodierese";

export const ETAPES: readonly { id: EtapeMitose; titre: string; frise: string; groupe: "Interphase" | "Mitose" | "Cytodiérèse" }[] = [
  { id: "interphase-avant", titre: "Interphase, avant duplication", frise: "Interphase", groupe: "Interphase" },
  { id: "interphase-apres", titre: "Interphase, après duplication", frise: "Interphase", groupe: "Interphase" },
  { id: "prophase", titre: "Prophase", frise: "Prophase", groupe: "Mitose" },
  { id: "metaphase", titre: "Métaphase", frise: "Métaphase", groupe: "Mitose" },
  { id: "anaphase", titre: "Anaphase", frise: "Anaphase", groupe: "Mitose" },
  { id: "telophase", titre: "Télophase", frise: "Télophase", groupe: "Mitose" },
  { id: "cytodierese", titre: "Cytodiérèse", frise: "Cytodiérèse", groupe: "Cytodiérèse" },
];

export interface Comptage {
  libelle: string;
  chromosomes: number;
  chromatides: number;
  adn: number;
}

/** Comptage affiché pour chaque étape du modèle 2n = 4 (lignes du tableau de la consigne). */
export function comptagesEtape(e: EtapeMitose): Comptage[] {
  switch (e) {
    case "interphase-avant":
      return [{ libelle: "Avant duplication", chromosomes: 4, chromatides: 4, adn: 4 }];
    case "interphase-apres":
      return [{ libelle: "Après duplication", chromosomes: 4, chromatides: 8, adn: 8 }];
    case "prophase":
      return [{ libelle: "Prophase", chromosomes: 4, chromatides: 8, adn: 8 }];
    case "metaphase":
      return [{ libelle: "Métaphase", chromosomes: 4, chromatides: 8, adn: 8 }];
    case "anaphase":
      return [
        { libelle: "Cellule entière", chromosomes: 8, chromatides: 8, adn: 8 },
        { libelle: "Par pôle", chromosomes: 4, chromatides: 4, adn: 4 },
      ];
    case "telophase":
      return [{ libelle: "Par noyau", chromosomes: 4, chromatides: 4, adn: 4 }];
    case "cytodierese":
      return [{ libelle: "Chaque cellule fille", chromosomes: 4, chromatides: 4, adn: 4 }];
  }
}

// ─── Simulation 3 : structure du chromosome ──────────────────────────────────────────────────────────────────
export type EtatStructure = "non-duplique" | "duplique" | "separe";

export function comptageStructure(e: EtatStructure): { chromosomes: number; chromatides: number; adn: number } {
  if (e === "non-duplique") return { chromosomes: 1, chromatides: 1, adn: 1 };
  if (e === "duplique") return { chromosomes: 1, chromatides: 2, adn: 2 };
  return { chromosomes: 2, chromatides: 2, adn: 2 };
}

// ─── Simulation 4 : compteur chromosomique ──────────────────────────────────────────────────────────────────
export const ESPECES: readonly { id: string; nom: string; n2: number; modele: boolean }[] = [
  { id: "m4", nom: "Modèle fictif 2n = 4", n2: 4, modele: true },
  { id: "m6", nom: "Modèle fictif 2n = 6", n2: 6, modele: true },
  { id: "drosophile", nom: "Drosophile", n2: 8, modele: false },
  { id: "oignon", nom: "Oignon", n2: 16, modele: false },
  { id: "riz", nom: "Riz cultivé", n2: 24, modele: false },
  { id: "humain", nom: "Être humain", n2: 46, modele: false },
  { id: "chien", nom: "Chien domestique", n2: 78, modele: false },
];

export type EtatCompteur = "avant" | "apres" | "prophase" | "metaphase" | "anaphase-cellule" | "anaphase-pole" | "telophase-noyau" | "cellule-fille";

export const ETATS_COMPTEUR: readonly { id: EtatCompteur; libelle: string }[] = [
  { id: "avant", libelle: "Avant duplication" },
  { id: "apres", libelle: "Après duplication complète" },
  { id: "prophase", libelle: "Prophase" },
  { id: "metaphase", libelle: "Métaphase" },
  { id: "anaphase-cellule", libelle: "Anaphase, cellule entière" },
  { id: "anaphase-pole", libelle: "Anaphase, par pôle" },
  { id: "telophase-noyau", libelle: "Télophase, par noyau" },
  { id: "cellule-fille", libelle: "Cellule fille" },
];

export const nombreDiploideValide = (n: number): boolean => Number.isInteger(n) && n >= 2 && n <= 100 && n % 2 === 0;

export interface ResultatCompteur {
  chromosomes: number;
  chromatides: number;
  adn: number;
}

/** N = nombre chromosomique initial (2n de la cellule mère). ADN mitochondrial exclu. */
export function compter(n: number, etat: EtatCompteur): ResultatCompteur {
  if (!nombreDiploideValide(n)) throw new RangeError("Nombre diploïde invalide (pair, de 2 à 100).");
  switch (etat) {
    case "avant":
    case "anaphase-pole":
    case "telophase-noyau":
    case "cellule-fille":
      return { chromosomes: n, chromatides: n, adn: n };
    case "apres":
    case "prophase":
    case "metaphase":
      return { chromosomes: n, chromatides: 2 * n, adn: 2 * n };
    case "anaphase-cellule":
      return { chromosomes: 2 * n, chromatides: 2 * n, adn: 2 * n };
  }
}

export const FORMULES_COMPTEUR: Record<EtatCompteur, { chromosomes: string; chromatides: string; adn: string }> = {
  avant: { chromosomes: "N", chromatides: "N", adn: "N" },
  apres: { chromosomes: "N", chromatides: "2N", adn: "2N" },
  prophase: { chromosomes: "N", chromatides: "2N", adn: "2N" },
  metaphase: { chromosomes: "N", chromatides: "2N", adn: "2N" },
  "anaphase-cellule": { chromosomes: "2N", chromatides: "2N", adn: "2N" },
  "anaphase-pole": { chromosomes: "N", chromatides: "N", adn: "N" },
  "telophase-noyau": { chromosomes: "N", chromatides: "N", adn: "N" },
  "cellule-fille": { chromosomes: "N", chromatides: "N", adn: "N" },
};

/** Défi aléatoire : `alea` renvoie un réel dans [0, 1[ (injectable pour les tests). */
export function nouveauDefi(alea: () => number = Math.random): { n: number; etat: EtatCompteur; espece: string } {
  const e = ESPECES[Math.min(ESPECES.length - 1, Math.floor(alea() * ESPECES.length))];
  const s = ETATS_COMPTEUR[Math.min(ETATS_COMPTEUR.length - 1, Math.floor(alea() * ETATS_COMPTEUR.length))];
  return { n: e.n2, etat: s.id, espece: e.nom };
}

// ─── Simulation 5 : caryotype ────────────────────────────────────────────────────────────────────────────────
export type Caryotype = "46,XX" | "46,XY" | "47,XX,+21" | "47,XY,+21";
export const CARYOTYPES: readonly Caryotype[] = ["46,XX", "46,XY", "47,XX,+21", "47,XY,+21"];

export interface AnalyseCaryotype {
  total: number;
  sexuels: "XX" | "XY";
  nb21: number;
  formule: Caryotype;
  trisomie21: boolean;
}

export function analyserCaryotype(c: Caryotype): AnalyseCaryotype {
  const trisomie21 = c.endsWith(",+21");
  return { total: trisomie21 ? 47 : 46, sexuels: c.includes("XY") ? "XY" : "XX", nb21: trisomie21 ? 3 : 2, formule: c, trisomie21 };
}

/** Formule déduite des observations (même règle que celle attendue des élèves). */
export function formuleDepuisObservations(total: number, sexuels: "XX" | "XY", nb21: number): string {
  return nb21 === 3 && total === 47 ? `47,${sexuels},+21` : `${total},${sexuels}`;
}

/** Chromosomes du caryotype : groupe 1–22 (deux exemplaires, trois pour le 21 en cas de trisomie), puis X/Y. */
export interface ChromosomeCaryotype {
  uid: string;
  groupe: string; // "1".."22" | "X" | "Y"
}

export function chromosomesCaryotype(c: Caryotype): ChromosomeCaryotype[] {
  const a = analyserCaryotype(c);
  const res: ChromosomeCaryotype[] = [];
  for (let g = 1; g <= 22; g++) {
    const n = g === 21 ? a.nb21 : 2;
    for (let k = 0; k < n; k++) res.push({ uid: `${g}-${k + 1}`, groupe: String(g) });
  }
  if (a.sexuels === "XX") res.push({ uid: "X-1", groupe: "X" }, { uid: "X-2", groupe: "X" });
  else res.push({ uid: "X-1", groupe: "X" }, { uid: "Y-1", groupe: "Y" });
  return res;
}

export const effectifGroupe = (c: Caryotype, groupe: string): number => chromosomesCaryotype(c).filter((x) => x.groupe === groupe).length;

/** Niveau 1 : six chromosomes fictifs, trois types en deux exemplaires. */
export const TYPES_FICTIFS = [
  { id: "A", longueur: 9, centromere: 0.5, motif: "M1", libelle: "central" },
  { id: "B", longueur: 6, centromere: 0.33, motif: "M2", libelle: "décalé" },
  { id: "C", longueur: 3, centromere: 0.15, motif: "M3", libelle: "proche d'une extrémité" },
] as const;

export interface ChromosomeFictif {
  uid: string;
  type: "A" | "B" | "C";
}

export const chromosomesFictifs = (): ChromosomeFictif[] => TYPES_FICTIFS.flatMap((t) => [1, 2].map((k) => ({ uid: `${t.id}${k}`, type: t.id }) as ChromosomeFictif));

/** Une paire est valide si elle associe deux chromosomes distincts du même type. */
export function paireValide(a: ChromosomeFictif, b: ChromosomeFictif): boolean {
  return a.uid !== b.uid && a.type === b.type;
}

// ─── Simulation 6 : reproduction conforme ───────────────────────────────────────────────────────────────────
export type IdChromosome = "A1" | "A2" | "B1" | "B2";
export const IDS_CHROMOSOMES: readonly IdChromosome[] = ["A1", "A2", "B1", "B2"];
export const INFORMATION: Record<IdChromosome, string> = { A1: "a", A2: "a′", B1: "b", B2: "b′" };

/** Le stock est constitué de deux copies de chaque chromosome initial : on ne peut ni en créer ni en perdre. */
export interface RepartitionLots {
  lot1: readonly IdChromosome[];
  lot2: readonly IdChromosome[];
}

export interface VerdictRepartition {
  total: number;
  nombreConserve: boolean;
  informationConservee: boolean;
  manquants1: IdChromosome[];
  manquants2: IdChromosome[];
  /** Chromosomes présents en plus d'un exemplaire dans un lot. */
  doublons1: IdChromosome[];
  doublons2: IdChromosome[];
  conforme: boolean;
  nonPlaces: number;
}

const compte = (l: readonly IdChromosome[], id: IdChromosome) => l.filter((x) => x === id).length;

/** Validation fondée sur les identifiants présents dans chaque lot, pas seulement sur l'effectif. */
export function verifierRepartition(r: RepartitionLots): VerdictRepartition {
  const manq = (l: readonly IdChromosome[]) => IDS_CHROMOSOMES.filter((id) => compte(l, id) === 0);
  const dbl = (l: readonly IdChromosome[]) => IDS_CHROMOSOMES.filter((id) => compte(l, id) > 1);
  const m1 = manq(r.lot1);
  const m2 = manq(r.lot2);
  const d1 = dbl(r.lot1);
  const d2 = dbl(r.lot2);
  const nombreConserve = r.lot1.length === 4 && r.lot2.length === 4;
  const informationConservee = m1.length === 0 && m2.length === 0 && d1.length === 0 && d2.length === 0;
  return {
    total: r.lot1.length + r.lot2.length,
    nombreConserve,
    informationConservee,
    manquants1: m1,
    manquants2: m2,
    doublons1: d1,
    doublons2: d2,
    conforme: nombreConserve && informationConservee,
    nonPlaces: 8 - r.lot1.length - r.lot2.length,
  };
}

/** Stock de huit chromosomes fils : deux copies de chaque chromosome initial. */
export const STOCK_FILS: readonly IdChromosome[] = IDS_CHROMOSOMES.flatMap((id) => [id, id]);

/** Un déplacement est licite si le stock total (lots + réserve) reste exactement deux copies de chaque chromosome. */
export function copiesDisponibles(r: RepartitionLots, id: IdChromosome): number {
  return 2 - compte(r.lot1, id) - compte(r.lot2, id);
}

export const SCENARIOS_REPARTITION: readonly { id: string; titre: string; lot1: IdChromosome[]; lot2: IdChromosome[] }[] = [
  { id: "conforme", titre: "Situation conforme", lot1: ["A1", "A2", "B1", "B2"], lot2: ["A1", "A2", "B1", "B2"] },
  { id: "incorrecte-egal", titre: "Incorrecte, à nombre égal", lot1: ["A1", "A1", "B1", "B2"], lot2: ["A2", "A2", "B1", "B2"] },
  { id: "incorrecte-different", titre: "Incorrecte, à nombres différents", lot1: ["A1", "A1", "A2", "B1", "B2"], lot2: ["A2", "B1", "B2"] },
];

export interface ResultatDivisions {
  cellulesFinales: number;
  evenements: number;
  chromosomesPopulation: number;
}

export function diviser(n0: number, generations: number, chromosomesParCellule: number): ResultatDivisions {
  if (!Number.isInteger(n0) || n0 < 1 || n0 > 10) throw new RangeError("Nombre initial de cellules : de 1 à 10.");
  if (!Number.isInteger(generations) || generations < 0 || generations > 6) throw new RangeError("Générations : de 0 à 6.");
  if (!Number.isInteger(chromosomesParCellule) || chromosomesParCellule < 1) throw new RangeError("Nombre de chromosomes invalide.");
  const nk = n0 * 2 ** generations;
  return { cellulesFinales: nk, evenements: nk - n0, chromosomesPopulation: nk * chromosomesParCellule };
}

// ─── Simulation 5 (suite) : géométrie fictive des chromosomes du caryotype ─────────────────────────────────────
export interface FormeChromosome {
  longueur: number;
  /** Position du centromère, fraction de la longueur depuis le haut (0,5 = central). */
  centromere: number;
  /** Positions (fraction de la longueur) des bandes fictives sombres. */
  bandes: number[];
}

const CENTRO_GROUPE = [0, 0.5, 0.42, 0.45, 0.28, 0.3, 0.36, 0.38, 0.33, 0.4, 0.38, 0.4, 0.35, 0.15, 0.15, 0.15, 0.4, 0.38, 0.33, 0.45, 0.46, 0.15, 0.15];

/** Forme fictive d'un groupe : longueur décroissante, centromère et bandes propres (aucune vraie bande cytogénétique). */
export function formeGroupe(groupe: string): FormeChromosome {
  if (groupe === "X") return { longueur: 56, centromere: 0.42, bandes: [0.2, 0.55, 0.8] };
  if (groupe === "Y") return { longueur: 30, centromere: 0.2, bandes: [0.5, 0.78] };
  const g = Number(groupe);
  const longueur = Math.round(74 - (g - 1) * 1.9);
  const k = 2 + (g % 3);
  const bandes = Array.from({ length: k }, (_, i) => ((g * 0.37 + i * 0.27 + 0.11) % 0.9) + 0.05).sort((a, b) => a - b);
  return { longueur, centromere: CENTRO_GROUPE[g], bandes };
}

// ─── Simulation 6 (suite) : assignation des huit chromosomes fils ─────────────────────────────────────────────────
export interface JetonFils {
  uid: string;
  id: IdChromosome;
}
export type Lieu = "reserve" | "lot1" | "lot2";

/** Huit jetons : deux copies de chacun des quatre chromosomes initiaux (ni création, ni perte possibles). */
export const JETONS_FILS: readonly JetonFils[] = IDS_CHROMOSOMES.flatMap((id) => [1, 2].map((k) => ({ uid: `${id}#${k}`, id })));

export type Assignation = Readonly<Record<string, Lieu>>;
export const assignationInitiale = (): Assignation => Object.fromEntries(JETONS_FILS.map((j) => [j.uid, "reserve" as Lieu]));

/** Déplace un jeton existant : tout identifiant inconnu est ignoré (le stock reste de huit jetons). */
export function deplacerJeton(a: Assignation, uid: string, vers: Lieu): Assignation {
  if (!(uid in a)) return a;
  return { ...a, [uid]: vers };
}

export function lotsDepuisAssignation(a: Assignation): RepartitionLots {
  const lot = (l: Lieu) => JETONS_FILS.filter((j) => a[j.uid] === l).map((j) => j.id);
  return { lot1: lot("lot1"), lot2: lot("lot2") };
}

/** Assignation correspondant à une répartition donnée (chaque copie n'est utilisée qu'une fois). */
export function assignationDepuisLots(lot1: readonly IdChromosome[], lot2: readonly IdChromosome[]): Assignation {
  const a: Record<string, Lieu> = { ...assignationInitiale() };
  const libres = new Map<IdChromosome, string[]>(IDS_CHROMOSOMES.map((id) => [id, [`${id}#1`, `${id}#2`]]));
  for (const [lot, l] of [["lot1", lot1], ["lot2", lot2]] as const) {
    for (const id of l) {
      const uid = libres.get(id)?.shift();
      if (uid) a[uid] = lot;
    }
  }
  return a;
}
