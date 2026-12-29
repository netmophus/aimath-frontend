/** Expérience 15 : étapes, activités guidées, défis et exemples (dilutions successives). */
import { compositionReference, fr, phProgramme, sci, SOLUTES_INFO, texSci, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir, type Rng } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { FIOLES15, PIPETTES15, calcul15, type E15, type Etape15 } from "./calcul";

const D10: Etape15 = { V1: 10, V2: 100 };
const UNITE = "\\mathrm{mol\\cdot L^{-1}}";
const nomSol = (s: Soluté) => SOLUTES_INFO[s].nom;
const g = (x: number, d = 2) => fr(x, d);
/** Notation scientifique exacte (jusqu'à 4 chiffres significatifs, zéros inutiles supprimés) pour les données des défis. */
const texC = (x: number): string => {
  const [mant, ex] = x.toExponential(3).split("e");
  const t = (mant.includes(".") ? mant.replace(/0+$/, "").replace(/\.$/, "") : mant).replace(".", "{,}");
  return Number(ex) === 0 ? t : `${t}\\times10^{${Number(ex)}}`;
};
const m = (x: number, d = 2) => fr(x, d).replace(",", "{,}");

/** Une paire (V1, V2) de verrerie pour chaque facteur courant. */
export const PAIRE: Record<number, Etape15> = {
  2: { V1: 5, V2: 10 }, 4: { V1: 25, V2: 100 }, 5: { V1: 20, V2: 100 }, 10: D10, 20: { V1: 5, V2: 100 }, 25: { V1: 10, V2: 250 }, 50: { V1: 5, V2: 250 }, 100: { V1: 10, V2: 1000 },
};
const FS = [2, 4, 5, 10, 20, 25, 50, 100];
const chaine = (sol: Soluté, C0txt: string, ...fs: number[]): E15 => ({ sol, C0txt, etapes: fs.map((f) => ({ ...PAIRE[f] })) });

