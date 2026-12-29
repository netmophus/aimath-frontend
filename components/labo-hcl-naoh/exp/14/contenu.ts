/** Expérience 14 : étapes, activités guidées, défis et exemples (préparation de la soude par pesée). */
import { fr, phProgramme, texSci } from "@/lib/hclNaoh/moteur";
import { choisir, type Rng } from "@/lib/solutionsChimie/rng";
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { FIOLES14, calcul14, texteMasse, type E14 } from "./calcul";

const BASE: E14 = { Ctxt: "0,1", V: 250, mtxt: "0", dissous: false };
const UNITE = "\\mathrm{mol\\cdot L^{-1}}";
const M = "40{,}0\\ \\mathrm{g\\cdot mol^{-1}}";

export const etapes: EtapeComprendre<E14>[] = [
  {
    titre: "1. Les données",
    quoi: "La mission : préparer $250\\ \\mathrm{mL}$ de solution d'hydroxyde de sodium à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ à partir de NaOH solide.",
    pourquoi: "Avant de peser, on note la concentration souhaitée $C$, le volume final $V$ et la masse molaire $M$ du soluté.",
    propriete: "$M(\\mathrm{NaOH})=23{,}0+16{,}0+1{,}0=40{,}0\\ \\mathrm{g\\cdot mol^{-1}}$.",
    resultat: "Données : $C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, $V=250\\ \\mathrm{mL}$, $M=40{,}0\\ \\mathrm{g\\cdot mol^{-1}}$.",
    etat: { ...BASE },
  },
  {
    titre: "2. Convertir le volume et calculer n",
    quoi: "On convertit $V=250\\ \\mathrm{mL}=0{,}250\\ \\mathrm{L}$ puis on calcule $n=C\\,V=0{,}10\\times0{,}250=0{,}025\\ \\mathrm{mol}$.",
    pourquoi: "La concentration est en mol·L⁻¹ : le volume doit être en litres pour que l'unité de $n$ soit la mole.",
    propriete: "$n=C\\,V$ avec $V$ en litres.",
    resultat: "Il faut dissoudre $0{,}025\\ \\mathrm{mol}$ de NaOH.",
    etat: { ...BASE },
  },
  {
    titre: "3. Calculer la masse théorique",
    quoi: "On calcule $m=n\\,M=0{,}025\\times40{,}0=1{,}00\\ \\mathrm{g}$, soit $m=C\\,M\\,V$ en une seule ligne.",
    pourquoi: "La balance mesure une masse, pas une quantité de matière : on passe de $n$ à $m$ avec la masse molaire.",
    propriete: "$m=n\\,M=C\\,M\\,V$.",
    resultat: "Masse théorique à peser : $1{,}00\\ \\mathrm{g}$.",
    etat: { ...BASE },
  },
  {
    titre: "4. Peser une masse insuffisante",
    quoi: "La balance indique $0{,}50\\ \\mathrm{g}$ : la masse n'est pas encore la masse théorique.",
    pourquoi: "Avec $0{,}50\\ \\mathrm{g}$, on aurait seulement $0{,}0125\\ \\mathrm{mol}$ de soluté, la moitié de ce qu'il faut.",
    propriete: "La quantité de soluté pesée fixe la concentration : $C'=\\dfrac{m}{M\\,V}$.",
    resultat: "La solution serait deux fois moins concentrée ($0{,}050\\ \\mathrm{mol\\cdot L^{-1}}$).",
    etat: { ...BASE, mtxt: "0,50" },
  },
  {
    titre: "5. Peser la masse théorique",
    quoi: "La balance indique $1{,}00\\ \\mathrm{g}$ de NaOH solide, à $0{,}01\\ \\mathrm{g}$ près. Le solide est un réseau ionique d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$.",
    pourquoi: "NaOH est hygroscopique : il absorbe l'eau de l'air, donc la pesée doit être rapide et le flacon refermé.",
    propriete: "NaOH solide : alternance d'ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ ; il n'existe pas de molécules NaOH isolées.",
    resultat: "La pesée est conforme à la masse théorique.",
    etat: { ...BASE, mtxt: "1,00" },
  },
  {
    titre: "6. Dissoudre le solide",
    quoi: "Le solide est dissous : les ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ se séparent et se dispersent dans l'eau. La solution s'échauffe.",
    pourquoi: "La dissolution de NaOH est exothermique : on laisse la solution revenir à température ambiante avant d'ajuster le volume.",
    propriete: "$\\mathrm{NaOH_{(s)}\\longrightarrow Na^+_{(aq)}+OH^-_{(aq)}}$.",
    resultat: "La solution contient des ions $\\mathrm{Na^+}$ et $\\mathrm{OH^-}$ dispersés, avec $[\\mathrm{OH^-}]\\approx C$.",
    etat: { ...BASE, mtxt: "1,00", dissous: true },
  },
  {
    titre: "7. Compléter au trait et vérifier",
    quoi: "On complète avec de l'eau distillée jusqu'au trait de jauge de $250\\ \\mathrm{mL}$, puis on calcule la concentration et le pH.",
    pourquoi: "Le volume final de la solution fixe la concentration : $C=\\dfrac{n}{V}=\\dfrac{0{,}025}{0{,}250}=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$.",
    propriete: "$\\mathrm{pH}\\approx14+\\log C$ à $25\\ ^\\circ\\mathrm{C}$ (domaine du programme).",
    resultat: "$\\mathrm{pH}\\approx14+\\log0{,}10=13{,}0$ : la solution est basique.",
    etat: { ...BASE, mtxt: "1,00", dissous: true },
  },
  {
    titre: "8. Une masse en excès de 10 %",
    quoi: "Avec $1{,}10\\ \\mathrm{g}$ au lieu de $1{,}00\\ \\mathrm{g}$, la concentration obtenue vaut $0{,}11\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "Plus de soluté dans le même volume : $C'=\\dfrac{m}{M\\,V}$ augmente dans le même rapport que $m$.",
    propriete: "$\\mathrm{pH}\\approx14+\\log C'$ : un excès de 10 % change le pH de $\\log1{,}1\\approx0{,}04$.",
    resultat: "$\\mathrm{pH}\\approx13{,}04$ : le pH varie peu, mais la concentration est fausse de $+10\\ \\%$.",
    etat: { ...BASE, mtxt: "1,10", dissous: true },
  },
];

