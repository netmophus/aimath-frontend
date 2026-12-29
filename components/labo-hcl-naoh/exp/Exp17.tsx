"use client";

import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { sci, texSci, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir, surGrille, type Rng } from "@/lib/solutionsChimie/rng";
import { Controles17, type E17 } from "./17/Controles";
import { Scene17 } from "./17/Scene";
import { deduire, mesureRapide, phTheorique } from "./17/analyse";
import {
  CONSEQUENCES, ECHANTILLONS_FAUTE, ETAPES_TP, FLACONS, NOMS_CAUSES, echantillonDe, etatInitial, rejouer, sequenceAvecFaute, sequenceCorrecte,
  type Action, type Cause, type EtatTP,
} from "./17/machine";

const fd = (x: number, d: number) => x.toFixed(d).replace(".", ",");
const fdm = (x: number, d: number) => x.toFixed(d).replace(".", "{,}");
const signe = (x: number) => `${x >= 0 ? "+" : "−"}${fd(Math.abs(x), 2)}`;
export const nu = (tp: EtatTP, ech = "hcl5", extra: Partial<E17> = {}): E17 => ({ tp, refs: [], ech, tempSaisie: "", auto: false, etal: "correct", imprecise: false, graine: 1702, rapides: [], ...extra });

export const DEFAUT17: E17 = nu(etatInitial());

// --- Mode Comprendre : le TP est rejoué par la machine, étape par étape -----------------------------------------------------

