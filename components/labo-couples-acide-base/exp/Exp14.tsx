"use client";

/** Expérience 14 — Explorer la relation pH-pKa (distribution à pH imposé). Modèle de référence pour les autres expériences. */
import { COUPLES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { fractions } from "@/lib/couplesAcideBase/moteur";
import { dec, pourcent, sci, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier, surGrille } from "@/lib/solutionsChimie/rng";
import { Carte, CurseurNombre, DiagrammePredominance, Grille, Populations, ResultatsTable, Riche, Selecteur } from "../commun";

interface E {
  id: CoupleId;
  pH: number;
}
const OPTIONS = COUPLES.map((c) => ({ id: c.id, libelle: `${c.acideTxt} / ${c.baseTxt}` }));

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const c = couple(e.id);
  const f = fractions(e.pH, c.pKa);
  const dom = Math.abs(e.pH - c.pKa) <= 0.015 ? "les deux formes sont pratiquement à égalité" : e.pH < c.pKa ? `la forme acide $${c.acide}$ prédomine` : `la forme basique $${c.base}$ prédomine`;
  return (
    <Grille>
      <Carte titre="Réglages">
        <Selecteur etiquette="Couple" valeur={e.id} options={OPTIONS} onChange={(id) => set({ id })} disabled={!interactif} />
        <CurseurNombre etiquette="pH imposé par le milieu" valeur={e.pH} min={0} max={14} pas={0.05} decimales={2} onChange={(pH) => set({ pH })} disabled={!interactif} />
        <DiagrammePredominance acide={c.acideTxt} base={c.baseTxt} pKa={c.pKa} pH={e.pH} />
        <p className="m-0 font-semibold"><Riche texte={`À ce pH, ${dom}.`} /></p>
      </Carte>
      <Carte titre="Résultats">
        <ResultatsTable lignes={[
          { grandeur: "$\\mathrm{p}K_a$ du couple", valeur: dec(c.pKa) },
          { grandeur: "rapport base/acide $=10^{\\mathrm{pH}-\\mathrm{p}K_a}$", valeur: sci(f.rapport, 3) },
          { grandeur: "proportion de forme acide", valeur: pourcent(f.acide, 3) },
          { grandeur: "proportion de forme basique", valeur: pourcent(f.base, 3) },
        ]} />
        <Populations titre="Répartition des deux formes" especes={[
          { nom: c.acideTxt, valeur: f.acide, couleur: "#C2410C", forme: "rond" },
          { nom: c.baseTxt, valeur: f.base, couleur: "#1D4ED8", forme: "carre" },
        ]} />
      </Carte>
    </Grille>
  );
}

const REL = "$\\mathrm{pH}=\\mathrm{p}K_a+\\log\\dfrac{[\\mathrm{Base}]}{[\\mathrm{Acide}]}$";
const pct = (x: number) => Math.round(x * 1000) / 10;

