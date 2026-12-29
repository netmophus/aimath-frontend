/**
 * Exp 17 — machine à états du TP virtuel du pH-mètre (module pur : aucune dépendance React, entièrement testable).
 *
 * Le TP suit neuf étapes dans l'ordre : préparer, étalonner, rincer, éponger, plonger, attendre, lire, rincer entre
 * deux mesures, reporter. La machine accepte aussi les gestes faits dans le désordre : c'est ce qui produit les
 * erreurs simulées (étalonnage oublié, étalon inadapté, électrode mal rincée, lecture trop rapide, température
 * non renseignée), avec leurs conséquences chiffrées sur la valeur affichée. Toutes les mesures sont simulées.
 */

// --- Données du TP ---------------------------------------------------------------------------------------------------

import { phProgramme, sci, type Soluté } from "@/lib/hclNaoh/moteur";

export type RefId = "ref4" | "ref9" | "robinet";
export interface Flacon {
  id: RefId;
  nom: string;
  court: string;
  /** pH de la solution de référence (ou valeur de l'eau du robinet, qui n'est PAS une référence). */
  pH: number;
  reference: boolean;
}
export const FLACONS: Record<RefId, Flacon> = {
  ref4: { id: "ref4", nom: "Étalon pH 4,01", court: "pH 4,01", pH: 4.01, reference: true },
  ref9: { id: "ref9", nom: "Étalon pH 9,18", court: "pH 9,18", pH: 9.18, reference: true },
  robinet: { id: "robinet", nom: "Eau du robinet", court: "Robinet", pH: 7.6, reference: false },
};
export const FLACONS_IDS: RefId[] = ["ref4", "ref9", "robinet"];

export interface Echantillon {
  id: string;
  nom: string;
  court: string;
  /** Soluté et concentration connue (mol·L⁻¹). */
  soluté: Soluté;
  C: number;
  /** pH « vrai » simulé de l'échantillon : relation du programme à la température de l'échantillon. */
  pH: number;
  /** Température de l'échantillon en °C (celle du thermomètre) : 0, 25 ou 60 pour NaOH (valeurs de pKe du programme), libre pour HCl. */
  T: number;
}
const creerEch = (id: string, soluté: Soluté, C: number, T: number, court: string): Echantillon => ({
  id,
  nom: `${soluté === "HCl" ? "Acide chlorhydrique" : "Soude"} à ${sci(C)} mol·L⁻¹ (${T} °C)`,
  court,
  soluté,
  C,
  pH: phProgramme(soluté, C, soluté === "NaOH" ? T : 25),
  T,
});
export const ECHANTILLONS: Echantillon[] = [
  creerEch("hcl4", "HCl", 1e-4, 40, "HCl 10⁻⁴"),
  creerEch("hcl5", "HCl", 1e-5, 12, "HCl 10⁻⁵"),
  creerEch("naoh25", "NaOH", 1e-5, 25, "NaOH 25 °C"),
  creerEch("naoh60", "NaOH", 1e-5, 60, "NaOH 60 °C"),
];
export const echantillonDe = (id: string): Echantillon | undefined => ECHANTILLONS.find((x) => x.id === id);

export const T_STABILISATION = 30; // secondes simulées avant un affichage stable
export const TAU_REPONSE = 10; // temps caractéristique de la dérive (s)
export const FRACTION_FILM = 0.12; // part de la solution précédente restée sur l'électrode
export const ATTENTE_MAX = 600;
/** Réglages simulés d'un appareil non étalonné et d'un étalonnage fait avec une mauvaise solution. */
export const REGLAGE_SANS_ETALONNAGE = { pente: 0.93, decalage: 0.25 };
export const REGLAGE_ETALON_FAUX = { pente: 0.95, decalage: 0.45 };
export const TOLERANCE_FIABLE = 0.05;

