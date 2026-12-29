/** Expérience 16 — étapes, activités guidées, générateurs de défis et exemples. */
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { fr, sci, texSci, type Soluté } from "@/lib/hclNaoh/moteur";
import { choisir } from "@/lib/solutionsChimie/rng";
import { analyser16, DEFAUT16, f2, f2Tex, fSigne, type E16 } from "./calcul";

const nomS = (s: Soluté) => (s === "HCl" ? "l'acide chlorhydrique" : "la soude");
const tx = (s: Soluté) => (s === "HCl" ? "$\\mathrm{HCl}$" : "$\\mathrm{NaOH}$");
const base = (p: Partial<E16>): E16 => ({ ...DEFAUT16, ...p });

export const etapes: EtapeComprendre<E16>[] = [
  {
    titre: "La solution mère",
    quoi: "Tu pars de $100\\ \\mathrm{mL}$ d'acide chlorhydrique à $1{,}0\\times10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ : c'est la solution mère.",
    pourquoi: "Dans le domaine du programme, $\\mathrm{HCl}$ réagit totalement avec l'eau : la concentration en ions hydronium vaut environ $C_1$.",
    propriete: "$\\mathrm{pH}\\approx-\\log C$ pour l'acide chlorhydrique.",
    resultat: "$\\mathrm{pH}_1\\approx 2{,}00$ : 10 symboles de chaque ion majoritaire sont dessinés (schéma, pas le nombre réel).",
    etat: base({ s: "HCl", C1: 1e-2, F: 1, T: 25 }),
  },
  {
    titre: "Diluer par dix",
    quoi: "Tu prélèves $10\\ \\mathrm{mL}$ de solution mère et tu complètes à $100\\ \\mathrm{mL}$ avec de l'eau pure : $F=10$.",
    pourquoi: "Le volume final est multiplié par $F$ ; la quantité de soluté prélevée ne change pas, donc la concentration est divisée par $F$.",
    propriete: "$C_1V_1=C_2V_2$ et $F=C_1/C_2=V_2/V_1$.",
    resultat: "$C_2=1{,}0\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ : il reste 1 symbole de chaque ion majoritaire sur 10.",
    etat: base({ s: "HCl", C1: 1e-2, F: 10, T: 25 }),
  },
  {
    titre: "Le pH augmente de $\\log F$",
    quoi: "Tu compares les deux pH : $\\mathrm{pH}_1\\approx 2{,}00$ et $\\mathrm{pH}_2\\approx 3{,}00$.",
    pourquoi: "$\\mathrm{pH}_2=-\\log(C_1/F)=-\\log C_1+\\log F=\\mathrm{pH}_1+\\log F$.",
    propriete: "Propriété du logarithme : $\\log(a/b)=\\log a-\\log b$.",
    resultat: "Une dilution par dix augmente le pH d'une unité : $\\Delta\\mathrm{pH}\\approx+1{,}00$. Le pH reste inférieur à 7.",
    etat: base({ s: "HCl", C1: 1e-2, F: 10, T: 25 }),
  },
  {
    titre: "Diluer par cent",
    quoi: "Avec $F=100$, la concentration passe de $1{,}0\\times10^{-2}$ à $1{,}0\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "$\\log 100=2$ : la variation est proportionnelle au logarithme du facteur, pas au facteur.",
    propriete: "$\\mathrm{pH}_2\\approx\\mathrm{pH}_1+\\log F$.",
    resultat: "$\\mathrm{pH}_2\\approx 4{,}00$ : $\\Delta\\mathrm{pH}\\approx+2{,}00$.",
    etat: base({ s: "HCl", C1: 1e-2, F: 100, T: 25 }),
  },
  {
    titre: "La soude : le pH diminue",
    quoi: "Tu pars de soude à $1{,}0\\times10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ (pH environ 12) et tu dilues par dix.",
    pourquoi: "La concentration en ions hydroxyde est divisée par $F$ ; or $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ et $\\log(C/F)=\\log C-\\log F$.",
    propriete: "À température constante, $\\mathrm{pH}_2\\approx\\mathrm{pH}_1-\\log F$.",
    resultat: "$\\mathrm{pH}_1\\approx 12{,}00$ puis $\\mathrm{pH}_2\\approx 11{,}00$ : la soude diluée reste basique.",
    etat: base({ s: "NaOH", C1: 1e-2, F: 10, T: 25 }),
  },
  {
    titre: "Même variation à une autre température",
    quoi: "À $60\\ ^\\circ\\mathrm{C}$, $\\mathrm{p}K_e=13$ : la soude à $1{,}0\\times10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ a un pH d'environ 11, et 10 après dilution par dix.",
    pourquoi: "La température change la valeur de $\\mathrm{p}K_e$, donc la valeur du pH, mais pas la variation $-\\log F$ due à la dilution.",
    propriete: "$\\mathrm{p}K_e=13$ à $60\\ ^\\circ\\mathrm{C}$ ; pH de neutralité $\\mathrm{p}K_e/2=6{,}5$.",
    resultat: "$\\Delta\\mathrm{pH}\\approx-1{,}00$ comme à $25\\ ^\\circ\\mathrm{C}$ ; la neutralité est à $6{,}5$, pas à 7.",
    etat: base({ s: "NaOH", C1: 1e-2, F: 10, T: 60 }),
  },
  {
    titre: "Une dilution extrême",
    quoi: "Tu pars de $\\mathrm{HCl}$ à $1{,}0\\times10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ et tu dilues par cent : $C_2=1{,}0\\times10^{-8}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "À cette concentration, les ions fournis par l'eau elle-même ne sont plus négligeables devant ceux de $\\mathrm{HCl}$.",
    propriete: "Hors du domaine $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$, la relation $\\mathrm{pH}\\approx-\\log C$ n'est plus fiable.",
    resultat: "La relation donnerait $\\mathrm{pH}\\approx 8{,}00$, ce qui est faux ; le modèle de référence donne environ $6{,}98$.",
    etat: base({ s: "HCl", C1: 1e-6, F: 100, T: 25 }),
  },
  {
    titre: "L'eau pure ne rend pas HCl basique",
    quoi: "En diluant de plus en plus, le pH de $\\mathrm{HCl}$ se rapproche de 7 sans le dépasser.",
    pourquoi: "L'eau pure a un pH de neutralité $\\mathrm{p}K_e/2$ ; ajouter de l'eau pure ne peut que rapprocher de cette valeur.",
    propriete: "Dilution par l'eau pure : le caractère acide ou basique est conservé, seul l'écart avec la neutralité diminue.",
    resultat: "Pour $F=10^4$ à partir de $10^{-5}\\ \\mathrm{mol\\cdot L^{-1}}$, $C_2=10^{-9}\\ \\mathrm{mol\\cdot L^{-1}}$ : le modèle de référence donne un pH un peu inférieur à 7.",
    etat: base({ s: "HCl", C1: 1e-5, F: 10000, T: 25 }),
  },
];