export const etapes: EtapeComprendre<E15>[] = [
  {
    titre: "1. Une première dilution",
    quoi: "On prélève $10\\ \\mathrm{mL}$ de solution d'acide chlorhydrique à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ et on complète à $100\\ \\mathrm{mL}$ : $F_1=10$.",
    pourquoi: "La quantité de soluté prélevée est conservée, mais elle se répartit dans un volume dix fois plus grand.",
    propriete: "$C_1V_1=C_2V_2$ et $F=\\dfrac{V_2}{V_1}$.",
    resultat: "$C_1=0{,}010\\ \\mathrm{mol\\cdot L^{-1}}$ ; le pH passe de $1{,}00$ à $2{,}00$.",
    etat: chaine("HCl", "0,1", 10),
  },
  {
    titre: "2. Une deuxième dilution",
    quoi: "On prélève $10\\ \\mathrm{mL}$ de la solution précédente et on complète à $100\\ \\mathrm{mL}$ : $F_2=10$.",
    pourquoi: "La solution fille de l'étape 1 devient la solution mère de l'étape 2.",
    propriete: "À chaque étape, $C_{k}=\\dfrac{C_{k-1}}{F_k}$.",
    resultat: "$C_2=1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ et $\\mathrm{pH}=3{,}00$.",
    etat: chaine("HCl", "0,1", 10, 10),
  },
  {
    titre: "3. Le facteur de dilution total",
    quoi: "Après trois dilutions par dix, la solution finale est mille fois moins concentrée que la solution initiale.",
    pourquoi: "Les facteurs se multiplient : $\\dfrac{C_0}{C_3}=\\dfrac{C_0}{C_1}\\times\\dfrac{C_1}{C_2}\\times\\dfrac{C_2}{C_3}$.",
    propriete: "$F_{\\mathrm{total}}=F_1F_2\\cdots F_n$.",
    resultat: "$F_{\\mathrm{total}}=10\\times10\\times10=1\\,000$ ; $C_3=1{,}0\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ ; $\\mathrm{pH}=4{,}00$.",
    etat: chaine("HCl", "0,1", 10, 10, 10),
  },
  {
    titre: "4. Des facteurs différents",
    quoi: "On enchaîne $F_1=5$ ($20\\ \\mathrm{mL}$ dans $100\\ \\mathrm{mL}$) puis $F_2=20$ ($5\\ \\mathrm{mL}$ dans $100\\ \\mathrm{mL}$).",
    pourquoi: "Chaque étape a son propre facteur ; seul le produit compte pour la concentration finale.",
    propriete: "$F_{\\mathrm{total}}=5\\times20=100$ et $\\mathrm{pH}_{\\mathrm{final}}\\approx\\mathrm{pH}_0+\\log F_{\\mathrm{total}}$ pour HCl.",
    resultat: "$C_2=1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ et $\\mathrm{pH}=3{,}00$, comme avec deux dilutions par dix.",
    etat: chaine("HCl", "0,1", 5, 20),
  },
  {
    titre: "5. Dilution directe et successives",
    quoi: "Pour obtenir $F_{\\mathrm{total}}=100$ en une seule dilution, on prélève $10\\ \\mathrm{mL}$ pour une fiole de $1\\,000\\ \\mathrm{mL}$.",
    pourquoi: "La concentration finale ne dépend que de $F_{\\mathrm{total}}$ : une chaîne et une dilution directe donnent la même concentration.",
    propriete: "$C_{\\mathrm{finale}}=\\dfrac{C_0}{F_{\\mathrm{total}}}$.",
    resultat: "Pour des facteurs plus grands, le volume à prélever devient très petit (moins de $1\\ \\mathrm{mL}$ pour $F_{\\mathrm{total}}>1\\,000$) : les dilutions successives sont plus pratiques.",
    etat: chaine("HCl", "0,1", 100),
  },
  {
    titre: "6. Une chaîne de soude",
    quoi: "Avec une solution d'hydroxyde de sodium à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ et trois dilutions par dix, le pH diminue d'une unité à chaque étape.",
    pourquoi: "Pour une base forte, $[\\mathrm{OH^-}]\\approx C$ diminue d'un facteur dix, donc le pH diminue d'une unité.",
    propriete: "$\\mathrm{pH}\\approx14+\\log C$ à $25\\ ^\\circ\\mathrm{C}$ ; $\\mathrm{pH}_2\\approx\\mathrm{pH}_1-\\log F$.",
    resultat: "Le pH passe de $13{,}00$ à $12{,}00$, $11{,}00$, puis $10{,}00$ : la soude reste basique.",
    etat: chaine("NaOH", "0,1", 10, 10, 10),
  },
  {
    titre: "7. Sortir du domaine du programme",
    quoi: "En partant de $1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ et en diluant quatre fois par dix, on arrive à $1{,}0\\times10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "À cette concentration, les ions fournis par l'eau ne sont plus négligeables devant ceux du soluté.",
    propriete: "La relation $\\mathrm{pH}\\approx-\\log C$ n'est valable que pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    resultat: "La relation donne $\\mathrm{pH}=7{,}00$, mais le modèle de référence donne environ $6{,}79$ : la solution reste acide.",
    etat: chaine("HCl", "0,001", 10, 10, 10, 10),
  },
  {
    titre: "8. La nature ne change pas",
    quoi: "Même après de nombreuses dilutions, la solution diluée d'acide reste acide, et celle de base reste basique.",
    pourquoi: "L'eau pure a un pH de neutralité de $7{,}0$ à $25\\ ^\\circ\\mathrm{C}$ : diluer ne peut que s'en rapprocher.",
    propriete: "Le pH d'une dilution tend vers le pH de neutralité $\\dfrac{\\mathrm{p}K_e}{2}$, sans le dépasser.",
    resultat: "Une relation qui donnerait un pH supérieur à $7$ pour de l'acide dilué signale un hors domaine, pas une vraie solution basique.",
    etat: chaine("HCl", "0,001", 10, 10, 10, 10, 10),
  },
];

