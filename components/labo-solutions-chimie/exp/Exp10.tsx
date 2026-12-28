"use client";

import type { ReactNode } from "react";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { bilan, concentrationEauPure, equationAutoprotolyse, fr, litresDepuisMilli, texEquation, texSci } from "@/lib/solutionsChimie/chimie";
import { choisir, entier, type Rng } from "@/lib/solutionsChimie/rng";
import { Eau, Hydroxyde, Oxonium } from "@/components/labo-chimie-eau/Particules";
import { Avertissement, Btn, Riche, ResultatsTable, Tex } from "../commun";
import { Scene10 } from "./10/Scene";
import {
  AFFIRMATIONS_FAUSSES, AFFIRMATIONS_VRAIES, DEFAUT_10, EQUATIONS_FAUSSES, EQUATION_JUSTE, equationInverse, nbIons, statsIons, texCandidate, type E10,
} from "./10/donnees";

const MELANGE = <T,>(r: Rng, l: readonly T[]): T[] => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const EQ = texEquation(equationAutoprotolyse(), "<=>");
const BILAN = bilan(equationAutoprotolyse());
const BILAN_INV = bilan(equationInverse());

function Legende() {
  const ligne = (fig: ReactNode, txt: string) => (
    <li className="!mb-0 flex min-w-0 items-center gap-2">
      <svg width={44} height={36} viewBox="-22 -18 44 36" aria-hidden="true" className="shrink-0">{fig}</svg>
      <span className="min-w-0"><Riche texte={txt} /></span>
    </li>
  );
  return (
    <ul aria-label="Légende des particules" className="!m-0 !grid !list-none grid-cols-1 gap-1 !p-0 text-sm text-fh-ardoise min-[460px]:grid-cols-3">
      {ligne(<Eau x={0} y={-4} rot={-90} s={1.2} />, "molécule d'eau $\\mathrm{H_2O}$ (neutre)")}
      {ligne(<Oxonium x={0} y={0} s={1.2} />, "ion hydronium $\\mathrm{H_3O^+}$ (signe +)")}
      {ligne(<Hydroxyde x={0} y={0} s={1.2} />, "ion hydroxyde $\\mathrm{OH^-}$ (signe −)")}
    </ul>
  );
}

const VUES: Array<{ id: E10["vue"]; nom: string }> = [
  { id: "equilibre", nom: "Les deux sens" },
  { id: "direct", nom: "Sens direct seul" },
  { id: "inverse", nom: "Sens inverse seul" },
];

function Controles10({ e, set, interactif }: { e: E10; set: (p: Partial<E10>) => void; interactif: boolean; mode: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Sens de la transformation montré" className="flex flex-wrap gap-2">
        {VUES.map((v) => (
          <Btn key={v.id} pressed={e.vue === v.id} plein={e.vue === v.id} disabled={!interactif} onClick={() => set({ vue: v.id })}>{v.nom}</Btn>
        ))}
      </div>
      <div role="group" aria-label="Affichage et vitesse" className="flex flex-wrap items-center gap-2">
        <Btn pressed={e.seul} plein={e.seul} disabled={!interactif} onClick={() => set({ seul: !e.seul })}>Suivre un seul événement</Btn>
        {[0.5, 1, 2].map((v) => (
          <Btn key={v} pressed={e.vitesse === v} plein={e.vitesse === v} disabled={!interactif} onClick={() => set({ vitesse: v })} label={`Vitesse ×${String(v).replace(".", ",")}`}>
            {`×${String(v).replace(".", ",")}`}
          </Btn>
        ))}
      </div>
      <div className="min-w-0 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-center">
        <Tex expr={EQ} bloc />
      </div>
      <ResultatsTable
        titre="Conservation (avant → après)"
        lignes={[
          { grandeur: "Atomes d'hydrogène", valeur: `${BILAN.atomesGauche.H} → ${BILAN.atomesDroite.H}` },
          { grandeur: "Atomes d'oxygène", valeur: `${BILAN.atomesGauche.O} → ${BILAN.atomesDroite.O}` },
          { grandeur: "Charge totale", valeur: `${BILAN.chargeGauche} → ${BILAN.chargeDroite}` },
        ]}
      />
      <Legende />
      <Avertissement texte="Schéma : les proportions dessinées ne sont pas les populations réelles. À 25 °C, il y a environ $5{,}55\times10^{8}$ molécules d'eau pour un ion $\mathrm{H_3O^+}$ (ordre de grandeur) : un dessin fidèle montrerait presque uniquement de l'eau." />
    </div>
  );
}

