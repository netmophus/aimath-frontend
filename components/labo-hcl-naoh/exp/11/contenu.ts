/** Expérience 11 : étapes, activités guidées, défis et exemples (courbes du pH et influence de la température). */
import { sci, TEMPERATURES, pKe, pHNeutre, positionDomaine, type Temperature } from "@/lib/hclNaoh/moteur";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { calculer11, classerPH, phCourbe, texConc, tn, txt, type E11 } from "./modele";

const B: E11 = { s: "NaOH", T: 25, logC: -3, toutesT: false, reference: false };

export const ETAPES11: EtapeComprendre<E11>[] = [
  {
    titre: "La courbe de HCl",
    quoi: "Le graphique porte le pH en fonction de $\\log C$. Pour $\\mathrm{HCl}$ à $C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, le point est à $\\mathrm{pH}=3$ : la courbe est une droite qui descend.",
    pourquoi: "$\\mathrm{HCl}$ fournit des ions hydronium en quantité $C$ : plus la solution est concentrée, plus le pH est bas.",
    propriete: "$\\mathrm{pH}\\approx-\\log C$ (domaine du programme : de $10^{-6}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$).",
    resultat: "La droite de $\\mathrm{HCl}$ a une pente de $-1$ et ne fait pas intervenir $K_e$.",
    etat: { ...B, s: "HCl" },
  },
  {
    titre: "La courbe de NaOH à 25 °C",
    quoi: "Pour $\\mathrm{NaOH}$ à $25\\ ^\\circ\\mathrm{C}$ et $C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, le point est à $\\mathrm{pH}=11$ : la droite monte avec $\\log C$.",
    pourquoi: "$\\mathrm{NaOH}$ fournit des ions hydroxyde en quantité $C$ ; $[\\mathrm{H_3O^+}]$ vaut alors $K_e/C$, qui diminue quand $C$ augmente.",
    propriete: "$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ avec $\\mathrm{p}K_e=14$ à $25\\ ^\\circ\\mathrm{C}$.",
    resultat: "$\\mathrm{pH}\\approx14-3=11$ ; la droite de $\\mathrm{NaOH}$ a une pente de $+1$.",
    etat: { ...B },
  },
  {
    titre: "Refroidir à 0 °C",
    quoi: "Tu choisis $0\\ ^\\circ\\mathrm{C}$ : la droite de $\\mathrm{NaOH}$ monte d'une unité de pH, le point passe à $\\mathrm{pH}=12$ ; la droite de $\\mathrm{HCl}$ ne bouge pas.",
    pourquoi: "À $0\\ ^\\circ\\mathrm{C}$, $K_e=10^{-15}$ donc $\\mathrm{p}K_e=15$ : $[\\mathrm{H_3O^+}]=K_e/C$ est dix fois plus petite.",
    propriete: "$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ avec $\\mathrm{p}K_e=15$ à $0\\ ^\\circ\\mathrm{C}$.",
    resultat: "$\\mathrm{pH}\\approx15-3=12$. Seule l'ordonnée à l'origine de $\\mathrm{NaOH}$ change.",
    etat: { ...B, T: 0 },
  },
  {
    titre: "Chauffer à 60 °C",
    quoi: "Tu choisis $60\\ ^\\circ\\mathrm{C}$ : la droite de $\\mathrm{NaOH}$ descend d'une unité de pH par rapport à $25\\ ^\\circ\\mathrm{C}$, le point passe à $\\mathrm{pH}=10$.",
    pourquoi: "À $60\\ ^\\circ\\mathrm{C}$, $K_e=10^{-13}$ donc $\\mathrm{p}K_e=13$.",
    propriete: "$\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ avec $\\mathrm{p}K_e=13$ à $60\\ ^\\circ\\mathrm{C}$.",
    resultat: "$\\mathrm{pH}\\approx13-3=10$.",
    etat: { ...B, T: 60 },
  },
  {
    titre: "Comparer les trois températures",
    quoi: "Les trois droites de $\\mathrm{NaOH}$ sont tracées : elles sont parallèles et décalées d'une unité de pH.",
    pourquoi: "La pente $+1$ vient de $\\log C$ ; le décalage vient de $\\mathrm{p}K_e$, qui prend les valeurs $15$, $14$ et $13$.",
    propriete: "Ordonnée à l'origine de la droite de $\\mathrm{NaOH}$ : $\\mathrm{p}K_e$.",
    resultat: "Une température plus élevée abaisse la droite de $\\mathrm{NaOH}$ ; celle de $\\mathrm{HCl}$ reste la même dans ce modèle.",
    etat: { ...B, toutesT: true },
  },
  {
    titre: "7 n'est pas le pH de neutralité à 60 °C",
    quoi: "À $60\\ ^\\circ\\mathrm{C}$ et $C=10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, la solution de $\\mathrm{NaOH}$ a $\\mathrm{pH}\\approx7$, au-dessus du repère de neutralité à $6{,}5$.",
    pourquoi: "Le pH de neutralité vaut $\\mathrm{p}K_e/2$ : il dépend de la température ($7{,}5$ à $0\\ ^\\circ\\mathrm{C}$, $7$ à $25\\ ^\\circ\\mathrm{C}$, $6{,}5$ à $60\\ ^\\circ\\mathrm{C}$).",
    propriete: "Une solution est basique si $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$, donc si son pH dépasse $\\mathrm{p}K_e/2$.",
    resultat: "Un pH égal à $7$ peut correspondre à une solution basique : la valeur $7$ n'est pas universelle.",
    etat: { ...B, T: 60, logC: -6 },
  },
  {
    titre: "Les limites du domaine",
    quoi: "À $25\\ ^\\circ\\mathrm{C}$ et $C=10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$, la relation du programme donne $7$ pour $\\mathrm{NaOH}$ ; le modèle de référence donne environ $7{,}2$.",
    pourquoi: "À cette dilution, l'eau fournit des ions en quantité comparable à celle du soluté : il faut un bilan de charge qui en tienne compte.",
    propriete: "Domaine du programme : $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; le modèle de référence reste un modèle idéal.",
    resultat: "Hors du domaine, la courbe du programme s'écarte de la courbe de référence : l'avertissement l'indique.",
    etat: { ...B, logC: -7, reference: true },
  },
];

