import { lazy, type ComponentType, type LazyExoticComponent } from "react";

import type { IdExperience } from "@/lib/laboArith";

type Panneau = ComponentType<{ exemple?: string }>;

/**
 * Registre UNIQUE des expériences : identifiant vers le chargeur du panneau (export par défaut de components/labo-arith/Exp<Nom>.tsx).
 * Chaque expérience est un morceau de code séparé, téléchargé seulement quand l'élève l'ouvre (ouverture de la leçon non ralentie).
 */
export const CHARGEURS: Record<IdExperience, () => Promise<{ default: Panneau }>> = {
  droite: () => import("./ExpDroite"),
  multiples: () => import("./ExpMultiples"),
  diviseurs: () => import("./ExpDiviseurs"),
  sousgroupes: () => import("./ExpSousGroupes"),
  division: () => import("./ExpDivision"),
  binaire: () => import("./ExpBinaire"),
  addbin: () => import("./ExpAddBin"),
  horloge: () => import("./ExpHorloge"),
  congruences: () => import("./ExpCongruences"),
  classes: () => import("./ExpClasses"),
  cycles: () => import("./ExpCycles"),
  tables: () => import("./ExpTables"),
  euclide: () => import("./ExpEuclide"),
  facteurs: () => import("./ExpFacteurs"),
  synchro: () => import("./ExpSynchro"),
  bezout: () => import("./ExpBezout"),
  gauss: () => import("./ExpGauss"),
  diophante: () => import("./ExpDiophante"),
  inverses: () => import("./ExpInverses"),
  equationsmod: () => import("./ExpEquationsMod"),
  systemesmod: () => import("./ExpSystemesMod"),
  affine: () => import("./ExpAffine"),
  chinois: () => import("./ExpChinois"),
  divcommuns: () => import("./ExpDivCommuns"),
  lots: () => import("./ExpLots"),
  coprimes: () => import("./ExpCoprimes"),
  optim: () => import("./ExpOptim"),
  irrigation: () => import("./ExpIrrigation"),
  comparateur: () => import("./ExpComparateur"),
  nprect: () => import("./ExpNpRect"),
  npcrible: () => import("./ExpNpCrible"),
  npprimal: () => import("./ExpNpPrimal"),
  nprepart: () => import("./ExpNpRepart"),
  nparbres: () => import("./ExpNpArbres"),
  npdivs: () => import("./ExpNpDivs"),
  npdiviseurs: () => import("./ExpNpDiviseurs"),
  npparfaits: () => import("./ExpNpParfaits"),
  npeuclide: () => import("./ExpNpEuclide"),
  nppgcd: () => import("./ExpNpPgcd"),
  npinfini: () => import("./ExpNpInfini"),
  nptables: () => import("./ExpNpTables"),
  npcongr: () => import("./ExpNpCongr"),
  npfermat: () => import("./ExpNpFermat"),
  nprsa: () => import("./ExpNpRsa"),
};

/** Composants paresseux, créés une seule fois au chargement du module (jamais pendant un rendu). */
export const PANNEAUX_PARESSEUX = Object.fromEntries(
  (Object.keys(CHARGEURS) as IdExperience[]).map((id) => [id, lazy(CHARGEURS[id])]),
) as Record<IdExperience, LazyExoticComponent<Panneau>>;