const obs = (e: E15): string => {
  const c = calcul15(e);
  if (c.erreur) return c.erreur;
  const dernier = c.lignes[c.lignes.length - 1];
  return `${c.lignes.length} dilution${c.lignes.length > 1 ? "s" : ""} ; F total = ${g(c.Ftotal, 3)} ; concentration finale : ${sci(dernier.Cfin, 2)} mol·L⁻¹ ; pH initial ${g(c.pH0, 2)} → pH final ${g(c.pHfinal, 2)}.${c.horsDomaine ? " Une concentration est hors du domaine du programme : le pH n'est qu'indicatif." : ""}`;
};
const facteurs = (e: E15): number[] => e.etapes.map((s) => s.V2 / s.V1);

export const guidees: ActiviteGuidee<E15>[] = [
  {
    id: "e15-g1",
    titre: "Deux dilutions par dix",
    situation: "Une solution d'acide chlorhydrique à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ subit déjà une dilution par dix ($10\\ \\mathrm{mL}$ dans $100\\ \\mathrm{mL}$).",
    depart: chaine("HCl", "0,1", 10),
    manipulation: "Ajoute une deuxième dilution identique : $10\\ \\mathrm{mL}$ prélevés et complétés à $100\\ \\mathrm{mL}$.",
    manipulee: (e) => e.etapes.length === 2 && facteurs(e).every((f) => f === 10),
    prediction: { question: "Quel sera le pH de la dernière solution ?", choix: ["$2{,}00$", "$3{,}00$", "$11{,}00$"], bonne: 1 },
    observation: obs,
    verification: "Compare le pH final affiché avec ta prédiction.",
    explication: "$F_{\\mathrm{total}}=10\\times10=100$ donc $C=\\dfrac{0{,}10}{100}=1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ et $\\mathrm{pH}\\approx-\\log C=3{,}00$.",
    conclusion: "Chaque dilution par dix d'un acide fort augmente le pH d'une unité.",
  },
  {
    id: "e15-g2",
    titre: "Multiplier les facteurs",
    situation: "Tu pars de $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ d'acide chlorhydrique avec une première dilution de facteur $10$.",
    depart: chaine("HCl", "0,1", 10),
    manipulation: "Ajoute deux dilutions : la deuxième de facteur $5$ ($20\\ \\mathrm{mL}$ dans $100\\ \\mathrm{mL}$), la troisième de facteur $2$ ($5\\ \\mathrm{mL}$ dans $10\\ \\mathrm{mL}$).",
    manipulee: (e) => {
      const f = facteurs(e);
      return f.length === 3 && f[0] === 10 && f[1] === 5 && f[2] === 2;
    },
    prediction: { question: "Quel est le facteur de dilution total ?", choix: ["$17$", "$100$", "$10$"], bonne: 1 },
    observation: obs,
    verification: "Lis le facteur de dilution total et vérifie la concentration finale.",
    explication: "Les facteurs se multiplient : $F_{\\mathrm{total}}=10\\times5\\times2=100$, donc $C=\\dfrac{0{,}10}{100}=1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ (et non une somme de facteurs).",
    conclusion: "$F_{\\mathrm{total}}=F_1F_2\\cdots F_n$ : on multiplie, on n'additionne pas.",
  },
  {
    id: "e15-g3",
    titre: "Une chaîne de soude",
    situation: "Une solution d'hydroxyde de sodium à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ (pH $13{,}00$) subit une dilution par dix.",
    depart: chaine("NaOH", "0,1", 10),
    manipulation: "Ajoute deux dilutions de facteur $10$ ($10\\ \\mathrm{mL}$ dans $100\\ \\mathrm{mL}$), pour obtenir trois dilutions au total.",
    manipulee: (e) => e.etapes.length === 3 && facteurs(e).every((f) => f === 10),
    prediction: { question: "Quel sera le pH de la dernière solution de soude ?", choix: ["$16{,}00$", "$10{,}00$", "$7{,}00$"], bonne: 1 },
    observation: obs,
    verification: "Compare le pH final avec ta prédiction : le pH a-t-il augmenté ou diminué ?",
    explication: "$C=\\dfrac{0{,}10}{1\\,000}=1{,}0\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ donc $\\mathrm{pH}\\approx14+\\log C=10{,}00$.",
    conclusion: "La dilution d'une base forte fait diminuer le pH, sans jamais la rendre acide.",
  },
  {
    id: "e15-g4",
    titre: "Atteindre la limite du domaine",
    situation: "Une solution d'acide chlorhydrique à $1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ subit une dilution par dix.",
    depart: chaine("HCl", "0,001", 10),
    manipulation: "Ajoute des dilutions par dix jusqu'à obtenir une solution finale à $1{,}0\\times10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => {
      const c = calcul15(e);
      return c.erreur === null && Math.abs(c.Cfinale / 1e-7 - 1) < 1e-9;
    },
    prediction: { question: "Pour cette dernière solution, la relation $\\mathrm{pH}\\approx-\\log C$ donne $7{,}00$. Cette valeur est…", choix: ["fiable : l'acide est devenu neutre", "non fiable : hors domaine, la solution reste acide", "fiable : l'acide est devenu basique"], bonne: 1 },
    observation: (e) => `${obs(e)} Modèle de référence pour la dernière solution : pH ≈ ${g(compositionReference("HCl", Math.max(1e-30, calcul15(e).Cfinale)).pH, 2)}.`,
    verification: "Compare le pH de la relation et celui du modèle de référence pour la dernière solution.",
    explication: "À $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$, les ions de l'eau ($10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$) ne sont plus négligeables : le modèle de référence donne $\\mathrm{pH}\\approx6{,}79$.",
    conclusion: "Hors du domaine $10^{-6}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$, la relation du programme n'est plus fiable ; un acide dilué reste acide.",
  },
];