const SEUL = { seul: true, lecture: false, vue: "equilibre" as const };
const etapes: EtapeComprendre<E10>[] = [
  {
    titre: "Deux molécules d'eau voisines",
    quoi: "Dans l'eau liquide, deux molécules $\\mathrm{H_2O}$ voisines se déplacent et se rapprochent.",
    pourquoi: "Les molécules sont en agitation permanente et se heurtent.",
    propriete: "L'eau est polaire : l'oxygène porte une charge partielle négative, chaque hydrogène une charge partielle positive.",
    resultat: "Un hydrogène d'une molécule se trouve tout près de l'oxygène de l'autre.",
    etat: { ...SEUL, phase: 0 },
    dureeMs: 4500,
  },
  {
    titre: "Le choc",
    quoi: "Les deux molécules sont au contact.",
    pourquoi: "Lors d'un choc assez vigoureux, un ion $\\mathrm{H^+}$ d'une molécule d'eau s'associe à l'oxygène de la molécule voisine.",
    propriete: "Un ion $\\mathrm{H^+}$ s'associe à un doublet non liant de l'oxygène d'une molécule d'eau.",
    resultat: "La flèche orange montre le déplacement de $\\mathrm{H^+}$ d'une molécule vers l'autre.",
    etat: { ...SEUL, phase: 0.25 },
  },
  {
    titre: "Deux ions apparaissent",
    quoi: "La molécule qui a reçu $\\mathrm{H^+}$ est devenue $\\mathrm{H_3O^+}$ ; l'autre est devenue $\\mathrm{OH^-}$.",
    pourquoi: "Une molécule gagne un ion $\\mathrm{H^+}$ (charge +), l'autre le perd (charge −).",
    propriete: "Conservation des éléments et de la charge : $2\\,\\mathrm{H_2O}$ ($4$ H, $2$ O, charge $0$) donne $\\mathrm{H_3O^+}+\\mathrm{OH^-}$ ($4$ H, $2$ O, charge $0$).",
    resultat: "Équation de l'autoprotolyse : $" + EQ + "$.",
    etat: { ...SEUL, phase: 0.42 },
  },
  {
    titre: "Les ions s'écartent",
    quoi: "Les deux ions s'éloignent l'un de l'autre dans l'eau.",
    pourquoi: "Ils sont entourés de molécules d'eau en agitation qui les entourent et les séparent.",
    propriete: "Les ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$ existent dans l'eau pure, en très petit nombre.",
    resultat: "L'eau pure contient de vrais ions : c'est ce qui explique sa conductivité très faible, mais non nulle.",
    etat: { ...SEUL, phase: 0.56 },
  },
  {
    titre: "Le sens inverse",
    quoi: "Les deux ions se retrouvent et se rapprochent.",
    pourquoi: "Un ion $\\mathrm{OH^-}$ et un ion $\\mathrm{H_3O^+}$ qui se rencontrent peuvent réagir : un ion $\\mathrm{H^+}$ de $\\mathrm{H_3O^+}$ s'associe à $\\mathrm{OH^-}$.",
    propriete: "La double flèche $\\rightleftharpoons$ : la transformation se produit dans les deux sens.",
    resultat: "Sens inverse : $\\mathrm{H_3O^+}+\\mathrm{OH^-}\\longrightarrow2\\,\\mathrm{H_2O}$, aussi équilibré en éléments et en charge.",
    etat: { ...SEUL, phase: 0.7 },
  },
  {
    titre: "Retour aux molécules d'eau",
    quoi: "Les deux ions ont disparu : on retrouve deux molécules d'eau.",
    pourquoi: "Un ion $\\mathrm{H^+}$ de $\\mathrm{H_3O^+}$ s'est associé à l'ion $\\mathrm{OH^-}$ : chaque ion est devenu une molécule neutre.",
    propriete: "La transformation inverse conserve aussi les atomes et la charge.",
    resultat: "Le cycle est complet : formation, séparation, recombinaison.",
    etat: { ...SEUL, phase: 0.93 },
  },
  {
    titre: "Un équilibre dynamique",
    quoi: "Plusieurs sites évoluent à des moments différents : des ions se forment pendant que d'autres se recombinent.",
    pourquoi: "À l'équilibre, la vitesse de formation des ions est égale à la vitesse de recombinaison.",
    propriete: "Équilibre dynamique : les deux sens continuent ; les concentrations restent constantes à l'échelle macroscopique.",
    resultat: "Le nombre d'ions présents fluctue autour d'une valeur moyenne ; la réaction ne s'arrête pas.",
    etat: { seul: false, lecture: true, vue: "equilibre", phase: 0 },
    dureeMs: 8000,
  },
  {
    titre: "Les proportions réelles",
    quoi: "Le dessin montre un ion pour quelques molécules ; la réalité est très différente.",
    pourquoi: "À 25 °C, $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹ pour environ $55{,}5$ mol·L⁻¹ d'eau : le rapport est de l'ordre de $1{,}8\\times10^{-9}$.",
    propriete: "Environ un ion $\\mathrm{H_3O^+}$ (et un ion $\\mathrm{OH^-}$) pour $5{,}55\\times10^{8}$ molécules d'eau.",
    resultat: "L'autoprotolyse est extrêmement limitée : un schéma de populations n'est jamais à l'échelle.",
    etat: { seul: false, lecture: true, vue: "equilibre", phase: 0 },
    dureeMs: 6000,
  },
];

