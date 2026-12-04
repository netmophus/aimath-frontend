/**
 * Bloc Markdown ```labo-genetique : « Le laboratoire de l'information génétique » (Terminale D, SVT, leçon 73).
 * Directives (une par ligne « clé: valeur »), toutes facultatives :
 *   simulation: accueil | transmission | clone | jumeaux | localisation   (défaut : accueil = les quatre cartes)
 *   mode: division | peau                              (simulation clone)
 *         monozygotes | dizygotes | environnement      (simulation jumeaux)
 *         exploration | hammerling                     (simulation localisation)
 * Toute la logique scientifique des simulations (règles explicites, aucune IA, aucun appel réseau) est ici, pure et testée.
 */
export class LaboGenetiqueSyntaxeError extends Error {}

export const SIMULATIONS_GENETIQUE = ["transmission", "clone", "jumeaux", "localisation"] as const;
export type SimulationGenetique = (typeof SIMULATIONS_GENETIQUE)[number];
export type VueGenetique = "accueil" | SimulationGenetique;

export const MODES_GENETIQUE = {
  transmission: [],
  clone: ["division", "peau"],
  jumeaux: ["monozygotes", "dizygotes", "environnement"],
  localisation: ["exploration", "hammerling"],
} as const satisfies Record<SimulationGenetique, readonly string[]>;

export const LANGAGE_GENETIQUE = "labo-genetique";
export const estLangageGenetique = (l: string | null | undefined): boolean => l === LANGAGE_GENETIQUE;

export interface DonneesGenetique {
  simulation: VueGenetique;
  mode: string | null;
}

export function parserLaboGenetique(source: string): DonneesGenetique {
  const res: DonneesGenetique = { simulation: "accueil", mode: null };
  const vues = new Set<string>();
  for (const brute of source.split("\n")) {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboGenetiqueSyntaxeError(`Ligne invalide (attendu "clé: valeur") : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "simulation" && cle !== "mode") throw new LaboGenetiqueSyntaxeError(`Directive inconnue : « ${cle} » (attendu : simulation, mode).`);
    if (vues.has(cle)) throw new LaboGenetiqueSyntaxeError(`Directive répétée : « ${cle} ».`);
    vues.add(cle);
    if (cle === "simulation") {
      if (valeur !== "accueil" && !(SIMULATIONS_GENETIQUE as readonly string[]).includes(valeur)) {
        throw new LaboGenetiqueSyntaxeError(`Simulation inconnue : « ${valeur} » (attendu : accueil, ${SIMULATIONS_GENETIQUE.join(", ")}).`);
      }
      res.simulation = valeur as VueGenetique;
    } else {
      res.mode = valeur;
    }
  }
  if (res.mode !== null) {
    const permis: readonly string[] = res.simulation === "accueil" ? [] : MODES_GENETIQUE[res.simulation];
    if (!permis.includes(res.mode)) {
      throw new LaboGenetiqueSyntaxeError(
        permis.length === 0 ? `La simulation « ${res.simulation} » n'a pas de mode.` : `Mode inconnu : « ${res.mode} » (attendu : ${permis.join(", ")}).`,
      );
    }
  }
  return res;
}

