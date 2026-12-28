/** Exp 11 — Produit ionique de l'eau : état, bornes et calculs (fonctions pures). */
import { C_MAX, type Temperature } from "@/lib/solutionsChimie/donnees";
import { Ke, natureConcentrations, pH, pKe, type Nature } from "@/lib/solutionsChimie/chimie";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface E11 {
  T: Temperature;
  /** Ion dont la concentration est réglée ; l'autre se déduit de Ke. */
  cible: "H" | "OH";
  /** log10 de la concentration de l'ion réglé (mol·L⁻¹). */
  x: number;
  /** Texte de la saisie libre. */
  brut: string;
}
export const DEFAUT_11: E11 = { T: 25, cible: "H", x: -7, brut: "" };

/** Bornes de log10 de l'ion réglé : les deux concentrations restent comprises entre Ke / C_MAX et C_MAX (jamais nulles). */
export const bornesX = (T: number) => ({ min: Math.log10(Ke(T) / C_MAX), max: Math.log10(C_MAX) });
/** Bornes arrondies sur la grille 0,05 du curseur. */
export const bornesCurseur = (T: number) => {
  const b = bornesX(T);
  return { min: Math.ceil(b.min * 20) / 20, max: Math.floor(b.max * 20) / 20 };
};

export interface Etat11 { x: number; h: number; oh: number; nature: Nature; ph: number; produit: number }
export function etat11(e: E11): Etat11 {
  const b = bornesX(e.T);
  const x = borner(e.x, b.min, b.max, -7);
  const c = 10 ** x;
  const h = e.cible === "H" ? c : Ke(e.T) / c;
  const oh = e.cible === "H" ? Ke(e.T) / c : c;
  return { x, h, oh, nature: natureConcentrations(h, oh), ph: pH(h), produit: h * oh };
}
/** Exposants (log10) des deux concentrations, pour dessiner les barres. */
export const exposants = (e: E11) => {
  const s = etat11(e);
  return { h: Math.log10(s.h), oh: Math.log10(s.oh), somme: -pKe(e.T) };
};
export const nomNature = (n: Nature) => (n === "acide" ? "acide" : n === "basique" ? "basique" : "neutre");
export const moins = (s: string) => s.replace(/-/g, "−");