const stats = statsIons();

const guidees: ActiviteGuidee<E10>[] = [
  {
    id: "e10-g1",
    titre: "Une équation équilibrée",
    situation: "Deux molécules d'eau voisines vont former une paire d'ions. Tu observes un seul événement, agrandi.",
    depart: { seul: true, vue: "equilibre", lecture: false, phase: 0.05, vitesse: 1 },
    manipulation: "Avance le curseur « Instant du cycle » jusqu'à ce que les deux ions $\\mathrm{OH^-}$ et $\\mathrm{H_3O^+}$ soient formés (entre 35 % et 55 % du cycle).",
    manipulee: (e) => !e.lecture && e.phase >= 0.35 && e.phase <= 0.55,
    prediction: {
      question: "Combien d'atomes d'hydrogène y a-t-il avant (dans les molécules d'eau) et après (dans les deux ions) ?",
      choix: ["2 avant, 4 après", "4 avant, 4 après", "4 avant, 3 après"],
      bonne: 1,
    },
    observation: (e) =>
      `Instant du cycle : ${Math.round(e.phase * 100)} %. Avant : ${BILAN.atomesGauche.H} atomes H, ${BILAN.atomesGauche.O} atomes O, charge ${BILAN.chargeGauche}. Après : ${BILAN.atomesDroite.H} atomes H, ${BILAN.atomesDroite.O} atomes O, charge ${BILAN.chargeDroite}.`,
    verification: "Compare ta prédiction aux comptes du bilan affiché sous la figure.",
    explication: "Deux molécules d'eau apportent $2\\times2=4$ atomes H et $2$ atomes O. Les ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$ contiennent $3+1=4$ atomes H et $1+1=2$ atomes O. La charge totale reste nulle : $(+1)+(-1)=0$.",
    conclusion: "L'équation $2\\,\\mathrm{H_2O}\\rightleftharpoons\\mathrm{H_3O^+}+\\mathrm{OH^-}$ est équilibrée en éléments et en charge. Le coefficient $2$ est indispensable.",
  },
  {
    id: "e10-g2",
    titre: "Un sens, puis l'autre",
    situation: "L'eau pure est un liquide où la transformation peut se produire dans les deux sens.",
    depart: { seul: true, vue: "direct", lecture: false, phase: 0.5, vitesse: 1 },
    manipulation: "Affiche « Sens inverse seul » avec le bouton correspondant, puis déplace le curseur d'instant pour voir les ions se rapprocher.",
    manipulee: (e) => e.vue === "inverse",
    prediction: {
      question: "Que deviennent un ion $\\mathrm{H_3O^+}$ et un ion $\\mathrm{OH^-}$ qui se rencontrent ?",
      choix: ["Ils restent séparés pour toujours", "Ils redonnent deux molécules d'eau", "Ils forment une molécule d'eau et un atome d'oxygène"],
      bonne: 1,
    },
    observation: (e) =>
      `Vue : ${e.vue === "inverse" ? "sens inverse seul" : e.vue === "direct" ? "sens direct seul" : "les deux sens"}. Sens inverse : ${BILAN_INV.atomesGauche.H} H et ${BILAN_INV.atomesGauche.O} O avant, ${BILAN_INV.atomesDroite.H} H et ${BILAN_INV.atomesDroite.O} O après ; charge ${BILAN_INV.chargeGauche} puis ${BILAN_INV.chargeDroite}.`,
    verification: "Regarde la flèche orange : elle part maintenant de l'ion $\\mathrm{H_3O^+}$ vers l'ion $\\mathrm{OH^-}$. Compare avec ta prédiction.",
    explication: "Le sens inverse est l'équation écrite à l'envers : $\\mathrm{H_3O^+}+\\mathrm{OH^-}\\longrightarrow2\\,\\mathrm{H_2O}$. Elle conserve aussi les éléments ($4$ H et $2$ O de chaque côté) et la charge ($0$).",
    conclusion: "La double flèche signifie que formation et recombinaison existent toutes les deux.",
  },
  {
    id: "e10-g3",
    titre: "Un équilibre qui ne s'arrête pas",
    situation: "Cinq sites évoluent en même temps : on compare le nombre d'ions au cours du temps.",
    depart: { seul: false, vue: "equilibre", lecture: false, phase: 0, vitesse: 1 },
    manipulation: "Choisis « Les deux sens » et la vitesse ×2, puis avance le curseur d'instant en plusieurs positions et regarde combien de sites portent des ions.",
    manipulee: (e) => e.vue === "equilibre" && !e.seul && e.vitesse === 2,
    prediction: {
      question: "À l'équilibre, que peut-on dire du nombre d'ions présents ?",
      choix: [
        "Il augmente sans cesse jusqu'à transformer toute l'eau",
        "Il reste en moyenne constant : formation et recombinaison se compensent",
        "Il tombe à zéro : la transformation s'arrête",
      ],
      bonne: 1,
    },
    observation: (e) =>
      `À l'instant ${Math.round(e.phase * 100)} % : ${nbIons(e.phase)} site(s) sur 5 portent des ions. Sur un cycle entier, ce nombre varie de ${stats.min} à ${stats.max}, avec une moyenne de ${fr(stats.moyenne, 1)} site(s) : il fluctue autour d'une valeur stable.`,
    verification: "Déplace le curseur à plusieurs instants et compare le nombre d'ions à la valeur moyenne annoncée.",
    explication: "À chaque instant, des ions se forment et d'autres se recombinent. À l'équilibre, ces deux vitesses sont égales : le nombre moyen d'ions ne change pas, même si les transformations continuent.",
    conclusion: "Un équilibre chimique est dynamique : ce n'est pas une réaction arrêtée.",
  },
];