const obs = (e: E11): string => {
  const c = calculer11(e);
  return `${e.s} à ${c.T} °C, C ≈ ${sci(c.C, 2)} mol·L⁻¹ : pH du programme ≈ ${txt(c.pHProg, 2)} ; pH de neutralité = ${txt(c.neutre, 1)} ; pKe = ${c.pKe}.`;
};

export const GUIDEES11: ActiviteGuidee<E11>[] = [
  {
    id: "e11-g1",
    titre: "NaOH à 60 °C",
    situation: "Une solution de $\\mathrm{NaOH}$ de concentration $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ est portée à $60\\ ^\\circ\\mathrm{C}$ (laboratoire virtuel).",
    depart: { ...B, logC: -4 },
    manipulation: "Choisis $\\mathrm{NaOH}$, la température $60\\ ^\\circ\\mathrm{C}$ et règle $\\log C$ sur $-2$.",
    manipulee: (e) => e.s === "NaOH" && e.T === 60 && Math.abs(e.logC + 2) < 0.05,
    prediction: {
      question: "Quel est le pH de cette solution ?",
      choix: ["$\\mathrm{pH}\\approx12$", "$\\mathrm{pH}\\approx11$", "$\\mathrm{pH}\\approx13$"],
      bonne: 1,
    },
    observation: obs,
    verification: "Lis le pH du point sur le graphique et dans le tableau, puis compare avec ta prédiction.",
    explication: "À $60\\ ^\\circ\\mathrm{C}$, $\\mathrm{p}K_e=13$ : $\\mathrm{pH}\\approx13+\\log10^{-2}=11$. À $25\\ ^\\circ\\mathrm{C}$, le même calcul donnerait $12$.",
    conclusion: "Pour une base forte, le pH dépend de la température par l'intermédiaire de $\\mathrm{p}K_e$.",
  },
  {
    id: "e11-g2",
    titre: "HCl et la température",
    situation: "Une solution de $\\mathrm{HCl}$ de concentration $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ est étudiée à $25\\ ^\\circ\\mathrm{C}$ puis refroidie à $0\\ ^\\circ\\mathrm{C}$.",
    depart: { ...B, s: "HCl", T: 25, logC: -2 },
    manipulation: "Garde $\\mathrm{HCl}$, règle $\\log C$ sur $-3$, puis choisis la température $0\\ ^\\circ\\mathrm{C}$.",
    manipulee: (e) => e.s === "HCl" && e.T === 0 && Math.abs(e.logC + 3) < 0.05,
    prediction: {
      question: "Dans le modèle du programme, que devient le pH de la solution de $\\mathrm{HCl}$ ?",
      choix: ["Il reste égal à $3$.", "Il passe à $4$.", "Il passe à $2$."],
      bonne: 0,
    },
    observation: obs,
    verification: "Compare le pH avant et après le changement de température, et regarde la droite de $\\mathrm{HCl}$ sur le graphique.",
    explication: "Dans ce modèle, $[\\mathrm{H_3O^+}]\\approx C$ : $\\mathrm{pH}\\approx-\\log C$ ne contient pas $K_e$. Seule la concentration en ions hydroxyde, minoritaire, dépend de $K_e$.",
    conclusion: "La droite de $\\mathrm{HCl}$ est la même aux trois températures, alors que celle de $\\mathrm{NaOH}$ se décale.",
  },
  {
    id: "e11-g3",
    titre: "Un pH de 7 qui n'est pas neutre",
    situation: "À $60\\ ^\\circ\\mathrm{C}$, une solution de $\\mathrm{NaOH}$ de concentration $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ a un pH proche de $7$.",
    depart: { ...B, T: 25, logC: -3 },
    manipulation: "Choisis $\\mathrm{NaOH}$, la température $60\\ ^\\circ\\mathrm{C}$ et règle $\\log C$ sur $-6$.",
    manipulee: (e) => e.s === "NaOH" && e.T === 60 && Math.abs(e.logC + 6) < 0.05,
    prediction: {
      question: "Comparé au pH de neutralité à cette température, ce pH de $7$ correspond à une solution…",
      choix: ["acide", "neutre", "basique"],
      bonne: 2,
    },
    observation: obs,
    verification: "Compare le point du graphique avec la ligne en tirets du pH de neutralité.",
    explication: "À $60\\ ^\\circ\\mathrm{C}$, $\\mathrm{p}K_e/2=6{,}5$ et $7>6{,}5$ : $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$, la solution est basique.",
    conclusion: "Pour classer une solution, on compare le pH à $\\mathrm{p}K_e/2$, pas toujours à $7$.",
  },
  {
    id: "e11-g4",
    titre: "Hors du domaine du programme",
    situation: "À $25\\ ^\\circ\\mathrm{C}$, une solution de $\\mathrm{NaOH}$ est très diluée : $C=10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: { ...B, logC: -3 },
    manipulation: "Règle $\\log C$ sur $-7$ et affiche le modèle de référence.",
    manipulee: (e) => e.s === "NaOH" && e.T === 25 && Math.abs(e.logC + 7) < 0.05 && e.reference,
    prediction: {
      question: "La relation du programme donne $\\mathrm{pH}\\approx7$. Que donne le modèle de référence ?",
      choix: ["Une valeur inférieure à $7$.", "Exactement $7$.", "Une valeur supérieure à $7$."],
      bonne: 2,
    },
    observation: (e) => `${obs(e)} pH de référence ≈ ${txt(calculer11(e).pHRef, 2)}.`,
    verification: "Lis le pH de référence dans le tableau et repère l'avertissement de domaine.",
    explication: "L'eau apporte des ions hydroxyde en plus de ceux de $\\mathrm{NaOH}$ : $[\\mathrm{OH^-}]$ dépasse $C$, donc $[\\mathrm{H_3O^+}]$ est plus petite que $10^{-7}$ et le pH dépasse $7$.",
    conclusion: "Hors du domaine, on utilise le modèle de référence, ou l'on signale que la relation approchée n'est pas fiable.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

const UNITE = "\\ \\mathrm{mol\\cdot L^{-1}}";
const tt = (T: number) => `$${T}\\ ^\\circ\\mathrm{C}$`;
const mantisses = [1, 2, 5] as const;

/** Défi 1 : pH de neutralité. */
function defi1(rng: () => number): Defi<E11> {
  const T = choisir(rng, TEMPERATURES);
  const n = pHNeutre(T);
  const vals = [6.5, 7, 7.5, 14, 13, 15];
  const options = [n, ...vals.filter((v) => v !== n).slice(0, 3)].map((v) => ({ v, r: rng() })).sort((a, b) => a.r - b.r);
  return {
    id: "e11-d1", niveau: "decouverte", titre: "Le pH de neutralité",
    consigne: "Quel est le pH de neutralité (pH d'une solution où $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$) à cette température ?",
    donnees: [`Température : ${tt(T)}`, `$K_e=10^{-${pKe(T)}}$`],
    saisie: "choix", choix: { options: options.map((o) => `$\\mathrm{pH}=${tn(o.v, 1)}$`), bonne: options.findIndex((o) => o.v === n) },
    indices: ["À la neutralité, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ et $[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=K_e$.", "Donc $[\\mathrm{H_3O^+}]=\\sqrt{K_e}$.", "$\\mathrm{pH}=-\\log\\sqrt{K_e}=\\dfrac{\\mathrm{p}K_e}{2}$."],
    correction: `$\\mathrm{pH_{neutre}}=\\dfrac{\\mathrm{p}K_e}{2}=\\dfrac{${pKe(T)}}{2}=${tn(n, 1)}$ à ${tt(T)}.`,
  };
}

/** Défi 2 : pH de NaOH selon C et T. */
function defi2(rng: () => number): Defi<E11> {
  const T = choisir(rng, TEMPERATURES);
  const m = choisir(rng, mantisses);
  const k = choisir(rng, [2, 3, 4, 5]);
  const C = m * 10 ** -k;
  const ph = pKe(T) + Math.log10(C);
  return {
    id: "e11-d2", niveau: "application", titre: "pH de NaOH à une température donnée",
    consigne: "Calcule le pH de la solution de $\\mathrm{NaOH}$ (réponse à $0{,}05$ près).",
    donnees: [`Température : ${tt(T)} ($\\mathrm{p}K_e=${pKe(T)}$)`, `$C=${m}\\times10^{-${k}}${UNITE}$`],
    saisie: "nombre", nombre: { attendu: ph, tolAbs: 0.05, invite: "Ex. 11,3" },
    erreursTypiques: [{ valeur: -Math.log10(C), tolRel: 0.01, message: "Tu as utilisé la relation de $\\mathrm{HCl}$ ; pour $\\mathrm{NaOH}$, $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$." }],
    indices: ["Utilise $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ avec le $\\mathrm{p}K_e$ de la température donnée.", `$\\log C=\\log\\left(${m}\\times10^{-${k}}\\right)=\\log ${m}-${k}$.`, `$\\mathrm{p}K_e=${pKe(T)}$ : ajoute-le à $\\log C$.`],
    correction: `$\\mathrm{pH}\\approx${pKe(T)}+\\log\\left(${m}\\times10^{-${k}}\\right)=${pKe(T)}+(${tn(Math.log10(C), 2)})\\approx${tn(ph, 2)}$.`,
  };
}

/** Défi 3 : pH de HCl (la température ne change pas la relation). */
function defi3(rng: () => number): Defi<E11> {
  const T = choisir(rng, TEMPERATURES);
  const m = choisir(rng, mantisses);
  const k = choisir(rng, [2, 3, 4, 5]);
  const C = m * 10 ** -k;
  const ph = -Math.log10(C);
  return {
    id: "e11-d3", niveau: "application", titre: "pH de HCl à une température donnée",
    consigne: "Calcule le pH de la solution de $\\mathrm{HCl}$ (réponse à $0{,}05$ près).",
    donnees: [`Température : ${tt(T)}`, `$C=${m}\\times10^{-${k}}${UNITE}$`],
    saisie: "nombre", nombre: { attendu: ph, tolAbs: 0.05, invite: "Ex. 3,3" },
    erreursTypiques: [{ valeur: pKe(T) + Math.log10(C), tolRel: 0.01, message: "Tu as utilisé la relation de $\\mathrm{NaOH}$ ; pour $\\mathrm{HCl}$, $\\mathrm{pH}\\approx-\\log C$ et $\\mathrm{p}K_e$ n'intervient pas." }],
    indices: ["Pour $\\mathrm{HCl}$, $[\\mathrm{H_3O^+}]\\approx C$.", "$\\mathrm{pH}\\approx-\\log C$, sans $\\mathrm{p}K_e$.", `$-\\log C=-\\log ${m}+${k}$.`],
    correction: `$\\mathrm{pH}\\approx-\\log C=-\\log\\left(${m}\\times10^{-${k}}\\right)=${k}-\\log ${m}\\approx${tn(ph, 2)}$ ; la température ${T} °C n'intervient pas dans cette relation.`,
  };
}

/** Défi 4 : régler T et log C pour obtenir un pH de NaOH donné. */
function defi4(rng: () => number): Defi<E11> {
  const T = choisir(rng, TEMPERATURES);
  const logC0 = surGrille(rng, -5, -1.99, 0.5);
  const cible = pKe(T) + logC0;
  return {
    id: "e11-d4", niveau: "raisonnement", titre: "Obtenir un pH donné",
    consigne: `Règle l'outil pour qu'une solution de $\\mathrm{NaOH}$ à ${tt(T)} ait un pH de $${tn(cible, 1)}$ (à $0{,}05$ près).`,
    donnees: [`Solution : $\\mathrm{NaOH}$ à ${tt(T)}`, `pH visé : $${tn(cible, 1)}$`],
    saisie: "etat",
    etat: {
      cible: (e) => e.s === "NaOH" && e.T === T && Math.abs(phCourbe("NaOH", e.T, e.logC) - cible) <= 0.05 + 1e-6,
      depart: { s: "NaOH", T, logC: -3, toutesT: false, reference: false },
      consigneCommande: "La solution et la température sont imposées : règle seulement $\\log C$ (le pH n'est pas affiché).",
    },
    indices: ["Pour $\\mathrm{NaOH}$, $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$.", `À ${T} °C, $\\mathrm{p}K_e=${pKe(T)}$.`, `Il faut $\\log C=${tn(cible, 1)}-${pKe(T)}$.`],
    correction: `$\\log C=\\mathrm{pH}-\\mathrm{p}K_e=${tn(cible, 1)}-${pKe(T)}=${tn(logC0, 1)}$, soit $C=10^{${tn(logC0, 1)}}\\approx${texConc(10 ** logC0)}${UNITE}$.`,
  };
}

/** Défi 5 : décalage de la courbe de NaOH quand la température change. */
function defi5(rng: () => number): Defi<E11> {
  const paires: Array<[Temperature, Temperature]> = [[25, 60], [25, 0], [0, 60], [60, 0], [0, 25], [60, 25]];
  const [T1, T2] = choisir(rng, paires);
  const k = choisir(rng, [2, 3, 4]);
  const d = pKe(T2) - pKe(T1);
  return {
    id: "e11-d5", niveau: "raisonnement", titre: "Décalage de la courbe de NaOH",
    consigne: "De combien varie le pH d'une même solution de $\\mathrm{NaOH}$ quand la température change ? Donne la variation $\\mathrm{pH}_2-\\mathrm{pH}_1$ (avec son signe).",
    donnees: [`Concentration : $10^{-${k}}${UNITE}$ (inchangée)`, `État 1 : ${tt(T1)}`, `État 2 : ${tt(T2)}`],
    saisie: "nombre", nombre: { attendu: d, tolAbs: 0.05, invite: "Ex. -1" },
    erreursTypiques: [{ valeur: -d, tolRel: 0.01, message: "Le signe est inversé : calcule $\\mathrm{p}K_e(2)-\\mathrm{p}K_e(1)$." }],
    indices: ["La concentration ne change pas : seul $\\mathrm{p}K_e$ varie.", "$\\mathrm{pH}=\\mathrm{p}K_e+\\log C$, donc $\\mathrm{pH}_2-\\mathrm{pH}_1=\\mathrm{p}K_e(2)-\\mathrm{p}K_e(1)$.", `$\\mathrm{p}K_e$ vaut $${pKe(T1)}$ à ${T1} °C et $${pKe(T2)}$ à ${T2} °C.`],
    correction: `$\\mathrm{pH}_2-\\mathrm{pH}_1=\\mathrm{p}K_e(${T2}\\ ^\\circ\\mathrm{C})-\\mathrm{p}K_e(${T1}\\ ^\\circ\\mathrm{C})=${pKe(T2)}-${pKe(T1)}=${d}$.`,
  };
}

/** Défi 6 : classer une solution selon le pH de neutralité de la température. */
function defi6(rng: () => number): Defi<E11> {
  // Cas à ne pas manquer : un pH de 7 n'est ni neutre à 0 °C et 60 °C (acide à 0 °C, basique à 60 °C).
  const cas: Array<[Temperature, number]> = [[60, 7], [0, 7], [25, 7], [60, 6.5], [0, 7.5]];
  const force = rng() < 0.4;
  const [Tf, phf] = choisir(rng, cas);
  const T = force ? Tf : choisir(rng, TEMPERATURES);
  const ph = force ? phf : choisir(rng, [6, 6.5, 7, 7.5, 8]);
  const cl = classerPH(ph, T);
  const options = ["acide", "neutre", "basique"];
  return {
    id: "e11-d6", niveau: "raisonnement", titre: "Acide, neutre ou basique ?",
    consigne: "Classe cette solution en comparant son pH au pH de neutralité de sa température.",
    donnees: [`Température : ${tt(T)}`, `$\\mathrm{pH}=${tn(ph, 1)}$`],
    saisie: "choix", choix: { options, bonne: options.indexOf(cl) },
    indices: ["Le pH de neutralité n'est pas toujours $7$.", "Il vaut $\\dfrac{\\mathrm{p}K_e}{2}$.", `À ${T} °C, il vaut $${tn(pHNeutre(T), 1)}$ : compare-y le pH donné.`],
    correction: `À ${tt(T)}, $\\mathrm{p}K_e=${pKe(T)}$ donc le pH de neutralité est $${tn(pHNeutre(T), 1)}$. Le pH $${tn(ph, 1)}$ est ${cl === "neutre" ? "égal à" : cl === "acide" ? "inférieur à" : "supérieur à"} cette valeur : la solution est ${cl}.`,
  };
}

/** Défi 7 : validité de la relation du programme. */
function defi7(rng: () => number): Defi<E11> {
  const s = choisir(rng, ["HCl", "NaOH"] as const);
  const logC = choisir(rng, [-8, -7.5, -7, -6.5, -6, -5, -3, -2, -1, -0.5, 0]);
  const C = 10 ** logC;
  const p = positionDomaine(C);
  const options = ["Oui : la concentration est dans le domaine du programme.", "Non : la concentration est trop faible.", "Non : la concentration est trop élevée."];
  const bonne = p === "dans" ? 0 : p === "trop-diluee" ? 1 : 2;
  return {
    id: "e11-d7", niveau: "application", titre: "La relation est-elle fiable ?",
    consigne: "Peut-on appliquer la relation du programme pour calculer le pH de cette solution à $25\\ ^\\circ\\mathrm{C}$ ?",
    donnees: [`Soluté : $\\mathrm{${s}}$`, `$C=10^{${tn(logC, 1)}}${UNITE}$`],
    saisie: "choix", choix: { options, bonne },
    indices: ["Rappelle-toi le domaine de concentrations du programme.", "Il va de $10^{-6}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.", `Compare l'exposant $${tn(logC, 1)}$ à $-6$ et à $-1$.`],
    correction: `Le domaine du programme est $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$. Ici $C=10^{${tn(logC, 1)}}$ : ${options[bonne].replace(/^(Oui|Non) : /, "")}`,
  };
}

export const DEFIS11: DefiGen<E11>[] = [
  { id: "e11-d1", niveau: "decouverte", tirer: defi1 },
  { id: "e11-d2", niveau: "application", tirer: defi2 },
  { id: "e11-d3", niveau: "application", tirer: defi3 },
  { id: "e11-d4", niveau: "raisonnement", tirer: defi4 },
  { id: "e11-d5", niveau: "raisonnement", tirer: defi5 },
  { id: "e11-d6", niveau: "raisonnement", tirer: defi6 },
  { id: "e11-d7", niveau: "application", tirer: defi7 },
];

export const EXEMPLES11: Array<{ titre: string; etat: Partial<E11> }> = [
  { titre: "NaOH à 25 °C : $\\mathrm{pH}\\approx14+\\log C$", etat: { ...B } },
  { titre: "HCl : la droite ne dépend pas de T", etat: { ...B, s: "HCl", logC: -2 } },
  { titre: "NaOH à 0 °C", etat: { ...B, T: 0, logC: -2 } },
  { titre: "NaOH à 60 °C", etat: { ...B, T: 60, logC: -2 } },
  { titre: "Comparer les trois températures", etat: { ...B, toutesT: true } },
  { titre: "Limite du domaine : $C=10^{-7}$", etat: { ...B, logC: -7, reference: true } },
];