const obs = (e: E16): string => {
  const a = analyser16(e);
  const sol = a.s === "HCl" ? "HCl" : "NaOH";
  return `${sol} : C₁ = ${sci(a.C1)} mol·L⁻¹, F = ${fr(a.F, 2)}, C₂ = ${sci(a.C2)} mol·L⁻¹. pH₁ ≈ ${f2(a.pH1)}, pH₂ ≈ ${f2(a.pH2)}, variation ${fSigne(a.delta)}.`;
};

export const guidees: ActiviteGuidee<E16>[] = [
  {
    id: "e16-g1",
    titre: "Diluer l'acide chlorhydrique par dix",
    situation: "Tu disposes d'acide chlorhydrique à $1{,}0\\times10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$. Dans ce laboratoire virtuel, tu vas le diluer avec de l'eau pure.",
    depart: base({ s: "HCl", C1: 1e-2, F: 1, T: 25 }),
    manipulation: "Choisis le facteur de dilution $F=10$ avec les boutons.",
    manipulee: (e) => e.s === "HCl" && e.F === 10,
    prediction: { question: "Après dilution par dix, le pH de la solution fille sera :", choix: ["plus grand d'une unité", "plus petit d'une unité", "divisé par dix"], bonne: 0 },
    observation: obs,
    verification: "Compare $\\mathrm{pH}_2$ et $\\mathrm{pH}_1$ dans le tableau : de combien le pH a-t-il varié ? Est-il resté inférieur à 7 ?",
    explication: "La concentration est divisée par 10, donc $\\mathrm{pH}_2=\\mathrm{pH}_1+\\log 10=\\mathrm{pH}_1+1$.",
    conclusion: "Diluer par dix une solution d'acide chlorhydrique augmente son pH d'une unité, sans le faire passer au-dessus de 7.",
  },
  {
    id: "e16-g2",
    titre: "Diluer la soude par cent",
    situation: "Tu disposes de soude à $1{,}0\\times10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$.",
    depart: base({ s: "NaOH", C1: 1e-2, F: 1, T: 25 }),
    manipulation: "Choisis le facteur de dilution $F=100$.",
    manipulee: (e) => e.s === "NaOH" && e.F === 100,
    prediction: { question: "Après dilution par cent, le pH de la soude sera :", choix: ["plus grand de 2 unités", "plus petit de 2 unités", "plus petit de 100 unités"], bonne: 1 },
    observation: obs,
    verification: "Regarde le signe de la variation du pH et la valeur de $\\mathrm{pH}_2$ : la solution est-elle encore basique ?",
    explication: "La concentration en ions hydroxyde est divisée par 100 : $\\mathrm{pH}_2=\\mathrm{pH}_1-\\log 100=\\mathrm{pH}_1-2$.",
    conclusion: "Diluer une base la rapproche de la neutralité : son pH diminue de $\\log F$ mais elle reste basique.",
  },
  {
    id: "e16-g3",
    titre: "Un facteur qui ne dépend pas de la concentration initiale",
    situation: "Une dilution par dix d'acide chlorhydrique à $1\\times10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ fait varier le pH de $+1{,}00$. Tu appliques la même dilution à une solution mère beaucoup plus diluée.",
    depart: base({ s: "HCl", C1: 1e-2, F: 1, T: 25 }),
    manipulation: "Règle la concentration de la solution mère à une valeur voisine de $1\\times10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ et choisis $F=10$.",
    manipulee: (e) => e.F === 10 && Math.abs(Math.log10(analyser16(e).C1) + 4) <= 0.15,
    prediction: { question: "La variation du pH sera, par rapport à $+1{,}00$ :", choix: ["plus petite", "la même", "plus grande"], bonne: 1 },
    observation: obs,
    verification: "Compare la variation affichée à $+1{,}00$ : a-t-elle changé ?",
    explication: "La variation vaut $+\\log F$ et ne dépend que du facteur, pas de la concentration initiale (tant qu'on reste dans le domaine du programme).",
    conclusion: "$\\Delta\\mathrm{pH}$ dépend de $F$ seulement : $+\\log F$ pour HCl, $-\\log F$ pour NaOH.",
  },
  {
    id: "e16-g4",
    titre: "Atteindre la limite de la relation",
    situation: "Tu pars de $\\mathrm{HCl}$ à $1\\times10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, en bas du domaine du programme.",
    depart: base({ s: "HCl", C1: 1e-6, F: 1, T: 25 }),
    manipulation: "Choisis un facteur de dilution d'au moins 100.",
    manipulee: (e) => e.s === "HCl" && e.F >= 100,
    prediction: { question: "La relation $\\mathrm{pH}_2\\approx\\mathrm{pH}_1+\\log F$ donne un pH supérieur à 7. Que faut-il en penser ?", choix: ["HCl est devenu basique", "La relation n'est plus valable : la solution reste acide", "L'eau a réagi avec HCl pour fournir une base"], bonne: 1 },
    observation: (e) => {
      const a = analyser16(e);
      return `Relation approchée : pH₂ ≈ ${f2(a.pH2)}. Modèle de référence : pH₂ ≈ ${f2(a.ref2.pH)} (neutralité ${f2(a.neutre)}). C₂ = ${sci(a.C2)} mol·L⁻¹.`;
    },
    verification: "Compare le pH de la relation du programme à celui du modèle de référence : de quel côté de 7 se trouve chacun ?",
    explication: "Quand $C$ devient très faible, les ions de l'eau ne sont plus négligeables : $[\\mathrm{H_3O^+}]=C+[\\mathrm{OH^-}]$ ne se ramène plus à $C$. Le pH se rapproche de 7 sans le dépasser.",
    conclusion: "Hors du domaine, la relation approchée est fausse. La dilution par l'eau pure ne rend jamais un acide basique.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------------

const defi1: DefiGen<E16> = {
  id: "e16-d1",
  niveau: "decouverte",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const k = choisir(rng, [1, 2, 3]);
    const C1 = choisir(rng, [1e-1, 5e-2, 1e-2, 5e-3, 1e-3]);
    const F = 10 ** k;
    const options = [`Il augmente de ${k} unité${k > 1 ? "s" : ""}`, `Il diminue de ${k} unité${k > 1 ? "s" : ""}`, "Il ne change pas"];
    const bonne = s === "HCl" ? 0 : 1;
    const d: Defi<E16> = {
      id: "e16-d1",
      niveau: "decouverte",
      titre: "Sens de variation du pH",
      consigne: `On dilue ${nomS(s)} avec de l'eau pure. La concentration reste dans le domaine du programme et la température est constante. Comment varie le pH ?`,
      donnees: [`Solution mère : ${tx(s)} à $C_1=${texSci(C1)}\\ \\mathrm{mol\\cdot L^{-1}}$`, `Facteur de dilution : $F=${F}$`],
      saisie: "choix",
      choix: { options, bonne },
      indices: ["Diluer réduit la concentration des ions du soluté.", s === "HCl" ? "Pour l'acide, $\\mathrm{pH}\\approx-\\log C$ : si C diminue, que fait le pH ?" : "Pour la soude, $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C$ : si C diminue, que fait le pH ?", `Calcule $\\log F=\\log ${F}=${k}$.`],
      correction: s === "HCl"
        ? `$C_2=C_1/${F}$, donc $\\mathrm{pH}_2\\approx\\mathrm{pH}_1+\\log ${F}=\\mathrm{pH}_1+${k}$. Le pH augmente de ${k}.`
        : `$C_2=C_1/${F}$, donc $\\mathrm{pH}_2\\approx\\mathrm{pH}_1-\\log ${F}=\\mathrm{pH}_1-${k}$. Le pH diminue de ${k}.`,
    };
    return d;
  },
};

const defi2: DefiGen<E16> = {
  id: "e16-d2",
  niveau: "application",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const C1 = choisir(rng, [1e-1, 5e-2, 2e-2, 1e-2, 5e-3, 1e-3]);
    const F = choisir(rng, [2, 5, 10, 20, 100]);
    const a = analyser16({ ...DEFAUT16, s, C1, F, T: 25 });
    const d: Defi<E16> = {
      id: "e16-d2",
      niveau: "application",
      titre: "pH après dilution",
      consigne: `Calcule le pH de la solution fille à $25\\ ^\\circ\\mathrm{C}$ (deux décimales suffisent).`,
      donnees: [`Solution mère : ${tx(s)} à $C_1=${texSci(C1)}\\ \\mathrm{mol\\cdot L^{-1}}$`, `Facteur de dilution : $F=${F}$`],
      saisie: "nombre",
      nombre: { attendu: a.pH2, tolAbs: 0.03, invite: "Ex. 3,40" },
      indices: ["Calcule d'abord la concentration de la solution fille : $C_2=C_1/F$.", s === "HCl" ? "Utilise $\\mathrm{pH}\\approx-\\log C_2$." : "Utilise $\\mathrm{pH}\\approx14+\\log C_2$ à $25\\ ^\\circ\\mathrm{C}$.", "Contrôle ton résultat : il doit être cohérent avec le sens de variation du pH."],
      correction: `$C_2=C_1/F=${texSci(C1)}/${F}\\approx${texSci(a.C2)}\\ \\mathrm{mol\\cdot L^{-1}}$.\n${s === "HCl" ? `$\\mathrm{pH}_2\\approx-\\log C_2\\approx${f2Tex(a.pH2)}$.` : `$\\mathrm{pH}_2\\approx14+\\log C_2\\approx${f2Tex(a.pH2)}$.`}`,
      erreursTypiques: [{ valeur: a.pH1, tolRel: 0.01, message: "Tu as donné le pH de la solution mère : calcule celui de la solution fille." }, { valeur: s === "HCl" ? a.pH1 - Math.log10(F) : a.pH1 + Math.log10(F), tolRel: 0.01, message: "Le sens de la variation est inversé : réfléchis à l'effet de la dilution sur chaque solution." }],
    };
    return d;
  },
};