const obs = (e: E14): string => {
  const c = calcul14(e);
  if (c.erreur) return c.erreur;
  const base = `V = ${e.V} mL = ${fr(c.VL, 3)} L ; n = ${fr(c.n, 4)} mol ; masse théorique : ${texteMasse(c.mTheo)} g ; balance : ${texteMasse(c.mLue)} g.`;
  if (c.CReel === null) return base;
  return `${base} Concentration obtenue : ${fr(c.CReel, 4)} mol·L⁻¹ (écart ${fr((c.ecart ?? 0) * 100, 1)} %) ; pH : ${fr(c.pHReel ?? 0, 2)} (pH théorique : ${fr(c.pHTheo, 2)}).`;
};

export const guidees: ActiviteGuidee<E14>[] = [
  {
    id: "e14-g1",
    titre: "Peser la moitié de la masse théorique",
    situation: "Mission : préparer $500\\ \\mathrm{mL}$ de solution d'hydroxyde de sodium à $0{,}050\\ \\mathrm{mol\\cdot L^{-1}}$. Par erreur, le technicien ne pèse que la moitié de la masse théorique, soit $0{,}50\\ \\mathrm{g}$.",
    depart: { Ctxt: "0,05", V: 500, mtxt: "0", dissous: false },
    manipulation: "Règle la masse de la balance sur $0{,}50\\ \\mathrm{g}$ puis dissous le solide et complète jusqu'au trait.",
    manipulee: (e) => e.dissous && Math.abs(calcul14(e).mLue - 0.5) < 0.005,
    prediction: { question: "La concentration de la solution obtenue sera…", choix: ["$0{,}050\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}025\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 1 },
    observation: obs,
    verification: "Compare la concentration obtenue avec la concentration visée et avec ta prédiction.",
    explication: "$n=\\dfrac{m}{M}=\\dfrac{0{,}50}{40{,}0}=0{,}0125\\ \\mathrm{mol}$ puis $C'=\\dfrac{n}{V}=\\dfrac{0{,}0125}{0{,}500}=0{,}025\\ \\mathrm{mol\\cdot L^{-1}}$ : la masse théorique est $m=C\\,M\\,V=1{,}00\\ \\mathrm{g}$, la moitié donne la moitié de la concentration.",
    conclusion: "La concentration obtenue est proportionnelle à la masse pesée, à volume final constant : $C'=\\dfrac{m}{M\\,V}$.",
  },
  {
    id: "e14-g2",
    titre: "Les unités du volume",
    situation: "Mission : préparer $100\\ \\mathrm{mL}$ de solution à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ ; le volume est donné en millilitres.",
    depart: { Ctxt: "0,1", V: 100, mtxt: "0", dissous: false },
    manipulation: "Pèse la masse théorique, dissous le solide et complète jusqu'au trait.",
    manipulee: (e) => e.dissous && calcul14(e).pesee === "conforme",
    prediction: { question: "Si on utilise $V=100$ (en mL) dans $m=C\\,M\\,V$ sans convertir en litres, la masse calculée vaut…", choix: ["$0{,}40\\ \\mathrm{g}$", "$4{,}0\\ \\mathrm{g}$", "$400\\ \\mathrm{g}$"], bonne: 2 },
    observation: obs,
    verification: "Relis la ligne « Volume » du tableau : le volume en litres est-il celui utilisé pour calculer $n$ ?",
    explication: "Avec $V=0{,}100\\ \\mathrm{L}$, $m=0{,}10\\times40{,}0\\times0{,}100=0{,}40\\ \\mathrm{g}$. Sans conversion, on obtiendrait $0{,}10\\times40{,}0\\times100=400\\ \\mathrm{g}$, une masse absurde.",
    conclusion: "Convertis toujours le volume en litres avant de calculer $n$ ou $m$.",
  },
  {
    id: "e14-g3",
    titre: "Un excès de masse change-t-il le pH ?",
    situation: "Mission : $250\\ \\mathrm{mL}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ ; la masse théorique est $1{,}00\\ \\mathrm{g}$.",
    depart: { Ctxt: "0,1", V: 250, mtxt: "1,00", dissous: false },
    manipulation: "Règle la masse sur $1{,}10\\ \\mathrm{g}$ (10 % de trop) puis dissous et complète jusqu'au trait.",
    manipulee: (e) => e.dissous && Math.abs(calcul14(e).mLue - 1.1) < 0.005,
    prediction: { question: "Par rapport au pH théorique de $13{,}00$, le pH obtenu sera…", choix: ["environ $0{,}04$ unité plus grand", "égal à $13{,}00$", "environ $1$ unité plus grand"], bonne: 0 },
    observation: obs,
    verification: "Compare le pH obtenu au pH théorique, puis l'écart sur la concentration à l'écart sur le pH.",
    explication: "$C'=\\dfrac{1{,}10}{40{,}0\\times0{,}250}=0{,}11\\ \\mathrm{mol\\cdot L^{-1}}$ et $\\mathrm{pH}\\approx14+\\log0{,}11\\approx13{,}04$. Le pH varie de $\\log1{,}1$, car il dépend du logarithme de $C$.",
    conclusion: "Une erreur de 10 % sur la masse donne une erreur de 10 % sur $C$, mais de $0{,}04$ seulement sur le pH.",
  },
  {
    id: "e14-g4",
    titre: "Le volume final compte",
    situation: "La masse théorique pour $250\\ \\mathrm{mL}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ ($1{,}00\\ \\mathrm{g}$) est pesée.",
    depart: { Ctxt: "0,1", V: 250, mtxt: "1,00", dissous: false },
    manipulation: "Dissous cette masse en choisissant la fiole jaugée de $500\\ \\mathrm{mL}$ au lieu de $250\\ \\mathrm{mL}$.",
    manipulee: (e) => e.dissous && e.V === 500 && Math.abs(calcul14(e).mLue - 1) < 0.005,
    prediction: { question: "La concentration obtenue sera…", choix: ["$0{,}050\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 0 },
    observation: obs,
    verification: "Lis la concentration obtenue dans le tableau et compare-la à ta prédiction.",
    explication: "La quantité de soluté est la même ($0{,}025\\ \\mathrm{mol}$) mais le volume est doublé : $C'=\\dfrac{0{,}025}{0{,}500}=0{,}050\\ \\mathrm{mol\\cdot L^{-1}}$, et le pH diminue de $\\log2\\approx0{,}30$.",
    conclusion: "Masse et volume final vont ensemble : on choisit la fiole avant de calculer la masse.",
  },
];

// --- Défis ---------------------------------------------------------------------------------------------------------------------

const CONC = [0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.025, 0.02, 0.015, 0.01];
/** Couples (C, V) dont la masse théorique vaut au moins 0,10 g (balance au centigramme : incertitude relative ≤ 5 %). */
const COUPLES: Array<{ C: number; V: number }> = CONC.flatMap((C) => FIOLES14.map((V) => ({ C, V }))).filter(({ C, V }) => (C * V * 40) / 1000 >= 0.0999);
const ligneM = (rng: Rng) => choisir(rng, COUPLES);
const tc = (C: number) => `$${texSci(C, 2)}\\ ${UNITE}$`;
const masseTheo = (C: number, V: number) => Number(((C * V * 40) / 1000).toFixed(10));
const melanger = <T,>(rng: Rng, l: T[]): T[] => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const g = (x: number, d = 2) => fr(x, d);

const d1 = (rng: Rng): Defi<E14> => {
  const opts = ["$m=C\\times M\\times V$ avec $V$ en litres", "$m=\\dfrac{C\\times V}{M}$", "$m=\\dfrac{M\\times V}{C}$", "$m=\\dfrac{C\\times M}{V}$"];
  const ordre = melanger(rng, [0, 1, 2, 3]);
  return {
    id: "e14-d1", niveau: "decouverte", titre: "Choisir la relation de la masse",
    consigne: "Quelle relation donne la masse de soluté à peser ?",
    donnees: ["$C$ : concentration souhaitée ; $V$ : volume final ; $M$ : masse molaire du soluté."],
    saisie: "choix", choix: { options: ordre.map((i) => opts[i]), bonne: ordre.indexOf(0) },
    indices: ["Commence par la quantité de matière : $n=C\\,V$.", "La masse se déduit de $n$ avec la masse molaire : $m=n\\,M$.", "Vérifie les unités : $\\mathrm{mol\\cdot L^{-1}}\\times\\mathrm{g\\cdot mol^{-1}}\\times\\mathrm{L}=\\mathrm{g}$."],
    correction: "$n=C\\,V$ puis $m=n\\,M$, donc $m=C\\,M\\,V$. Les unités se simplifient : $\\mathrm{mol\\cdot L^{-1}}\\times\\mathrm{g\\cdot mol^{-1}}\\times\\mathrm{L}=\\mathrm{g}$.",
  };
};

const d2 = (rng: Rng): Defi<E14> => {
  const { C, V } = ligneM(rng);
  const m = masseTheo(C, V);
  return {
    id: "e14-d2", niveau: "application", titre: "Masse théorique de NaOH",
    consigne: "Calcule la masse de NaOH solide à peser, en grammes.",
    donnees: [`Concentration souhaitée : ${tc(C)}`, `Volume final : $${V}\\ \\mathrm{mL}$`, `$M(\\mathrm{NaOH})=${M}$`],
    saisie: "nombre", nombre: { attendu: m, tolRel: 0.02, unite: "g", invite: "Ex. 1,0" },
    erreursTypiques: [
      { valeur: m * 1000, message: "Tu n'as pas converti le volume en litres : $V$ doit être en L." },
      { valeur: (C * V * 36.5) / 1000, message: "Tu as utilisé la masse molaire de HCl : ici le soluté est NaOH ($40{,}0\\ \\mathrm{g\\cdot mol^{-1}}$)." },
    ],
    indices: ["Convertis d'abord le volume en litres.", "Calcule $n=C\\,V$ puis $m=n\\,M$.", `$V=${g(V / 1000, 3).replace(",", "{,}")}\\ \\mathrm{L}$ et $n=${texSci(C * V / 1000, 3)}\\ \\mathrm{mol}$.`],
    correction: `$V=${V}\\ \\mathrm{mL}=${g(V / 1000, 3).replace(",", "{,}")}\\ \\mathrm{L}$ ; $n=C\\,V=${texSci(C, 2)}\\times${g(V / 1000, 3).replace(",", "{,}")}=${texSci((C * V) / 1000, 3)}\\ \\mathrm{mol}$ ; $m=n\\,M=${texSci((C * V) / 1000, 3)}\\times40{,}0=${g(m, 2).replace(",", "{,}")}\\ \\mathrm{g}$.`,
  };
};

const d3 = (rng: Rng): Defi<E14> => {
  const [C, V] = choisir(rng, [[0.1, 250], [0.1, 500], [0.1, 1000], [0.05, 500], [0.05, 1000], [0.08, 250], [0.04, 500], [0.02, 1000]] as const);
  const f = choisir(rng, [0.8, 0.9, 1.1, 1.2]);
  const m = Number((masseTheo(C, V) * f).toFixed(2));
  const Cr = m / 40 / (V / 1000);
  return {
    id: "e14-d3", niveau: "application", titre: "Concentration réellement obtenue",
    consigne: "Calcule la concentration de la solution préparée avec cette masse, en mol·L⁻¹.",
    donnees: [`Masse lue sur la balance : $${g(m, 2).replace(",", "{,}")}\\ \\mathrm{g}$ de NaOH`, `Volume final (fiole jaugée) : $${V}\\ \\mathrm{mL}$`, `$M(\\mathrm{NaOH})=${M}$`],
    saisie: "nombre", nombre: { attendu: Cr, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 4,5e-2" },
    erreursTypiques: [{ valeur: C, tolRel: 0.005, message: "Tu as redonné la concentration visée : utilise la masse réellement pesée." }],
    indices: ["Calcule la quantité de matière pesée : $n=\\dfrac{m}{M}$.", "Puis $C'=\\dfrac{n}{V}$ avec $V$ en litres.", `$n=${texSci(m / 40, 3)}\\ \\mathrm{mol}$.`],
    correction: `$n=\\dfrac{m}{M}=\\dfrac{${g(m, 2).replace(",", "{,}")}}{40{,}0}=${texSci(m / 40, 3)}\\ \\mathrm{mol}$ puis $C'=\\dfrac{n}{V}=\\dfrac{${texSci(m / 40, 3)}}{${g(V / 1000, 3).replace(",", "{,}")}}=${texSci(Cr, 3)}\\ ${UNITE}$.`,
  };
};

const d4 = (rng: Rng): Defi<E14> => {
  const { C, V } = ligneM(rng);
  const pH = phProgramme("NaOH", C);
  return {
    id: "e14-d4", niveau: "application", titre: "pH de la solution préparée",
    consigne: "Donne le pH théorique de la solution préparée (à 25 °C, relation du programme).",
    donnees: [`Solution de NaOH de concentration ${tc(C)}`, `Volume préparé : $${V}\\ \\mathrm{mL}$`],
    saisie: "nombre", nombre: { attendu: pH, tolAbs: 0.03, invite: "Ex. 12,5" },
    erreursTypiques: [{ valeur: -Math.log10(C), message: "Tu as utilisé la relation d'une solution acide : pour une base, $\\mathrm{pH}\\approx14+\\log C$." }],
    indices: ["NaOH est une base forte : $[\\mathrm{OH^-}]\\approx C$.", "À 25 °C, $\\mathrm{pH}\\approx14+\\log C$.", `$\\log C=${g(Math.log10(C), 2).replace(",", "{,}")}$.`],
    correction: `$\\mathrm{pH}\\approx14+\\log C=14+\\log(${texSci(C, 2)})=${g(pH, 2).replace(",", "{,}")}$. Le volume préparé ne change pas la concentration.`,
  };
};

const d5 = (rng: Rng): Defi<E14> => {
  const { C, V } = ligneM(rng);
  const m = masseTheo(C, V);
  return {
    id: "e14-d5", niveau: "raisonnement", titre: "Choisir le volume de la fiole",
    consigne: "Quel volume de solution (en mL) peut-on préparer avec cette masse ?",
    donnees: [`Masse de NaOH disponible : $${g(m, 2).replace(",", "{,}")}\\ \\mathrm{g}$`, `Concentration souhaitée : ${tc(C)}`, `$M(\\mathrm{NaOH})=${M}$`],
    saisie: "nombre", nombre: { attendu: V, tolRel: 0.02, unite: "mL", invite: "Ex. 250" },
    erreursTypiques: [{ valeur: V / 1000, message: "Tu as donné le volume en litres : on demande des millilitres." }],
    indices: ["Calcule la quantité de matière disponible : $n=\\dfrac{m}{M}$.", "Le volume se déduit de $V=\\dfrac{n}{C}$.", "Convertis ensuite le résultat de L en mL."],
    correction: `$n=\\dfrac{m}{M}=\\dfrac{${g(m, 2).replace(",", "{,}")}}{40{,}0}=${texSci(m / 40, 3)}\\ \\mathrm{mol}$ ; $V=\\dfrac{n}{C}=${g(V / 1000, 3).replace(",", "{,}")}\\ \\mathrm{L}=${V}\\ \\mathrm{mL}$.`,
  };
};

const SCEN = [
  { t: "Le solide, resté à l'air, a absorbé de l'eau avant la pesée : la masse lue contient de l'eau en plus du NaOH.", b: 0, e: "La masse de NaOH réellement présente est plus petite que la masse lue : $n$ est plus petit, donc $C'$ aussi." },
  { t: "L'élève n'ajoute pas assez d'eau : le volume final est inférieur au trait de jauge.", b: 2, e: "Le volume est plus petit que $V$ pour la même quantité de soluté : $C'=\\dfrac{n}{V_{\\mathrm{réel}}}$ augmente." },
  { t: "L'élève dépasse le trait de jauge en ajoutant l'eau.", b: 0, e: "Le volume est plus grand que $V$ pour la même quantité de soluté : $C'$ diminue." },
  { t: "L'élève pèse $5\\ \\%$ de masse en trop.", b: 2, e: "La quantité de soluté est plus grande que prévu dans le même volume : $C'$ augmente de $5\\ \\%$." },
  { t: "L'élève pèse la masse théorique, dissout correctement et complète exactement au trait.", b: 1, e: "Quantité de soluté et volume sont ceux prévus : $C'=C$ (aux incertitudes près)." },
];
const d6 = (rng: Rng): Defi<E14> => {
  const { C, V } = ligneM(rng);
  const s = choisir(rng, SCEN);
  return {
    id: "e14-d6", niveau: "raisonnement", titre: "Analyser une erreur de préparation",
    consigne: "Par rapport à la concentration souhaitée, la concentration obtenue sera…",
    donnees: [`Objectif : ${V} mL de NaOH à ${tc(C)}`, s.t],
    saisie: "choix", choix: { options: ["plus petite que la valeur souhaitée", "égale à la valeur souhaitée", "plus grande que la valeur souhaitée"], bonne: s.b },
    indices: ["La concentration obtenue vaut $\\dfrac{n_{\\mathrm{réelle}}}{V_{\\mathrm{réel}}}$.", "Cherche laquelle de ces deux grandeurs s'écarte de la valeur prévue.", "Si $n$ diminue ou si $V$ augmente, $C'$ diminue."],
    correction: s.e,
  };
};

const d7 = (rng: Rng): Defi<E14> => {
  const { C, V } = ligneM(rng);
  const autre = choisir(rng, FIOLES14.filter((x) => x !== V));
  const m = masseTheo(C, V);
  return {
    id: "e14-d7", niveau: "application", titre: "Préparer la solution",
    consigne: "Règle la scène : bon volume de fiole, masse théorique pesée à 0,01 g près, puis dissolution et ajustement au trait.",
    donnees: [`Objectif : $${V}\\ \\mathrm{mL}$ de NaOH à ${tc(C)}`, `$M(\\mathrm{NaOH})=${M}$`],
    saisie: "etat",
    etat: {
      cible: (e) => {
        const c = calcul14(e);
        return c.erreur === null && e.V === V && Math.abs(c.C - C) < 1e-12 && e.dissous && c.pesee === "conforme";
      },
      depart: { Ctxt: String(C).replace(".", ","), V: autre, mtxt: "0", dissous: false },
      consigneCommande: "Choisis la fiole, règle la masse de la balance, puis dissous.",
    },
    indices: ["Choisis d'abord la fiole du volume souhaité.", "Calcule $m=C\\,M\\,V$ avec $V$ en litres.", `La masse théorique vaut ${g(m, 2)} g.`],
    correction: `$m=C\\,M\\,V=${texSci(C, 2)}\\times40{,}0\\times${g(V / 1000, 3).replace(",", "{,}")}=${g(m, 2).replace(",", "{,}")}\\ \\mathrm{g}$ dans la fiole de ${V} mL.`,
  };
};

export const defis: DefiGen<E14>[] = [
  { id: "e14-d1", niveau: "decouverte", tirer: d1 },
  { id: "e14-d2", niveau: "application", tirer: d2 },
  { id: "e14-d3", niveau: "application", tirer: d3 },
  { id: "e14-d4", niveau: "application", tirer: d4 },
  { id: "e14-d5", niveau: "raisonnement", tirer: d5 },
  { id: "e14-d6", niveau: "raisonnement", tirer: d6 },
  { id: "e14-d7", niveau: "application", tirer: d7 },
];

export const exemples: Array<{ titre: string; etat: Partial<E14> }> = [
  { titre: "250 mL à 0,10 mol·L⁻¹ : 1,00 g", etat: { ...BASE, mtxt: "1,00", dissous: true } },
  { titre: "500 mL à 0,050 mol·L⁻¹ : 1,00 g", etat: { Ctxt: "0,05", V: 500, mtxt: "1,00", dissous: true } },
  { titre: "Excès de masse de 10 %", etat: { ...BASE, mtxt: "1,10", dissous: true } },
  { titre: "Masse insuffisante", etat: { ...BASE, mtxt: "0,80", dissous: true } },
];
