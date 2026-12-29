/** Expérience 3 : dissolution de l'hydroxyde de sodium solide dans l'eau (dissolution ionique). */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_3, ETAPES_3, EXEMPLES_3, GUIDEES_3 } from "./03/contenu";
import { Controles, DEFAUT_E3, Scene, type E3 } from "./03/Scene";

const def: ExperienceDef<E3> = {
  num: 3,
  famille: "acides",
  titre: "Dissolution de l'hydroxyde de sodium",
  objectifs: [2],
  resume: "Suis la dissolution du solide ionique $\\mathrm{NaOH}$ : le réseau d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ se sépare et ses ions se dispersent dans l'eau.",
  hypotheses: [
    "Dissolution complète du solide ; l'équation conserve les éléments et la charge électrique.",
    "Les ions existent déjà dans le solide : l'eau les sépare, elle ne les crée pas, contrairement à l'ionisation de $\\mathrm{HCl}$.",
    "Le solide n'est pas formé de molécules $\\mathrm{NaOH}$ isolées.",
  ],
  avertissement:
    "Représentation schématique en deux dimensions : le nombre d'ions dessinés n'est pas le nombre réel, les distances et les tailles ne sont pas à l'échelle. Laboratoire virtuel : l'hydroxyde de sodium est corrosif et ne se manipule pas en dehors d'un laboratoire encadré par l'enseignant.",
  defaut: DEFAUT_E3,
  Scene,
  Controles,
  etapes: ETAPES_3,
  guidees: GUIDEES_3,
  defis: DEFIS_3,
  exemples: EXEMPLES_3,
};
export default def;