const defi3: DefiGen<E16> = {
  id: "e16-d3",
  niveau: "application",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const dp = choisir(rng, [0.3, 0.7, 1, 1.3, 1.7, 2, 2.3, 3]);
    const pH1 = s === "HCl" ? choisir(rng, [1, 1.5, 2, 2.5, 3]) : choisir(rng, [11, 11.5, 12, 12.5, 13]);
    const pH2 = s === "HCl" ? pH1 + dp : pH1 - dp;
    const F = 10 ** dp;
    const d: Defi<E16> = {
      id: "e16-d3",
      niveau: "application",
      titre: "Facteur de dilution",
      consigne: "Quel facteur de dilution $F$ faut-il utiliser pour passer du pH de la solution mère à celui de la solution fille ?",
      donnees: [`Solution : ${tx(s)} à $25\\ ^\\circ\\mathrm{C}$`, `$\\mathrm{pH}_1=${f2Tex(pH1)}$ et $\\mathrm{pH}_2=${f2Tex(pH2)}$`],
      saisie: "nombre",
      nombre: { attendu: F, tolRel: 0.03, invite: "Ex. 20" },
      indices: ["Calcule la variation $\\Delta\\mathrm{pH}=\\mathrm{pH}_2-\\mathrm{pH}_1$.", s === "HCl" ? "Pour l'acide, $\\Delta\\mathrm{pH}=+\\log F$." : "Pour la soude, $\\Delta\\mathrm{pH}=-\\log F$.", "Il reste à calculer $F=10^{|\\Delta\\mathrm{pH}|}$."],
      correction: `$\\Delta\\mathrm{pH}=${f2Tex(pH2)}-${f2Tex(pH1)}=${f2Tex(pH2 - pH1)}$, donc $\\log F=${f2Tex(dp)}$ et $F=10^{${f2Tex(dp)}}\\approx${texSci(F, 3)}$.`,
      erreursTypiques: [{ valeur: dp, tolRel: 0.01, message: "Tu as donné $\\log F$ : le facteur est $F=10^{\\log F}$." }],
    };
    return d;
  },
};