export interface EtapeTP {
  titre: string;
  consigne: string;
}
export const ETAPES_TP: EtapeTP[] = [
  { titre: "Préparer l'appareil", consigne: "Allume le pH-mètre, vérifie que l'électrode est propre et que les flacons sont prêts." },
  { titre: "Étalonner avec deux solutions de référence", consigne: "Choisis deux solutions de référence (valables à 25 °C) qui encadrent les pH à mesurer, puis lance l'étalonnage ; rince l'électrode entre les deux étalons." },
  { titre: "Rincer l'électrode", consigne: "Rince l'électrode à l'eau distillée avec la pissette, au-dessus d'un récipient." },
  { titre: "Éponger l'électrode sans frotter", consigne: "Retire l'excès d'eau en la touchant avec du papier absorbant, sans frotter." },
  { titre: "Plonger l'électrode dans l'échantillon", consigne: "Choisis l'échantillon et plonge l'électrode dans le bécher." },
  { titre: "Attendre la stabilisation de l'affichage", consigne: "Règle la température lue sur le thermomètre, puis attends que la valeur ne bouge plus (environ 30 s simulées)." },
  { titre: "Lire le pH et la température", consigne: "Lis le pH sur l'écran, une fois l'affichage stable et la température réglée sur l'appareil." },
  { titre: "Rincer entre deux mesures", consigne: "Sors l'électrode et rince-la à l'eau distillée avant de passer à un autre échantillon." },
  { titre: "Reporter les résultats dans un tableau", consigne: "Note la mesure dans le tableau de résultats." },
];

// --- Erreurs simulées --------------------------------------------------------------------------------------------------

export type Cause = "etalonnage_oublie" | "etalonnage_faux" | "rincage" | "lecture_rapide" | "temperature" | "eau_residuelle";
export const NOMS_CAUSES: Record<Cause, string> = {
  etalonnage_oublie: "Étalonnage oublié",
  etalonnage_faux: "Mauvaise solution de référence",
  rincage: "Électrode mal rincée",
  lecture_rapide: "Lecture trop rapide",
  temperature: "Température non renseignée",
  eau_residuelle: "Électrode non épongée",
};
export const CONSEQUENCES: Record<Cause, string> = {
  etalonnage_oublie: "Sans étalonnage, l'appareil garde de vieux réglages : l'affichage est décalé (de l'ordre de 0,1 à 0,4 unité de pH ici) sans que rien ne l'indique.",
  etalonnage_faux: "Une solution qui n'est pas une solution de référence fausse l'étalonnage : toutes les mesures suivantes sont décalées de la même façon (de l'ordre de 0,3 à 0,6 unité de pH ici), même si l'affichage est stable.",
  rincage: "Un film de la solution précédente reste sur l'électrode : la valeur affichée est tirée vers le pH de cette solution, et l'échantillon est contaminé.",
  lecture_rapide: "L'électrode n'a pas atteint l'équilibre : l'affichage dérive encore. Une lecture avant environ 30 s donne une valeur entre l'ancienne et la vraie.",
  temperature: "Sans température renseignée, l'appareil suppose 25 °C. La sensibilité de l'électrode dépend de la température : l'erreur est faible près de pH 7 mais grandit quand le pH s'éloigne de 7 ou que la température s'éloigne de 25 °C.",
  eau_residuelle: "Des gouttes d'eau de rinçage restent sur l'électrode et se mêlent à l'échantillon : l'écart est petit ici, mais éponger délicatement évite des écarts plus grands avec de faibles volumes.",
};

// --- État ------------------------------------------------------------------------------------------------------------------

export interface Jalons {
  allume: boolean;
  etalonne: boolean;
  rince3: boolean;
  eponge4: boolean;
  plonge5: boolean;
  stable6: boolean;
  lu7: boolean;
  rince8: boolean;
  reporte9: boolean;
}
const JALONS_VIDES: Jalons = { allume: false, etalonne: false, rince3: false, eponge4: false, plonge5: false, stable6: false, lu7: false, rince8: false, reporte9: false };
const CLES_JALONS: Array<keyof Jalons> = ["allume", "etalonne", "rince3", "eponge4", "plonge5", "stable6", "lu7", "rince8", "reporte9"];