// --- Défis ---------------------------------------------------------------------------------------------------------------------

const C0S = [0.1, 0.05, 0.02, 0.01];
const phrase = (E: Etape15, k: number) => `Dilution ${k} : prélever $${E.V1}\\ \\mathrm{mL}$, compléter à $${E.V2}\\ \\mathrm{mL}$`;
const melanger = <T,>(rng: Rng, l: T[]): T[] => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** Tire des facteurs dont le produit garde la concentration finale dans le domaine du programme. */
function tirerFacteurs(rng: Rng, C0: number, n: number): number[] {
  for (let essai = 0; essai < 30; essai++) {
    const fs = Array.from({ length: n }, () => choisir(rng, FS));
    if (C0 / fs.reduce((a, b) => a * b, 1) >= 1e-6 * (1 + 1e-9)) return fs;
  }
  return Array.from({ length: n }, () => 10);
}

const d1 = (rng: Rng): Defi<E15> => {
  const V2 = choisir(rng, FIOLES15.filter((v) => v > 1));
  const V1 = choisir(rng, PIPETTES15.filter((p) => p < V2));
  const F = V2 / V1;
  return {
    id: "e15-d1", niveau: "decouverte", titre: "Facteur d'une dilution",
    consigne: "Calcule le facteur de dilution de cette étape.",
    donnees: [`Volume prélevé : $${V1}\\ \\mathrm{mL}$`, `Volume final de la fiole : $${V2}\\ \\mathrm{mL}$`],
    saisie: "nombre", nombre: { attendu: F, tolRel: 0.01, invite: "Ex. 10" },
    erreursTypiques: [{ valeur: V2 - V1, message: "Tu as donné le volume d'eau ajouté : le facteur est le rapport $\\dfrac{V_2}{V_1}$." }],
    indices: ["Le facteur de dilution compare le volume final et le volume prélevé.", "$F=\\dfrac{V_2}{V_1}$.", `$F=\\dfrac{${V2}}{${V1}}$.`],
    correction: `$F=\\dfrac{V_2}{V_1}=\\dfrac{${V2}}{${V1}}=${m(F, 3)}$.`,
  };
};