const defi4: DefiGen<E16> = {
  id: "e16-d4",
  niveau: "raisonnement",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const e1 = choisir(rng, [-3, -4, -5]);
    const p = choisir(rng, [8, 9]);
    const F = 10 ** (p + e1);
    const C1 = 10 ** e1;
    const a = analyser16({ ...DEFAUT16, s, C1, F, T: 25 });
    const cote = s === "HCl" ? "acide" : "basique";
    const autre = s === "HCl" ? "basique" : "acide";
    const options = [`La relation approchée n'est plus valable : la solution reste ${cote}`, `La solution est devenue ${autre} : le pH calculé est correct`, "Le soluté a changé de nature pendant la dilution"];
    const d: Defi<E16> = {
      id: "e16-d4",
      niveau: "raisonnement",
      titre: "Dilution extrême",
      consigne: "Un élève applique la relation du programme et trouve un pH du mauvais côté de 7. Que conclure ?",
      donnees: [`Solution : ${tx(s)} à $25\\ ^\\circ\\mathrm{C}$`, `$C_1=${texSci(C1)}\\ \\mathrm{mol\\cdot L^{-1}}$ et $F=${texSci(F)}$`, `Résultat de l'élève : $\\mathrm{pH}_2\\approx ${f2Tex(a.pH2)}$`],
      saisie: "choix",
      choix: { options, bonne: 0 },
      indices: ["Calcule la concentration finale et compare-la au domaine du programme.", "Rappelle-toi que l'eau pure a un pH de $7$ à $25\\ ^\\circ\\mathrm{C}$.", "Peut-on obtenir une solution du côté opposé en ajoutant seulement de l'eau pure ?"],
      correction: `$C_2=${texSci(a.C2)}\\ \\mathrm{mol\\cdot L^{-1}}$, en dessous de $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ : la relation n'est plus fiable. Le modèle de référence donne $\\mathrm{pH}\\approx${f2Tex(a.ref2.pH)}$ : la solution reste ${cote}, proche de la neutralité.`,
    };
    return d;
  },
};

