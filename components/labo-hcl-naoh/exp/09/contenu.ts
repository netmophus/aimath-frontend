/** Contenu pédagogique de l'expérience 9 : calculer et visualiser le pH d'une solution de NaOH (25 °C, pKe = 14). */
import type { ActiviteGuidee, EtapeComprendre } from "@/lib/solutionsChimie/types";
import { calculSolute, type ESolute } from "../08/calcul";
import { defisSolute } from "../08/defisSolute";
import { fm, sciC } from "../08/format";

const obs = (e: ESolute): string => {
  const c = calculSolute("NaOH", e.logC);
  return `C = ${sciC(c.C)} mol·L⁻¹ ; log C = ${fm(c.logC, 2)} ; [OH⁻] ≈ ${sciC(c.oh)} mol·L⁻¹ ; [H₃O⁺] ≈ ${sciC(c.h3o)} mol·L⁻¹ ; pH ≈ ${fm(c.pH, 2)} (bilan de référence : ${fm(c.pHref, 2)}).`;
};
const pres = (e: ESolute, cible: number, tol = 0.026) => Math.abs(e.logC - cible) < tol;

export const ETAPES_9: EtapeComprendre<ESolute>[] = [
  {
    titre: "Une solution à $10^{-1}$ mol·L⁻¹",
    quoi: "Une solution de $\\mathrm{NaOH}$ de concentration $C=10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ est représentée ; le point de la courbe se place à $\\log C=-1$ et le pH lu vaut 13.",
    pourquoi: "$\\mathrm{NaOH}$ solide est un réseau d'ions ; en solution, une mole de $\\mathrm{NaOH}$ libère une mole d'ions hydroxyde : $[\\mathrm{OH^-}]\\approx C$.",
    propriete: "Avec $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=10^{-14}$ à 25 °C ($\\mathrm{p}K_e=14$), on obtient $\\mathrm{pH}\\approx\\mathrm{p}K_e+\\log C=14+\\log C$.",
    resultat: "$\\mathrm{pH}\\approx14+(-1)=13$ : la solution est basique.",
    etat: { logC: -1 },
  },
  {
    titre: "Dix fois moins concentrée",
    quoi: "La concentration passe à $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ : le point se déplace d'une unité vers la gauche et le pH passe de 13 à 12.",
    pourquoi: "Diviser $C$ par 10 retire 1 à $\\log C$.",
    propriete: "$\\mathrm{pH}\\approx14+\\log C$ : la droite a une pente de $+1$.",
    resultat: "Pour la soude, diluer fait diminuer le pH, qui se rapproche de 7 sans jamais passer en dessous.",
    etat: { logC: -2 },
  },
  {
    titre: "Où apparaît le 14 ?",
    quoi: "À $C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, les barres montrent $[\\mathrm{OH^-}]\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ et $[\\mathrm{H_3O^+}]\\approx10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "$[\\mathrm{H_3O^+}]=K_e/[\\mathrm{OH^-}]=10^{-14}/10^{-3}=10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$ : c'est de $K_e$ que vient le 14.",
    propriete: "$\\mathrm{pH}=-\\log[\\mathrm{H_3O^+}]=-\\log(K_e/C)=\\mathrm{p}K_e+\\log C$.",
    resultat: "$\\mathrm{pH}\\approx14-3=11$. Les ions hydronium sont très peu nombreux, mais pas absents.",
    etat: { logC: -3 },
  },
  {
    titre: "Une mantisse différente de 1",
    quoi: "Avec $C\\approx2{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$, le point tombe entre les graduations 11 et 12 : le pH vaut environ 11,4.",
    pourquoi: "$\\log(2{,}5\\times10^{-3})\\approx-2{,}6$, donc $14+\\log C\\approx11{,}4$.",
    propriete: "$\\log(a\\times10^{n})=\\log a+n$.",
    resultat: "$\\mathrm{pH}\\approx11{,}4$ ; lire seulement l'exposant donnerait 11, ce qui est trop approximatif.",
    etat: { logC: -2.6 },
  },
  {
    titre: "La limite du domaine : $10^{-6}$ mol·L⁻¹",
    quoi: "À $C=10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, le point touche le bord gauche de la bande verte ; le pH du programme vaut 8.",
    pourquoi: "Les ions fournis par l'eau ($10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ pour chaque ion dans l'eau pure) restent petits devant $C$, sans être nuls.",
    propriete: "Le bilan de référence (modèle idéal) donne un pH très proche, environ 8,004.",
    resultat: "À $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$, la relation du programme reste une bonne approximation.",
    etat: { logC: -6 },
  },
  {
    titre: "Hors du domaine : $10^{-7}$ mol·L⁻¹",
    quoi: "Pour $C=10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$, un avertissement apparaît : la relation donne 7, alors que le bilan de référence donne environ 7,21.",
    pourquoi: "Les ions de l'eau fournissent une quantité d'ions comparable à celle de $\\mathrm{NaOH}$ : la relation du programme les néglige.",
    propriete: "Une solution de soude diluée reste basique à 25 °C : son pH reste supérieur à 7.",
    resultat: "Hors de $[10^{-6};10^{-1}]$, la relation $\\mathrm{pH}\\approx14+\\log C$ n'est plus fiable.",
    etat: { logC: -7 },
  },
];