export interface Immersion {
  id: string;
  /** Temps écoulé depuis l'immersion (s simulées). */
  t: number;
  /** pH du film de solution précédente resté sur l'électrode à l'immersion (null si rincée). */
  film: number | null;
  /** Gouttes d'eau de rinçage à l'immersion. */
  eau: boolean;
}
export interface Lecture {
  echantillon: string;
  pH: number;
  T: number;
  stable: boolean;
  causes: Cause[];
  reference: number;
  ecart: number;
}
export interface LigneTableau extends Lecture {
  n: number;
  nom: string;
  temperatureSaisie: number | null;
  fiable: boolean;
}
export type Severite = "info" | "ok" | "alerte" | "erreur" | "refus";
export interface EntreeJournal {
  n: number;
  severite: Severite;
  texte: string;
}
export interface EtatTP {
  allume: boolean;
  etalonnage: "aucun" | "correct" | "faux";
  refs: RefId[] | null;
  /** pH du dernier liquide resté en film sur l'électrode, null si rincée. */
  film: number | null;
  eauResiduelle: boolean;
  immersion: Immersion | null;
  temperatureSaisie: number | null;
  lecture: Lecture | null;
  tableau: LigneTableau[];
  journal: EntreeJournal[];
  jalons: Jalons;
}

export const etatInitial = (): EtatTP => ({
  allume: false,
  etalonnage: "aucun",
  refs: null,
  film: null,
  eauResiduelle: false,
  immersion: null,
  temperatureSaisie: null,
  lecture: null,
  tableau: [],
  journal: [],
  jalons: { ...JALONS_VIDES },
});

export type Action =
  | { type: "allumer" }
  | { type: "etalonner"; refs: RefId[] }
  | { type: "rincer" }
  | { type: "eponger" }
  | { type: "plonger"; echantillon: string }
  | { type: "attendre"; secondes: number }
  | { type: "saisirTemperature"; valeur: number }
  | { type: "lire" }
  | { type: "reporter" }
  | { type: "reinitialiser" };

// --- Simulation de l'affichage -------------------------------------------------------------------------------------

const arrondi2 = (x: number) => Math.round(x * 100) / 100;
const nombre = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace(".", ",") : "—");

export const temperatureCorrecte = (saisie: number | null, reelle: number) => saisie !== null && Math.abs(saisie - reelle) <= 2;

/** Valeur affichée (non arrondie à l'écran), causes d'erreur et stabilité pour une immersion donnée. */
export function simulerAffichage(etat: Pick<EtatTP, "etalonnage" | "temperatureSaisie">, imm: Immersion): { valeur: number; stable: boolean; causes: Cause[] } {
  const ech = echantillonDe(imm.id);
  if (!ech) return { valeur: 7, stable: false, causes: [] };
  const causes: Cause[] = [];
  let x = ech.pH;
  // Sensibilité de l'électrode proportionnelle à la température absolue ; l'appareil suppose 25 °C sans réglage.
  const Tk = ech.T + 273.15;
  const Ta = (etat.temperatureSaisie ?? 25) + 273.15;
  x = 7 + (x - 7) * (Tk / Ta);
  if (!temperatureCorrecte(etat.temperatureSaisie, ech.T)) causes.push("temperature");
  if (etat.etalonnage === "aucun") {
    x = 7 + (x - 7) * REGLAGE_SANS_ETALONNAGE.pente + REGLAGE_SANS_ETALONNAGE.decalage;
    causes.push("etalonnage_oublie");
  } else if (etat.etalonnage === "faux") {
    x = 7 + (x - 7) * REGLAGE_ETALON_FAUX.pente + REGLAGE_ETALON_FAUX.decalage;
    causes.push("etalonnage_faux");
  }
  if (imm.film !== null) {
    x = (1 - FRACTION_FILM) * x + FRACTION_FILM * imm.film;
    causes.push("rincage");
  }
  if (imm.eau) {
    x += 0.03 * (7 - x);
    causes.push("eau_residuelle");
  }
  const stable = imm.t >= T_STABILISATION;
  if (!stable) {
    const depart = imm.film ?? 7;
    x += (depart - x) * Math.exp(-imm.t / TAU_REPONSE);
    causes.push("lecture_rapide");
  }
  return { valeur: x, stable, causes };
}