const defi5: DefiGen<E16> = {
  id: "e16-d5",
  niveau: "application",
  tirer: (rng) => {
    const V2 = choisir(rng, [100, 250, 500]);
    const k = choisir(rng, [1, 2]);
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const F = 10 ** k;
    const V1 = V2 / F;
    const pH1 = s === "HCl" ? 2 : 12;
    const pH2 = s === "HCl" ? pH1 + k : pH1 - k;
    const d: Defi<E16> = {
      id: "e16-d5",
      niveau: "application",
      titre: "Volume à prélever",
      consigne: "Quel volume de solution mère faut-il prélever pour obtenir la solution fille de pH demandé ? (en mL)",
      donnees: [`Solution : ${tx(s)} à $25\\ ^\\circ\\mathrm{C}$, $\\mathrm{pH}_1=${pH1}$`, `pH visé : $\\mathrm{pH}_2=${pH2}$`, `Volume de solution fille : $V_2=${V2}\\ \\mathrm{mL}$`],
      saisie: "nombre",
      nombre: { attendu: V1, tolRel: 0.02, unite: "mL", invite: "Ex. 25" },
      indices: ["Commence par trouver $F$ à partir de la variation du pH.", "Utilise $F=V_2/V_1$.", `$|\\Delta\\mathrm{pH}|=\\log F=${k}$.`],
      correction: `$|\\Delta\\mathrm{pH}|=${k}$ donc $F=10^{${k}}=${F}$.\n$V_1=V_2/F=${V2}/${F}=${fr(V1, 2).replace(",", "{,}")}\\ \\mathrm{mL}$, à compléter avec de l'eau pure jusqu'à ${V2} mL.`,
      erreursTypiques: [{ valeur: V2 - V1, message: "Tu as calculé le volume d'eau ajoutée : le volume à prélever est celui de la solution mère." }],
    };
    return d;
  },
};

