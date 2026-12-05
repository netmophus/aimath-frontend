/** Constituants des nucléotides : sucre, base azotée, phosphate. Combinaisons du modèle scolaire (ADN : désoxyribose + A/T/G/C ; ARN : ribose + A/U/G/C). */
export type Sucre = "desoxyribose" | "ribose";
export type BaseN = "A" | "T" | "G" | "C" | "U";

export const SUCRES: readonly Sucre[] = ["desoxyribose", "ribose"];
export const BASES_N: readonly BaseN[] = ["A", "T", "G", "C", "U"];
export const NOM_SUCRE: Readonly<Record<Sucre, string>> = { desoxyribose: "Désoxyribose", ribose: "Ribose" };
export const NOM_BASE: Readonly<Record<BaseN, string>> = { A: "adénine", T: "thymine", G: "guanine", C: "cytosine", U: "uracile" };
export const FORMULE_SUCRE: Readonly<Record<Sucre, { c: number; h: number; o: number }>> = { desoxyribose: { c: 5, h: 10, o: 4 }, ribose: { c: 5, h: 10, o: 5 } };

export const BASES_ADN: readonly BaseN[] = ["A", "T", "G", "C"];
export const BASES_ARN: readonly BaseN[] = ["A", "U", "G", "C"];

export interface Construction {
  sucre: Sucre | null;
  base: BaseN | null;
  phosphate: boolean;
}

export const CONSTRUCTION_VIDE: Construction = { sucre: null, base: null, phosphate: false };

export type Categorie =
  | "vide"
  | "incomplet"
  | "nucleoside"
  | "nucleotide-adn"
  | "nucleotide-arn"
  | "combinaison-inhabituelle";

export interface Classement {
  categorie: Categorie;
  /** Terme principal (ex. « Nucléoside », « Nucléotide de l'ADN »), vide si la construction est incomplète. */
  titre: string;
  /** Précision (désoxyribonucléoside, nom pédagogique du nucléotide, constituant manquant…). */
  detail: string;
}

export const MESSAGE_INHABITUEL = "Cette combinaison ne correspond pas aux nucléotides habituels attendus dans le modèle scolaire sélectionné.";

export function nomNucleotide(base: BaseN): string {
  return `Nucléotide à ${NOM_BASE[base]}`;
}

/** Classe une construction sans jamais la présenter comme « chimiquement impossible ». */
export function classer(c: Construction): Classement {
  const { sucre, base, phosphate } = c;
  if (!sucre && !base && !phosphate) return { categorie: "vide", titre: "", detail: "Aucun constituant sélectionné." };
  if (sucre && base && !phosphate) {
    const adn = sucre === "desoxyribose" && BASES_ADN.includes(base);
    const arn = sucre === "ribose" && BASES_ARN.includes(base);
    const detail = adn ? "Désoxyribonucléoside" : arn ? "Ribonucléoside" : MESSAGE_INHABITUEL;
    return { categorie: "nucleoside", titre: "Nucléoside", detail };
  }
  if (sucre && base && phosphate) {
    if (sucre === "desoxyribose" && BASES_ADN.includes(base)) return { categorie: "nucleotide-adn", titre: "Nucléotide de l'ADN", detail: nomNucleotide(base) };
    if (sucre === "ribose" && BASES_ARN.includes(base)) return { categorie: "nucleotide-arn", titre: "Nucléotide de l'ARN", detail: nomNucleotide(base) };
    return { categorie: "combinaison-inhabituelle", titre: "Combinaison inhabituelle", detail: MESSAGE_INHABITUEL };
  }
  const manquants: string[] = [];
  if (!sucre) manquants.push("un sucre");
  if (!base) manquants.push("une base azotée");
  if (!phosphate) manquants.push("un groupement phosphate");
  return { categorie: "incomplet", titre: "", detail: `Construction incomplète : il manque ${manquants.join(" et ")}.` };
}

/** Un seul sucre et une seule base à la fois : sélectionner un autre constituant remplace le précédent, re-cliquer le retire. */
export function basculerSucre(c: Construction, s: Sucre): Construction {
  return { ...c, sucre: c.sucre === s ? null : s };
}
export function basculerBase(c: Construction, b: BaseN): Construction {
  return { ...c, base: c.base === b ? null : b };
}
export function basculerPhosphate(c: Construction): Construction {
  return { ...c, phosphate: !c.phosphate };
}

export type IdDefi = 1 | 2 | 3 | 4;

export interface Defi {
  id: IdDefi;
  enonce: string;
  attendu: Construction;
  indice: string;
  succes: string;
}

export const DEFIS: readonly Defi[] = [
  {
    id: 1,
    enonce: "Construis un nucléoside à partir du désoxyribose et de l'adénine.",
    attendu: { sucre: "desoxyribose", base: "A", phosphate: false },
    indice: "Un nucléoside associe un sucre et une base azotée, sans groupement phosphate.",
    succes: "Désoxyribose + adénine, sans phosphate : c'est un nucléoside (un désoxyribonucléoside).",
  },
  {
    id: 2,
    enonce: "Transforme cette construction en nucléotide en ajoutant le constituant manquant.",
    attendu: { sucre: "desoxyribose", base: "A", phosphate: true },
    indice: "Un nucléotide possède trois constituants : il manque celui qui n'est pas encore présent.",
    succes: "Avec le groupement phosphate, la construction devient un nucléotide à adénine de l'ADN.",
  },
  {
    id: 3,
    enonce: "Construis un nucléotide à cytosine de l'ADN.",
    attendu: { sucre: "desoxyribose", base: "C", phosphate: true },
    indice: "Pour l'ADN, le sucre est le désoxyribose ; les trois constituants sont nécessaires.",
    succes: "Désoxyribose, cytosine et phosphate : nucléotide à cytosine de l'ADN.",
  },
  {
    id: 4,
    enonce: "Construis un nucléotide à uracile de l'ARN.",
    attendu: { sucre: "ribose", base: "U", phosphate: true },
    indice: "Pour l'ARN, le sucre est le ribose ; l'uracile remplace la thymine.",
    succes: "Ribose, uracile et phosphate : nucléotide à uracile de l'ARN.",
  },
];

export function verifierDefi(id: IdDefi, c: Construction): boolean {
  const d = DEFIS.find((x) => x.id === id);
  if (!d) throw new RangeError(`Défi inconnu : ${id}`);
  return d.attendu.sucre === c.sucre && d.attendu.base === c.base && d.attendu.phosphate === c.phosphate;
}

/** Comparaison des sucres (position 2′). */
export const COMPARAISON_SUCRES = [
  { sucre: "ribose" as const, formule: "C₅H₁₀O₅", position2: "groupement OH", atomesO: 5 },
  { sucre: "desoxyribose" as const, formule: "C₅H₁₀O₄", position2: "hydrogène à la place du groupement OH", atomesO: 4 },
] as const;