/** Texte affiché à l'écran du pH-mètre à cet instant. */
export function affichageEcran(etat: EtatTP): { texte: string; stable: boolean } {
  if (!etat.allume) return { texte: "", stable: false };
  if (!etat.immersion) return { texte: "----", stable: false };
  const a = simulerAffichage(etat, etat.immersion);
  return { texte: nombre(arrondi2(a.valeur)), stable: a.stable };
}

// --- Progression -----------------------------------------------------------------------------------------------------

/** Numéro (1 à 9) de la prochaine étape conseillée ; 10 quand le cycle est terminé. */
export function etapeSuivante(etat: EtatTP): number {
  const k = CLES_JALONS.findIndex((c) => !etat.jalons[c]);
  return k === -1 ? 10 : k + 1;
}
export const etapesFaites = (etat: EtatTP): boolean[] => CLES_JALONS.map((c) => etat.jalons[c]);

function fermerCycle(j: Jalons): Jalons {
  if (j.reporte9 && j.rince8) return { ...JALONS_VIDES, allume: j.allume, etalonne: j.etalonne, rince3: true };
  return j;
}

// --- Machine -------------------------------------------------------------------------------------------------------------

function noter(etat: EtatTP, severite: Severite, texte: string): EtatTP {
  return { ...etat, journal: [...etat.journal, { n: etat.journal.length + 1, severite, texte }] };
}
const refus = (etat: EtatTP, texte: string) => noter(etat, "refus", texte);

