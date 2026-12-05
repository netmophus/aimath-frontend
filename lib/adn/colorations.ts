/** Laboratoire virtuel Feulgen / Brachet : résultats attendus d'un modèle conceptuel (aucune mesure quantitative, aucun protocole). */
export type Methode = "feulgen" | "brachet";
export type Traitement = "aucun" | "dnase" | "rnase";
export const METHODES: readonly Methode[] = ["feulgen", "brachet"];
export const TRAITEMENTS: readonly Traitement[] = ["aucun", "dnase", "rnase"];
export const NOM_TRAITEMENT: Readonly<Record<Traitement, string>> = { aucun: "Aucun traitement", dnase: "DNase efficace", rnase: "RNase efficace" };
export const NOM_METHODE: Readonly<Record<Methode, string>> = { feulgen: "Réaction de Feulgen", brachet: "Méthode de Brachet" };

/** Etat qualitatif d'un signal : convention graphique (opacité), jamais une mesure. */
export type EtatSignal = "present" | "diminue" | "neutre";

export interface Observation {
  etat: EtatSignal;
  texte: string;
}

export interface ResultatFeulgen {
  chromatine: Observation;
}

export interface ResultatBrachet {
  chromatine: Observation;
  nucleole: Observation;
  cytoplasme: Observation;
}

const FEULGEN: Readonly<Record<Traitement, ResultatFeulgen>> = {
  aucun: { chromatine: { etat: "present", texte: "Magenta" } },
  dnase: { chromatine: { etat: "diminue", texte: "Fortement diminué ou absent" } },
  rnase: { chromatine: { etat: "present", texte: "Magenta conservé" } },
};

const BRACHET: Readonly<Record<Traitement, ResultatBrachet>> = {
  aucun: {
    chromatine: { etat: "present", texte: "Vert ou bleu-vert" },
    nucleole: { etat: "present", texte: "Rouge ou rose" },
    cytoplasme: { etat: "present", texte: "Rouge ou rose" },
  },
  rnase: {
    chromatine: { etat: "present", texte: "Signal ADN généralement conservé" },
    nucleole: { etat: "diminue", texte: "Signal ARN fortement diminué ou absent" },
    cytoplasme: { etat: "diminue", texte: "Signal ARN fortement diminué ou absent" },
  },
  dnase: {
    chromatine: { etat: "diminue", texte: "Signal ADN fortement diminué ou absent" },
    nucleole: { etat: "present", texte: "Signal ARN pouvant être conservé" },
    cytoplasme: { etat: "present", texte: "Signal ARN pouvant être conservé" },
  },
};

export const resultatFeulgen = (t: Traitement): ResultatFeulgen => FEULGEN[t];
export const resultatBrachet = (t: Traitement): ResultatBrachet => BRACHET[t];

/** Explications affichées après la révélation (Feulgen). */
export const EXPLICATION_FEULGEN: Readonly<Record<Traitement, string>> = {
  aucun: "La chromatine contient de l'ADN et présente la coloration caractéristique de Feulgen.",
  dnase: "La diminution du signal est compatible avec la dégradation de l'ADN responsable de la coloration.",
  rnase: "Le signal lié à l'ADN demeure visible malgré la dégradation de l'ARN.",
};

export const EXPLICATION_BRACHET: Readonly<Record<Traitement, string>> = {
  aucun: "Le vert de méthyle met principalement en évidence l'ADN de la chromatine ; la pyronine met en évidence l'ARN du nucléole et de certaines régions cytoplasmiques, dans les conditions appropriées.",
  rnase: "La RNase dégrade l'ARN : les signaux rouges diminuent fortement, tandis que le signal associé à l'ADN est généralement conservé.",
  dnase: "La DNase dégrade l'ADN : le signal vert de la chromatine diminue fortement, tandis que les signaux associés à l'ARN peuvent être conservés.",
};

export const CONCLUSION_FEULGEN =
  "La réaction de Feulgen met spécifiquement en évidence l'ADN dans des conditions appropriées. La chromatine nucléaire contient de l'ADN.";
export const CONCLUSION_BRACHET = [
  "L'ADN est principalement mis en évidence au niveau de la chromatine.",
  "L'ARN est notamment mis en évidence au niveau du nucléole et de certaines régions cytoplasmiques.",
  "La spécificité des colorants dépend des conditions expérimentales et des contrôles.",
] as const;

/** La conclusion est débloquée quand les trois traitements ont été ajoutés au tableau des observations. */
export function conclusionDebloquee(observes: ReadonlyArray<Traitement>): boolean {
  return TRAITEMENTS.every((t) => observes.includes(t));
}

export type Prevision = "present" | "diminue" | "inconnu";

export function previsionJuste(prevision: Prevision, t: Traitement): boolean | null {
  if (prevision === "inconnu") return null;
  return prevision === FEULGEN[t].chromatine.etat;
}

/** Brachet : prévision séparée pour le signal vert (ADN, chromatine) et le signal rouge (ARN, nucléole). */
export function previsionBrachetJuste(vert: Prevision, rouge: Prevision, t: Traitement): { vert: boolean | null; rouge: boolean | null } {
  const r = BRACHET[t];
  return {
    vert: vert === "inconnu" ? null : vert === r.chromatine.etat,
    rouge: rouge === "inconnu" ? null : rouge === r.nucleole.etat,
  };
}

export const LOCALISATIONS = [
  { id: "adn-nucleaire", nom: "ADN nucléaire", lieu: "Chromatine du noyau", categorie: "adn" },
  { id: "adn-mito", nom: "ADN mitochondrial", lieu: "Mitochondries", categorie: "adn" },
  { id: "arn-nucleaire", nom: "ARN nucléaire", lieu: "Nucléoplasme", categorie: "arn" },
  { id: "arn-nucleolaire", nom: "ARN nucléolaire", lieu: "Nucléole", categorie: "arn" },
  { id: "arn-cytoplasmique", nom: "ARN cytoplasmique", lieu: "Certaines régions du cytoplasme", categorie: "arn" },
  { id: "arn-mito", nom: "ARN mitochondrial", lieu: "Mitochondries", categorie: "arn" },
] as const;

export const AVERTISSEMENT_LOCALISATIONS =
  "Ces localisations sont établies par différentes méthodes scientifiques. Les colorations classiques de Feulgen et de Brachet ne permettent pas nécessairement de les visualiser toutes distinctement.";