export const GUIDEES_9: ActiviteGuidee<ESolute>[] = [
  {
    id: "e09-g1",
    titre: "Un pH à prévoir pour $10^{-3}$ mol·L⁻¹",
    situation: "Une solution de $\\mathrm{NaOH}$ virtuelle, à $25\\ ^\\circ\\mathrm{C}$, est préparée avec $C=10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$. Le curseur est pour l'instant sur une autre valeur.",
    depart: { logC: -1 },
    manipulation: "Règle la concentration sur $10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ (bouton de la liste des points ou curseur).",
    manipulee: (e) => pres(e, -3),
    prediction: { question: "Quel pH attends-tu pour cette solution ?", choix: ["$\\mathrm{pH}\\approx11$", "$\\mathrm{pH}\\approx3$", "$\\mathrm{pH}\\approx-3$"], bonne: 0 },
    observation: obs,
    verification: "Compare la valeur lue sur l'échelle et dans le tableau à ta prédiction.",
    explication: "$\\mathrm{pH}\\approx14+\\log C=14+(-3)=11$ ; la solution est basique, avec $[\\mathrm{OH^-}]\\approx10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ et $[\\mathrm{H_3O^+}]\\approx10^{-11}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    conclusion: "Pour la soude, le pH est 14 moins l'exposant (pour une puissance de dix).",
  },
  {
    id: "e09-g2",
    titre: "Diluer cent fois",
    situation: "Une solution de $\\mathrm{NaOH}$ a un pH de 12 ($C=10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$). Tu la dilues virtuellement cent fois avec de l'eau.",
    depart: { logC: -2 },
    manipulation: "Règle la nouvelle concentration, cent fois plus petite : $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => pres(e, -4),
    prediction: { question: "Que devient le pH quand la concentration est divisée par 100 ?", choix: ["Il diminue de 2 unités", "Il augmente de 2 unités", "Il diminue de 1 unité"], bonne: 0 },
    observation: (e) => `Avant la dilution : pH ≈ 12. ${obs(e)}`,
    verification: "Compare le nouveau pH au pH de départ (12) et à ta prédiction.",
    explication: "Diviser $C$ par 100 retire 2 à $\\log C$ ; $\\mathrm{pH}\\approx14+\\log C$ diminue de 2 : de 12 à 10.",
    conclusion: "Diluer la soude fait baisser le pH ; il reste supérieur à 7 : l'eau pure ne rend pas la solution acide.",
  },
  {
    id: "e09-g3",
    titre: "Une concentration qui n'est pas une puissance de dix",
    situation: "Une solution de $\\mathrm{NaOH}$ a pour concentration $C=2{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: { logC: -2 },
    manipulation: "Saisis la concentration 2,5e-3 (ou 2,5×10^-3) dans le champ de saisie, puis observe le pH.",
    manipulee: (e) => pres(e, Math.log10(2.5e-3), 0.02),
    prediction: { question: "Quel est le pH de cette solution ?", choix: ["$\\mathrm{pH}\\approx11{,}6$", "$\\mathrm{pH}\\approx11{,}4$", "$\\mathrm{pH}\\approx2{,}6$"], bonne: 1 },
    observation: obs,
    verification: "Vérifie $\\log(2{,}5\\times10^{-3})\\approx-2{,}6$ avec ta calculatrice, puis ajoute 14.",
    explication: "$\\mathrm{pH}\\approx14+\\log C=14+(-2{,}60)=11{,}40$.",
    conclusion: "Avec la soude, le pH reste proche de $14+\\log C$ : la mantisse décale la valeur de quelques dixièmes.",
  },
  {
    id: "e09-g4",
    titre: "Où se trouve la neutralité ?",
    situation: "Une solution de $\\mathrm{NaOH}$ très diluée, à $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ et $25\\ ^\\circ\\mathrm{C}$, est étudiée avec la relation du programme.",
    depart: { logC: -4 },
    manipulation: "Règle la concentration sur $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ et lis l'avertissement.",
    manipulee: (e) => e.logC <= -6.95,
    prediction: { question: "La relation donne un pH de 7. Cela signifie-t-il que la solution est exactement neutre ?", choix: ["Oui, 7 signifie neutre quelle que soit la concentration", "Non : la relation n'est plus fiable ici, et le bilan de référence donne un pH un peu supérieur à 7", "Non : le pH réel est inférieur à 7"], bonne: 1 },
    observation: obs,
    verification: "Compare le pH du programme au pH du bilan de référence dans le tableau.",
    explication: "À cette concentration, l'eau et la soude fournissent des ions hydroxyde en quantités comparables : la relation du programme est hors domaine. Le bilan de référence donne environ 7,21.",
    conclusion: "Utilise $\\mathrm{pH}\\approx14+\\log C$ seulement entre $10^{-6}$ et $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$, et seulement à 25 °C.",
  },
];

export const DEFIS_9 = defisSolute("NaOH", 9);

export const EXEMPLES_9 = [
  { titre: "$\\mathrm{NaOH}$ à $10^{-2}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx12$", etat: { logC: -2 } },
  { titre: "$\\mathrm{NaOH}$ à $10^{-4}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx10$", etat: { logC: -4 } },
  { titre: "$\\mathrm{NaOH}$ à $2{,}5\\times10^{-3}\\ \\mathrm{mol\\cdot L^{-1}}$ : $\\mathrm{pH}\\approx11{,}4$", etat: { logC: Math.log10(2.5e-3) } },
  { titre: "Limite du domaine : $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { logC: -6 } },
  { titre: "Hors domaine : $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$", etat: { logC: -7 } },
];