export function appliquer(etat: EtatTP, a: Action): EtatTP {
  switch (a.type) {
    case "reinitialiser":
      return etatInitial();

    case "allumer": {
      if (etat.allume) return noter(etat, "info", "Le pH-mètre est déjà allumé.");
      return noter({ ...etat, allume: true, jalons: { ...etat.jalons, allume: true } }, "ok", "Le pH-mètre est allumé. L'électrode sort de son flacon de conservation.");
    }

    case "etalonner": {
      if (!etat.allume) return refus(etat, "Allume d'abord le pH-mètre.");
      const refs = a.refs;
      if (refs.length !== 2 || refs[0] === refs[1] || !refs.every((r) => FLACONS_IDS.includes(r))) return refus(etat, "Choisis deux solutions différentes pour l'étalonnage.");
      const bonnes = refs.includes("ref4") && refs.includes("ref9");
      const dernier = FLACONS[refs[1]];
      const base: EtatTP = {
        ...etat,
        etalonnage: bonnes ? "correct" : "faux",
        refs: [...refs],
        film: dernier.pH,
        eauResiduelle: true,
        immersion: null,
        lecture: null,
        jalons: { ...JALONS_VIDES, allume: true, etalonne: true },
      };
      const noms = refs.map((r) => FLACONS[r].nom).join(" et ");
      return bonnes
        ? noter(base, "ok", `Étalonnage réussi avec ${noms}. L'électrode est mouillée par la dernière solution.`)
        : noter(base, "erreur", `Étalonnage avec ${noms} : une de ces solutions n'est pas une solution de référence adaptée. L'appareil accepte l'étalonnage mais il est faussé.`);
    }

    case "rincer": {
      const j = { ...etat.jalons };
      if (j.lu7) j.rince8 = true;
      else j.rince3 = true;
      const sortie = etat.immersion ? " L'électrode est d'abord sortie du bécher." : "";
      return noter({ ...etat, immersion: null, film: null, eauResiduelle: true, jalons: fermerCycle(j) }, "ok", `Rinçage à la pissette au-dessus d'un récipient.${sortie}`);
    }

    case "eponger": {
      const n: EtatTP = { ...etat, eauResiduelle: false, jalons: { ...etat.jalons, eponge4: true } };
      if (etat.film !== null) return noter(n, "alerte", "Tu as épongé une électrode non rincée : la solution précédente reste en film sur l'électrode. Rince d'abord, puis éponge.");
      return noter(n, "ok", "Excès d'eau retiré en touchant l'électrode avec du papier absorbant, sans frotter.");
    }

    case "plonger": {
      if (!etat.allume) return refus(etat, "Allume d'abord le pH-mètre.");
      const ech = echantillonDe(a.echantillon);
      if (!ech) return refus(etat, "Échantillon inconnu.");
      const film = etat.immersion ? (echantillonDe(etat.immersion.id)?.pH ?? null) : etat.film;
      const eau = etat.immersion ? false : etat.eauResiduelle;
      let n: EtatTP = {
        ...etat,
        immersion: { id: ech.id, t: 0, film, eau },
        film,
        lecture: null,
        jalons: { ...etat.jalons, plonge5: true, stable6: false, lu7: false },
      };
      n = noter(n, "info", `Électrode plongée dans ${ech.nom.toLowerCase()}.`);
      if (etat.etalonnage === "aucun") n = noter(n, "alerte", "Attention : l'appareil n'est pas étalonné.");
      if (film !== null) n = noter(n, "alerte", "Attention : un film de la solution précédente reste sur l'électrode (rinçage oublié).");
      if (eau) n = noter(n, "alerte", "Attention : des gouttes d'eau de rinçage restent sur l'électrode (excès d'eau non retiré).");
      return n;
    }

    case "attendre": {
      if (!etat.immersion) return refus(etat, "Rien à attendre : l'électrode n'est pas plongée dans un échantillon.");
      const s = Number.isFinite(a.secondes) ? Math.min(ATTENTE_MAX, Math.max(0, a.secondes)) : 0;
      if (s === 0) return refus(etat, "Choisis une durée d'attente positive.");
      const t = Math.min(ATTENTE_MAX, etat.immersion.t + s);
      const stable = t >= T_STABILISATION;
      const n: EtatTP = { ...etat, immersion: { ...etat.immersion, t }, jalons: { ...etat.jalons, stable6: stable } };
      // Attentes successives : une seule ligne de journal, mise à jour (évite 30 lignes pour 30 secondes).
      const precedente = n.journal[n.journal.length - 1];
      const base: EtatTP = precedente && precedente.texte.startsWith("Après ") ? { ...n, journal: n.journal.slice(0, -1) } : n;
      return noter(base, stable ? "ok" : "info", stable ? `Après ${nombre(t, 0)} s, l'affichage est stable.` : `Après ${nombre(t, 0)} s, l'affichage varie encore.`);
    }

    case "saisirTemperature": {
      if (!Number.isFinite(a.valeur) || a.valeur < 0 || a.valeur > 100) return refus(etat, "Température impossible à régler : entre une valeur entre 0 et 100 °C.");
      const v = Math.round(a.valeur * 10) / 10;
      return noter({ ...etat, temperatureSaisie: v }, "ok", `Température réglée sur l'appareil : ${nombre(v, 1)} °C.`);
    }

    case "lire": {
      if (!etat.immersion) return refus(etat, "Plonge d'abord l'électrode dans un échantillon.");
      const ech = echantillonDe(etat.immersion.id);
      if (!ech) return refus(etat, "Échantillon inconnu.");
      const s = simulerAffichage(etat, etat.immersion);
      const pH = arrondi2(s.valeur);
      const lecture: Lecture = { echantillon: ech.id, pH, T: ech.T, stable: s.stable, causes: s.causes, reference: ech.pH, ecart: arrondi2(pH - ech.pH) };
      const n: EtatTP = { ...etat, lecture, jalons: { ...etat.jalons, lu7: true } };
      return noter(n, s.stable ? "ok" : "alerte", `Lecture simulée : pH ${nombre(pH)} à ${nombre(ech.T, 1)} °C${s.stable ? "." : " (affichage encore instable)."}`);
    }

    case "reporter": {
      if (!etat.lecture) return refus(etat, "Fais d'abord une lecture avant de reporter.");
      const l = etat.lecture;
      const ech = echantillonDe(l.echantillon);
      const ligne: LigneTableau = {
        ...l,
        n: etat.tableau.length + 1,
        nom: ech?.nom ?? l.echantillon,
        temperatureSaisie: etat.temperatureSaisie,
        fiable: l.causes.length === 0 && Math.abs(l.ecart) <= TOLERANCE_FIABLE,
      };
      const j = fermerCycle({ ...etat.jalons, reporte9: true });
      return noter({ ...etat, tableau: [...etat.tableau, ligne], lecture: null, jalons: j }, "ok", `Mesure ${ligne.n} reportée dans le tableau.`);
    }
  }
}