const HCL5 = sequenceCorrecte("hcl5");
const avance = (n: number) => nu(rejouer(HCL5.slice(0, n)));
const etapes: EtapeComprendre<E17>[] = [
  {
    titre: "Préparer l'appareil",
    quoi: "Tu allumes le pH-mètre virtuel et tu poses les flacons sur la paillasse. L'écran affiche des tirets : l'électrode n'est dans aucun liquide.",
    pourquoi: "L'électrode doit être prête et l'appareil sous tension quelques instants avant de servir.",
    propriete: "Le pH-mètre mesure une tension entre l'électrode de verre et l'électrode de référence, puis la convertit en pH.",
    resultat: "Appareil allumé, non étalonné : il ne peut pas encore donner de mesure fiable.",
    etat: avance(1),
    dureeMs: 4000,
  },
  {
    titre: "Étalonner avec deux solutions de référence",
    quoi: "Tu plonges l'électrode dans l'étalon pH 4,01, tu la rinces, puis tu la plonges dans l'étalon pH 9,18 ; l'appareil enregistre les deux points.",
    pourquoi: "Deux valeurs de référence connues règlent la conversion tension vers pH. Elles encadrent les pH des échantillons à mesurer (entre 4 et 9 ici).",
    propriete: "Les solutions de référence ont un pH garanti : 4,01 et 9,18. Une eau du robinet n'en est pas une.",
    resultat: "L'appareil est étalonné. L'électrode ressort mouillée par l'étalon pH 9,18.",
    etat: avance(2),
  },
  {
    titre: "Rincer l'électrode",
    quoi: "Tu rinces l'électrode à l'eau distillée avec la pissette, au-dessus d'un récipient.",
    pourquoi: "Il faut enlever les restes de l'étalon pH 9,18 pour ne pas contaminer l'échantillon.",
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
    titre: "Plonger l'électrode dans l'échantillon identifié",
    quoi: "Tu plonges l'électrode dans de l'acide chlorhydrique virtuel à $1{,}0\\times10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$. L'écran affiche d'abord 7,00 et « instable ».",
    pourquoi: "La valeur affichée évolue peu à peu vers celle de l'échantillon : l'électrode met du temps à s'équilibrer avec la nouvelle solution.",
    propriete: "La réponse d'une électrode suit une courbe : rapide d'abord, de plus en plus lente ensuite.",
    resultat: "Écran : 7,00 instable. Ne lis pas encore.",
    etat: avance(5),
  },
  {
    titre: "Attendre la stabilisation",
    quoi: "Tu règles $12\\ ^\\circ\\mathrm{C}$ (température lue sur le thermomètre), puis tu attends 30 secondes simulées. L'écran passe à « stable ».",
    pourquoi: "La mesure n'est valable qu'une fois l'équilibre atteint.",
    propriete: "Critère : l'affichage ne change plus (environ 30 s dans cette simulation). Pour $\\mathrm{HCl}$, la température de l'échantillon n'intervient que dans la réponse de l'électrode, pas dans la relation du pH du programme.",
    resultat: "Écran : 5,00 stable. La valeur théorique du programme est $\\mathrm{pH}\\approx-\\log C=5{,}00$.",
    etat: avance(7),
  },
  {
    titre: "Lire le pH et la température",
    quoi: "Tu lis 5,00 sur l'écran ; la température de $12\\ ^\\circ\\mathrm{C}$ est déjà réglée sur l'appareil.",
    pourquoi: "La sensibilité de l'électrode dépend de la température : l'appareil a besoin de la connaître.",
    propriete: "Sans réglage, l'appareil suppose $25\\ ^\\circ\\mathrm{C}$ et la valeur affichée est un peu faussée.",
    resultat: "pH lu : 5,00 à $12\\ ^\\circ\\mathrm{C}$. Cette mesure est simulée.",
    etat: avance(8),
  },
  {
    titre: "Rincer entre deux mesures",
    quoi: "Tu sors l'électrode de l'échantillon et tu la rinces avant toute autre solution.",
    pourquoi: "Sans rinçage, la solution suivante serait contaminée par l'acide chlorhydrique.",
    propriete: "Chaque mesure est indépendante : rien ne doit passer d'un échantillon à l'autre.",
    resultat: "Électrode propre, prête pour un nouvel échantillon.",
    etat: avance(9),
  },
  {
    titre: "Reporter et retrouver la concentration",
    quoi: "Tu notes le résultat dans le tableau, puis tu retrouves la concentration : $C\\approx10^{-\\mathrm{pH}}$ pour HCl.",
    pourquoi: "Comparer la concentration retrouvée à celle de l'échantillon valide, ou non, la mesure.",
    propriete: "Pour une solution de HCl, $C\\approx10^{-\\mathrm{pH}}$.",
    resultat: "Mesure 1 : pH 5,00, écart 0,00 ; concentration retrouvée $1{,}0\\times10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$ : celle de l'échantillon.",
    etat: avance(10),
  },
  {
    titre: "Et si l'étalonnage est oublié ?",
    quoi: "On refait la même mesure sans étalonner. L'écran affiche une valeur stable qui paraît normale : 5,39.",
    pourquoi: "L'appareil utilise d'anciens réglages ; il affiche un nombre précis mais décalé.",
    propriete: "Une valeur stable n'est pas forcément juste : seule la procédure garantit la fiabilité.",
    resultat: "pH lu 5,39 au lieu de 5,00 (écart +0,39) : la concentration retrouvée est $4{,}1\\times10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, environ 59 % trop faible.",
    etat: nu(rejouer(sequenceAvecFaute("etalonnage_oublie", "hcl5"))),
  },
  {
    titre: "Une soude : $C\\approx10^{\\mathrm{pH}-14}$",
    quoi: "Avec de la soude à $1{,}0\\times10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$, la procédure complète donne 9,00.",
    pourquoi: "Dans une solution de soude, la concentration en ions hydroxyde vaut environ $C$ et le pH est lié à $C$ par $\\mathrm{p}K_e$.",
    propriete: "À $25\\ ^\\circ\\mathrm{C}$, $\\mathrm{pH}\\approx14+\\log C$, donc $C\\approx10^{\\mathrm{pH}-14}$.",
    resultat: "pH lu 9,00 : $C\\approx10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$. Le pH seul ne dit pas si le soluté est HCl ou NaOH : l'échantillon est identifié.",
    etat: nu(rejouer(sequenceCorrecte("naoh25")), "naoh25"),
  },
];