const def: ExperienceCab<E> = {
  num: 14,
  titre: "Explorer la relation pH-pKa",
  resume: "Impose le pH d'un milieu et observe la répartition des deux formes d'un couple.",
  objectifs: [2, 3, 10, 11],
  hypotheses: [
    "Le pH est imposé par un milieu extérieur : ce n'est pas forcément le pH d'une solution d'un seul soluté.",
    "Température de 25 °C, solutions diluées. Il ne s'agit pas de fabriquer une solution tampon.",
  ],
  defaut: { id: "ethanoique", pH: 4.75 },
  Atelier,
  etapes: [
    { question: "De quoi dépend la répartition entre un acide et sa base conjuguée ?", explication: "La constante d'acidité relie les concentrations des deux formes à celle des ions hydronium.", relation: "$K_a=\\dfrac{[\\mathrm{Base}][\\mathrm{H_3O^+}]}{[\\mathrm{Acide}]}$", conclusion: "Si le pH est fixé, le rapport base/acide est fixé.", etat: { pH: 4.75 } },
    { question: "Comment passer à la relation entre pH et pKa ?", explication: "On prend le logarithme décimal de l'expression de $K_a$, puis on change de signe.", relation: REL, conclusion: "Le rapport vaut $10^{\\mathrm{pH}-\\mathrm{p}K_a}$.", etat: { pH: 4.75 } },
    { question: "Que se passe-t-il quand le pH égale le pKa ?", explication: "Le rapport vaut 1.", relation: "$[\\mathrm{Base}]=[\\mathrm{Acide}]$", conclusion: "Chaque forme représente la moitié du couple.", etat: { pH: 4.75 } },
    { question: "Et une unité de pH au-dessus ?", explication: "Le rapport vaut 10 : environ 91 % de forme basique.", relation: "$10^{1}=10$", conclusion: "La forme acide est minoritaire mais elle existe toujours.", etat: { pH: 5.75 } },
    { question: "Et trois unités au-dessous ?", explication: "Le rapport vaut $10^{-3}$.", relation: "$10^{-3}$", conclusion: "La forme basique est très minoritaire, mais sa concentration n'est pas nulle.", etat: { pH: 1.75 } },
  ],
  guidees: [
    { id: "g14-1", titre: "pH égal au pKa", situation: "Le couple éthanoïque/éthanoate est placé dans un milieu dont on règle le pH.", hypothese: "Que peut-on dire des deux formes quand le pH est égal au pKa ?", prediction: { question: "À pH = pKa, la proportion de forme basique sera :", choix: ["0 %", "50 %", "100 %"], bonne: 1 }, depart: { id: "ethanoique", pH: 2 }, manipulation: "Règle le pH sur 4,75 (ou la valeur la plus proche du pKa).", manipulee: (e) => e.id === "ethanoique" && Math.abs(e.pH - 4.76) <= 0.03, observation: (e) => `À pH ${dec(e.pH)}, la forme basique représente ${pourcent(fractions(e.pH, 4.76).base, 3)}.`, exploitation: { question: "Le rapport base/acide vaut alors environ :", choix: ["1", "10", "0"], bonne: 0, explication: "$10^{\\mathrm{pH}-\\mathrm{p}K_a}=10^0=1$." }, conclusion: "Au pKa, les deux formes sont en concentrations égales." },
    { id: "g14-2", titre: "Une unité au-dessus du pKa", situation: "On reste sur le couple de l'ammonium.", hypothese: "Que devient la forme acide quand le pH dépasse le pKa d'une unité ?", prediction: { question: "À pH = pKa + 1, le rapport base/acide vaut :", choix: ["2", "10", "100"], bonne: 1 }, depart: { id: "ammonium", pH: 9.25 }, manipulation: "Règle le pH sur 10,25.", manipulee: (e) => e.id === "ammonium" && Math.abs(e.pH - 10.25) <= 0.03, observation: (e) => `À pH ${dec(e.pH)}, le rapport vaut ${sci(fractions(e.pH, 9.25).rapport)} et la forme acide ${pourcent(fractions(e.pH, 9.25).acide)}.`, exploitation: { question: "La forme acide est alors :", choix: ["absente", "minoritaire", "prédominante"], bonne: 1, explication: "Environ 9 % : minoritaire, mais présente." }, conclusion: "Une unité de pH multiplie le rapport par 10." },
    { id: "g14-3", titre: "Loin sous le pKa", situation: "On étudie le couple méthanoïque/méthanoate en milieu très acide.", hypothese: "La forme basique disparaît-elle ?", prediction: { question: "Trois unités sous le pKa, la proportion de forme basique est proche de :", choix: ["0,1 %", "exactement 0 %", "10 %"], bonne: 0 }, depart: { id: "methanoique", pH: 3.75 }, manipulation: "Règle le pH sur 0,75.", manipulee: (e) => e.id === "methanoique" && Math.abs(e.pH - 0.75) <= 0.03, observation: (e) => `La forme basique représente ${pourcent(fractions(e.pH, 3.75).base)}.`, exploitation: { question: "On peut écrire que la concentration de la forme basique est :", choix: ["nulle", "très faible mais non nulle", "égale à celle de l'acide"], bonne: 1, explication: "Le rapport $10^{-3}$ est petit, jamais nul." }, conclusion: "Une espèce très minoritaire reste présente." },
    { id: "g14-4", titre: "Même pH, deux couples", situation: "Un milieu a un pH de 7,0.", hypothese: "Deux couples différents se répartissent-ils de la même façon au même pH ?", prediction: { question: "À pH 7,0, pour le couple de l'ammonium, la forme qui prédomine est :", choix: ["NH₄⁺", "NH₃", "aucune"], bonne: 0 }, depart: { id: "ethanoique", pH: 7 }, manipulation: "Observe le couple éthanoïque, puis choisis le couple NH₄⁺/NH₃ sans changer le pH.", manipulee: (e) => e.id === "ammonium" && Math.abs(e.pH - 7) <= 0.03, observation: (e) => `À pH ${dec(e.pH)}, NH₄⁺ représente ${pourcent(fractions(e.pH, 9.25).acide, 3)}, alors que l'ion éthanoate représentait plus de 99 %.`, exploitation: { question: "Ce qui décide de la forme prédominante est :", choix: ["le pH seul", "la position du pH par rapport au pKa", "la couleur de la solution"], bonne: 1, explication: "7,0 est au-dessus de 4,76 mais au-dessous de 9,25." }, conclusion: "On compare toujours le pH au pKa du couple étudié." },
  ],
  defis: [
    { id: "d14-1", niveau: "decouverte", tirer: (r) => { const c = COUPLES[entier(r, 0, COUPLES.length - 1)]; const sous = r() < 0.5; const pH = Number((c.pKa + (sous ? -1.5 : 1.5)).toFixed(2)); return { id: "d14-1", niveau: "decouverte", titre: "Quelle forme prédomine ?", consigne: "Choisis la forme qui prédomine.", donnees: [`Couple $${c.acide}/${c.base}$, $\\mathrm{p}K_a=${texNb(c.pKa, 4)}$`, `$\\mathrm{pH}=${String(pH).replace(".", "{,}")}$`], saisie: "choix", choix: { options: [`La forme acide $${c.acide}$`, `La forme basique $${c.base}$`, "Aucune : égalité"], bonne: sous ? 0 : 1 }, indices: ["Compare le pH au pKa.", "Sous le pKa, le milieu fournit beaucoup de protons."], correction: `$\\mathrm{pH}${sous ? "<" : ">"}\\mathrm{p}K_a$ : la forme ${sous ? "acide" : "basique"} prédomine.` }; } },
    { id: "d14-2", niveau: "decouverte", tirer: (r) => { const k = entier(r, -2, 2); return { id: "d14-2", niveau: "decouverte", titre: "Lire un rapport", consigne: "Calcule le rapport [Base]/[Acide].", donnees: [`$\\mathrm{pH}-\\mathrm{p}K_a=${k}$`], saisie: "nombre", nombre: { attendu: 10 ** k, tolRel: 0.02 }, indices: ["Le rapport est une puissance de 10.", "Rapport $=10^{\\mathrm{pH}-\\mathrm{p}K_a}$."], correction: `$[\\mathrm{Base}]/[\\mathrm{Acide}]=10^{${k}}=${texNb(10 ** k)}$.` }; } },
    { id: "d14-3", niveau: "application", tirer: (r) => { const c = COUPLES[entier(r, 0, 4)]; const d = surGrille(r, -0.9, 0.9, 0.1) || 0.3; const pH = Number((c.pKa + d).toFixed(2)); return { id: "d14-3", niveau: "application", titre: "Calculer un rapport", consigne: "Calcule [Base]/[Acide] avec deux chiffres significatifs.", donnees: [`Couple $${c.acide}/${c.base}$, $\\mathrm{p}K_a=${texNb(c.pKa, 3)}$`, `$\\mathrm{pH}=${String(pH).replace(".", "{,}")}$`], saisie: "nombre", nombre: { attendu: 10 ** (pH - c.pKa), tolRel: 0.04 }, indices: ["Utilise la relation entre pH, pKa et le rapport.", "Calcule d'abord $\\mathrm{pH}-\\mathrm{p}K_a$."], correction: `$10^{${String(Number((pH - c.pKa).toFixed(2))).replace(".", "{,}")}}\\approx${texNb(10 ** (pH - c.pKa))}$.` }; } },
    { id: "d14-4", niveau: "application", tirer: (r) => { const c = COUPLES[entier(r, 0, 4)]; const n = [3, 4, 9, 19][entier(r, 0, 3)]; const pH = c.pKa + Math.log10(n); return { id: "d14-4", niveau: "application", titre: "Retrouver le pH", consigne: "Calcule le pH du milieu (deux décimales).", donnees: [`Couple $${c.acide}/${c.base}$, $\\mathrm{p}K_a=${texNb(c.pKa, 3)}$`, `$[\\mathrm{Base}]/[\\mathrm{Acide}]=${n}$`], saisie: "nombre", nombre: { attendu: pH, tolAbs: 0.03 }, indices: ["Le rapport est supérieur à 1 : le pH est au-dessus du pKa.", "$\\mathrm{pH}=\\mathrm{p}K_a+\\log r$."], correction: `$\\mathrm{pH}=${texNb(c.pKa, 3)}+\\log ${n}\\approx${String(Number(pH.toFixed(2))).replace(".", "{,}")}$.` }; } },
    { id: "d14-5", niveau: "raisonnement", tirer: (r) => { const n = [4, 9, 19][entier(r, 0, 2)]; const acide = pct(1 / (1 + n)); return { id: "d14-5", niveau: "raisonnement", titre: "Des pourcentages au pH", consigne: "De combien le pH dépasse-t-il le pKa (deux décimales) ?", donnees: [`La forme acide représente ${String(acide).replace(".", ",")} % du couple.`], saisie: "nombre", nombre: { attendu: Math.log10(n), tolAbs: 0.02 }, indices: ["Calcule d'abord la proportion de forme basique.", "Le rapport base/acide est le quotient des deux pourcentages."], correction: `Rapport $=${String(100 - acide).replace(".", "{,}")}/${String(acide).replace(".", "{,}")}=${n}$, donc $\\mathrm{pH}-\\mathrm{p}K_a=\\log ${n}\\approx${String(Number(Math.log10(n).toFixed(2))).replace(".", "{,}")}$.` }; } },
    { id: "d14-6", niveau: "raisonnement", tirer: () => ({ id: "d14-6", niveau: "raisonnement", titre: "Régler le milieu", consigne: "Règle le pH pour que l'ion éthanoate soit dix fois plus concentré que l'acide éthanoïque.", donnees: ["Couple $\\mathrm{CH_3COOH/CH_3COO^-}$, $\\mathrm{p}K_a=4{,}76$"], saisie: "etat", etat: { depart: { id: "ethanoique", pH: 3 }, cible: (e) => e.id === "ethanoique" && Math.abs(e.pH - 5.76) <= 0.04, consigneCommande: "Agis sur le curseur de pH." }, indices: ["Dix fois plus de base que d'acide : de quel côté du pKa ?", "Un facteur 10 correspond à une unité de pH."], correction: "$\\mathrm{pH}=\\mathrm{p}K_a+\\log 10=5{,}76$." }) },
  ],
};
export default def;
