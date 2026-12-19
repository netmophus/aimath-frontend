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
};
