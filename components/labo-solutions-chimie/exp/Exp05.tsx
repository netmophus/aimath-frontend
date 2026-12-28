/** Expérience 5 : ionisation du chlorure d'hydrogène dans l'eau. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_5, ETAPES_5, GUIDEES_5 } from "./05/contenu";
import { Controles, DEFAUT_E5, Scene, type E5 } from "./05/Scene";

const def: ExperienceDef<E5> = {
  num: 5,
  famille: "eau",
  titre: "Ionisation du chlorure d'hydrogène",
  objectifs: [2],
  resume: "Suis en cinq phases la transformation de $\\mathrm{HCl}$ au contact de l'eau : des ions $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ se forment.",
  hypotheses: [
    "Ionisation complète, sans réaction secondaire significative.",
    "Les ions n'existent pas dans $\\mathrm{HCl}$ avant l'eau : ils se forment, contrairement à $\\mathrm{NaCl}$ où ils existent déjà.",
  ],
  avertissement: "Simulation sur écran : le chlorure d'hydrogène gazeux est dangereux et ne se manipule pas en dehors d'un laboratoire encadré. Schéma d'une seule molécule, sans échelle.",
  defaut: DEFAUT_E5,
  Scene,
  Controles,
  etapes: ETAPES_5,
  guidees: GUIDEES_5,
  defis: DEFIS_5,
};
export default def;
