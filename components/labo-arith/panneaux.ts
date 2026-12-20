import type { ComponentType } from "react";

import type { IdExperience } from "@/lib/laboArith";
import ExpDroite from "./ExpDroite";
import ExpMultiples from "./ExpMultiples";
import ExpDiviseurs from "./ExpDiviseurs";
import ExpSousGroupes from "./ExpSousGroupes";
import ExpDivision from "./ExpDivision";
import ExpBinaire from "./ExpBinaire";
import ExpAddBin from "./ExpAddBin";
import ExpHorloge from "./ExpHorloge";
import ExpCongruences from "./ExpCongruences";
import ExpClasses from "./ExpClasses";
import ExpCycles from "./ExpCycles";
import ExpTables from "./ExpTables";

import ExpEuclide from "./ExpEuclide";
import ExpFacteurs from "./ExpFacteurs";
import ExpSynchro from "./ExpSynchro";
import ExpBezout from "./ExpBezout";
import ExpGauss from "./ExpGauss";
import ExpDiophante from "./ExpDiophante";
import ExpInverses from "./ExpInverses";
import ExpEquationsMod from "./ExpEquationsMod";
import ExpSystemesMod from "./ExpSystemesMod";
import ExpAffine from "./ExpAffine";
import ExpChinois from "./ExpChinois";

/** Registre : identifiant d'expérience vers son panneau (export par défaut de components/labo-arith/Exp<Nom>.tsx). */
export const PANNEAUX: Record<IdExperience, ComponentType<{ exemple?: string }>> = {
  droite: ExpDroite,
  multiples: ExpMultiples,
  diviseurs: ExpDiviseurs,
  sousgroupes: ExpSousGroupes,
  division: ExpDivision,
  binaire: ExpBinaire,
  addbin: ExpAddBin,
  horloge: ExpHorloge,
  congruences: ExpCongruences,
  classes: ExpClasses,
  cycles: ExpCycles,
  tables: ExpTables,
  euclide: ExpEuclide,
  facteurs: ExpFacteurs,
  synchro: ExpSynchro,
  bezout: ExpBezout,
  gauss: ExpGauss,
  diophante: ExpDiophante,
  inverses: ExpInverses,
  equationsmod: ExpEquationsMod,
  systemesmod: ExpSystemesMod,
  affine: ExpAffine,
  chinois: ExpChinois,
};