/** Rejoue une suite d'actions depuis un état (par défaut l'état initial). */
export const rejouer = (actions: Action[], depart: EtatTP = etatInitial()): EtatTP => actions.reduce(appliquer, depart);

// --- Scénarios ---------------------------------------------------------------------------------------------------------

/** Échantillons pour lesquels chaque erreur donne un écart d'au moins 0,05 unité (attente de 5 à 15 s pour la lecture trop rapide). */
export const ECHANTILLONS_FAUTE: Record<Exclude<Cause, "eau_residuelle">, string[]> = {
  etalonnage_oublie: ["hcl4", "hcl5", "naoh25", "naoh60"],
  etalonnage_faux: ["hcl4", "hcl5", "naoh25", "naoh60"],
  rincage: ["hcl4", "hcl5", "naoh60"],
  lecture_rapide: ["hcl4", "hcl5", "naoh25", "naoh60"],
  temperature: ["hcl4", "hcl5", "naoh60"],
};

/** Suite d'actions d'un TP correct pour un échantillon (jusqu'au report inclus). */
export function sequenceCorrecte(echantillon: string): Action[] {
  const T = echantillonDe(echantillon)?.T ?? 20;
  return [
    { type: "allumer" },
    { type: "etalonner", refs: ["ref4", "ref9"] },
    { type: "rincer" },
    { type: "eponger" },
    { type: "plonger", echantillon },
    { type: "saisirTemperature", valeur: T },
    { type: "attendre", secondes: T_STABILISATION },
    { type: "lire" },
    { type: "rincer" },
    { type: "reporter" },
  ];
}

/** Même TP avec une seule erreur ; `secondes` règle l'attente pour « lecture_rapide ». */
export function sequenceAvecFaute(faute: Exclude<Cause, "eau_residuelle">, echantillon: string, secondes = 5): Action[] {
  const base = sequenceCorrecte(echantillon);
  switch (faute) {
    case "etalonnage_oublie":
      return base.filter((a) => a.type !== "etalonner");
    case "etalonnage_faux":
      return base.map((a): Action => (a.type === "etalonner" ? { type: "etalonner", refs: ["robinet", "ref9"] } : a));
    case "rincage": {
      const i = base.findIndex((a) => a.type === "rincer");
      return base.filter((_, k) => k !== i);
    }
    case "lecture_rapide":
      return base.map((a): Action => (a.type === "attendre" ? { type: "attendre", secondes } : a));
    case "temperature":
      return base.filter((a) => a.type !== "saisirTemperature");
  }
}

/** Causes de la dernière mesure reportée (vide si aucune ligne). */
export const dernieresCauses = (etat: EtatTP): Cause[] => etat.tableau[etat.tableau.length - 1]?.causes ?? [];
