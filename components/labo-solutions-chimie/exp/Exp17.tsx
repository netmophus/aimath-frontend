"use client";

import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { choisir, surGrille, type Rng } from "@/lib/solutionsChimie/rng";
import { Controles17, type E17 } from "./17/Controles";
import { Scene17 } from "./17/Scene";
import {
  CONSEQUENCES, ECHANTILLONS_FAUTE, ETAPES_TP, FLACONS, NOMS_CAUSES, echantillonDe, etatInitial, rejouer, sequenceAvecFaute, sequenceCorrecte,
  type Action, type Cause, type EtatTP,
} from "./17/machine";

const fd = (x: number, d: number) => x.toFixed(d).replace(".", ",");
const fdm = (x: number, d: number) => x.toFixed(d).replace(".", "{,}");
const signe = (x: number) => `${x >= 0 ? "+" : "−"}${fd(Math.abs(x), 2)}`;
const nu = (tp: EtatTP, ech = "pluie", extra: Partial<E17> = {}): E17 => ({ tp, refs: [], ech, tempSaisie: "", auto: false, ...extra });

const DEFAUT: E17 = nu(etatInitial());

// --- Mode Comprendre : le TP est rejoué par la machine, étape par étape -----------------------------------------------------

const PLUIE = sequenceCorrecte("pluie");
const avance = (n: number) => nu(rejouer(PLUIE.slice(0, n)));
const etapes: EtapeComprendre<E17>[] = [
  {
    titre: "Préparer l'appareil",
    quoi: "Tu allumes le pH-mètre et tu poses les flacons sur la paillasse. L'écran affiche des tirets : l'électrode n'est dans aucun liquide.",
    pourquoi: "L'électrode doit être prête et l'appareil sous tension quelques instants avant de servir.",
    propriete: "Le pH-mètre mesure une tension entre l'électrode de verre et l'électrode de référence, puis la convertit en pH.",
    resultat: "Appareil allumé, non étalonné : il ne peut pas encore donner de mesure fiable.",
    etat: avance(1),
    dureeMs: 4000,
  },
  {
    titre: "Étalonner avec deux solutions de référence",
    quoi: "Tu plonges l'électrode dans l'étalon pH 4,01, tu la rinces, puis tu la plonges dans l'étalon pH 9,18 ; l'appareil enregistre les deux points.",
    pourquoi: "Les deux valeurs de référence connues permettent de régler la conversion tension → pH. Elles encadrent les pH que tu vas mesurer.",
    propriete: "Les solutions de référence ont un pH garanti : 4,01 et 9,18. Une eau du robinet n'en est pas une.",
    resultat: "L'appareil est étalonné. L'électrode ressort mouillée par l'étalon pH 9,18.",
    etat: avance(2),
  },
  {
    titre: "Rincer l'électrode",
    quoi: "Tu rinces l'électrode à l'eau distillée avec la pissette, au-dessus d'un récipient.",
    pourquoi: "Il faut enlever, à l'eau distillée, les restes de l'étalon pH 9,18 pour ne pas contaminer l'échantillon.",
    propriete: "Un film de solution précédente tire la valeur affichée vers son propre pH.",
    resultat: "Plus de film de solution sur l'électrode ; elle est encore mouillée d'eau distillée.",
    etat: avance(3),
  },
  {
    titre: "Éponger sans frotter",
    quoi: "Tu retires l'excès d'eau en touchant l'électrode avec du papier absorbant, sans frotter.",
    pourquoi: "Les gouttes d'eau se mêleraient à l'échantillon. Frotter peut charger la membrane en électricité et abîmer le verre fragile.",
    propriete: "La membrane de verre est fragile et sa réponse dépend de son état de surface.",
    resultat: "L'électrode est propre et sèche en surface.",
    etat: avance(4),
  },
  {
    titre: "Plonger l'électrode dans l'échantillon",
    quoi: "Tu plonges l'électrode dans l'eau de pluie (pH simulé 5,6). L'écran affiche d'abord 7,00 et l'indication « instable ».",
    pourquoi: "La valeur affichée évolue peu à peu vers la valeur de l'échantillon : l'électrode met du temps à s'équilibrer avec la nouvelle solution.",
    propriete: "La réponse d'une électrode suit une courbe : rapide d'abord, de plus en plus lente ensuite.",
    resultat: "Écran : 7,00 instable. Ne lis pas encore.",
    etat: avance(5),
  },
  {
    titre: "Attendre la stabilisation",
    quoi: "Tu règles d'abord 12 °C sur l'appareil (température lue sur le thermomètre), puis tu attends 30 secondes simulées. La valeur se rapproche de 5,6 et l'écran passe à « stable ».",
    pourquoi: "La mesure n'est valable qu'une fois l'équilibre atteint.",
    propriete: "Critère : l'affichage ne change plus (environ 30 s dans cette simulation).",
    resultat: "Écran : 5,60 stable.",
    etat: avance(7),
  },
  {
    titre: "Lire le pH et la température",
    quoi: "Tu lis 5,60 sur l'écran ; la température de 12 °C est déjà réglée sur l'appareil.",
    pourquoi: "La sensibilité de l'électrode dépend de la température : l'appareil a besoin de la connaître.",
    propriete: "Sans réglage, l'appareil suppose 25 °C et la valeur affichée est un peu faussée.",
    resultat: "pH lu : 5,60 à 12 °C. Cette mesure est simulée.",
    etat: avance(8),
  },
  {
    titre: "Rincer entre deux mesures",
    quoi: "Tu sors l'électrode de l'échantillon et tu la rinces avant toute autre solution.",
    pourquoi: "Sans rinçage, la solution suivante serait contaminée par l'eau de pluie.",
    propriete: "Chaque mesure est indépendante : rien ne doit passer d'un échantillon à l'autre.",
    resultat: "Électrode propre, prête pour un nouvel échantillon.",
    etat: avance(9),
  },
  {
    titre: "Reporter le résultat dans un tableau",
    quoi: "Tu notes dans le tableau : échantillon, pH lu, température, écart avec la valeur de référence simulée.",
    pourquoi: "Un résultat sans conditions de mesure ne se vérifie pas : le tableau permet de comparer les mesures.",
    propriete: "Écart nul ici : la procédure complète a été respectée.",
    resultat: "Mesure 1 : eau de pluie, pH 5,60 à 12 °C, écart 0,00, mesure fiable.",
    etat: avance(10),
  },
  {
    titre: "Et si l'étalonnage est oublié ?",
    quoi: "On refait la même mesure sans étalonner. L'écran affiche 5,95 stable : la valeur paraît normale et rien ne bloque la mesure ; seul le journal signale que l'appareil n'est pas étalonné.",
    pourquoi: "L'appareil utilise d'anciens réglages ; il affiche un nombre précis mais décalé.",
    propriete: "Une valeur stable n'est pas forcément juste : seule la procédure garantit la fiabilité.",
    resultat: "pH lu : 5,95 au lieu de 5,60 (écart +0,35). Le tableau signale « mesure à revoir ».",
    etat: nu(rejouer(sequenceAvecFaute("etalonnage_oublie", "pluie"))),
  },
];

