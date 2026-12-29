"use client";

import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFAUT_SOLUTE, type ESolute } from "../08/calcul";
import { ControlesSolute, SceneSolute } from "../08/SceneSolute";

export type E9 = ESolute;
export const DEFAUT_E9: E9 = DEFAUT_SOLUTE;

export const Scene: ExperienceDef<E9>["Scene"] = ({ e, mode }) => <SceneSolute s="NaOH" e={e} mode={mode} />;
export const Controles: ExperienceDef<E9>["Controles"] = ({ e, set, interactif, mode }) => <ControlesSolute s="NaOH" e={e} set={set} interactif={interactif} mode={mode} />;