// --- Défis ---------------------------------------------------------------------------------------------------------------

const defi1: DefiGen<E10> = {
  id: "e10-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const fausses = MELANGE(r, EQUATIONS_FAUSSES).slice(0, 3);
    const cands = MELANGE(r, [EQUATION_JUSTE, ...fausses]);
    // La bonne équation est la seule équilibrée en éléments et en charge.
    const bonne = cands.findIndex((c) => bilan(c).ok);
    const d: Defi<E10> = {
      id: "e10-d1",
      niveau: "decouverte",
      titre: "Défi 1 — Reconnaître l'équation de l'autoprotolyse",
      consigne: "Une seule de ces équations est équilibrée en éléments et en charge. Laquelle décrit l'autoprotolyse de l'eau ?",
      donnees: ["Propose chaque équation dans l'ordre et compte les atomes H, les atomes O et la charge."],
      saisie: "choix",
      choix: { options: cands.map(texCandidate), bonne },
      indices: [
        "Compte d'abord les atomes d'hydrogène de chaque côté.",
        "L'ion $\\mathrm{H_3O^+}$ contient 3 atomes H et l'ion $\\mathrm{OH^-}$ en contient 1.",
        "Vérifie aussi que la charge totale est la même de chaque côté de la flèche.",
      ],
      correction:
        `L'équation correcte est $${EQ}$.\n` +
        `Avant : $2\\times2=4$ atomes H, $2$ atomes O, charge $0$. Après : $3+1=4$ atomes H, $1+1=2$ atomes O, charge $(+1)+(-1)=0$.\n` +
        "Les autres équations perdent des atomes H ou O, ou bien ne conservent pas la charge.",
    };
    return d;
  },
};