// --- Guidées -----------------------------------------------------------------------------------------------------------------

const derniere = (tp: EtatTP) => tp.tableau[tp.tableau.length - 1];
const detail = (tp: EtatTP) => {
  const l = derniere(tp);
  if (!l) return "Aucune mesure n'est encore reportée dans le tableau.";
  const cs = l.causes.length ? `Causes d'écart détectées : ${l.causes.map((c) => NOMS_CAUSES[c].toLowerCase()).join(", ")}.` : "Aucune cause d'écart : la procédure a été respectée.";
  const d = deduire(l.echantillon, l.pH);
  return `${l.nom} : pH lu ${fd(l.pH, 2)}, pH théorique ${fd(l.reference, 2)}, écart ${signe(l.ecart)}. Concentration retrouvée ${sci(d.C)} mol·L⁻¹ (connue : ${sci(d.Creelle)}). ${cs}`;
};

const guidees: ActiviteGuidee<E17>[] = [
  {
    id: "e17-g1",
    titre: "Étalonner correctement",
    situation: "Le pH-mètre virtuel est allumé mais pas étalonné. Tu dois mesurer des échantillons dont le pH est compris entre 4 et 9.",
    depart: nu(rejouer([{ type: "allumer" }])),
    manipulation: "Coche les deux flacons de ton choix dans « Étalonner » puis lance l'étalonnage.",
    manipulee: (e) => e.tp.etalonnage !== "aucun",
    prediction: { question: "Quelles deux solutions faut-il choisir pour étalonner ?", choix: ["Étalon pH 4,01 et étalon pH 9,18", "Étalon pH 9,18 et eau du robinet", "Eau du robinet seule, c'est la plus proche de 7"], bonne: 0 },
    observation: (e) => (e.tp.refs ? `Tu as étalonné avec : ${e.tp.refs.map((r) => FLACONS[r].nom).join(" et ")}. Étalonnage ${e.tp.etalonnage === "correct" ? "correct" : "faussé"}.` : "L'étalonnage n'est pas encore fait."),
    verification: "Compare le journal avec ta prédiction : le journal parle-t-il d'une solution de référence adaptée ?",
    explication: "L'étalonnage règle la conversion tension vers pH avec deux valeurs connues. Elles doivent encadrer les pH à mesurer (ici 4,01 et 9,18). L'eau du robinet n'a pas un pH garanti : l'utiliser fausse toutes les mesures suivantes.",
    conclusion: "Étalonne toujours avec deux solutions de référence qui encadrent les pH à mesurer.",
  },
  {
    id: "e17-g2",
    titre: "Mesurer sans étalonner",
    situation: "L'électrode est propre et épongée, mais l'appareil n'a pas été étalonné ce matin. L'échantillon est de l'acide chlorhydrique à $1{,}0\\times10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$ (pH théorique 5,00).",
    depart: nu(rejouer([{ type: "allumer" }, { type: "rincer" }, { type: "eponger" }]), "hcl5"),
    manipulation: "Sans étalonner : plonge l'électrode dans l'échantillon, règle la température (12), attends 30 s, lis, puis reporte la mesure dans le tableau.",
    manipulee: (e) => e.tp.etalonnage === "aucun" && e.tp.tableau.length > 0,
    prediction: { question: "La valeur affichée par l'appareil non étalonné sera :", choix: ["exacte, l'appareil est fiable", "décalée de quelques dixièmes d'unité de pH", "absente : il refuse de mesurer"], bonne: 1 },
    observation: (e) => detail(e.tp),
    verification: "Regarde l'écart du tableau et la concentration retrouvée : l'écran affichait-il une valeur stable malgré l'absence d'étalonnage ? Que dit le journal ?",
    explication: "Sans étalonnage, l'appareil garde de vieux réglages : il affiche une valeur stable mais décalée. Comme $C\\approx10^{-\\mathrm{pH}}$, un décalage de quelques dixièmes de pH change la concentration retrouvée de plusieurs dizaines de pour cent.",
    conclusion: "Une valeur stable n'est pas forcément juste. L'étalonnage est la première étape de toute mesure.",
  },
  {
    id: "e17-g3",
    titre: "Rinçage oublié après l'étalonnage",
    situation: "L'appareil est correctement étalonné ; l'électrode sort de l'étalon pH 9,18, encore mouillée. L'échantillon est de l'acide chlorhydrique à $1{,}0\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ (pH théorique 4,00).",
    depart: nu(rejouer([{ type: "allumer" }, { type: "etalonner", refs: ["ref4", "ref9"] }]), "hcl4"),
    manipulation: "Sans rincer : plonge l'électrode dans l'échantillon, règle la température (40 ; pour $\\mathrm{HCl}$, elle n'agit que sur la réponse de l'électrode), attends 30 s, lis, puis reporte.",
    manipulee: (e) => derniere(e.tp)?.causes.includes("rincage") === true,
    prediction: { question: "Sans rinçage, le pH affiché pour cet échantillon (pH théorique 4,00) sera :", choix: ["plus élevé que 4,00 (tiré vers 9,18)", "plus bas que 4,00", "exactement 4,00"], bonne: 0 },
    observation: (e) => detail(e.tp),
    verification: "Compare le pH lu au pH théorique. Dans quel sens l'écart va-t-il ?",
    explication: "Un film de l'étalon pH 9,18 reste sur l'électrode : il tire la valeur vers 9,18. Il contamine aussi l'échantillon.",
    conclusion: "Rince l'électrode entre deux solutions, puis éponge-la sans frotter.",
  },
  {
    id: "e17-g4",
    titre: "Un étalonnage décalé fausse la concentration",
    situation: "Un scénario simulé d'étalonnage décalé de +0,30 unité de pH est proposé pour de l'acide chlorhydrique à $1{,}0\\times10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: nu(etatInitial(), "hcl5", { etal: "correct", rapides: [] }),
    manipulation: "Dans l'atelier, choisis « Décalage de +0,30 » puis fais une mesure simulée.",
    manipulee: (e) => e.rapides.some((r) => r.etal === "decale"),
    prediction: { question: "La concentration retrouvée à partir du pH lu sera :", choix: ["plus petite que la concentration réelle", "plus grande que la concentration réelle", "égale à la concentration réelle"], bonne: 0 },
    observation: (e) => {
      const r = e.rapides.find((x) => x.etal === "decale");
      if (!r) return "Fais d'abord une mesure simulée avec le décalage de +0,30.";
      const d = deduire(r.ech, r.lu);
      return `pH lu (simulé) : ${fd(r.lu, 2)} pour un pH théorique de ${fd(phTheorique(r.ech), 2)}. Concentration retrouvée : ${sci(d.C)} mol·L⁻¹ au lieu de ${sci(d.Creelle)} (écart ${signe(d.rel * 100)} %).`;
    },
    verification: "Compare la concentration retrouvée à celle de l'échantillon : dans quel sens se trouve l'écart ?",
    explication: "Le pH lu est trop grand ; or $C\\approx10^{-\\mathrm{pH}}$ diminue quand le pH augmente. Un décalage de 0,3 unité divise la concentration par environ 2.",
    conclusion: "Un décalage du pH se répercute sur la concentration par un facteur $10^{\\Delta\\mathrm{pH}}$, et non par une simple addition.",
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
    const SOIN = new Set([2, 3, 7]);
    const sansSoin = SOIN.has(k) || SOIN.has(k - 1) || k - 1 <= 1;
    const autres = melange(rng, ETAPES_TP.map((s, i) => ({ t: s.titre, i })).filter(({ i }) => i !== k && i !== k - 1 && !(sansSoin && SOIN.has(i)) && !(k === 7 && i === 8)).map(({ t }) => t)).slice(0, 2);
    const options = melange(rng, [bonne, ...autres]);
    const defi: Defi<E17> = {
      id: "e17-d1",
      niveau: "decouverte",
      titre: "Ordre des gestes",
      consigne: `Dans le TP du pH-mètre virtuel, quelle étape vient juste après « ${ETAPES_TP[k - 1].titre} », dans l'ordre du TP en neuf étapes ?`,
      donnees: [`Étape ${k} : ${ETAPES_TP[k - 1].titre}`, `Échantillon du TP : ${echantillonDe(choisir(rng, ECHANTILLONS_FAUTE.rincage))!.nom}`],
      saisie: "choix",
      choix: { options, bonne: options.indexOf(bonne) },
      indices: ["Repense à la logique du TP : préparer l'appareil, l'étalonner, soigner l'électrode, mesurer, puis noter le résultat.", "Place l'étape donnée sur cette ligne du temps : que fait-on ensuite ?", "Élimine les étapes qui ont déjà eu lieu avant l'étape donnée."],
      correction: `Les neuf étapes sont : ${ETAPES_TP.map((s, i) => `${i + 1}. ${s.titre}`).join(" ; ")}.\nAprès l'étape ${k} (« ${ETAPES_TP[k - 1].titre} ») vient l'étape ${k + 1} : « ${bonne} ».`,
    };
    return defi;
  },
};