const d2 = (rng: Rng): Defi<E15> => {
  const n = choisir(rng, [2, 3]);
  const fs = tirerFacteurs(rng, 0.1, n);
  const tot = fs.reduce((a, b) => a * b, 1);
  return {
    id: "e15-d2", niveau: "application", titre: "Facteur de dilution total",
    consigne: "Calcule le facteur de dilution total de la chaîne.",
    donnees: fs.map((f, k) => phrase(PAIRE[f], k + 1)),
    saisie: "nombre", nombre: { attendu: tot, tolRel: 0.01, invite: "Ex. 100" },
    erreursTypiques: [{ valeur: fs.reduce((a, b) => a + b, 0), message: "Tu as additionné les facteurs : $F_{\\mathrm{total}}$ est leur produit." }],
    indices: ["Calcule d'abord le facteur de chaque étape : $F_k=\\dfrac{V_2}{V_1}$.", "Les facteurs successifs se multiplient.", `Les facteurs sont ${fs.join(", ")}.`],
    correction: `$F_k=\\dfrac{V_2}{V_1}$ donne ${fs.map((f) => `$${f}$`).join(", ")} ; $F_{\\mathrm{total}}=${fs.join("\\times")}=${tot}$.`,
  };
};

const d3 = (rng: Rng): Defi<E15> => {
  const sol: Soluté = choisir(rng, ["HCl", "NaOH"]);
  const C0 = choisir(rng, C0S);
  const fs = tirerFacteurs(rng, C0, choisir(rng, [2, 3]));
  const Cf = C0 / fs.reduce((a, b) => a * b, 1);
  return {
    id: "e15-d3", niveau: "application", titre: "Concentration finale d'une chaîne",
    consigne: "Calcule la concentration de la dernière solution, en mol·L⁻¹.",
    donnees: [`${nomSol(sol)} : $C_0=${texSci(C0, 2)}\\ ${UNITE}$`, ...fs.map((f, k) => phrase(PAIRE[f], k + 1))],
    saisie: "nombre", nombre: { attendu: Cf, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 2,5e-4" },
    erreursTypiques: [{ valeur: C0 / fs[0], tolRel: 0.01, message: "Tu t'es arrêté à la première dilution : applique toutes les étapes." }],
    indices: ["Chaque dilution divise la concentration par son facteur.", "$C_{\\mathrm{finale}}=\\dfrac{C_0}{F_{\\mathrm{total}}}$ avec $F_{\\mathrm{total}}=F_1F_2\\cdots$.", `Les facteurs sont ${fs.join(", ")}.`],
    correction: `$F_{\\mathrm{total}}=${fs.join("\\times")}=${fs.reduce((a, b) => a * b, 1)}$ puis $C=\\dfrac{${texSci(C0, 2)}}{${fs.reduce((a, b) => a * b, 1)}}=${texSci(Cf, 2)}\\ ${UNITE}$.`,
  };
};

const d4 = (rng: Rng): Defi<E15> => {
  const sol: Soluté = choisir(rng, ["HCl", "NaOH"]);
  const C0 = choisir(rng, C0S);
  const fs = tirerFacteurs(rng, C0, choisir(rng, [2, 3]));
  const tot = fs.reduce((a, b) => a * b, 1);
  const Cf = C0 / tot;
  const pH = phProgramme(sol, Cf);
  return {
    id: "e15-d4", niveau: "application", titre: "pH après dilutions successives",
    consigne: "Calcule le pH de la dernière solution (à 25 °C, relation du programme).",
    donnees: [`${nomSol(sol)} : $C_0=${texSci(C0, 2)}\\ ${UNITE}$`, ...fs.map((f, k) => phrase(PAIRE[f], k + 1))],
    saisie: "nombre", nombre: { attendu: pH, tolAbs: 0.03, invite: "Ex. 3,5" },
    erreursTypiques: [{ valeur: phProgramme(sol, C0), tolRel: 0.01, message: "Tu as donné le pH de la solution initiale : calcule d'abord la concentration finale." }],
    indices: ["Calcule le facteur total puis la concentration finale.", sol === "HCl" ? "Pour HCl, $\\mathrm{pH}\\approx-\\log C$." : "Pour NaOH, $\\mathrm{pH}\\approx14+\\log C$.", `$F_{\\mathrm{total}}=${tot}$.`],
    correction: `$C=\\dfrac{${texSci(C0, 2)}}{${tot}}=${texSci(Cf, 2)}\\ ${UNITE}$ puis ${sol === "HCl" ? "$\\mathrm{pH}\\approx-\\log C" : "$\\mathrm{pH}\\approx14+\\log C"}=${m(pH, 2)}$.`,
  };
};

const d5 = (rng: Rng): Defi<E15> => {
  const C0 = choisir(rng, C0S);
  const [f1, f2] = tirerFacteurs(rng, C0, 2);
  const Cf = C0 / (f1 * f2);
  return {
    id: "e15-d5", niveau: "raisonnement", titre: "Retrouver le facteur de la deuxième dilution",
    consigne: "Quel est le facteur $F_2$ de la deuxième dilution ?",
    donnees: [`Solution initiale : $C_0=${texSci(C0, 2)}\\ ${UNITE}$`, phrase(PAIRE[f1], 1), `Solution finale : $C_2=${texC(Cf)}\\ ${UNITE}$`],
    saisie: "nombre", nombre: { attendu: f2, tolRel: 0.01, invite: "Ex. 10" },
    erreursTypiques: [{ valeur: f1 * f2, message: "Tu as donné le facteur total : retire le facteur de la première dilution." }],
    indices: ["Calcule le facteur total $\\dfrac{C_0}{C_2}$.", "$F_{\\mathrm{total}}=F_1F_2$.", `$F_1=${f1}$.`],
    correction: `$F_{\\mathrm{total}}=\\dfrac{C_0}{C_2}=${f1 * f2}$ et $F_1=\\dfrac{${PAIRE[f1].V2}}{${PAIRE[f1].V1}}=${f1}$, donc $F_2=\\dfrac{${f1 * f2}}{${f1}}=${f2}$.`,
  };
};

const d6 = (rng: Rng): Defi<E15> => {
  const sol: Soluté = choisir(rng, ["HCl", "NaOH"]);
  const C0 = choisir(rng, [1e-2, 1e-3]);
  const Cf = choisir(rng, [1e-7, 1e-8]);
  const k = Math.round(Math.log10(C0 / Cf));
  const X = phProgramme(sol, Cf);
  const ref = compositionReference(sol, Cf).pH;
  const nature = sol === "HCl" ? "acide" : "basique";
  const contraire = sol === "HCl" ? "basique" : "acide";
  const opts = [
    `Non : hors domaine ; la solution reste ${nature}, pH ≈ ${g(ref, 2)}.`,
    `Oui : la relation s'applique à toute concentration, pH = ${g(X, 2)}.`,
    `Non : la solution est devenue ${contraire}, pH = ${g(X, 2)}.`,
  ];
  const ordre = melanger(rng, [0, 1, 2]);
  return {
    id: "e15-d6", niveau: "raisonnement", titre: "Une chaîne qui sort du domaine",
    consigne: "Peut-on se fier au pH donné par la relation du programme pour la dernière solution ?",
    donnees: [`${nomSol(sol)} : $C_0=${texSci(C0, 2)}\\ ${UNITE}$`, `${k} dilutions successives de facteur $10$ ($10\\ \\mathrm{mL}$ dans $100\\ \\mathrm{mL}$)`, `Dernière solution : $C=${texSci(Cf, 2)}\\ ${UNITE}$`],
    saisie: "choix", choix: { options: ordre.map((i) => opts[i]), bonne: ordre.indexOf(0) },
    indices: ["Compare la concentration finale au domaine du programme : $10^{-6}$ à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$.", "Hors du domaine, les ions de l'eau ne sont plus négligeables.", "Diluer ne change pas la nature acide ou basique de la solution."],
    correction: `La concentration $${texSci(Cf, 2)}\\ ${UNITE}$ est inférieure à $10^{-6}\\ ${UNITE}$ : la relation du programme donne ${g(X, 2)} mais n'est plus fiable. Le modèle de référence (autoprotolyse de l'eau comprise) donne pH ≈ ${g(ref, 2)} : la solution reste ${nature}.`,
  };
};

const d7 = (rng: Rng): Defi<E15> => {
  const sol: Soluté = choisir(rng, ["HCl", "NaOH"]);
  const C0 = choisir(rng, C0S);
  const [f1, f2] = tirerFacteurs(rng, C0, 2);
  const cible = C0 / (f1 * f2);
  return {
    id: "e15-d7", niveau: "application", titre: "Construire une chaîne",
    consigne: "Construis une chaîne d'au moins deux dilutions dont la dernière solution a la concentration demandée.",
    donnees: [`${nomSol(sol)} : $C_0=${texSci(C0, 2)}\\ ${UNITE}$`, `Concentration finale souhaitée : $${texC(cible)}\\ ${UNITE}$`],
    saisie: "etat",
    etat: {
      cible: (e) => {
        const c = calcul15(e);
        return c.erreur === null && e.etapes.length >= 2 && e.sol === sol && Math.abs(c.C0 / C0 - 1) < 1e-12 && Math.abs(c.Cfinale / cible - 1) < 1e-9;
      },
      depart: { sol, C0txt: String(C0).replace(".", ","), etapes: [{ ...D10 }] },
      consigneCommande: "Ajoute des dilutions et modifie les volumes de chaque étape.",
    },
    indices: ["Calcule le facteur total $\\dfrac{C_0}{C_{\\mathrm{finale}}}$.", "Décompose ce facteur en un produit de facteurs de verrerie ($2$, $5$, $10$, $20$…).", `Le facteur total vaut ${f1 * f2} (par exemple ${f1} puis ${f2}).`],
    correction: `$F_{\\mathrm{total}}=\\dfrac{C_0}{C_{\\mathrm{finale}}}=${f1 * f2}=${f1}\\times${f2}$ : ${phrase(PAIRE[f1], 1)} puis ${phrase(PAIRE[f2], 2)}.`,
  };
};

export const defis: DefiGen<E15>[] = [
  { id: "e15-d1", niveau: "decouverte", tirer: d1 },
  { id: "e15-d2", niveau: "application", tirer: d2 },
  { id: "e15-d3", niveau: "application", tirer: d3 },
  { id: "e15-d4", niveau: "application", tirer: d4 },
  { id: "e15-d5", niveau: "raisonnement", tirer: d5 },
  { id: "e15-d6", niveau: "raisonnement", tirer: d6 },
  { id: "e15-d7", niveau: "application", tirer: d7 },
];

export const exemples: Array<{ titre: string; etat: Partial<E15> }> = [
  { titre: "HCl : deux dilutions par dix", etat: chaine("HCl", "0,1", 10, 10) },
  { titre: "HCl : facteurs 5 puis 20", etat: chaine("HCl", "0,1", 5, 20) },
  { titre: "NaOH : trois dilutions par dix", etat: chaine("NaOH", "0,1", 10, 10, 10) },
  { titre: "HCl : limite du domaine", etat: chaine("HCl", "0,001", 10, 10, 10, 10) },
];