// --- Guidées -----------------------------------------------------------------------------------------------------------------

const derniere = (tp: EtatTP) => tp.tableau[tp.tableau.length - 1];
const detail = (tp: EtatTP) => {
  const l = derniere(tp);
  if (!l) return "Aucune mesure n'est encore reportée dans le tableau.";
  const cs = l.causes.length ? `Causes d'écart détectées : ${l.causes.map((c) => NOMS_CAUSES[c].toLowerCase()).join(", ")}.` : "Aucune cause d'écart : la procédure a été respectée.";
  return `${l.nom} : pH lu ${fd(l.pH, 2)}, valeur simulée de référence ${fd(l.reference, 2)}, écart ${signe(l.ecart)}. ${cs}`;
};

const guidees: ActiviteGuidee<E17>[] = [
  {
    id: "e17-g1",
    titre: "Étalonner correctement",
    situation: "Le pH-mètre est allumé mais pas étalonné. Tu dois mesurer des échantillons dont le pH est compris entre 5 et 9.",
    depart: nu(rejouer([{ type: "allumer" }])),
    manipulation: "Coche les deux flacons de ton choix dans « Étalonner » puis lance l'étalonnage.",
    manipulee: (e) => e.tp.etalonnage !== "aucun",
    prediction: { question: "Quelles deux solutions faut-il choisir pour étalonner ?", choix: ["Étalon pH 4,01 et étalon pH 9,18", "Étalon pH 9,18 et eau du robinet", "Eau du robinet seule, c'est la plus proche de 7"], bonne: 0 },
    observation: (e) => (e.tp.refs ? `Tu as étalonné avec : ${e.tp.refs.map((r) => FLACONS[r].nom).join(" et ")}. Étalonnage ${e.tp.etalonnage === "correct" ? "correct" : "faussé"}.` : "L'étalonnage n'est pas encore fait."),
    verification: "Compare le journal avec ta prédiction : le journal parle-t-il d'une solution de référence adaptée ?",
    explication: "L'étalonnage règle la conversion tension → pH avec deux valeurs connues. Elles doivent encadrer les pH à mesurer (ici 4,01 et 9,18). L'eau du robinet n'a pas un pH garanti : l'utiliser fausse tout.",
    conclusion: "Étalonne toujours avec deux solutions de référence qui encadrent les pH à mesurer.",
  },
  {
    id: "e17-g2",
    titre: "Mesurer sans étalonner",
    situation: "L'électrode est propre et épongée, mais l'appareil n'a pas été étalonné ce matin.",
    depart: nu(rejouer([{ type: "allumer" }, { type: "rincer" }, { type: "eponger" }]), "pluie"),
    manipulation: "Sans étalonner : plonge l'électrode dans l'eau de pluie, règle la température (12), attends 30 s, lis, puis reporte la mesure dans le tableau.",
    manipulee: (e) => e.tp.tableau.length > 0,
    prediction: { question: "La valeur affichée par l'appareil non étalonné sera :", choix: ["exacte, l'appareil est fiable", "décalée de quelques dixièmes d'unité de pH", "absente : il refuse de mesurer"], bonne: 1 },
    observation: (e) => detail(e.tp),
    verification: "Regarde l'écart du tableau : l'écran affichait-il une valeur stable malgré l'absence d'étalonnage ? Que dit le journal ?",
    explication: "Sans étalonnage, l'appareil garde de vieux réglages : il affiche une valeur stable mais décalée : seul le journal rappelle que l'appareil n'est pas étalonné, l'écran ne bloque pas la mesure.",
    conclusion: "Une valeur stable n'est pas forcément juste. L'étalonnage est la première étape de toute mesure.",
  },
  {
    id: "e17-g3",
    titre: "Rinçage oublié après l'étalonnage",
    situation: "L'appareil est correctement étalonné ; l'électrode sort de l'étalon pH 9,18, encore mouillée.",
    depart: nu(rejouer([{ type: "allumer" }, { type: "etalonner", refs: ["ref4", "ref9"] }]), "lait"),
    manipulation: "Sans rincer : plonge l'électrode dans le lait, règle la température (8), attends 30 s, lis, puis reporte.",
    manipulee: (e) => e.tp.tableau.length > 0,
    prediction: { question: "Sans rinçage, le pH affiché pour le lait (pH simulé 6,6) sera :", choix: ["plus élevé que 6,6 (tiré vers 9,18)", "plus bas que 6,6", "exactement 6,6"], bonne: 0 },
    observation: (e) => detail(e.tp),
    verification: "Compare le pH lu à la valeur simulée du lait. Dans quel sens l'écart va-t-il ?",
    explication: "Un film de l'étalon pH 9,18 reste sur l'électrode : il tire la valeur vers 9,18. Il contamine aussi le lait.",
    conclusion: "Rince l'électrode entre deux solutions, puis éponge-la sans frotter.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

function melange<T>(r: Rng, liste: T[]): T[] {
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

const defi1: DefiGen<E17> = {
  id: "e17-d1",
  niveau: "decouverte",
  tirer: (rng) => {
    const k = 1 + Math.floor(rng() * 8); // étape donnée : 1 à 8
    const bonne = ETAPES_TP[k].titre;
    // Les étapes « soin de l'électrode » (rincer, éponger, rincer entre deux mesures) se ressemblent : on ne les propose pas comme distracteurs quand elles sont en jeu.
    const SOIN = new Set([2, 3, 7]);
    const sansSoin = SOIN.has(k) || SOIN.has(k - 1) || k - 1 <= 1;
    const autres = melange(rng, ETAPES_TP.map((s, i) => ({ t: s.titre, i })).filter(({ i }) => i !== k && i !== k - 1 && !(sansSoin && SOIN.has(i)) && !(k === 7 && i === 8)).map(({ t }) => t)).slice(0, 2);
    const options = melange(rng, [bonne, ...autres]);
    const defi: Defi<E17> = {
      id: "e17-d1",
      niveau: "decouverte",
      titre: "Ordre des gestes",
      consigne: `Dans le TP du pH-mètre, quelle étape vient juste après « ${ETAPES_TP[k - 1].titre} », dans l'ordre du TP en neuf étapes ?`,
      donnees: [`Étape ${k} : ${ETAPES_TP[k - 1].titre}`],
      saisie: "choix",
      choix: { options, bonne: options.indexOf(bonne) },
      indices: ["Repense à la logique du TP : préparer l'appareil, l'étalonner, soigner l'électrode, mesurer, puis noter le résultat.", `L'étape ${k} est suivie de l'étape ${k + 1}.`],
      correction: `Les neuf étapes sont : ${ETAPES_TP.map((s, i) => `${i + 1}. ${s.titre}`).join(" ; ")}.\nAprès l'étape ${k} (« ${ETAPES_TP[k - 1].titre} ») vient l'étape ${k + 1} : « ${bonne} ».`,
    };
    return defi;
  },
};

const defi2: DefiGen<E17> = {
  id: "e17-d2",
  niveau: "application",
  tirer: (rng) => {
    const pHref = surGrille(rng, 4, 9, 0.5);
    const ecart = choisir(rng, [0.2, 0.3, 0.4, 0.5]);
    const signeEcart = rng() < 0.5 ? -1 : 1;
    const pHlu = Number((pHref + signeEcart * ecart).toFixed(2));
    const attendu = 10 ** (pHref - pHlu);
    const defi: Defi<E17> = {
      id: "e17-d2",
      niveau: "application",
      titre: "Que vaut l'erreur sur la concentration ?",
      consigne: "Le pH-mètre non étalonné affiche un pH décalé (décalage supposé pour l'exercice). Calcule le rapport $\\dfrac{[\\mathrm{H_3O^+}]\\text{ déduite de l'affichage}}{[\\mathrm{H_3O^+}]\\text{ réelle}}$ (nombre sans unité).",
      donnees: [`pH de référence de l'échantillon : ${fd(pHref, 1)}`, `pH affiché par l'appareil : ${fd(pHlu, 2)}`],
      saisie: "nombre",
      nombre: { attendu, tolRel: 0.03, invite: "Ex. 1,26" },
      indices: ["Utilise $[\\mathrm{H_3O^+}] = 10^{-pH}$ pour la valeur affichée et pour la valeur de référence.", "Le rapport de deux puissances de 10 se calcule avec la différence des exposants.", "Rapport $= 10^{pH_{ref} - pH_{affiché}}$."],
      correction: `$[\\mathrm{H_3O^+}]_{affich\\acute{e}} = 10^{-${fdm(pHlu, 2)}}$ et $[\\mathrm{H_3O^+}]_{r\\acute{e}el} = 10^{-${fdm(pHref, 1)}}$.\nRapport $= 10^{${fdm(pHref, 1)} - ${fdm(pHlu, 2)}} = 10^{${fdm(pHref - pHlu, 2)}} \\approx ${fdm(attendu, 3)}$.`,
      erreursTypiques: [{ valeur: 10 ** (pHlu - pHref), message: "Tu as inversé le rapport : le pH le plus grand correspond à la plus petite concentration." }, { valeur: 1, message: "Un pH décalé de " + fd(ecart, 1) + " change la concentration : le rapport n'est pas 1." }],
    };
    return defi;
  },
};

const ORDRE_CAUSES: Array<Exclude<Cause, "eau_residuelle">> = ["etalonnage_oublie", "rincage", "lecture_rapide", "etalonnage_faux", "temperature"];

/** Données d'un TP raté : une seule faute, indices lisibles dans l'énoncé. */
export function scenarioDefi(faute: Exclude<Cause, "eau_residuelle">, echantillon: string, secondes: number) {
  const actions: Action[] = sequenceAvecFaute(faute, echantillon, secondes);
  const etat = rejouer(actions);
  const l = etat.tableau[0];
  const ech = echantillonDe(echantillon)!;
  const refs = etat.refs;
  const rince = actions.findIndex((a) => a.type === "rincer") < actions.findIndex((a) => a.type === "plonger");
  const nomRef = (r: keyof typeof FLACONS) => (r === "robinet" ? "l'eau du robinet" : `l'étalon ${FLACONS[r].court}`);
  const lignes = [
    `Échantillon : ${ech.nom} (valeur simulée de référence : pH ${fd(ech.pH, 1)}, à ${fd(ech.T, 0)} °C)`,
    `Valeur affichée dans le tableau : pH ${fd(l.pH, 2)} (écart ${signe(l.ecart)})`,
    refs ? `Étalonnage : effectué avec ${nomRef(refs[0])} et ${nomRef(refs[1])}` : "Étalonnage : non effectué",
    refs ? `Rinçage de l'électrode après l'étalonnage : ${rince ? "oui" : "non"}` : "Rinçage de l'électrode après l'étalonnage : sans objet (pas d'étalonnage)",
    `Attente avant la lecture : ${secondes} s`,
    `Température réglée sur l'appareil : ${etat.temperatureSaisie === null ? "non" : `oui (${fd(etat.temperatureSaisie, 1)} °C)`}`,
  ];
  return { lignes, ecart: l.ecart, etat };
}

const defi3: DefiGen<E17> = {
  id: "e17-d3",
  niveau: "raisonnement",
  tirer: (rng) => {
    const faute = choisir(rng, ORDRE_CAUSES);
    const ech = choisir(rng, ECHANTILLONS_FAUTE[faute]);
    const secondes = faute === "lecture_rapide" ? choisir(rng, [5, 10, 15]) : 30;
    const { lignes, ecart } = scenarioDefi(faute, ech, secondes);
    const options = ORDRE_CAUSES.map((c) => NOMS_CAUSES[c]);
    const defi: Defi<E17> = {
      id: "e17-d3",
      niveau: "raisonnement",
      titre: "Trouver la faute du TP",
      consigne: "Un élève a fait une seule erreur de procédure. Laquelle explique l'écart ?",
      donnees: lignes,
      saisie: "choix",
      choix: { options, bonne: ORDRE_CAUSES.indexOf(faute) },
      indices: ["Parcours les lignes : une seule porte une anomalie par rapport à la procédure complète.", "Compare chaque ligne à la procédure : étalonnage avec les deux étalons de référence, rinçage fait, attente d'environ 30 s, température réglée.", "Relis la ligne anormale et compare-la à la procédure."],
      correction: `L'écart est ${signe(ecart)} : ${CONSEQUENCES[faute]}\nLa ligne anormale est celle qui concerne : ${NOMS_CAUSES[faute].toLowerCase()}.`,
    };
    return defi;
  },
};

const def: ExperienceDef<E17> = {
  num: 17,
  famille: "mesures",
  titre: "Utiliser un pH-mètre virtuel",
  objectifs: [8],
  resume: "Un TP virtuel complet : étalonner, rincer, éponger, mesurer, lire et reporter ; les erreurs de procédure ont des conséquences chiffrées.",
  hypotheses: [
    "Les mesures sont simulées : les valeurs de pH des échantillons sont des exemples pédagogiques à leur température ; les températures (8 à 40 °C) ne concernent que la réponse du pH-mètre, elles ne changent pas les valeurs de $K_e$ du programme (0, 25 et 60 °C, sans interpolation).",
    "Les étalons ont pour valeur 4,01 et 9,18 (valables à 25 °C) ; l'eau du robinet n'est pas une solution de référence. Le comportement de l'électrode (film de solution, dérive) est un modèle simplifié.",
    "L'affichage devient stable après 30 secondes simulées ; la sensibilité de l'électrode est proportionnelle à la température absolue.",
  ],
  avertissement: "Toutes les mesures de ce TP sont simulées. Ne reproduis pas ces gestes sans un adulte compétent ; en vrai, suis toujours la notice de l'appareil.",
  defaut: DEFAUT,
  Scene: ({ e, reduit }) => <Scene17 tp={e.tp} ech={e.ech} reduit={reduit} />,
  Controles: Controles17,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
};
export default def;
