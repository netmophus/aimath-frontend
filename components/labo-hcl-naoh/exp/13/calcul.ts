/** Expérience 13 : état et calculs purs de la dilution au laboratoire virtuel (testables sans interface). */
import { fr, phProgramme, positionDomaine, type Soluté } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";

/** Verrerie du laboratoire virtuel (volumes nominaux en mL). */
export const PIPETTES = [1, 2, 5, 10, 20, 25, 50] as const;
export const FIOLES = [50, 100, 200, 250, 500, 1000] as const;
export const FACTEURS = [2, 4, 5, 10, 20, 25, 50, 100] as const;

export interface E13 {
  sol: Soluté;
  /** Concentration de la solution mère, texte saisi (virgule ou notation scientifique acceptées). */
  C1txt: string;
  /** Facteur de dilution visé. */
  F: number;
  /** Volume de solution fille souhaité (mL). */
  V2: number;
  /** Pipette jaugée choisie (mL), 0 si aucune. */
  pip: number;
  /** Fiole jaugée choisie (mL), 0 si aucune. */
  fiole: number;
  /** Le contenu de la pipette a été transféré dans la fiole. */
  transfere: boolean;
  /** Volume d'eau distillée ajouté dans la fiole (mL). */
  eau: number;
}
export const DEFAUT: E13 = { sol: "HCl", C1txt: "0,1", F: 10, V2: 100, pip: 0, fiole: 0, transfere: false, eau: 0 };

export type Niveau13 = "vide" | "sous" | "trait" | "dessus";
export interface Calcul13 {
  /** Message d'erreur de saisie (français) ; les autres champs ne sont alors pas fiables. */
  erreur: string | null;
  C1: number;
  C2vise: number;
  /** Volume à prélever V1 = V2/F (mL). */
  V1: number;
  /** Une pipette jaugée du laboratoire a exactement ce volume. */
  pipetteExiste: boolean;
  pipetteOk: boolean;
  fioleOk: boolean;
  /** Volume réel de liquide dans la fiole (mL), somme de l'eau et du volume transféré. */
  Vfinal: number;
  niveau: Niveau13;
  /** Concentration réellement obtenue ; null tant que la dilution n'est pas réalisée. */
  C2reel: number | null;
  Freel: number | null;
  /** Écart relatif entre C₂ obtenue et C₂ visée. */
  ecart: number | null;
  pH1: number;
  pH2vise: number;
  pH2reel: number | null;
  horsDomaine: boolean;
}

/** Tolérance de lecture du trait de jauge (mL) : en dessous, le ménisque est considéré sur le trait. */
export const TOL_TRAIT = 0.05;

export function calcul13(e: E13): Calcul13 {
  const vide: Calcul13 = { erreur: null, C1: 0, C2vise: 0, V1: 0, pipetteExiste: false, pipetteOk: false, fioleOk: false, Vfinal: 0, niveau: "vide", C2reel: null, Freel: null, ecart: null, pH1: 0, pH2vise: 0, pH2reel: null, horsDomaine: false };
  const l = lireNombre(e.C1txt, { strictementPositif: true, nom: "La concentration de la solution mère" });
  if (!l.ok) return { ...vide, erreur: l.raison };
  if (!Number.isFinite(e.F) || e.F < 1) return { ...vide, erreur: "Le facteur de dilution doit être supérieur ou égal à 1." };
  if (!Number.isFinite(e.V2) || e.V2 <= 0) return { ...vide, erreur: "Le volume de solution fille doit être strictement positif." };
  const C1 = l.valeur;
  const C2vise = C1 / e.F;
  const V1 = e.V2 / e.F;
  const pip = Number.isFinite(e.pip) && e.pip > 0 ? e.pip : 0;
  const fiole = Number.isFinite(e.fiole) && e.fiole > 0 ? e.fiole : 0;
  const eau = Number.isFinite(e.eau) && e.eau > 0 ? e.eau : 0;
  const transfere = e.transfere && pip > 0;
  const Vfinal = eau + (transfere ? pip : 0);
  const niveau: Niveau13 = Vfinal <= 0 ? "vide" : fiole === 0 ? "sous" : Math.abs(Vfinal - fiole) <= TOL_TRAIT ? "trait" : Vfinal < fiole ? "sous" : "dessus";
  const faite = transfere && fiole > 0 && Vfinal > 0;
  const C2reel = faite ? (C1 * pip) / Vfinal : null;
  const horsDomaine = positionDomaine(C2vise) !== "dans" || positionDomaine(C1) !== "dans";
  return {
    erreur: null,
    C1,
    C2vise,
    V1,
    pipetteExiste: (PIPETTES as readonly number[]).some((p) => Math.abs(p - V1) < 1e-9),
    pipetteOk: pip > 0 && Math.abs(pip - V1) < 1e-9,
    fioleOk: fiole > 0 && fiole === e.V2,
    Vfinal,
    niveau,
    C2reel,
    Freel: faite ? Vfinal / pip : null,
    ecart: C2reel === null ? null : C2reel / C2vise - 1,
    pH1: phProgramme(e.sol, C1),
    pH2vise: phProgramme(e.sol, C2vise),
    pH2reel: C2reel === null ? null : phProgramme(e.sol, C2reel),
    horsDomaine,
  };
}

/** Pourcentage signé à la française (« +2,5 % »). */
export const pct = (x: number): string => `${x >= 0 ? "+" : "−"}${fr(Math.abs(x) * 100, 1)} %`;
export const LIBELLE_NIVEAU: Record<Niveau13, string> = {
  vide: "fiole encore vide",
  sous: "niveau en dessous du trait de jauge",
  trait: "ménisque sur le trait de jauge",
  dessus: "niveau au-dessus du trait de jauge",
};
