/** Contenu pédagogique de l'expérience 3 : dissolution de différents composés ioniques. */
import { bilan, equationDissolution, fr, texEquation } from "@/lib/solutionsChimie/chimie";
import { COMPOSES, COMPOSES_IDS, IONS, type ComposeId, type IonId } from "@/lib/solutionsChimie/donnees";
import { choisir, entier, surGrille } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { comptes } from "../02/dissolution";
import { qcm } from "../02/partage";
import type { E3 } from "./Scene";

const nom = (id: ComposeId) => COMPOSES[id].nom;
const tex = (id: ComposeId) => `$${COMPOSES[id].tex}$`;
const texIon = (ion: IonId) => `$${IONS[ion].tex}$`;

export const ETAPES_3: EtapeComprendre<E3>[] = [
  {
    titre: "1. Un cristal dans les bonnes proportions",
    quoi: "Le cristal de chlorure de calcium $\\mathrm{CaCl_2}$ contient des ions $\\mathrm{Ca^{2+}}$ et $\\mathrm{Cl^-}$ : deux ions chlorure pour un ion calcium (ici $2$ unités : $2$ ions $\\mathrm{Ca^{2+}}$ et $4$ ions $\\mathrm{Cl^-}$).",
    pourquoi: "Les charges doivent se compenser : un ion $\\mathrm{Ca^{2+}}$ (charge $+2$) est équilibré par deux ions $\\mathrm{Cl^-}$ (charge $-1$ chacun).",
    propriete: "Un cristal ionique est électriquement neutre ; sa formule donne les proportions des ions.",
    resultat: "$2\\times(+2) + 4\\times(-1) = 0$.",
    etat: { compose: "CaCl2", n: 2, phase: 1 },
    dureeMs: 5000,
  },
  {
    titre: "2. Introduction dans l'eau",
    quoi: "Le cristal est placé dans l'eau, au fond du bécher.",
    pourquoi: "Les molécules d'eau entrent en contact avec les ions de la surface.",
    propriete: "La dissolution commence à l'interface entre le solide et l'eau.",
    resultat: "Le cristal est encore entier.",
    etat: { compose: "CaCl2", n: 2, phase: 2 },
    dureeMs: 3500,
  },
  {
    titre: "3. Les molécules d'eau s'orientent",
    quoi: "Le côté O ($\\delta^-$) de l'eau se tourne vers les ions $\\mathrm{Ca^{2+}}$ ; le côté H ($\\delta^+$) vers les ions $\\mathrm{Cl^-}$.",
    pourquoi: "La molécule d'eau est polaire : elle a un côté négatif et un côté positif.",
    propriete: "Des charges de signes opposés s'attirent.",
    resultat: "Chaque ion de surface est entouré de molécules d'eau orientées.",
    etat: { compose: "CaCl2", n: 2, phase: 3 },
    dureeMs: 5000,
  },
  {
    titre: "4. Séparation des ions",
    quoi: "Les ions quittent le cristal en gardant leur charge.",
    pourquoi: "L'attraction de l'eau compense celle du cristal.",
    propriete: "Chaque ion conserve sa charge : un ion calcium reste $\\mathrm{Ca^{2+}}$.",
    resultat: "Des ions $\\mathrm{Ca^{2+}}$ et $\\mathrm{Cl^-}$ passent en solution.",
    etat: { compose: "CaCl2", n: 2, phase: 4 },
    dureeMs: 4500,
  },
  {
    titre: "5. Dispersion et proportions",
    quoi: "Les ions se dispersent dans l'eau ; on compte $2$ ions $\\mathrm{Ca^{2+}}$ et $4$ ions $\\mathrm{Cl^-}$.",
    pourquoi: "Aucun ion n'est créé ni perdu : on retrouve les ions du cristal.",
    propriete: "Les nombres d'ions suivent les indices de la formule du composé.",
    resultat: "Il y a deux fois plus d'ions $\\mathrm{Cl^-}$ que d'ions $\\mathrm{Ca^{2+}}$.",
    etat: { compose: "CaCl2", n: 2, phase: 5 },
    dureeMs: 4500,
  },
  {
    titre: "6. Équation et conservation",
    quoi: "On écrit $\\mathrm{CaCl_2}_{(\\mathrm{s})}\\longrightarrow\\mathrm{Ca^{2+}}_{(\\mathrm{aq})}+2\\,\\mathrm{Cl^-}_{(\\mathrm{aq})}$ et on compte atomes et charges de chaque côté.",
    pourquoi: "Une équation traduit une transformation : rien ne se crée, rien ne se perd.",
    propriete: "Conservation des éléments ($1$ Ca et $2$ Cl de chaque côté) et de la charge ($0 = 0$).",
    resultat: "L'équation est équilibrée en éléments et en charge. Hypothèse : dissolution complète, sans réaction secondaire significative.",
    etat: { compose: "CaCl2", n: 2, phase: 6 },
    dureeMs: 5000,
  },
  {
    titre: "7. Un autre composé : le sulfate de sodium",
    quoi: "Pour $\\mathrm{Na_2SO_4}$ ($2$ unités), on compte $4$ ions $\\mathrm{Na^+}$ et $2$ ions $\\mathrm{SO_4^{2-}}$.",
    pourquoi: "Un ion sulfate porte deux charges négatives : il faut deux ions sodium pour le compenser.",
    propriete: "$\\mathrm{Na_2SO_4}_{(\\mathrm{s})}\\longrightarrow 2\\,\\mathrm{Na^+}_{(\\mathrm{aq})}+\\mathrm{SO_4^{2-}}_{(\\mathrm{aq})}$ ; charge : $2\\times(+1)+(-2)=0$.",
    resultat: "Les proportions changent d'un composé à l'autre, la neutralité électrique reste.",
    etat: { compose: "Na2SO4", n: 2, phase: 6 },
    dureeMs: 5000,
  },
];

