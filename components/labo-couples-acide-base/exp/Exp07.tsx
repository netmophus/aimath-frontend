"use client";

/** Expérience 7 — La constante d'acidité Ka. */
import { COUPLES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { acideFaible } from "@/lib/couplesAcideBase/moteur";
import { dec, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Grille, ResultatsTable, Riche, Selecteur } from "../commun";
import { fx, melanger, nb } from "./aide07-12";

type Pos = "" | "num" | "den";
interface E {
  id: CoupleId;
  x: number;
  acide: Pos;
  base: Pos;
  h: Pos;
  eau: Pos;
}
const VIDE = { acide: "", base: "", h: "", eau: "" } as const;
const OPTIONS = COUPLES.map((c) => ({ id: c.id, libelle: `${c.acideTxt} / ${c.baseTxt}` }));
const juste = (e: E) => e.acide === "den" && e.base === "num" && e.h === "num" && e.eau === "";

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const c = couple(e.id);
  const s = acideFaible(10 ** e.x, c.pKa);
  const especes = [
    { k: "acide" as const, txt: c.acideTxt },
    { k: "base" as const, txt: c.baseTxt },
    { k: "h" as const, txt: "H₃O⁺" },
    { k: "eau" as const, txt: "H₂O (solvant)" },
  ];
  const liste = (p: Pos) => especes.filter((x) => e[x.k] === p).map((x) => `[${x.txt}]`).join(" × ") || "?";
  const complet = especes.some((x) => e[x.k] !== "");
  return (
    <Grille>
      <Carte titre="Solution à l'équilibre">
        <Selecteur etiquette="Couple" valeur={e.id} options={OPTIONS} onChange={(id) => set({ id })} disabled={!interactif} />
        <CurseurNombre etiquette="Concentration apportée C de la forme acide" valeur={e.x} min={-4} max={0} pas={0.1} format={(v) => sciTxt(10 ** v)} unite="mol/L" onChange={(x) => set({ x })} disabled={!interactif} />
        <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$${c.acide}+\\mathrm{H_2O}\\rightleftharpoons ${c.base}+\\mathrm{H_3O^+}$`} /></div>
        {c.chargeAcide === 1 && <p className="m-0">La forme acide est apportée par son chlorure (ion spectateur Cl⁻).</p>}
        <ResultatsTable titre="À l'équilibre (25 °C)" lignes={[
          { grandeur: `[${c.acideTxt}]`, valeur: sci(s.acide, 3), unite: "mol/L" },
          { grandeur: `[${c.baseTxt}]`, valeur: sci(s.base, 3), unite: "mol/L" },
          { grandeur: "[H₃O⁺]", valeur: sci(s.h, 3), unite: "mol/L" },
          { grandeur: "rapport base/acide", valeur: sci(s.base / s.acide, 3) },
          { grandeur: "$K_a$ calculée", valeur: sci((s.h * s.base) / s.acide, 2) },
          { grandeur: "$\\mathrm{p}K_a=-\\log K_a$", valeur: dec(c.pKa) },
        ]} />
      </Carte>
      <Carte titre="Atelier : écris l'expression de Ka">
        <div className="flex min-w-0 flex-col gap-1 rounded-lg bg-sky-50 p-2 text-center font-semibold text-[#102A66]" aria-live="polite">
          <span>Ka =</span>
          <span className="break-words border-b-2 border-[#102A66] pb-1">{liste("num")}</span>
          <span className="break-words">{liste("den")}</span>
        </div>
        {especes.map((x) => (
          <div key={x.k} className="flex min-w-0 flex-wrap items-center gap-1">
            <span className="w-full font-semibold">[{x.txt}]</span>
            <Btn pressed={e[x.k] === "num"} plein={e[x.k] === "num"} disabled={!interactif} onClick={() => set({ [x.k]: "num" })} label={`${x.txt} au numérateur`}>En haut</Btn>
            <Btn pressed={e[x.k] === "den"} plein={e[x.k] === "den"} disabled={!interactif} onClick={() => set({ [x.k]: "den" })} label={`${x.txt} au dénominateur`}>En bas</Btn>
            <Btn disabled={!interactif || e[x.k] === ""} onClick={() => set({ [x.k]: "" })} label={`Retirer ${x.txt}`}>Retirer</Btn>
          </div>
        ))}
        <p role="status" className={`m-0 font-bold ${juste(e) ? "text-emerald-700" : "text-amber-800"}`}>
          {juste(e) ? "Expression correcte." : !complet ? "Place les espèces au numérateur ou au dénominateur." : e.eau !== "" ? "L'eau est le solvant : elle n'apparaît pas dans Ka." : "Pas encore : les produits de l'équation sont en haut, le réactif dissous en bas."}
        </p>
        {juste(e) && <div className="min-w-0 overflow-x-auto"><Riche texte={`$K_a=\\dfrac{${texNb(s.base, 3)}\\times ${texNb(s.h, 3)}}{${texNb(s.acide, 3)}}\\approx ${texNb((s.h * s.base) / s.acide)}$`} /></div>}
      </Carte>
    </Grille>
  );
}

const KA = "$K_a=\\dfrac{[\\mathrm{Base}][\\mathrm{H_3O^+}]}{[\\mathrm{Acide}]}$";
const OK = { acide: "den", base: "num", h: "num", eau: "" } as const;
const kaDe = (e: E) => {
  const s = acideFaible(10 ** e.x, couple(e.id).pKa);
  return (s.h * s.base) / s.acide;
};

const def: ExperienceCab<E> = {
  num: 7,
  titre: "La constante Ka",
  resume: "Construis l'expression de la constante d'acidité et calcule-la avec des concentrations à l'équilibre.",
  objectifs: [2, 3, 4],
  hypotheses: ["Température de 25 °C, solutions diluées.", "Les concentrations affichées sont celles à l'équilibre, calculées par le modèle.", "L'eau, solvant, n'apparaît pas dans l'expression de $K_a$."],
  defaut: { id: "ethanoique", x: -1, ...VIDE },
  Atelier,
  etapes: [
    { question: "Que fait un acide faible dans l'eau ?", equation: "$\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}$", explication: "Il cède un proton à l'eau, mais seulement en partie : l'acide et sa base coexistent.", conclusion: "La réaction conduit à un équilibre.", etat: { ...VIDE } },
    { question: "Comment caractériser cet équilibre ?", explication: "À 25 °C, un quotient des concentrations à l'équilibre garde une valeur constante : la constante d'acidité.", relation: KA, conclusion: "Les produits sont au numérateur, l'acide au dénominateur.", etat: { ...OK } },
    { question: "Pourquoi l'eau n'apparaît-elle pas ?", explication: "L'eau est le solvant, présente en très grand excès : elle n'est pas écrite dans $K_a$.", relation: KA, conclusion: "Seules les espèces dissoutes figurent dans l'expression.", etat: { ...OK } },
    { question: "$K_a$ dépend-elle de la concentration apportée ?", explication: "Avec une solution cent fois plus diluée, les concentrations changent mais le quotient reste le même.", relation: "$K_a\\approx 1{,}7\\cdot10^{-5}$", conclusion: "$K_a$ ne dépend que du couple et de la température.", etat: { ...OK, x: -3 } },
    { question: "Comment noter plus simplement cette constante ?", explication: "On utilise le logarithme décimal, avec un signe moins.", relation: "$\\mathrm{p}K_a=-\\log K_a$", conclusion: "Pour l'acide éthanoïque, $\\mathrm{p}K_a=4{,}76$.", etat: { ...OK } },
  ],
  guidees: [
    { id: "g7-1", titre: "Écrire l'expression", situation: "On dispose d'une solution d'acide éthanoïque à l'équilibre.", hypothese: "Quelles espèces penses-tu voir dans la constante d'acidité ?", prediction: { question: "L'eau doit-elle figurer au dénominateur ?", choix: ["Oui", "Non", "Seulement si la solution est diluée"], bonne: 1 }, depart: { id: "ethanoique", x: -1, ...VIDE }, manipulation: "Place les espèces au numérateur et au dénominateur jusqu'à obtenir l'expression correcte.", manipulee: juste, observation: (e) => `Avec les valeurs de l'équilibre, l'expression donne $K_a\\approx ${texNb(kaDe(e))}$.`, exploitation: { question: "Au numérateur, on trouve :", choix: ["l'acide et l'eau", "l'acide seul", "la base conjuguée et l'ion hydronium"], bonne: 2, explication: "Ce sont les deux produits de l'équation." }, conclusion: KA },
    { id: "g7-2", titre: "Diluer la solution", situation: "La solution d'acide éthanoïque est à 0,1 mol/L.", hypothese: "Que devient $K_a$ si la solution est cent fois plus diluée ?", prediction: { question: "Après dilution par 100, la constante $K_a$ :", choix: ["ne change pas", "est divisée par 100", "est multipliée par 100"], bonne: 0 }, depart: { id: "ethanoique", x: -1, ...OK }, manipulation: "Règle C sur 1·10⁻³ mol/L et observe le tableau.", manipulee: (e) => e.id === "ethanoique" && Math.abs(e.x + 3) < 0.05, observation: (e) => `À C = ${sci(10 ** e.x)} mol/L, on calcule $K_a\\approx ${texNb(kaDe(e))}$, comme à 0,1 mol/L.`, exploitation: { question: "Les concentrations à l'équilibre, elles :", choix: ["ne changent pas", "changent", "deviennent toutes nulles"], bonne: 1, explication: "Elles changent, mais leur quotient $K_a$ reste le même." }, conclusion: "$K_a$ ne dépend pas de la concentration apportée." },
    { id: "g7-3", titre: "Deux acides, deux constantes", situation: "On compare l'acide éthanoïque et l'acide méthanoïque à la même concentration.", hypothese: "Lequel de ces deux acides réagit le plus avec l'eau ?", prediction: { question: "La constante de l'acide méthanoïque est :", choix: ["plus petite", "identique", "plus grande"], bonne: 2 }, depart: { id: "ethanoique", x: -1, ...OK }, manipulation: "Choisis le couple HCOOH / HCOO⁻ sans changer C.", manipulee: (e) => e.id === "methanoique" && Math.abs(e.x + 1) < 0.05, observation: (e) => `$K_a\\approx ${texNb(kaDe(e))}$ et $[\\mathrm{HCOO^-}]\\approx ${texNb(acideFaible(0.1, 3.75).base, 2)}$ mol/L, contre $${texNb(acideFaible(0.1, 4.76).base, 2)}$ mol/L d'ion éthanoate.`, exploitation: { question: "Une $K_a$ plus grande correspond à un acide :", choix: ["plus fort", "plus faible", "plus concentré"], bonne: 0, explication: "À concentration égale, il cède davantage de protons à l'eau." }, conclusion: "Plus $K_a$ est grande, plus l'acide est fort." },
    { id: "g7-4", titre: "Le couple de l'ammonium", situation: "La forme acide est maintenant l'ion ammonium, apporté par le chlorure d'ammonium.", hypothese: "Un ion peut-il avoir une constante d'acidité ?", prediction: { question: "La constante de NH₄⁺ comparée à celle de CH₃COOH est :", choix: ["beaucoup plus grande", "beaucoup plus petite", "égale"], bonne: 1 }, depart: { id: "ethanoique", x: -1, ...OK }, manipulation: "Choisis le couple NH₄⁺ / NH₃.", manipulee: (e) => e.id === "ammonium", observation: (e) => `$K_a\\approx ${texNb(kaDe(e))}$, soit $\\mathrm{p}K_a=9{,}25$.`, exploitation: { question: "L'ion ammonium est donc :", choix: ["un acide fort", "une base forte", "un acide très faible"], bonne: 2, explication: "Sa constante est très petite : très peu d'ions NH₄⁺ cèdent leur proton." }, conclusion: "La constante d'acidité existe aussi pour un acide ionique." },
  ],
  defis: [
    { id: "d7-1", niveau: "decouverte", tirer: (r) => { const c = COUPLES[entier(r, 0, 4)]; const A = `[${c.acide}]`, B = `[${c.base}]`, H = "[\\mathrm{H_3O^+}]"; const f = (n: string, d: string) => `$\\dfrac{${n}}{${d}}$`; return { id: "d7-1", niveau: "decouverte", titre: "Reconnaître l'expression", consigne: "Choisis l'expression de la constante d'acidité.", donnees: [`Couple $${c.acide}/${c.base}$`], saisie: "choix", choix: melanger(r, f(B + H, A), [f(A, B + H), f(B, A + H)]), indices: ["Écris d'abord l'équation de la réaction avec l'eau.", "Les produits se placent d'un côté du trait, le réactif dissous de l'autre."], correction: `$K_a=${`\\dfrac{${B}${H}}{${A}}`}$ : produits au numérateur, forme acide au dénominateur, pas d'eau.` }; } },
    { id: "d7-2", niveau: "decouverte", tirer: () => ({ id: "d7-2", niveau: "decouverte", titre: "Construire l'expression", consigne: "Construis l'expression de Ka du couple HCOOH / HCOO⁻.", donnees: ["Place les espèces avec les boutons « En haut » et « En bas »."], saisie: "etat", etat: { depart: { id: "methanoique", ...VIDE }, cible: (e) => e.id === "methanoique" && juste(e), consigneCommande: "Utilise l'atelier." }, indices: ["Repère les produits de la réaction avec l'eau.", "Une des quatre propositions ne doit être placée nulle part."], correction: "$K_a=\\dfrac{[\\mathrm{HCOO^-}][\\mathrm{H_3O^+}]}{[\\mathrm{HCOOH}]}$." }) },
    { id: "d7-3", niveau: "application", tirer: (r) => { const c = COUPLES[entier(r, 0, 3)]; const s = acideFaible(surGrille(r, 0.02, 0.2, 0.01), c.pKa); const ka = (s.h * s.base) / s.acide; return { id: "d7-3", niveau: "application", titre: "Calculer Ka", consigne: "Calcule Ka (deux chiffres significatifs).", donnees: [`Couple $${c.acide}/${c.base}$, à l'équilibre`, `[acide] $=$ ${nb(s.acide)} mol/L`, `[base] $=$ ${nb(s.base)} mol/L`, `$[\\mathrm{H_3O^+}]=$ ${nb(s.h)} mol/L`], saisie: "nombre", nombre: { attendu: ka, tolRel: 0.05 }, indices: ["Commence par écrire l'expression littérale.", "Multiplie les deux produits, puis divise par la forme acide."], correction: `$K_a=\\dfrac{${texNb(s.base, 3)}\\times ${texNb(s.h, 3)}}{${texNb(s.acide, 3)}}\\approx ${texNb(ka)}$.` }; } },
    { id: "d7-4", niveau: "application", tirer: (r) => { const c = COUPLES[entier(r, 0, 3)]; const h = entier(r, 2, 9) * 1e-4; const rap = c.ka / h; return { id: "d7-4", niveau: "application", titre: "Le rapport base/acide", consigne: "Calcule [base]/[acide] (deux chiffres significatifs).", donnees: [`Couple $${c.acide}/${c.base}$, $K_a=${texNb(c.ka)}$`, `$[\\mathrm{H_3O^+}]=$ ${nb(h, 1)} mol/L`], saisie: "nombre", nombre: { attendu: rap, tolRel: 0.05 }, indices: ["Isole le rapport dans l'expression de la constante.", "Le rapport est un quotient de Ka et de la concentration en ions hydronium."], correction: `$\\dfrac{[\\mathrm{Base}]}{[\\mathrm{Acide}]}=\\dfrac{K_a}{[\\mathrm{H_3O^+}]}\\approx ${texNb(rap)}$.` }; } },
    { id: "d7-5", niveau: "raisonnement", tirer: (r) => { const c = COUPLES[entier(r, 0, 3)]; const s = acideFaible(surGrille(r, 0.02, 0.2, 0.01), c.pKa); return { id: "d7-5", niveau: "raisonnement", titre: "Remonter au pKa", consigne: "Calcule le pKa du couple (deux décimales).", donnees: [`[acide] $=$ ${nb(s.acide)} mol/L`, `[base] $=$ ${nb(s.base)} mol/L`, `$[\\mathrm{H_3O^+}]=$ ${nb(s.h)} mol/L`, "Toutes les valeurs sont prises à l'équilibre, à 25 °C."], saisie: "nombre", nombre: { attendu: c.pKa, tolAbs: 0.05 }, indices: ["Il faut d'abord une autre constante.", "Calcule Ka, puis prends l'opposé de son logarithme décimal."], correction: `$K_a\\approx ${texNb(10 ** -c.pKa, 3)}$, donc $\\mathrm{p}K_a=-\\log K_a\\approx ${fx(c.pKa)}$.` }; } },
    { id: "d7-6", niveau: "raisonnement", tirer: (r) => { const n = [2, 5, 10][entier(r, 0, 2)]; return { id: "d7-6", niveau: "raisonnement", titre: "Effet d'une dilution", consigne: `On dilue ${n} fois une solution d'acide faible à 25 °C. Que devient Ka ?`, donnees: [`Facteur de dilution : ${n}`], saisie: "choix", choix: melanger(r, "Ka ne change pas", [`Ka est divisée par ${n}`, `Ka est multipliée par ${n}`]), indices: ["Demande-toi de quoi dépend une constante d'équilibre.", "Les concentrations changent ; examine si leur quotient à l'équilibre change."], correction: "$K_a$ ne dépend que du couple et de la température : l'équilibre se déplace de façon à conserver sa valeur." }; } },
  ],
};
export default def;
