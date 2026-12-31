"use client";

/** Expérience 13 — Ionisation et dilution : α et la concentration ionique sur deux graphes distincts. */
import { ACIDES_FAIBLES, BASES_AMINEES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { acideFaible, baseFaible } from "@/lib/couplesAcideBase/moteur";
import { dec, pourcent, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Carte, CurseurNombre, Grille, Populations, ResultatsTable, Riche, Selecteur } from "../commun";
import { Courbes, melange, points, tx } from "./aide13-18";

type Nature = "acide" | "base";
interface E {
  nature: Nature;
  id: CoupleId;
  /** log10 de la concentration initiale et du facteur de dilution. */
  lc0: number;
  lf: number;
}
const calc = (nature: Nature, id: CoupleId, C: number) => (nature === "acide" ? acideFaible(C, couple(id).pKa) : baseFaible(C, couple(id).pKa));
const solution = (e: E) => calc(e.nature, e.id, 10 ** (e.lc0 - e.lf));
const ion = (e: E) => (e.nature === "acide" ? solution(e).h : solution(e).oh);

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const c = couple(e.id);
  const acide = e.nature === "acide";
  const s = solution(e);
  const valIon = ion(e);
  const nomIon = acide ? "[H₃O⁺]" : "[OH⁻]";
  const soluté = acide ? c.acideTxt : c.baseTxt;
  const conjugue = acide ? c.baseTxt : c.acideTxt;
  const restant = acide ? s.acide : s.base;
  const forme = acide ? s.base : s.acide;
  const alphas = points(0, 3, (lf) => 100 * calc(e.nature, e.id, 10 ** (e.lc0 - lf)).alpha);
  const ions = points(0, 3, (lf) => Math.log10(ion({ ...e, lf })));
  const aMax = Math.min(100, Math.ceil(alphas[alphas.length - 1][1] / 10) * 10);
  const bas = Math.floor(ions[ions.length - 1][1]);
  const haut = Math.max(bas + 1, Math.ceil(ions[0][1]));
  const F = (v: number) => String(10 ** v);
  return (
    <Grille>
      <Carte titre="Réglages">
        <Selecteur etiquette="Nature du soluté" valeur={e.nature} options={[{ id: "acide", libelle: "Acide faible" }, { id: "base", libelle: "Base faible" }]} onChange={(nature) => set({ nature, id: nature === "acide" ? "ethanoique" : "ammonium" })} disabled={!interactif} />
        <Selecteur etiquette="Soluté" valeur={e.id} options={(acide ? ACIDES_FAIBLES : BASES_AMINEES).map((x) => ({ id: x.id, libelle: acide ? `${x.nomAcide} (${x.acideTxt})` : `${x.nomBase} (${x.baseTxt})` }))} onChange={(id) => set({ id })} disabled={!interactif} />
        <CurseurNombre etiquette="Concentration initiale C₀" valeur={e.lc0} min={-4} max={0} pas={0.5} format={(v) => `${sciTxt(10 ** v)} mol/L`} onChange={(lc0) => set({ lc0 })} disabled={!interactif} />
        <CurseurNombre etiquette="Facteur de dilution F" valeur={e.lf} min={0} max={3} pas={0.1} format={(v) => sciTxt(10 ** v)} onChange={(lf) => set({ lf })} disabled={!interactif} />
        <ResultatsTable lignes={[
          { grandeur: "concentration apportée $C=C_0/F$", valeur: `${sci(s.C, 3)} mol/L` },
          { grandeur: "coefficient d'ionisation $\\alpha$", valeur: `${sci(s.alpha, 3)} soit ${pourcent(s.alpha, 3)}` },
          { grandeur: "pH", valeur: dec(s.pH) },
          { grandeur: `$[${acide ? c.acide : c.base}]$ restant`, valeur: `${sci(restant, 3)} mol/L` },
          { grandeur: `$[${acide ? c.base : c.acide}]$ formé`, valeur: `${sci(forme, 3)} mol/L` },
          { grandeur: acide ? "$[\\mathrm{H_3O^+}]$" : "$[\\mathrm{OH^-}]$", valeur: `${sci(valIon, 3)} mol/L` },
          { grandeur: "outil complémentaire (hors objectifs officiels) : $\\dfrac{C\\alpha^2}{1-\\alpha}$", valeur: sci((s.C * s.alpha ** 2) / (1 - s.alpha), 2) },
        ]} />
        <p className="m-0 text-xs"><Riche texte={`La dernière ligne reste proche de ${acide ? "$K_a$" : "$K_e/K_a$"} tant que l'autoprotolyse de l'eau est négligeable.`} /></p>
      </Carte>
      <Carte titre="Effet de la dilution">
        <Courbes titre="Graphe 1 : α (%) en fonction de F" series={[{ nom: "α : fraction transformée", points: alphas, couleur: "#7C3AED" }]} x={[0, 3]} y={[0, aMax]} xTicks={[0, 1, 2, 3]} yTicks={[0, aMax / 2, aMax]} formatX={F} formatY={(v) => String(v)} xNom="F (échelle logarithmique)" marques={[{ x: e.lf, y: 100 * s.alpha, couleur: "#7C3AED" }]} />
        <Courbes titre={`Graphe 2 : ${nomIon} (mol/L) en fonction de F`} series={[{ nom: `${nomIon} : concentration de l'ion`, points: ions, couleur: "#C2410C", tirets: true }]} x={[0, 3]} y={[bas, haut]} xTicks={[0, 1, 2, 3]} yTicks={Array.from({ length: haut - bas + 1 }, (_, k) => bas + k)} formatX={F} formatY={(v) => sciTxt(10 ** v, 1)} xNom="F (échelle logarithmique)" marques={[{ x: e.lf, y: Math.log10(valIon), couleur: "#C2410C" }]} />
        <Populations titre="Les deux formes du soluté" especes={[
          { nom: soluté, valeur: restant, couleur: "#C2410C", forme: "rond" },
          { nom: conjugue, valeur: forme, couleur: "#1D4ED8", forme: "carre" },
        ]} />
      </Carte>
    </Grille>
  );
}