export const SQUELETTE_LABO_GENETIQUE = "\n\n```labo-genetique\nsimulation: accueil\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-genetique ? (évite l'insertion en double). */
export function contientLaboGenetique(valeur: string): boolean {
  return /^\s*```labo-genetique\b/m.test(valeur);
}

// ─── Questions à choix ──────────────────────────────────────────────────────────────────────────────────────────────

export interface QuestionQCM {
  id: string;
  enonce: string;
  options: readonly string[];
  /** Indice (0-based) de la bonne option. */
  bonne: number;
  explication: string;
  /** Précision facultative affichée avec l'explication. */
  precision?: string;
}

export function verifierReponse(q: QuestionQCM, choix: number | null): boolean {
  return choix !== null && choix === q.bonne;
}

// ─── Simulation 1 : transmission génétique humaine ─────────────────────────────────────────────────────────────────

export const VERSIONS_PERE = ["A", "B"] as const;
export const VERSIONS_MERE = ["C", "D"] as const;
export type VersionPere = (typeof VERSIONS_PERE)[number];
export type VersionMere = (typeof VERSIONS_MERE)[number];
export type Combinaison = `${VersionPere}/${VersionMere}`;
export const MAX_ENFANTS = 4;

export const COMBINAISONS_MARQUEUR: ReadonlyArray<{ pere: VersionPere; mere: VersionMere; combinaison: Combinaison }> = [
  { pere: "A", mere: "C", combinaison: "A/C" },
  { pere: "A", mere: "D", combinaison: "A/D" },
  { pere: "B", mere: "C", combinaison: "B/C" },
  { pere: "B", mere: "D", combinaison: "B/D" },
];

/** Combinaison portée par la cellule-œuf : une version d'origine paternelle (A ou B) et une d'origine maternelle (C ou D). */
export function combiner(pere: string, mere: string): Combinaison {
  if (!(VERSIONS_PERE as readonly string[]).includes(pere)) throw new RangeError(`Version paternelle invalide : ${pere}`);
  if (!(VERSIONS_MERE as readonly string[]).includes(mere)) throw new RangeError(`Version maternelle invalide : ${mere}`);
  return `${pere as VersionPere}/${mere as VersionMere}`;
}

export interface Enfant {
  pere: VersionPere;
  mere: VersionMere;
  combinaison: Combinaison;
}

export function nouvelEnfant(pere: VersionPere, mere: VersionMere): Enfant {
  return { pere, mere, combinaison: combiner(pere, mere) };
}

/** Ajoute un enfant à l'historique (quatre au plus, pour la lisibilité). Renvoie l'historique inchangé s'il est plein. */
export function ajouterEnfant(historique: readonly Enfant[], enfant: Enfant): Enfant[] {
  return historique.length >= MAX_ENFANTS ? [...historique] : [...historique, enfant];
}

export const QUESTIONS_TRANSMISSION: readonly QuestionQCM[] = [
  {
    id: "t1",
    enonce: "Quelle est l'origine des informations génétiques présentes dans la cellule-œuf ?",
    options: ["Uniquement le père.", "Uniquement la mère.", "Le père et la mère.", "Uniquement l'environnement."],
    bonne: 2,
    explication: "Lors de la fécondation, les gamètes apportent des informations génétiques d'origine maternelle et paternelle.",
  },
  {
    id: "t2",
    enonce: "Deux enfants issus des mêmes parents possèdent-ils nécessairement les mêmes combinaisons génétiques ?",
    options: ["Oui, toujours.", "Non, ils peuvent recevoir des combinaisons différentes."],
    bonne: 1,
    explication:
      "Des gamètes provenant d'un même parent peuvent porter des combinaisons génétiques différentes. Des fécondations distinctes peuvent donc conduire à des combinaisons différentes.",
  },
  {
    id: "t3",
    enonce: "Dans le cas habituel, quelle fraction du matériel chromosomique nucléaire initial de la cellule-œuf provient de chacun des parents ?",
    options: ["La totalité.", "La moitié.", "Le quart."],
    bonne: 1,
    explication: "Chaque parent fournit, dans le cas habituel, la moitié du matériel chromosomique nucléaire initial de la cellule-œuf.",
    precision: "Cette affirmation concerne le matériel chromosomique nucléaire. Le matériel génétique mitochondrial est normalement transmis par l'ovocyte maternel.",
  },
];

// ─── Simulation 2 : clone cellulaire humain ─────────────────────────────────────────────────────────────────────────

export const GENERATION_MAX = 5;
export type PhaseDivision = "repos" | "copie" | "repartition";

/** Nombre de cellules après `g` générations de divisions synchronisées (modèle simplifié, sans mutation ni perte). */
export function nombreCellules(g: number): number {
  if (!Number.isInteger(g) || g < 0 || g > GENERATION_MAX) throw new RangeError(`Génération invalide : ${g}`);
  return 2 ** g;
}

export const peutDiviser = (g: number): boolean => g < GENERATION_MAX;
export const peutRevenir = (g: number): boolean => g > 0;
export const generationSuivante = (g: number): number => Math.min(GENERATION_MAX, g + 1);
export const generationPrecedente = (g: number): number => Math.max(0, g - 1);

export const TABLE_DIVISIONS: ReadonlyArray<{ generation: number; cellules: number }> = Array.from({ length: GENERATION_MAX + 1 }, (_, g) => ({ generation: g, cellules: 2 ** g }));

export const MESSAGE_COPIE = "Le matériel génétique est copié.";

export const ETAPES_PEAU = [
  { titre: "Petite lésion superficielle", texte: "La couche superficielle de la peau est endommagée : une petite zone n'est plus recouverte de cellules." },
  { titre: "Multiplication et migration", texte: "Certaines cellules voisines se multiplient et se déplacent vers la zone lésée." },
  { titre: "Restauration du tissu", texte: "Les nouvelles cellules participent à la réparation du tissu." },
] as const;

export const QUESTIONS_CLONE: readonly QuestionQCM[] = [
  {
    id: "c1",
    enonce: "Toutes les cellules obtenues proviennent-elles de la même cellule initiale ?",
    options: ["Oui.", "Non."],
    bonne: 0,
    explication: "Toutes les cellules obtenues par divisions successives descendent de la même cellule initiale.",
  },
  {
    id: "c2",
    enonce: "Comment appelle-t-on l'ensemble des cellules obtenues ?",
    options: ["Un gamète.", "Un clone cellulaire.", "Une cellule-œuf."],
    bonne: 1,
    explication: "Un ensemble de cellules provenant d'une même cellule initiale constitue un clone cellulaire.",
  },
  {
    id: "c3",
    enonce: "Une nouvelle fécondation est-elle nécessaire pour multiplier les cellules de la peau ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: "Les cellules de la peau se multiplient par divisions cellulaires : aucune fécondation n'intervient.",
  },
  {
    id: "c4",
    enonce: "La multiplication des cellules de la peau constitue-t-elle la reproduction d'un nouvel être humain ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: "Cette multiplication produit de nouvelles cellules au sein d'un organisme déjà existant.",
  },
];

// ─── Simulation 3 : jumeaux ─────────────────────────────────────────────────────────────────────────────────────────

export interface EtapeJumeaux {
  titre: string;
  texte: string;
}

export const ETAPES_MONOZYGOTES: readonly EtapeJumeaux[] = [
  { titre: "Fécondation", texte: "Un spermatozoïde féconde un ovocyte." },
  { titre: "Cellule-œuf", texte: "Une seule cellule-œuf se forme : c'est l'origine commune." },
  { titre: "Premières étapes du développement", texte: "La cellule-œuf se divise en plusieurs cellules : l'embryon se développe." },
  { titre: "Origine commune, deux individus", texte: "À un moment du développement précoce, l'ensemble issu de la même cellule-œuf donne deux embryons." },
  { titre: "Deux jumeaux", texte: "Deux individus génétiquement très proches se développent." },
];

export const ETAPES_DIZYGOTES: readonly EtapeJumeaux[] = [
  { titre: "Deux ovocytes", texte: "Deux ovocytes sont disponibles pour la fécondation." },
  { titre: "Deux spermatozoïdes", texte: "Deux spermatozoïdes interviennent." },
  { titre: "Deux fécondations distinctes", texte: "Chaque ovocyte est fécondé par un spermatozoïde différent." },
  { titre: "Deux cellules-œufs", texte: "Deux cellules-œufs différentes se forment : les origines embryonnaires sont distinctes." },
  { titre: "Deux individus", texte: "Deux individus se développent, chacun à partir de sa propre cellule-œuf." },
];

export const MESSAGE_MONOZYGOTES =
  "Les jumeaux monozygotes proviennent initialement d'une même cellule-œuf. Ils possèdent donc des patrimoines génétiques très proches. Ils peuvent être considérés comme des clones naturels l'un de l'autre au sens génétique.";
export const MESSAGE_DIZYGOTES =
  "Les jumeaux dizygotes proviennent de deux cellules-œufs différentes. Ils possèdent généralement des combinaisons génétiques différentes, comme les autres frères et sœurs biologiques.";
export const MESSAGE_EMPREINTES =
  "Les empreintes digitales se forment pendant le développement embryonnaire. Leur formation dépend de facteurs génétiques et des conditions locales du développement. Les jumeaux monozygotes peuvent donc présenter des empreintes différentes malgré leur origine génétique commune.";

export type ActiviteJumeau = "reguliere" | "faible";

export interface ComparaisonConditions {
  identiques: boolean;
  titre: string;
  texte: string;
}

/** Comparaison qualitative (aucun calcul de masse, de taille ou de poids ; aucun effet présenté comme garanti). */
export function comparerConditions(a: ActiviteJumeau, b: ActiviteJumeau): ComparaisonConditions {
  if (a === b) {
    return {
      identiques: true,
      titre: "Conditions de vie comparables",
      texte:
        a === "reguliere"
          ? "Les deux jumeaux pratiquent une activité physique régulière : cette cause de différence est limitée. D'autres facteurs peuvent encore intervenir."
          : "Les deux jumeaux ont une activité physique plus faible : cette cause de différence est limitée. D'autres facteurs peuvent encore intervenir.",
    };
  }
  return {
    identiques: false,
    titre: "Conditions de vie différentes",
    texte:
      "Un jumeau a une activité physique régulière, l'autre une activité plus faible : cela peut contribuer à une différence de développement musculaire, sans la garantir.",
  };
}

export const MESSAGE_ENVIRONNEMENT =
  "L'activité physique peut influencer le développement musculaire. L'alimentation, l'état de santé, les caractéristiques individuelles et d'autres facteurs interviennent également.";

export const TABLEAU_JUMEAUX: ReadonlyArray<{ critere: string; monozygotes: string; dizygotes: string }> = [
  { critere: "Nombre de fécondations", monozygotes: "1", dizygotes: "2" },
  { critere: "Nombre de cellules-œufs initiales", monozygotes: "1", dizygotes: "2" },
  { critere: "Origine embryonnaire", monozygotes: "Commune", dizygotes: "Distincte" },
  { critere: "Proximité génétique", monozygotes: "Très grande", dizygotes: "Comparable à celle des autres frères et sœurs biologiques" },
  { critere: "Identité parfaite des caractères", monozygotes: "Non garantie", dizygotes: "Non garantie" },
];

export const QUESTIONS_JUMEAUX: readonly QuestionQCM[] = [
  {
    id: "j1",
    enonce: "De combien de cellules-œufs proviennent initialement les vrais jumeaux ?",
    options: ["Une.", "Deux.", "Trois."],
    bonne: 0,
    explication: "Les jumeaux monozygotes (vrais jumeaux) proviennent initialement d'une même cellule-œuf.",
  },
  {
    id: "j2",
    enonce: "Les vrais jumeaux sont-ils des clones de leur père ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: "Leur cellule-œuf initiale provient d'une reproduction sexuée réunissant des informations génétiques maternelles et paternelles.",
  },
  {
    id: "j3",
    enonce: "Les vrais jumeaux possèdent-ils nécessairement les mêmes empreintes digitales ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: MESSAGE_EMPREINTES,
  },
  {
    id: "j4",
    enonce: "Les caractères humains dépendent-ils uniquement de l'information génétique ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: "La réalisation de nombreux caractères dépend aussi des conditions de développement et de l'environnement.",
  },
];

// ─── Simulation 4 : localisation de l'information génétique ─────────────────────────────────────────────────────────

export const STRUCTURES_CELLULE = ["noyau", "mitochondries", "cytoplasme", "membrane"] as const;
export type StructureCellule = (typeof STRUCTURES_CELLULE)[number];

export const INFO_STRUCTURES: Record<StructureCellule, { nom: string; texte: string[] }> = {
  noyau: {
    nom: "Noyau",
    texte: ["Le noyau contient l'essentiel de l'information génétique de la cellule humaine.", "Le matériel génétique nucléaire est organisé en chromosomes."],
  },
  mitochondries: {
    nom: "Mitochondries",
    texte: [
      "Les mitochondries participent notamment à la production d'ATP.",
      "Elles possèdent également leur propre matériel génétique constitué d'ADN.",
      "Une petite partie de l'information génétique humaine se trouve donc en dehors du noyau.",
    ],
  },
  cytoplasme: {
    nom: "Cytoplasme",
    texte: ["Le cytoplasme contient différentes structures et substances nécessaires au fonctionnement de la cellule.", "Il participe à la réalisation de l'information génétique."],
  },
  membrane: {
    nom: "Membrane plasmique",
    texte: ["La membrane plasmique délimite la cellule et participe au contrôle des échanges avec son environnement.", "Elle n'est pas le principal emplacement de l'information génétique."],
  },
};

export type TypeCellule = "nucleee" | "globule-rouge";
export const MESSAGE_GLOBULE_ROUGE = [
  "Le globule rouge humain mature ne possède normalement pas d'ADN intracellulaire.",
  "Il peut assurer le transport du dioxygène, mais ne peut pas se multiplier par division.",
];

/** Éléments portant du matériel génétique, selon le type de cellule (noyau + mitochondries ; rien pour le globule rouge mature). */
export function structuresAvecAdn(type: TypeCellule): StructureCellule[] {
  return type === "nucleee" ? ["noyau", "mitochondries"] : [];
}

export const ESPECES = ["M", "C"] as const;
export type Espece = (typeof ESPECES)[number];

export const INFO_ESPECES: Record<Espece, { nom: string; synonyme?: string; chapeau: string }> = {
  M: { nom: "Acetabularia mediterranea", synonyme: "Acetabularia acetabulum", chapeau: "Chapeau généralement discoïde" },
  C: { nom: "Acetabularia crenulata", chapeau: "Chapeau présentant des divisions rayonnantes individualisées" },
};

export const HYPOTHESES = {
  H1: "La forme caractéristique finale du chapeau dépend principalement de l'origine du noyau.",
  H2: "La forme caractéristique finale du chapeau dépend exclusivement de l'origine initiale du cytoplasme de la tige.",
} as const;

/** Règle explicite : le chapeau caractéristique à terme est celui de l'espèce qui fournit le rhizoïde nucléé (donc le noyau). */
export function chapeauAttendu(rhizoide: Espece, _tige: Espece): Espece {
  void _tige;
  return rhizoide;
}

export const estGreffeReciproque = (rhizoide: Espece, tige: Espece): boolean => rhizoide !== tige;

export interface ExperienceHammerling {
  rhizoide: Espece;
  tige: Espece;
  prevision: Espece;
  resultat: Espece;
  /** Vrai si la prévision de l'élève est conforme au résultat. */
  juste: boolean;
}

export function realiserExperience(rhizoide: Espece, tige: Espece, prevision: Espece): ExperienceHammerling {
  const resultat = chapeauAttendu(rhizoide, tige);
  return { rhizoide, tige, prevision, resultat, juste: prevision === resultat };
}

export const MATRICE_RESULTATS: ReadonlyArray<{ rhizoide: Espece; tige: Espece; resultat: Espece; temoin: boolean }> = [
  { rhizoide: "M", tige: "M", resultat: "M", temoin: true },
  { rhizoide: "M", tige: "C", resultat: "M", temoin: false },
  { rhizoide: "C", tige: "M", resultat: "C", temoin: false },
  { rhizoide: "C", tige: "C", resultat: "C", temoin: true },
];

/** Les deux greffes réciproques entre espèces différentes (M/C et C/M) ont-elles toutes deux été réalisées ? */
export function greffesReciproquesFaites(exps: readonly ExperienceHammerling[]): boolean {
  return exps.some((e) => e.rhizoide === "M" && e.tige === "C") && exps.some((e) => e.rhizoide === "C" && e.tige === "M");
}

/** Hypothèse compatible avec l'ensemble des expériences réalisées. */
export function hypotheseCompatible(exps: readonly ExperienceHammerling[]): "H1" | "H2" | "aucune" | "indetermine" {
  if (exps.length === 0) return "indetermine";
  const h1 = exps.every((e) => e.resultat === e.rhizoide);
  const h2 = exps.every((e) => e.resultat === e.tige);
  if (h1 && h2) return "indetermine"; // témoins seulement : les deux hypothèses prévoient le même résultat
  if (h1) return "H1";
  if (h2) return "H2";
  return "aucune";
}

export const ETAPES_REGENERATION = [
  { titre: "Association", texte: "La tige énucléée et le rhizoïde nucléé sont associés." },
  { titre: "Développement progressif", texte: "L'algue se développe : un chapeau commence à se régénérer." },
  { titre: "Chapeau caractéristique à terme", texte: "Après une ou plusieurs régénérations, le chapeau caractéristique est obtenu." },
] as const;

export const NOTE_PREMIER_CHAPEAU =
  "Pour une greffe entre espèces différentes, un premier chapeau peut parfois présenter des caractéristiques intermédiaires. Le résultat représenté ici est le résultat caractéristique obtenu à terme.";

export const QUESTION_ANALYSE_FINALE: QuestionQCM = {
  id: "h0",
  enonce: "Quelle hypothèse permet d'expliquer les résultats obtenus à terme ?",
  options: ["H₁ : la forme dépend principalement de l'origine du noyau.", "H₂ : la forme dépend exclusivement de l'origine initiale du cytoplasme de la tige."],
  bonne: 0,
  explication:
    "Dans les deux greffes réciproques, la forme caractéristique finale du chapeau correspond principalement à l'origine du noyau. Le noyau contient donc une information génétique intervenant dans la détermination du caractère étudié. Le cytoplasme participe également à la réalisation de cette information.",
};

export const QUESTIONS_LOCALISATION: readonly QuestionQCM[] = [
  {
    id: "l1",
    enonce: "Où se trouve l'essentiel de l'information génétique d'une cellule humaine nucléée ?",
    options: ["Dans la membrane plasmique.", "Dans le noyau.", "Dans le milieu extérieur."],
    bonne: 1,
    explication: "L'essentiel de l'information génétique d'une cellule humaine nucléée est localisé dans le noyau, organisé en chromosomes.",
  },
  {
    id: "l2",
    enonce: "Quelle structure cellulaire humaine possède également son propre ADN ?",
    options: ["La mitochondrie.", "La membrane plasmique.", "Aucune autre structure."],
    bonne: 0,
    explication: "Les mitochondries possèdent leur propre matériel génétique constitué d'ADN.",
  },
  {
    id: "l3",
    enonce: "Dans une greffe de tige C sur un rhizoïde nucléé M, quel type de chapeau est attendu à terme ?",
    options: ["Type M.", "Type C."],
    bonne: 0,
    explication: "Le noyau, situé dans le rhizoïde, provient de l'espèce M : le chapeau caractéristique obtenu à terme est de type M.",
  },
  {
    id: "l4",
    enonce: "Les expériences de Hämmerling montrent-elles que le cytoplasme ne joue aucun rôle ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: "Le cytoplasme contient des substances qui participent à la réalisation de l'information génétique.",
  },
  {
    id: "l5",
    enonce: "Tous les types de cellules humaines possèdent-ils nécessairement un noyau ?",
    options: ["Oui.", "Non."],
    bonne: 1,
    explication: "Certaines cellules humaines matures n'ont pas de noyau.",
    precision: "Exemple : le globule rouge humain mature.",
  },
];

// ─── Présentation des quatre simulations (accueil) ───────────────────────────────────────────────────────────────────

export interface FicheSimulation {
  id: SimulationGenetique;
  titreCourt: string;
  titre: string;
  description: string;
  duree: string;
  miniature: string;
  alt: string;
}

const IMG = "/images/svt/terminale-d/notion-information-genetique/";
export const FICHES_SIMULATIONS: readonly FicheSimulation[] = [
  {
    id: "transmission",
    titreCourt: "Hérédité",
    titre: "Construis le patrimoine génétique d'un enfant",
    description: "Choisis les versions transmises par le père et la mère, puis observe la cellule-œuf.",
    duree: "5 minutes",
    miniature: `${IMG}cours/32-transmission-genetique-humaine.svg`,
    alt: "Schéma de la transmission de l'information génétique des parents à l'enfant",
  },
  {
    id: "clone",
    titreCourt: "Clone cellulaire",
    titre: "Observe la formation d'un clone cellulaire",
    description: "Fais se diviser une cellule humaine et observe la conservation de son information génétique.",
    duree: "5 minutes",
    miniature: `${IMG}cours/35-clone-cellules-humaines.svg`,
    alt: "Schéma de la formation d'un clone de cellules humaines",
  },
  {
    id: "jumeaux",
    titreCourt: "Jumeaux",
    titre: "Pourquoi les vrais jumeaux se ressemblent-ils autant ?",
    description: "Compare l'origine des vrais et des faux jumeaux, puis l'influence de l'environnement.",
    duree: "7 minutes",
    miniature: `${IMG}cours/34-jumeaux-monozygotes-dizygotes.svg`,
    alt: "Schéma comparant les jumeaux monozygotes et dizygotes",
  },
  {
    id: "localisation",
    titreCourt: "Localisation",
    titre: "À la recherche de l'information génétique",
    description: "Explore une cellule humaine, puis réalise virtuellement les greffes de Hämmerling.",
    duree: "10 minutes",
    miniature: `${IMG}cours/26-cellule-noyau-chromosome-adn.svg`,
    alt: "Schéma d'une cellule avec son noyau, ses chromosomes et l'ADN",
  },
];