const defi2: DefiGen<E17> = {
  id: "e17-d2",
  niveau: "application",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const pH = s === "HCl" ? surGrille(rng, 2, 6, 0.5) : surGrille(rng, 8, 12, 0.5);
    const attendu = s === "HCl" ? 10 ** -pH : 10 ** (pH - 14);
    const defi: Defi<E17> = {
      id: "e17-d2",
      niveau: "application",
      titre: "Retrouver la concentration",
      consigne: "Le pH-mètre virtuel, bien étalonné, affiche cette valeur à $25\\ ^\\circ\\mathrm{C}$. Calcule la concentration de la solution, en mol·L⁻¹. Tu peux écrire 3,2e-5 pour $3{,}2\\times10^{-5}$.",
      donnees: [`Solution : ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"}`, `pH lu : $${fdm(pH, 1)}$`],
      saisie: "nombre",
      nombre: { attendu, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
      indices: [s === "HCl" ? "Pour l'acide chlorhydrique, $\\mathrm{pH}\\approx-\\log C$." : "Pour la soude à $25\\ ^\\circ\\mathrm{C}$, $\\mathrm{pH}\\approx14+\\log C$.", "Isole $C$ : une puissance de 10 s'obtient avec la fonction $10^x$.", s === "HCl" ? "$C\\approx10^{-\\mathrm{pH}}$." : "$C\\approx10^{\\mathrm{pH}-14}$."],
      correction: s === "HCl" ? `$C\\approx10^{-${fdm(pH, 1)}}\\approx${texSci(attendu)}\\ \\mathrm{mol\\cdot L^{-1}}$.` : `$C\\approx10^{${fdm(pH, 1)}-14}=10^{${fdm(pH - 14, 1)}}\\approx${texSci(attendu)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
      erreursTypiques: s === "NaOH" ? [{ valeur: 10 ** -pH, message: "Tu as appliqué la relation de l'acide : pour la soude, $C\\approx10^{\\mathrm{pH}-14}$." }] : [{ valeur: 10 ** (pH - 14), message: "Tu as appliqué la relation de la soude : pour l'acide, $C\\approx10^{-\\mathrm{pH}}$." }],
    };
    return defi;
  },
};

const defi3: DefiGen<E17> = {
  id: "e17-d3",
  niveau: "application",
  tirer: (rng) => {
    const pHref = surGrille(rng, 4, 9, 0.5);
    const ecart = choisir(rng, [0.2, 0.3, 0.4, 0.5]);
    const signeEcart = rng() < 0.5 ? -1 : 1;
    const pHlu = Number((pHref + signeEcart * ecart).toFixed(2));
    const attendu = 10 ** (pHref - pHlu);
    const defi: Defi<E17> = {
      id: "e17-d3",
      niveau: "application",
      titre: "Rapport des concentrations en ions hydronium",
      consigne: "Le pH-mètre non étalonné affiche un pH décalé (décalage supposé pour l'exercice). Calcule le rapport $\\dfrac{[\\mathrm{H_3O^+}]\\text{ déduite de l'affichage}}{[\\mathrm{H_3O^+}]\\text{ réelle}}$ (nombre sans unité).",
      donnees: [`pH de référence de l'échantillon : ${fd(pHref, 1)}`, `pH affiché par l'appareil : ${fd(pHlu, 2)}`],
      saisie: "nombre",
      nombre: { attendu, tolRel: 0.03, invite: "Ex. 1,26" },
      indices: ["Utilise $[\\mathrm{H_3O^+}] = 10^{-\\mathrm{pH}}$ pour la valeur affichée et pour la valeur de référence.", "Le rapport de deux puissances de 10 se calcule avec la différence des exposants.", "Rapport $= 10^{\\mathrm{pH}_{ref} - \\mathrm{pH}_{aff}}$."],
      correction: `$[\\mathrm{H_3O^+}]_{\\mathrm{aff}} = 10^{-${fdm(pHlu, 2)}}$ et $[\\mathrm{H_3O^+}]_{\\mathrm{ref}} = 10^{-${fdm(pHref, 1)}}$.\nRapport $= 10^{${fdm(pHref, 1)} - ${fdm(pHlu, 2)}} = 10^{${fdm(pHref - pHlu, 2)}} \\approx ${fdm(attendu, 3)}$.`,
      erreursTypiques: [{ valeur: 10 ** (pHlu - pHref), message: "Tu as inversé le rapport : le pH le plus grand correspond à la plus petite concentration." }, { valeur: 1, message: `Un pH décalé de ${fd(ecart, 1)} change la concentration : le rapport n'est pas 1.` }],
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
    `Échantillon : ${ech.nom} (pH théorique du programme : ${fd(ech.pH, 1)})`,
    `Valeur affichée dans le tableau : pH ${fd(l.pH, 2)} (écart ${signe(l.ecart)})`,
    refs ? `Étalonnage : effectué avec ${nomRef(refs[0])} et ${nomRef(refs[1])}` : "Étalonnage : non effectué",
    refs ? `Rinçage de l'électrode après l'étalonnage : ${rince ? "oui" : "non"}` : "Rinçage de l'électrode après l'étalonnage : sans objet (pas d'étalonnage)",
    `Attente avant la lecture : ${secondes} s`,
    `Température réglée sur l'appareil : ${etat.temperatureSaisie === null ? "non" : `oui (${fd(etat.temperatureSaisie, 1)} °C)`}`,
  ];
  return { lignes, ecart: l.ecart, etat };
}

const defi4: DefiGen<E17> = {
  id: "e17-d4",
  niveau: "raisonnement",
  tirer: (rng) => {
    const faute = choisir(rng, ORDRE_CAUSES);
    const ech = choisir(rng, ECHANTILLONS_FAUTE[faute]);
    const secondes = faute === "lecture_rapide" ? choisir(rng, [5, 8, 10, 12, 15]) : 30;
    const { lignes, ecart } = scenarioDefi(faute, ech, secondes);
    const options = ORDRE_CAUSES.map((c) => NOMS_CAUSES[c]);
    const defi: Defi<E17> = {
      id: "e17-d4",
      niveau: "raisonnement",
      titre: "Trouver la faute du TP",
      consigne: "Un élève a fait une seule erreur de procédure. Laquelle explique l'écart ? (Pour $\\mathrm{HCl}$, la température de l'échantillon ne modifie que la réponse de l'électrode, pas le pH théorique.)",
      donnees: lignes,
      saisie: "choix",
      choix: { options, bonne: ORDRE_CAUSES.indexOf(faute) },
      indices: ["Parcours les lignes : une seule porte une anomalie par rapport à la procédure complète.", "Compare chaque ligne à la procédure : étalonnage avec les deux étalons de référence, rinçage fait, attente d'environ 30 s, température réglée.", "Relis la ligne anormale et compare-la à la procédure."],
      correction: `L'écart est ${signe(ecart)} : ${CONSEQUENCES[faute]}\nL'anomalie est : ${NOMS_CAUSES[faute].toLowerCase()}.`,
    };
    return defi;
  },
};

const defi5: DefiGen<E17> = {
  id: "e17-d5",
  niveau: "application",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const pH = s === "HCl" ? surGrille(rng, 2, 6, 0.5) : surGrille(rng, 8, 12, 0.5);
    const attendu = s === "HCl" ? 10 ** -(pH - 0.1) : 10 ** (pH + 0.1 - 14);
    const defi: Defi<E17> = {
      id: "e17-d5",
      niveau: "application",
      titre: "Incertitude de 0,1 sur le pH",
      consigne: "Le pH lu est connu à $\\pm0{,}1$ près. Calcule la plus grande concentration compatible avec cette lecture, en mol·L⁻¹ ($25\\ ^\\circ\\mathrm{C}$).",
      donnees: [`Solution : ${s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$"}`, `pH lu : $${fdm(pH, 1)}$, incertitude $0{,}1$`],
      saisie: "nombre",
      nombre: { attendu, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 4e-5" },
      indices: [s === "HCl" ? "Pour l'acide, la concentration est la plus grande pour le pH le plus petit." : "Pour la soude, la concentration est la plus grande pour le pH le plus grand.", s === "HCl" ? "Prends $\\mathrm{pH}-0{,}1$." : "Prends $\\mathrm{pH}+0{,}1$.", s === "HCl" ? "$C_{\\max}=10^{-(\\mathrm{pH}-0{,}1)}$." : "$C_{\\max}=10^{(\\mathrm{pH}+0{,}1)-14}$."],
      correction: s === "HCl" ? `$C_{\\max}=10^{-(${fdm(pH, 1)}-0{,}1)}=10^{-${fdm(pH - 0.1, 1)}}\\approx${texSci(attendu)}\\ \\mathrm{mol\\cdot L^{-1}}$ : environ $+25{,}9\\ \\%$ par rapport à $10^{-${fdm(pH, 1)}}$.` : `$C_{\\max}=10^{(${fdm(pH, 1)}+0{,}1)-14}=10^{${fdm(pH + 0.1 - 14, 1)}}\\approx${texSci(attendu)}\\ \\mathrm{mol\\cdot L^{-1}}$ : environ $+25{,}9\\ \\%$.`,
      erreursTypiques: [{ valeur: s === "HCl" ? 10 ** -(pH + 0.1) : 10 ** (pH - 0.1 - 14), message: "Tu as calculé la plus petite concentration compatible : cherche la plus grande." }],
    };
    return defi;
  },
};

const defi6: DefiGen<E17> = {
  id: "e17-d6",
  niveau: "raisonnement",
  tirer: (rng) => {
    const pH0 = surGrille(rng, 4, 6, 0.5);
    const ec = choisir(rng, [0.04, 0.07, 0.15, 0.3, -0.2, -0.05]);
    const lu = Number((pH0 + ec).toFixed(2));
    const ok = Math.abs(ec) <= 0.1;
    const brut = ["Compatible avec l'incertitude de ±0,1", "Trop grand pour être expliqué par l'incertitude de ±0,1 seule", "Impossible à dire : le signe de l'écart suffit, sans le comparer à 0,1"];
    const options = melange(rng, brut);
    const bonneOpt = brut[ok ? 0 : 1];
    const defi: Defi<E17> = {
      id: "e17-d6",
      niveau: "raisonnement",
      titre: "Interpréter un écart",
      consigne: "Compare la mesure simulée au pH théorique du programme. L'écart observé est-il compatible avec l'incertitude de lecture ?",
      donnees: [`pH théorique de l'échantillon : ${fd(pH0, 1)}`, `pH lu (simulé) : ${fd(lu, 2)}`, "Incertitude de lecture : 0,1 unité de pH"],
      saisie: "choix",
      choix: { options, bonne: options.indexOf(bonneOpt) },
      indices: ["Calcule l'écart en valeur absolue : $|\\mathrm{pH}_{lu}-\\mathrm{pH}_{th}|$.", "Compare-le à l'incertitude 0,1.", "Un écart plus grand que l'incertitude suggère un défaut de procédure (étalonnage, rinçage, attente)."],
      correction: `Écart $=|${fdm(lu, 2)}-${fdm(pH0, 1)}|=${fdm(Math.abs(ec), 2)}$, ${ok ? "inférieur ou égal à" : "supérieur à"} $0{,}1$ : ${ok ? "l'écart est compatible avec l'incertitude de lecture." : "l'incertitude seule ne l'explique pas ; cherche une erreur de procédure."}`,
    };
    return defi;
  },
};

export const exemplesMesures: Array<{ titre: string; etat: Partial<E17> }> = [
  { titre: "Mesure correcte (HCl 10⁻⁵)", etat: nu(rejouer(sequenceCorrecte("hcl5")), "hcl5") },
  { titre: "Étalonnage oublié", etat: nu(rejouer(sequenceAvecFaute("etalonnage_oublie", "hcl5")), "hcl5") },
  { titre: "Rinçage oublié (NaOH 60 °C)", etat: nu(rejouer(sequenceAvecFaute("rincage", "naoh60")), "naoh60") },
  { titre: "Lecture trop rapide (HCl 10⁻⁴)", etat: nu(rejouer(sequenceAvecFaute("lecture_rapide", "hcl4", 10)), "hcl4") },
  { titre: "Température non réglée", etat: nu(rejouer(sequenceAvecFaute("temperature", "naoh60")), "naoh60") },
  {
    titre: "Mesures simulées, étalonnage décalé",
    etat: nu(etatInitial(), "naoh25", { etal: "decale", rapides: [0, 1, 2].map((k) => mesureRapide("naoh25", "decale", false, 1702, k)) }),
  },
];

const def: ExperienceDef<E17> = {
  num: 17,
  famille: "mesures",
  titre: "Utiliser un pH-mètre virtuel",
  objectifs: [3, 4, 5],
  resume: "Étalonne un pH-mètre virtuel, mesure un échantillon identifié de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$, compare au pH théorique et retrouve la concentration.",
  hypotheses: [
    "Les mesures sont simulées, avec un tirage reproductible : ce ne sont pas des données expérimentales réelles. Le pH théorique vient des relations du programme ($\\mathrm{pH}\\approx-\\log C$ pour $\\mathrm{HCl}$ ; $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ pour $\\mathrm{NaOH}$).",
    "Les étalons ont pour valeur 4,01 et 9,18 ; les échantillons ont un pH compris entre 4 et 9. Pour des solutions plus concentrées, il faudrait des étalons adaptés. L'eau du robinet n'est pas une solution de référence.",
    "Les températures des échantillons de soude sont celles du programme ($25$ et $60\\ ^\\circ\\mathrm{C}$) ; celles de $\\mathrm{HCl}$ servent seulement à la réponse de l'électrode, modélisée de façon simplifiée.",
  ],
  avertissement: "Toutes les mesures de ce TP sont simulées dans un laboratoire virtuel. Toute manipulation réelle de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$ est réservée à l'enseignant, dans un laboratoire encadré.",
  defaut: DEFAUT17,
  Scene: ({ e, reduit }) => <Scene17 tp={e.tp} ech={e.ech} reduit={reduit} />,
  Controles: Controles17,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3, defi4, defi5, defi6],
  exemples: exemplesMesures,
};
export default def;