const DEPART: E = { nature: "acide", id: "ethanoique", lc0: -1, lf: 0 };
const vers = (e: E, lf: number) => Math.abs(e.lf - lf) < 0.05;
const etatTxt = (e: E) => `$F=${texNb(10 ** e.lf)}$ : $\\alpha=${texNb(100 * solution(e).alpha, 3)}\\,\\%$ et $[${e.nature === "acide" ? "\\mathrm{H_3O^+}" : "\\mathrm{OH^-}"}]=${texNb(ion(e), 3)}$ mol/L`;

const def: ExperienceCab<E> = {
  num: 13,
  titre: "Ionisation et dilution",
  resume: "Dilue un acide faible ou une base faible et compare α à la concentration des ions.",
  objectifs: [1, 8, 9],
  hypotheses: [
    "Température de 25 °C, solutions diluées, autoprotolyse de l'eau prise en compte.",
    "α est la fraction du soluté transformée par réaction avec l'eau. La relation Cα²/(1−α) est un outil pédagogique, pas un objectif officiel.",
  ],
  defaut: DEPART,
  Atelier,
  etapes: [
    { question: "Que mesure le coefficient d'ionisation ?", equation: "$\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}$", explication: "La réaction est limitée : seule une fraction de l'acide apporté est transformée.", relation: "$\\alpha=\\dfrac{[\\mathrm{A^-}]}{C}$", conclusion: "Pour un acide faible, $\\alpha$ est compris entre 0 et 1.", etat: { lf: 0 } },
    { question: "Comment retrouver les deux concentrations ?", explication: "La matière se conserve : ce qui n'est pas transformé reste sous la forme acide.", relation: "$C=[\\mathrm{AH}]+[\\mathrm{A^-}]$", conclusion: "$[\\mathrm{A^-}]=\\alpha C$ et $[\\mathrm{AH}]=(1-\\alpha)C$.", etat: { lf: 0 } },
    { question: "Que devient α quand on dilue ?", explication: "En présence de plus d'eau, l'équilibre se déplace : une plus grande fraction des molécules réagit.", conclusion: "La dilution augmente $\\alpha$ (graphe 1).", etat: { lf: 2 } },
    { question: "La solution devient-elle pour autant plus acide ?", explication: "La fraction augmente, mais elle s'applique à une concentration bien plus petite.", relation: "$[\\mathrm{H_3O^+}]\\approx\\alpha C$", conclusion: "La concentration en ions hydronium diminue (graphe 2) et le pH augmente vers 7.", etat: { lf: 2 } },
    { question: "Et pour une base faible ?", equation: "$\\mathrm{NH_3}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{NH_4^+}+\\mathrm{OH^-}$", explication: "Le raisonnement est le même avec les ions hydroxyde.", relation: "$\\alpha=\\dfrac{[\\mathrm{NH_4^+}]}{C}$", conclusion: "Diluer augmente $\\alpha$ et diminue $[\\mathrm{OH^-}]$.", etat: { nature: "base", id: "ammonium", lf: 1 } },
  ],
  guidees: [
    { id: "g13-1", titre: "Diluer dix fois : que fait α ?", situation: "On dispose d'acide éthanoïque à 0,1 mol/L.", hypothese: "Selon toi, la dilution favorise-t-elle la réaction avec l'eau ?", prediction: { question: "Après une dilution par 10, le coefficient d'ionisation :", choix: ["diminue", "reste le même", "augmente"], bonne: 2 }, depart: DEPART, manipulation: "Règle le facteur de dilution sur 10.", manipulee: (e) => e.id === "ethanoique" && Math.abs(e.lc0 + 1) < 0.05 && e.nature === "acide" && vers(e, 1), observation: (e) => `${etatTxt(e)}.`, exploitation: { question: "Par quel nombre α a-t-il été multiplié environ ?", choix: ["3", "10", "1"], bonne: 0, explication: "α passe d'environ 1,3 % à 4,1 % : environ 3 fois plus." }, conclusion: "La dilution augmente l'ionisation relative." },
    { id: "g13-2", titre: "Diluer cent fois : que font les ions ?", situation: "La même solution d'acide éthanoïque est fortement diluée.", hypothese: "Que devient la concentration en ions hydronium ?", prediction: { question: "Après une dilution par 100, $[\\mathrm{H_3O^+}]$ :", choix: ["diminue", "augmente car α augmente", "ne change pas"], bonne: 0 }, depart: DEPART, manipulation: "Règle le facteur de dilution sur 100 et compare les deux graphes.", manipulee: (e) => e.nature === "acide" && vers(e, 2), observation: (e) => `${etatTxt(e)} ; pH = ${dec(solution(e).pH)}.`, exploitation: { question: "Pourquoi les deux graphes varient-ils en sens contraires ?", choix: ["Le graphe 2 est faux", "α est une fraction, [H₃O⁺] est une quantité par litre", "L'acide devient fort"], bonne: 1, explication: "Une plus grande fraction d'une quantité beaucoup plus petite donne moins d'ions par litre." }, conclusion: "Ionisation relative et concentration des ions sont deux grandeurs différentes." },
    { id: "g13-3", titre: "Une base faible diluée", situation: "On étudie l'ammoniac à 0,1 mol/L.", hypothese: "L'ammoniac se comporte-t-il comme l'acide éthanoïque lors d'une dilution ?", prediction: { question: "Après une dilution par 100, le pH de la solution d'ammoniac :", choix: ["augmente", "diminue vers 7", "devient inférieur à 7"], bonne: 1 }, depart: { nature: "base", id: "ammonium", lc0: -1, lf: 0 }, manipulation: "Règle le facteur de dilution sur 100.", manipulee: (e) => e.nature === "base" && vers(e, 2), observation: (e) => `${etatTxt(e)} ; pH = ${dec(solution(e).pH)}.`, exploitation: { question: "La solution diluée est :", choix: ["neutre exactement", "acide", "encore basique"], bonne: 2, explication: "Le pH se rapproche de 7 mais reste supérieur à 7." }, conclusion: "Diluer une base faible augmente α et diminue la concentration en ions hydroxyde." },
    { id: "g13-4", titre: "Deux acides, une même concentration", situation: "On compare l'acide éthanoïque et l'acide méthanoïque à 0,01 mol/L.", hypothese: "Deux acides faibles de même concentration s'ionisent-ils autant ?", prediction: { question: "L'acide méthanoïque (pKa 3,75) par rapport à l'acide éthanoïque (pKa 4,76) a un α :", choix: ["plus grand", "plus petit", "identique"], bonne: 0 }, depart: { nature: "acide", id: "ethanoique", lc0: -2, lf: 0 }, manipulation: "Note α, puis choisis l'acide méthanoïque sans changer la concentration.", manipulee: (e) => e.id === "methanoique" && vers(e, 0) && Math.abs(e.lc0 + 2) < 0.05, observation: (e) => `Acide méthanoïque : ${etatTxt(e)}.`, exploitation: { question: "À concentration égale, l'acide qui a le plus petit pKa est :", choix: ["le plus faible", "le plus fort des deux", "un acide fort"], bonne: 1, explication: "Il est plus ionisé, tout en restant un acide faible (α inférieur à 1)." }, conclusion: "α dépend du couple et de la concentration." },
  ],
  defis: [
    { id: "d13-1", niveau: "decouverte", tirer: (r) => { const q = r() < 0.5; const f = choisir(r, [10, 100]); const m = melange(r, q ? "augmente" : "diminue", [q ? "diminue" : "augmente", "reste identique"]); return { id: "d13-1", niveau: "decouverte", titre: "Sens de variation", consigne: q ? "Comment varie le coefficient d'ionisation ?" : "Comment varie la concentration en ions hydronium ?", donnees: [`Une solution d'acide éthanoïque à $0{,}1$ mol/L est diluée ${f} fois.`], saisie: "choix", choix: m, indices: ["Distingue la fraction transformée et le nombre d'ions par litre.", "Observe de quel côté va chacun des deux graphes."], correction: q ? "La dilution favorise la réaction avec l'eau : $\\alpha$ augmente." : "La concentration apportée chute plus vite que $\\alpha$ ne monte : $[\\mathrm{H_3O^+}]$ diminue." }; } },
    { id: "d13-2", niveau: "decouverte", tirer: (r) => { const c = choisir(r, ACIDES_FAIBLES); const C = choisir(r, [0.1, 0.05, 0.02, 0.01]); const a = Number(acideFaible(C, c.pKa).base.toPrecision(3)); const res = (100 * a) / C; return { id: "d13-2", niveau: "decouverte", titre: "Calculer α", consigne: "Calcule le coefficient d'ionisation en pourcentage (trois chiffres significatifs).", donnees: [`Solution de $${c.acide}$, $C=${texNb(C)}$ mol/L`, `À l'équilibre : $[${c.base}]=${texNb(a, 3)}$ mol/L`], saisie: "nombre", nombre: { attendu: res, tolRel: 0.02, unite: "%" }, indices: ["α compare ce qui a réagi à ce qui a été apporté.", "Divise la concentration de la base formée par C, puis multiplie par 100."], correction: `$\\alpha=[${c.base}]/C=${texNb(a, 3)}/${texNb(C)}$, soit $${texNb(res, 3)}\\,\\%$.` }; } },
    { id: "d13-3", niveau: "application", tirer: (r) => { const C = entier(r, 2, 9) * 1e-3; const a = entier(r, 30, 90) / 10; const res = (a / 100) * C; return { id: "d13-3", niveau: "application", titre: "Des ions à partir de α", consigne: "Calcule la concentration en ions hydronium (mol/L, deux chiffres significatifs). L'autoprotolyse de l'eau est négligeable.", donnees: [`Acide faible AH, $C=${texNb(C)}$ mol/L`, `$\\alpha=${tx(a, 1)}\\,\\%$`], saisie: "nombre", nombre: { attendu: res, tolRel: 0.04, unite: "mol/L" }, indices: ["Chaque molécule d'acide transformée donne un ion hydronium.", "Écris α sous forme décimale avant de le multiplier par C."], correction: `$[\\mathrm{H_3O^+}]\\approx\\alpha C=${texNb(a / 100)}\\times${texNb(C)}\\approx${texNb(res)}$ mol/L.` }; } },
    { id: "d13-4", niveau: "application", tirer: (r) => { const C0 = choisir(r, [0.5, 0.2, 0.1]); const F = choisir(r, [10, 20, 50]); const a = Number((100 * acideFaible(C0 / F, 4.76).alpha).toPrecision(3)); const res = ((a / 100) * C0) / F; return { id: "d13-4", niveau: "application", titre: "Après dilution", consigne: "Calcule la concentration en ions éthanoate dans la solution diluée (mol/L, deux chiffres significatifs).", donnees: [`Solution mère d'acide éthanoïque : $C_0=${texNb(C0)}$ mol/L`, `Facteur de dilution : $F=${F}$`, `Dans la solution diluée : $\\alpha=${texNb(a, 3)}\\,\\%$`], saisie: "nombre", nombre: { attendu: res, tolRel: 0.04, unite: "mol/L" }, indices: ["Cherche d'abord la concentration de la solution diluée.", "La concentration diluée vaut C₀ divisée par F ; α s'applique à elle."], correction: `$C=C_0/F=${texNb(C0 / F)}$ mol/L puis $[\\mathrm{CH_3COO^-}]=\\alpha C\\approx${texNb(res)}$ mol/L.` }; } },
    { id: "d13-5", niveau: "raisonnement", tirer: (r) => { const c = choisir(r, ACIDES_FAIBLES); const C = choisir(r, [0.1, 0.05, 0.02]); const a1 = Number((100 * acideFaible(C, c.pKa).alpha).toPrecision(3)); const a2 = Number((100 * acideFaible(C / 10, c.pKa).alpha).toPrecision(3)); const res = a2 / a1 / 10; return { id: "d13-5", niveau: "raisonnement", titre: "Fraction contre concentration", consigne: "Par quel nombre la concentration en ions hydronium est-elle multipliée ? (deux chiffres significatifs, autoprotolyse négligeable)", donnees: [`Solution de $${c.acide}$, $C=${texNb(C)}$ mol/L, $\\alpha=${texNb(a1, 3)}\\,\\%$`, `Après dilution par 10 : $\\alpha'=${texNb(a2, 3)}\\,\\%$`], saisie: "nombre", nombre: { attendu: res, tolRel: 0.04 }, indices: ["La concentration des ions dépend à la fois de α et de C.", "Fais le rapport des produits α'C' et αC, avec C' = C/10."], correction: `$\\dfrac{\\alpha' C/10}{\\alpha C}=\\dfrac{${texNb(a2, 3)}}{10\\times${texNb(a1, 3)}}\\approx${texNb(res)}$ : inférieur à 1, les ions sont moins concentrés.` }; } },
    { id: "d13-6", niveau: "raisonnement", tirer: (r) => { const [min, max] = choisir(r, [[10, 15], [20, 30]]); return { id: "d13-6", niveau: "raisonnement", titre: "Atteindre une ionisation donnée", consigne: `Dilue pour que α soit compris entre ${min} % et ${max} %.`, donnees: ["Solution mère : acide éthanoïque, $C_0=0{,}1$ mol/L, $\\mathrm{p}K_a=4{,}76$"], saisie: "etat", etat: { depart: DEPART, cible: (e) => e.nature === "acide" && e.id === "ethanoique" && Math.abs(e.lc0 + 1) < 0.05 && 100 * solution(e).alpha >= min && 100 * solution(e).alpha <= max, consigneCommande: "Ne change que le facteur de dilution." }, indices: ["Faut-il diluer peu ou beaucoup pour dépasser quelques pour cent ?", "Il faut un facteur de dilution de l'ordre de la centaine ou davantage ; ajuste en lisant α."], correction: `Il faut diluer fortement : ${min === 10 ? "F entre environ 65 et 150" : "F entre environ 290 et 730"}. La concentration des ions hydronium, elle, a diminué.` }; } },
  ],
};
export default def;