const MILLILITRES = [20, 50, 100, 150, 200, 250, 300, 500, 600, 750, 900, 1000] as const;
const LITRES = [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 8, 10] as const;
const QUANTITES_IONS = [1e-8, 2e-8, 2.5e-8, 4e-8, 5e-8, 8e-8, 1e-7] as const;
const fm = (x: number) => String(Math.round(x * 1e6) / 1e6).replace(".", "{,}");
const defi2: DefiGen<E10> = {
  id: "e10-d2",
  niveau: "application",
  tirer: (r) => {
    const type = entier(r, 0, 3);
    const h = concentrationEauPure(25);
    const base = { id: "e10-d2", niveau: "application" as const, saisie: "nombre" as const };
    if (type === 0) {
      const V = choisir(r, MILLILITRES);
      const n = h * litresDepuisMilli(V);
      return {
        ...base,
        titre: "Défi 2 — Les ions d'un bécher d'eau pure",
        consigne: "Calcule la quantité de matière d'ions $\\mathrm{H_3O^+}$ contenue dans ce volume d'eau pure, en mol.",
        donnees: [`Volume d'eau pure à 25 °C : $V = ${V}$ mL`, "À 25 °C : $[\\mathrm{H_3O^+}] = 10^{-7}$ mol·L⁻¹"],
        nombre: { attendu: n, unite: "mol", invite: "Ex. 2,5e-8" },
        erreursTypiques: [
          { valeur: h * V, message: "Convertis le volume en litres avant de multiplier : $V$ doit être en L." },
          { valeur: h, message: "Tu as redonné la concentration. Une quantité de matière se calcule par $n=[\\mathrm{H_3O^+}]\\times V$." },
        ],
        indices: ["La relation à utiliser est $n=[\\mathrm{H_3O^+}]\\times V$.", "Le volume doit être exprimé en litres.", `$${V}$ mL $= ${fm(V / 1000)}$ L.`],
        correction: `$V = ${V}$ mL $= ${fm(V / 1000)}$ L.\n$n(\\mathrm{H_3O^+}) = [\\mathrm{H_3O^+}]\\times V = 10^{-7}\\times${fm(V / 1000)} = ${texSci(n, 2)}\\ \\mathrm{mol}$.\nIl y a la même quantité d'ions $\\mathrm{OH^-}$ : la solution reste électriquement neutre.`,
      };
    }
    if (type === 1) {
      const V = choisir(r, LITRES);
      const n = 55.5 * V;
      return {
        ...base,
        titre: "Défi 2 — Les molécules d'eau d'un récipient",
        consigne: "Calcule la quantité de matière de molécules d'eau contenue dans ce volume d'eau, en mol.",
        donnees: [`Volume d'eau : $V = ${fm(V)}$ L`, "Concentration de l'eau liquide : $[\\mathrm{H_2O}] \\approx 55{,}5$ mol·L⁻¹"],
        nombre: { attendu: n, unite: "mol", invite: "Ex. 111" },
        erreursTypiques: [{ valeur: 55.5, message: "Tu as redonné la concentration. Multiplie-la par le volume : $n=[\\mathrm{H_2O}]\\times V$." }],
        indices: ["La relation à utiliser est $n=[\\mathrm{H_2O}]\\times V$.", "Le volume est déjà en litres."],
        correction: `$n(\\mathrm{H_2O}) = [\\mathrm{H_2O}]\\times V = 55{,}5\\times${fm(V)} = ${fm(n)}$ mol.`,
      };
    }
    if (type === 3) {
      const nI = choisir(r, QUANTITES_IONS);
      const V = nI / h;
      return {
        ...base,
        titre: "Défi 2 — Quel volume d'eau pure pour une quantité d'ions ?",
        consigne: "Calcule le volume d'eau pure, à 25 °C, qui contient cette quantité d'ions $\\mathrm{H_3O^+}$, en litres.",
        donnees: [`Quantité d'ions : $n(\\mathrm{H_3O^+}) = ${texSci(nI, 2)}\\ \\mathrm{mol}$`, "À 25 °C : $[\\mathrm{H_3O^+}] = 10^{-7}$ mol·L⁻¹"],
        nombre: { attendu: V, unite: "L", invite: "Ex. 0,25" },
        erreursTypiques: [{ valeur: nI * h, tolRel: 0.03, message: "Tu as multiplié $n$ par la concentration. Pour un volume, divise : $V=n/[\\mathrm{H_3O^+}]$." }],
        indices: ["La relation $n=[\\mathrm{H_3O^+}]\\times V$ relie la quantité de matière, la concentration et le volume.", "Isole l'inconnue $V$ dans cette relation."],
        correction: `$V=\\dfrac{n(\\mathrm{H_3O^+})}{[\\mathrm{H_3O^+}]}=\\dfrac{${texSci(nI, 2)}}{10^{-7}}=${fm(V)}\\ \\mathrm{L}$.`,
      };
    }
    const rapport = 55.5 / h;
    return {
      ...base,
      titre: "Défi 2 — Combien de molécules d'eau pour un ion ?",
      consigne: "Calcule le nombre de molécules d'eau pour un ion $\\mathrm{H_3O^+}$ dans l'eau pure à 25 °C.",
      donnees: ["$[\\mathrm{H_3O^+}] = 10^{-7}$ mol·L⁻¹", "$[\\mathrm{H_2O}] \\approx 55{,}5$ mol·L⁻¹"],
      nombre: { attendu: rapport, tolRel: 0.03, unite: "molécules par ion", invite: "Ex. 5,6e8" },
      erreursTypiques: [{ valeur: h / 55.5, tolRel: 0.03, message: "Tu as calculé le nombre d'ions par molécule d'eau ; on demande le nombre de molécules d'eau par ion." }],
      indices: ["Compare les deux concentrations : le rapport des quantités de matière est celui des concentrations.", "Le nombre cherché est $[\\mathrm{H_2O}]$ divisée par $[\\mathrm{H_3O^+}]$."],
      correction: `$\\dfrac{[\\mathrm{H_2O}]}{[\\mathrm{H_3O^+}]} = \\dfrac{55{,}5}{10^{-7}} \\approx ${texSci(rapport, 3)}$.\nIl y a donc environ un ion $\\mathrm{H_3O^+}$ pour $5{,}55\\times10^{8}$ molécules d'eau (arrondi : $5{,}6\\times10^{8}$) : une transformation extrêmement limitée.`,
    };
  },
};

