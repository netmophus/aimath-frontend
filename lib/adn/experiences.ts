/** Expériences historiques présentées sous forme documentaire : Griffith (1928), Avery, MacLeod et McCarty (1944), Hershey et Chase (1952). */

export type IdSituation = "S-vivantes" | "R-vivantes" | "S-tuees" | "R-S-tuees";

export interface SituationGriffith {
  id: IdSituation;
  libelle: string;
  resultat: string;
  /** Résultat sous forme normalisée pour la prévision : survie ou mort. */
  issue: "mort" | "survie";
  recupereS: boolean;
}

export const SITUATIONS_GRIFFITH: readonly SituationGriffith[] = [
  { id: "S-vivantes", libelle: "S vivantes", resultat: "Mort, récupération de S vivantes", issue: "mort", recupereS: true },
  { id: "R-vivantes", libelle: "R vivantes", resultat: "Survie", issue: "survie", recupereS: false },
  { id: "S-tuees", libelle: "S tuées", resultat: "Survie", issue: "survie", recupereS: false },
  { id: "R-S-tuees", libelle: "Association R vivantes et S tuées", resultat: "Mort, récupération de S vivantes", issue: "mort", recupereS: true },
];

export const CONCLUSIONS_GRIFFITH = [
  "Les bactéries tuées sont revenues à la vie.",
  "Une substance a permis une modification héréditaire de certaines bactéries R.",
  "Griffith a directement identifié les molécules d'ADN.",
] as const;
export const CONCLUSION_GRIFFITH_JUSTE = 1;
export const EXPLICATION_GRIFFITH = "Griffith met en évidence l'existence d'un principe transformant, mais n'identifie pas sa nature chimique.";

export function previsionGriffithJuste(id: IdSituation, issue: "mort" | "survie"): boolean {
  const s = SITUATIONS_GRIFFITH.find((x) => x.id === id);
  if (!s) throw new RangeError(`Situation inconnue : ${id}`);
  return s.issue === issue;
}

// ─── Avery ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export type IdHypothese = "H1" | "H2" | "H3";
export type Jugement = "compatible" | "incompatible" | "inconnu";

export const HYPOTHESES_AVERY: ReadonlyArray<{ id: IdHypothese; texte: string; attendu: Exclude<Jugement, "inconnu"> }> = [
  { id: "H1", texte: "Le principe transformant est de nature protéique.", attendu: "incompatible" },
  { id: "H2", texte: "Le principe transformant est constitué d'ARN.", attendu: "incompatible" },
  { id: "H3", texte: "Le principe transformant est constitué d'ADN.", attendu: "compatible" },
];

export type IdDocumentAvery = "reference" | "proteines" | "arn" | "adn";

export const DOCUMENTS_AVERY: ReadonlyArray<{ id: IdDocumentAvery; titre: string; resultat: string; activite: boolean }> = [
  { id: "reference", titre: "Préparation de référence", resultat: "Activité transformante présente", activite: true },
  { id: "proteines", titre: "Dégradation des protéines", resultat: "Activité transformante présente", activite: true },
  { id: "arn", titre: "Dégradation de l'ARN", resultat: "Activité transformante présente", activite: true },
  { id: "adn", titre: "Dégradation de l'ADN", resultat: "Activité transformante absente", activite: false },
];

export const CONCLUSION_AVERY = "L'ADN constitue le principe transformant identifié.";
export const NOTE_AVERY = "Ce tableau constitue une synthèse pédagogique des travaux historiques de purification et des essais enzymatiques.";

/** Bilan du raisonnement de l'élève : pour chaque hypothèse, jugement exact ou non (« inconnu » compte comme non évalué). */
export function bilanHypotheses(jugements: Readonly<Record<IdHypothese, Jugement>>): { exacts: number; faux: number; nonEvalues: number; tousExacts: boolean } {
  let exacts = 0;
  let faux = 0;
  let nonEvalues = 0;
  for (const h of HYPOTHESES_AVERY) {
    const j = jugements[h.id];
    if (j === "inconnu") nonEvalues += 1;
    else if (j === h.attendu) exacts += 1;
    else faux += 1;
  }
  return { exacts, faux, nonEvalues, tousExacts: exacts === HYPOTHESES_AVERY.length };
}

// ─── Hershey et Chase ──────────────────────────────────────────────────────────────────────────────────────────────

export const MARQUEURS_HERSHEY = [
  { id: "S35", nom: "Soufre 35", cible: "Protéines marquées", proportion: 75 },
  { id: "P32", nom: "Phosphore 32", cible: "ADN", proportion: 15 },
] as const;

export const differenceProportions = (a: number, b: number): number => a - b;
export const rapportProportions = (a: number, b: number): number => {
  if (b === 0) throw new RangeError("Division par zéro.");
  return a / b;
};

export const DIFFERENCE_ATTENDUE = differenceProportions(75, 15);
export const RAPPORT_ATTENDU = rapportProportions(75, 15);

export const EXPLICATION_HERSHEY =
  "La proportion de soufre marqué libérée est cinq fois celle du phosphore marqué. Ces observations sont compatibles avec le maintien de la majeure partie des protéines externes à l'extérieur des bactéries et l'entrée de la majeure partie de l'ADN.";
export const MISE_EN_GARDE_HERSHEY =
  "Les compléments à 100 % ne sont pas des mesures exactes de pénétration intracellulaire : 75 % et 15 % sont les proportions de marqueurs libérées dans la solution sous l'effet de l'agitation.";

export const SYNTHESE_DECOUVERTES = [
  { auteurs: "Griffith", apport: "Existence d'un principe transformant." },
  { auteurs: "Avery, MacLeod et McCarty", apport: "Identification de l'ADN comme principe transformant." },
  { auteurs: "Hershey et Chase", apport: "Confirmation du rôle génétique de l'ADN dans le système étudié." },
] as const;
