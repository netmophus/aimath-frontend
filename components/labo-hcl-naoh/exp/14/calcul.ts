/** Expérience 14 : calculs purs de la préparation d'une solution de soude par pesée. */
import { fr, M_NAOH, phProgramme, positionDomaine } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";

export const FIOLES14 = [50, 100, 250, 500, 1000] as const;
/** Résolution de la balance virtuelle (g). */
export const RESOLUTION = 0.01;

export interface E14 {
  /** Concentration souhaitée (texte saisi). */
  Ctxt: string;
  /** Volume final de la fiole jaugée (mL). */
  V: number;
  /** Masse lue sur la balance (texte saisi, en g). */
  mtxt: string;
  /** Le solide a été dissous puis le volume complété jusqu'au trait de jauge. */
  dissous: boolean;
}
export const DEFAUT: E14 = { Ctxt: "0,1", V: 250, mtxt: "0", dissous: false };

export interface Calcul14 {
  erreur: string | null;
  erreurMasse: string | null;
  C: number;
  /** Volume en litres. */
  VL: number;
  /** Quantité de matière n = C·V (mol). */
  n: number;
  /** Masse théorique m = n·M (g). */
  mTheo: number;
  /** Masse lue (g), arrondie à la résolution de la balance. */
  mLue: number;
  /** Concentration réellement obtenue C' = m/(M·V) ; null si rien n'est pesé. */
  CReel: number | null;
  ecart: number | null;
  /** |m lue − m théorique| ≤ demi-résolution de la balance (meilleure lecture possible). */
  pesee: "vide" | "conforme" | "insuffisante" | "excessive";
  pHTheo: number;
  pHReel: number | null;
  horsDomaine: boolean;
}

export function calcul14(e: E14): Calcul14 {
  const base: Calcul14 = { erreur: null, erreurMasse: null, C: 0, VL: 0, n: 0, mTheo: 0, mLue: 0, CReel: null, ecart: null, pesee: "vide", pHTheo: 0, pHReel: null, horsDomaine: false };
  const l = lireNombre(e.Ctxt, { strictementPositif: true, nom: "La concentration souhaitée" });
  if (!l.ok) return { ...base, erreur: l.raison };
  if (!Number.isFinite(e.V) || e.V <= 0) return { ...base, erreur: "Le volume final doit être strictement positif." };
  const C = l.valeur;
  const VL = e.V / 1000;
  const n = C * VL;
  const mTheo = n * M_NAOH;
  const lm = lireNombre(e.mtxt, { min: 0, nom: "La masse" });
  const out: Calcul14 = { ...base, C, VL, n, mTheo, pHTheo: phProgramme("NaOH", C), horsDomaine: positionDomaine(C) !== "dans" };
  if (!lm.ok) return { ...out, erreurMasse: lm.raison };
  const mLue = Math.round(lm.valeur / RESOLUTION) * RESOLUTION;
  out.mLue = mLue;
  if (mLue <= 0) return out;
  const CReel = mLue / M_NAOH / VL;
  out.CReel = CReel;
  out.ecart = CReel / C - 1;
  out.pHReel = phProgramme("NaOH", CReel);
  out.pesee = Math.abs(mLue - mTheo) <= RESOLUTION / 2 + 1e-9 ? "conforme" : mLue < mTheo ? "insuffisante" : "excessive";
  return out;
}

/** Texte de masse pour la balance (virgule, deux décimales). */
export const texteMasse = (m: number): string => (Number.isFinite(m) ? m.toFixed(2).replace(".", ",") : "0,00");
export const pct14 = (x: number): string => `${x >= 0 ? "+" : "−"}${fr(Math.abs(x) * 100, 1)} %`;
