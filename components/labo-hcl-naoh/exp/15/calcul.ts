/** Expérience 15 : calculs purs d'une chaîne de dilutions successives. */
import { ErreurLabo, chaineDilutions, positionDomaine, type LigneChaine, type Soluté } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";

/** Verrerie du laboratoire virtuel (volumes nominaux en mL). */
export const PIPETTES15 = [1, 2, 5, 10, 20, 25] as const;
export const FIOLES15 = [10, 25, 50, 100, 200, 250, 500, 1000] as const;
export const MAX_ETAPES = 6;

export interface Etape15 { V1: number; V2: number }
export interface E15 {
  sol: Soluté;
  /** Concentration de la solution initiale, texte saisi. */
  C0txt: string;
  etapes: Etape15[];
}
export const DEFAUT: E15 = { sol: "HCl", C0txt: "0,1", etapes: [{ V1: 10, V2: 100 }, { V1: 10, V2: 100 }] };

export interface Calcul15 {
  erreur: string | null;
  C0: number;
  pH0: number;
  lignes: LigneChaine[];
  Ftotal: number;
  Cfinale: number;
  pHfinal: number;
  /** Au moins une solution sort du domaine du programme (10⁻⁶ à 10⁻¹ mol·L⁻¹). */
  horsDomaine: boolean;
  /** Dilution directe équivalente : fiole de 1 000 mL, volume à prélever en mL. */
  directe: { V2: number; V1: number; pipetteExiste: boolean; tropPetit: boolean };
  /** Étapes sans dilution réelle (F = 1). */
  sansDilution: number[];
}

const vide: Calcul15 = { erreur: null, C0: 0, pH0: 0, lignes: [], Ftotal: 1, Cfinale: 0, pHfinal: 0, horsDomaine: false, directe: { V2: 1000, V1: 0, pipetteExiste: false, tropPetit: false }, sansDilution: [] };

export function calcul15(e: E15): Calcul15 {
  const l = lireNombre(e.C0txt, { strictementPositif: true, nom: "La concentration initiale" });
  if (!l.ok) return { ...vide, erreur: l.raison };
  if (!Array.isArray(e.etapes) || e.etapes.length === 0) return { ...vide, erreur: "Ajoute au moins une dilution." };
  if (e.etapes.length > MAX_ETAPES) return { ...vide, erreur: `Une chaîne contient au plus ${MAX_ETAPES} dilutions.` };
  for (const [i, s] of e.etapes.entries()) {
    if (!Number.isFinite(s.V1) || !Number.isFinite(s.V2) || s.V1 <= 0 || s.V2 <= 0) return { ...vide, erreur: `Étape ${i + 1} : les volumes doivent être strictement positifs.` };
    if (s.V2 < s.V1) return { ...vide, erreur: `Étape ${i + 1} : le volume final ne peut pas être inférieur au volume prélevé.` };
  }
  let lignes: LigneChaine[];
  try {
    lignes = chaineDilutions(e.sol, l.valeur, e.etapes);
  } catch (err) {
    return { ...vide, erreur: err instanceof ErreurLabo ? err.message : "Calcul impossible avec ces données." };
  }
  const fin = lignes[lignes.length - 1];
  const V1d = 1000 / fin.Ftotal;
  const pH0 = e.sol === "HCl" ? -Math.log10(l.valeur) : 14 + Math.log10(l.valeur);
  return {
    erreur: null,
    C0: l.valeur,
    pH0,
    lignes,
    Ftotal: fin.Ftotal,
    Cfinale: fin.Cfin,
    pHfinal: fin.pH,
    horsDomaine: positionDomaine(l.valeur) !== "dans" || lignes.some((x) => x.horsDomaine),
    directe: { V2: 1000, V1: V1d, pipetteExiste: (PIPETTES15 as readonly number[]).some((p) => Math.abs(p - V1d) < 1e-9), tropPetit: V1d < 1 },
    sansDilution: lignes.filter((x) => x.F === 1).map((x) => x.rang),
  };
}

/** Ramène une étape à des volumes de verrerie cohérents (V₂ parmi les fioles, V₁ parmi les pipettes strictement plus petites que V₂). */
export function corrigerEtape(s: Etape15): Etape15 {
  const V2 = (FIOLES15 as readonly number[]).includes(s.V2) ? s.V2 : 100;
  const permises = PIPETTES15.filter((p) => p < V2);
  const V1 = permises.includes(s.V1 as never) ? s.V1 : permises[permises.length - 1];
  return { V1, V2 };
}