const defi6: DefiGen<E16> = {
  id: "e16-d6",
  niveau: "raisonnement",
  tirer: (rng) => {
    const s: Soluté = choisir(rng, ["HCl", "NaOH"] as const);
    const k = choisir(rng, [1, 2, 3]);
    const C1 = choisir(rng, [1e-1, 5e-2, 2e-2, 1e-2, 5e-3, 2e-3, 1e-3]);
    const pH1 = analyser16({ ...DEFAUT16, s, C1, F: 1 }).pH1;
    const cible = s === "HCl" ? pH1 + k : pH1 - k;
    const d: Defi<E16> = {
      id: "e16-d6",
      niveau: "raisonnement",
      titre: "Régler la dilution",
      consigne: `Règle le facteur de dilution pour que le pH de la solution fille soit ${f2(cible)}. (La concentration C₂ doit rester dans le domaine du programme.)`,
      donnees: [`Solution mère : ${tx(s)} à $C_1=${texSci(C1)}\\ \\mathrm{mol\\cdot L^{-1}}$ ($\\mathrm{pH}_1\\approx${f2Tex(pH1)}$)`, `pH visé : $\\mathrm{pH}_2=${f2Tex(cible)}$`],
      saisie: "etat",
      etat: {
        depart: { s, C1, F: 1, T: 25, Fsaisie: "" },
        consigneCommande: "Choisis le facteur de dilution (boutons ou champ libre) ; ne change ni la solution ni $C_1$.",
        cible: (e) => { const a = analyser16(e); return a.s === s && Math.abs(a.C1 - C1) < C1 * 1e-9 && a.T === 25 && Math.abs(a.pH2 - cible) <= 0.05; },
      },
      indices: ["Calcule la variation de pH à obtenir.", s === "HCl" ? "Pour HCl, $\\Delta\\mathrm{pH}=+\\log F$." : "Pour NaOH, $\\Delta\\mathrm{pH}=-\\log F$.", `Il faut $\\log F=${k}$.`],
      correction: `$\\Delta\\mathrm{pH}=${f2Tex(cible)}-${f2Tex(pH1)}=${f2Tex(cible - pH1)}$ donc $\\log F=${k}$ et $F=10^{${k}}=${10 ** k}$.`,
    };
    return d;
  },
};

export const defis: DefiGen<E16>[] = [defi1, defi2, defi3, defi4, defi5, defi6];

export const exemples: Array<{ titre: string; etat: Partial<E16> }> = [
  { titre: "HCl dilué par dix", etat: { s: "HCl", C1: 1e-2, F: 10, T: 25, Fsaisie: "" } },
  { titre: "NaOH dilué par dix", etat: { s: "NaOH", C1: 1e-2, F: 10, T: 25, Fsaisie: "" } },
  { titre: "HCl dilué par deux", etat: { s: "HCl", C1: 5e-2, F: 2, T: 25, Fsaisie: "" } },
  { titre: "NaOH dilué par cent", etat: { s: "NaOH", C1: 1e-1, F: 100, T: 25, Fsaisie: "" } },
  { titre: "HCl dilué par mille", etat: { s: "HCl", C1: 1e-1, F: 1000, T: 25, Fsaisie: "" } },
  { titre: "NaOH à 60 °C dilué par vingt", etat: { s: "NaOH", C1: 1e-2, F: 20, T: 60, Fsaisie: "" } },
  { titre: "Limite : HCl très dilué", etat: { s: "HCl", C1: 1e-6, F: 100, T: 25, Fsaisie: "" } },
];