export const GUIDEES_3: ActiviteGuidee<E3>[] = [
  {
    id: "e03-g1",
    titre: "Proportions pour le chlorure de calcium",
    situation: "Le chlorure de calcium $\\mathrm{CaCl_2}$ est un composé ionique : sa formule contient un indice $2$.",
    depart: { compose: "NaCl", n: 2, phase: 1 },
    manipulation: "Choisis $\\mathrm{CaCl_2}$, règle $3$ unités formulaires, puis place la phase sur 6.",
    manipulee: (e) => e.compose === "CaCl2" && e.n === 3 && e.phase === 6,
    prediction: { question: "Pour $3$ unités formulaires de $\\mathrm{CaCl_2}$, combien d'ions $\\mathrm{Cl^-}$ en solution ?", choix: ["3", "6", "9"], bonne: 1 },
    observation: (e) => `Pour ${e.n} unités de ${COMPOSES[e.compose].texte} : ${comptes(e.compose, e.n).cation} ions ${IONS[COMPOSES[e.compose].cation.ion].texte} et ${comptes(e.compose, e.n).anion} ions ${IONS[COMPOSES[e.compose].anion.ion].texte}.`,
    verification: "Relis le tableau de dénombrement : combien d'ions $\\mathrm{Cl^-}$ pour $3$ unités de $\\mathrm{CaCl_2}$ ?",
    explication: "Dans la formule $\\mathrm{CaCl_2}$, l'indice $2$ indique deux ions $\\mathrm{Cl^-}$ par unité formulaire : $3\\times 2 = 6$.",
    conclusion: "Les nombres d'ions suivent les indices de la formule : $\\mathrm{CaCl_2}$ libère $1$ ion $\\mathrm{Ca^{2+}}$ et $2$ ions $\\mathrm{Cl^-}$.",
  },
  {
    id: "e03-g2",
    titre: "Charges et sulfate de sodium",
    situation: "Le sulfate de sodium $\\mathrm{Na_2SO_4}$ contient un ion à deux charges négatives.",
    depart: { compose: "NaCl", n: 2, phase: 1 },
    manipulation: "Choisis $\\mathrm{Na_2SO_4}$, règle $2$ unités formulaires et place la phase sur 6.",
    manipulee: (e) => e.compose === "Na2SO4" && e.n === 2 && e.phase === 6,
    prediction: { question: "Une unité formulaire $\\mathrm{Na_2SO_4}$ libère :", choix: ["$1$ ion $\\mathrm{Na^+}$ et $1$ ion $\\mathrm{SO_4^{2-}}$", "$2$ ions $\\mathrm{Na^+}$ et $1$ ion $\\mathrm{SO_4^{2-}}$", "$2$ ions $\\mathrm{Na^+}$ et $2$ ions $\\mathrm{SO_4^{2-}}$"], bonne: 1 },
    observation: (e) => {
      const c = comptes(e.compose, e.n);
      const co = COMPOSES[e.compose];
      return `${e.n} unités de ${co.texte} : ${c.cation} ${IONS[co.cation.ion].texte} et ${c.anion} ${IONS[co.anion.ion].texte} ; charge totale : ${c.charge}.`;
    },
    verification: "Calcule la charge totale avec le tableau : $2\\times(+1)+1\\times(-2)$ pour une unité.",
    explication: "Pour que le cristal soit neutre, les charges positives et négatives se compensent : $2\\times(+1)+(-2)=0$.",
    conclusion: "$\\mathrm{Na_2SO_4}$ libère $2$ ions $\\mathrm{Na^+}$ et $1$ ion $\\mathrm{SO_4^{2-}}$ ; la charge totale reste nulle.",
  },
  {
    id: "e03-g3",
    titre: "Vérifier une équation de dissolution",
    situation: "Pour le nitrate de magnésium $\\mathrm{Mg(NO_3)_2}$, on veut contrôler la conservation des éléments et de la charge.",
    depart: { compose: "NaCl", n: 1, phase: 1 },
    manipulation: "Choisis $\\mathrm{Mg(NO_3)_2}$ et lis l'équation et le bilan dans le tableau.",
    manipulee: (e) => e.compose === "MgNO32",
    prediction: { question: "Pour $\\mathrm{Mg(NO_3)_2}$, la charge totale est-elle conservée dans l'équation de dissolution ?", choix: ["Oui : $0$ avant, $(+2)+2\\times(-1)=0$ après", "Non : $0$ avant, $+2$ après", "Non : $0$ avant, $-2$ après"], bonne: 0 },
    observation: (e) => {
      const b = bilan(equationDissolution(e.compose));
      return `${COMPOSES[e.compose].texte} : charge ${b.chargeGauche} → ${b.chargeDroite} ; éléments conservés : ${b.elementsOk ? "oui" : "non"}.`;
    },
    verification: "Compare ta prédiction à la ligne « Charge avant → après » du tableau.",
    explication: "L'ion $\\mathrm{Mg^{2+}}$ porte $+2$ et chacun des deux ions $\\mathrm{NO_3^-}$ porte $-1$ : la somme est nulle, comme pour le solide.",
    conclusion: "Pour tout composé ionique, une équation de dissolution correcte conserve les éléments et la charge.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

const defi1: DefiGen<E3> = {
  id: "e03-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const id = choisir(r, COMPOSES_IDS);
    const co = COMPOSES[id];
    const cation = r() < 0.5;
    const bonneIon = cation ? co.cation.ion : co.anion.ion;
    const pool: IonId[] = cation ? ["Na", "K", "Ca", "Mg"] : ["Cl", "NO3", "SO4"];
    const autres = pool.filter((i) => i !== bonneIon);
    const fausses = [...autres.map((i) => texIon(i)), cation ? texIon("H3O") : texIon("OH")].slice(0, 3);
    return {
      id: "e03-d1",
      niveau: "decouverte",
      titre: cation ? "Identifier le cation" : "Identifier l'anion",
      consigne: `Quel ${cation ? "cation" : "anion"} le ${nom(id)} ${tex(id)} libère-t-il en solution ?`,
      donnees: ["Aide-toi de l'animation et de la légende des ions."],
      saisie: "choix",
      choix: qcm(r, texIon(bonneIon), fausses),
      indices: ["Regarde les ions dessinés dans le cristal et dans la légende.", `Un cation porte une charge positive, un anion une charge négative.`],
      correction: `Le ${nom(id)} est formé d'ions ${texIon(co.cation.ion)} (${IONS[co.cation.ion].nom}) et ${texIon(co.anion.ion)} (${IONS[co.anion.ion].nom}).\nLe ${cation ? "cation" : "anion"} est donc ${texIon(bonneIon)}.`,
    };
  },
};

const defi2: DefiGen<E3> = {
  id: "e03-d2",
  niveau: "application",
  tirer: (r) => {
    const id = choisir(r, COMPOSES_IDS);
    const co = COMPOSES[id];
    const v = entier(r, 0, 2);
    const N = entier(r, 2, 9);
    if (v === 0) {
      return {
        id: "e03-d2",
        niveau: "application",
        titre: "Compter les anions",
        consigne: `Combien d'ions ${texIon(co.anion.ion)} apparaissent en solution ?`,
        donnees: [`On dissout complètement $N = ${N}$ unités formulaires de ${tex(id)}.`, `Équation : $${texEquation(equationDissolution(id))}$`],
        saisie: "nombre",
        nombre: { attendu: co.anion.nu * N, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: co.anion.nu > 1 ? [{ valeur: N, tolRel: 0.001, message: "Tu as oublié le coefficient de l'équation : il y a plusieurs ions par unité formulaire." }] : [{ valeur: 2 * N, tolRel: 0.001, message: "Tu as compté tous les ions ; la question porte seulement sur l'anion." }],
        indices: ["Lis le coefficient devant l'ion dans l'équation.", "Multiplie ce coefficient par $N$."],
        correction: `Une unité ${tex(id)} libère ${co.anion.nu} ion${co.anion.nu > 1 ? "s" : ""} ${texIon(co.anion.ion)}.\n$${co.anion.nu}\\times ${N} = ${co.anion.nu * N}$ ions.`,
      };
    }
    if (v === 1) {
      const tot = (co.cation.nu + co.anion.nu) * N;
      return {
        id: "e03-d2",
        niveau: "application",
        titre: "Nombre total d'ions",
        consigne: "Combien d'ions (de toutes sortes) la solution contient-elle ?",
        donnees: [`On dissout complètement $N = ${N}$ unités formulaires de ${tex(id)}.`],
        saisie: "nombre",
        nombre: { attendu: tot, tolAbs: 0.01, invite: "un nombre entier" },
        erreursTypiques: [{ valeur: 2 * N, tolRel: 0.001, message: "Tu as compté un cation et un anion par unité : regarde les coefficients de l'équation." }],
        indices: [`Écris l'équation de dissolution de ${tex(id)}.`, "Additionne les coefficients des deux ions, puis multiplie par $N$."],
        correction: `Une unité libère ${co.cation.nu} ion${co.cation.nu > 1 ? "s" : ""} ${texIon(co.cation.ion)} et ${co.anion.nu} ion${co.anion.nu > 1 ? "s" : ""} ${texIon(co.anion.ion)}, soit ${co.cation.nu + co.anion.nu} ions.\n$${co.cation.nu + co.anion.nu}\\times ${N} = ${tot}$ ions.`,
      };
    }
    const x = surGrille(r, 0.05, 0.5, 0.05);
    return {
      id: "e03-d2",
      niveau: "application",
      titre: "Quantité d'ions libérés",
      consigne: `Quelle quantité d'ions ${texIon(co.cation.ion)} (en mol) passe en solution ?`,
      donnees: [`On dissout complètement ${fr(x, 2)} mol de ${tex(id)}.`, `Équation : $${texEquation(equationDissolution(id))}$`],
      saisie: "nombre",
      nombre: { attendu: co.cation.nu * x, tolRel: 0.02, unite: "mol" },
      erreursTypiques: [{ valeur: x * (co.cation.nu === 1 ? co.anion.nu : 1), message: "Tu as utilisé le coefficient de l'autre ion." }].filter((t) => Math.abs(t.valeur - co.cation.nu * x) > 1e-9),
      indices: ["Les quantités de matière suivent les coefficients de l'équation.", `Coefficient de ${texIon(co.cation.ion)} : ${co.cation.nu}.`],
      correction: `L'équation donne ${co.cation.nu} ion${co.cation.nu > 1 ? "s" : ""} ${texIon(co.cation.ion)} par unité ${tex(id)}.\n$n = ${co.cation.nu}\\times ${fr(x, 2)} = ${fr(co.cation.nu * x, 2)}$ mol.`,
    };
  },
};

/** Écritures fausses d'une équation de dissolution (utilisées comme distracteurs du défi 3). */
export function equationsFausses(id: ComposeId): string[] {
  const co = COMPOSES[id];
  const s = `${co.tex}_{(\\mathrm{s})}`;
  const aq = (ion: IonId, c: number) => `${c > 1 ? c : ""}${IONS[ion].tex}_{(\\mathrm{aq})}`;
  const juste = texEquation(equationDissolution(id));
  const cands: string[] = [];
  cands.push(`${s} \\longrightarrow ${aq(co.cation.ion, 1)} + ${aq(co.anion.ion, 1)}`);
  cands.push(`${s} \\longrightarrow ${aq(co.cation.ion, co.anion.nu)} + ${aq(co.anion.ion, co.cation.nu)}`);
  const autreAn: IonId = (["Cl", "NO3", "SO4"] as IonId[]).find((i) => i !== co.anion.ion)!;
  cands.push(`${s} \\longrightarrow ${aq(co.cation.ion, co.cation.nu)} + ${aq(autreAn, co.anion.nu)}`);
  const autreCat: IonId = (["Na", "K", "Ca", "Mg"] as IonId[]).find((i) => i !== co.cation.ion)!;
  cands.push(`${s} \\longrightarrow ${aq(autreCat, co.cation.nu)} + ${aq(co.anion.ion, co.anion.nu)}`);
  cands.push(`${s} \\longrightarrow ${aq("H3O", 1)} + ${aq("OH", 1)}`);
  return [...new Set(cands)].filter((c) => c !== juste);
}

const defi3: DefiGen<E3> = {
  id: "e03-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    const id = choisir(r, COMPOSES_IDS);
    const co = COMPOSES[id];
    if (r() < 0.5) {
      const juste = `$${texEquation(equationDissolution(id))}$`;
      const fausses = equationsFausses(id).slice(0, 3).map((x) => `$${x}$`);
      return {
        id: "e03-d3",
        niveau: "raisonnement",
        titre: "Choisir la bonne équation",
        consigne: `Quelle équation décrit correctement la dissolution du ${nom(id)} ${tex(id)} ?`,
        donnees: ["Une équation correcte conserve les éléments et la charge."],
        saisie: "choix",
        choix: qcm(r, juste, fausses),
        indices: ["Compte les atomes de chaque élément de chaque côté.", "Vérifie que la charge totale est la même des deux côtés (nulle à gauche)."],
        correction: `La bonne équation est ${juste}.\nÀ gauche la charge est nulle ; à droite $${co.cation.nu}\\times(${IONS[co.cation.ion].z > 0 ? "+" : ""}${IONS[co.cation.ion].z}) + ${co.anion.nu}\\times(${IONS[co.anion.ion].z}) = 0$. Les éléments sont conservés.`,
      };
    }
    const n = entier(r, 2, 6);
    const T = (co.cation.nu + co.anion.nu) * n;
    return {
      id: "e03-d3",
      niveau: "raisonnement",
      titre: "Retrouver le composé",
      consigne: `Règle la scène (phase 6) pour que la solution contienne exactement ${T} ions au total, pour le composé ${tex(id)}.`,
      donnees: [`Composé imposé : ${tex(id)}. Choisis le nombre d'unités formulaires.`],
      saisie: "etat",
      etat: {
        cible: (e) => e.phase === 6 && e.compose === id && (COMPOSES[e.compose].cation.nu + COMPOSES[e.compose].anion.nu) * e.n === T,
        depart: { compose: id === "NaCl" ? "KCl" : "NaCl", n: 1, phase: 1 },
        consigneCommande: "Choisis le composé, le nombre d'unités formulaires et la phase.",
      },
      indices: [`Combien d'ions une unité de ${tex(id)} libère-t-elle ?`, "Divise le nombre total d'ions par ce nombre."],
      correction: `Une unité ${tex(id)} libère ${co.cation.nu} + ${co.anion.nu} = ${co.cation.nu + co.anion.nu} ions.\n$${T} \\div ${co.cation.nu + co.anion.nu} = ${n}$ : il faut ${n} unités formulaires, et la phase 6.`,
    };
  },
};

export const DEFIS_3: DefiGen<E3>[] = [defi1, defi2, defi3];