const defi3: DefiGen<E10> = {
  id: "e10-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    const vraie = choisir(r, AFFIRMATIONS_VRAIES);
    const fausses = MELANGE(r, AFFIRMATIONS_FAUSSES).slice(0, 3);
    const opts = MELANGE(r, [vraie, ...fausses]);
    return {
      id: "e10-d3",
      niveau: "raisonnement",
      titre: "Défi 3 — Juger des affirmations",
      consigne: "Une seule de ces affirmations sur l'autoprotolyse de l'eau est exacte. Laquelle ?",
      donnees: ["Pense à l'équation, au rôle des deux sens et à l'ordre de grandeur des populations."],
      saisie: "choix",
      choix: { options: opts, bonne: opts.indexOf(vraie) },
      indices: [
        "Une double flèche indique deux sens qui se produisent en même temps.",
        "Dans l'eau pure, les seuls ions viennent de l'eau elle-même.",
        "Un équilibre chimique est dynamique : les transformations ne s'arrêtent pas.",
      ],
      correction:
        `L'affirmation exacte est : « ${vraie} »\n` +
        "Les autres sont fausses : l'autoprotolyse est limitée (un ion pour environ $5{,}55\\times10^{8}$ molécules), réversible (double flèche), elle se produit sans rien dissoudre, et elle forme toujours autant d'ions $\\mathrm{H_3O^+}$ que d'ions $\\mathrm{OH^-}$, à partir de deux molécules d'eau.",
    };
  },
};

const def: ExperienceDef<E10> = {
  num: 10,
  famille: "autoprotolyse",
  titre: "Autoprotolyse de l'eau",
  objectifs: [4],
  resume: "Observe à l'échelle microscopique comment deux molécules d'eau donnent $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$, et comment les ions se recombinent.",
  hypotheses: [
    "Eau pure à 25 °C : aucune espèce dissoute.",
    "Le dessin est schématique : cinq sites seulement et très peu de molécules par rapport à la réalité.",
    "Un ion $\\mathrm{H^+}$ n'existe pas seul : il s'associe toujours à une molécule d'eau.",
  ],
  avertissement: "Représentation schématique : les proportions visibles ne correspondent pas aux populations réelles.",
  defaut: DEFAUT_10,
  Scene: Scene10,
  Controles: Controles10,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
};
export default def;
