"use client";

/** Expérience 3 — Espèces fortes et faibles : consommées, formées, spectatrices. */
import { CONFIGS, SYSTEMES, dosage, etat, fr, sciK, sciT, type Configuration } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Grille, ResultatsTable, Riche, Selecteur } from "../commun";
import { arrondi, melanger, Retour } from "./aide01-06";

type Role = "" | "conso" | "formee" | "spect";
type Cle = "h3o" | "ho" | "cl" | "na" | "h2o" | "ach" | "ac" | "nh3" | "nh4";
const ESPECES: Record<Cle, string> = { h3o: "H₃O⁺", ho: "HO⁻", cl: "Cl⁻", na: "Na⁺", h2o: "H₂O", ach: "CH₃COOH", ac: "CH₃COO⁻", nh3: "NH₃", nh4: "NH₄⁺" };
const ROLES: Record<Configuration, Partial<Record<Cle, Role>>> = {
  "fort-fort": { h3o: "conso", cl: "spect", na: "spect", ho: "conso", h2o: "formee" },
  "faible-forte": { ach: "conso", na: "spect", ho: "conso", ac: "formee", h2o: "formee" },
  "faible-fort": { nh3: "conso", h3o: "conso", cl: "spect", nh4: "formee", h2o: "formee" },
};
const OPTIONS: { id: Role; libelle: string }[] = [
  { id: "", libelle: "— à classer —" },
  { id: "conso", libelle: "consommée par la réaction" },
  { id: "formee", libelle: "formée par la réaction" },
  { id: "spect", libelle: "spectatrice" },
];
const NOMS: Record<Configuration, string> = { "fort-fort": "HCl + NaOH", "faible-forte": "CH₃COOH + NaOH", "faible-fort": "NH₃ + HCl" };

interface E { config: Configuration; h3o: Role; ho: Role; cl: Role; na: Role; h2o: Role; ach: Role; ac: Role; nh3: Role; nh4: Role; v: number; controle: boolean }
const VIDE = { h3o: "" as Role, ho: "" as Role, cl: "" as Role, na: "" as Role, h2o: "" as Role, ach: "" as Role, ac: "" as Role, nh3: "" as Role, nh4: "" as Role, controle: false };
/** Valeurs choisies pour que le volume stœchiométrique soit 18 mL. */
const dosageDe = (config: Configuration) => dosage(config, 1.2e-2, 15, 1e-2);
const VE = 18;

const cles = (c: Configuration) => Object.keys(ROLES[c]) as Cle[];
const juste = (e: E) => cles(e.config).every((k) => e[k] === ROLES[e.config][k]);
const remplie = (config: Configuration): Partial<E> => ({ config, ...VIDE, ...ROLES[config], controle: true });

function concentrations(config: Configuration, v: number): [string, number][] {
  const s = etat(dosageDe(config), v);
  if (config === "fort-fort") return [["H₃O⁺", s.h], ["Cl⁻", s.anion], ["Na⁺", s.cation], ["HO⁻", s.oh]];
  if (config === "faible-forte") return [["CH₃COOH", s.AH], ["CH₃COO⁻", s.A], ["Na⁺", s.cation], ["HO⁻", s.oh], ["H₃O⁺", s.h]];
  return [["NH₃", s.B], ["NH₄⁺", s.BH], ["H₃O⁺", s.h], ["Cl⁻", s.anion], ["HO⁻", s.oh]];
}

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const sys = SYSTEMES[e.config];
  const libre = mode === "explorer" || mode === "comprendre";
  const tableau = mode !== "defis" && (libre || (e.controle && juste(e)));
  const faux = cles(e.config).filter((k) => e[k] !== ROLES[e.config][k]);
  return (
    <Grille>
      <Carte titre="Classe les espèces">
        {mode === "defis" ? <p className="m-0 font-semibold">{NOMS[e.config]}</p> : <Selecteur etiquette="Mélange" valeur={e.config} options={CONFIGS.map((c) => ({ id: c, libelle: NOMS[c] }))} onChange={(config) => set({ config, ...VIDE, v: 0 })} disabled={!interactif} />}
        <p className="m-0">Avant le mélange : solution à titrer {sys.titre} ; solution versée {sys.titrant}.</p>
        {cles(e.config).map((k) => (
          <Selecteur key={k} etiquette={ESPECES[k]} valeur={e[k]} options={OPTIONS} onChange={(r) => set({ [k]: r, controle: false })} disabled={!interactif} />
        ))}
        {interactif && mode !== "defis" && <Btn plein onClick={() => set({ controle: true })}>Contrôler mon classement</Btn>}
        {interactif && mode !== "defis" && e.controle && (
          <Retour ok={faux.length === 0}>{faux.length === 0 ? "Classement juste." : `À revoir : ${faux.map((k) => ESPECES[k]).join(", ")}.`}</Retour>
        )}
      </Carte>
      {mode !== "defis" && (
        <Carte titre="Observer pendant qu'on verse">
          <CurseurNombre etiquette="Volume de solution versé" valeur={e.v} min={0} max={30} pas={0.5} unite="mL" decimales={1} onChange={(v) => set({ v })} disabled={!interactif} />
          <p className="m-0"><Riche texte={"Solution à titrer : 15,0 mL à $1{,}2\\cdot10^{-2}$ mol/L. Solution versée : $1{,}00\\cdot10^{-2}$ mol/L."} /></p>
          {tableau ? (
            <>
              <ResultatsTable titre="Concentrations à l'équilibre (mol/L), modèle à 25 °C" lignes={concentrations(e.config, e.v).map(([nom, c]) => ({ grandeur: nom, valeur: c === 0 ? "0 (pas apportée)" : sciT(c, 2) }))} />
              <p className="m-0">Une espèce faible consommée n&apos;a jamais une concentration exactement nulle.</p>
              <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$${sys.equation}$`} /></div>
            </>
          ) : (
            <p className="m-0">Les concentrations apparaissent quand ton classement est juste et contrôlé.</p>
          )}
        </Carte>
      )}
    </Grille>
  );
}

const alone = (c: Configuration) => etat(dosageDe(c), 0);
const K_ACIDE = 10 ** (14 - 4.76);
const ACIDES = [
  { nom: "acide éthanoïque", pKa: 4.76, forme: "\\mathrm{CH_3COOH}+\\mathrm{HO^-}" },
  { nom: "acide méthanoïque", pKa: 3.75, forme: "\\mathrm{HCOOH}+\\mathrm{HO^-}" },
  { nom: "acide benzoïque", pKa: 4.2, forme: "\\mathrm{C_6H_5COOH}+\\mathrm{HO^-}" },
];
const SENS: Record<Configuration, { phrase: string; reactif: string; plus: string }> = {
  "fort-fort": { phrase: "On verse de la soude dans l'acide chlorhydrique.", reactif: "de la soude", plus: "de soude" },
  "faible-forte": { phrase: "On verse de la soude dans l'acide éthanoïque.", reactif: "de la soude", plus: "de soude" },
  "faible-fort": { phrase: "On verse de l'acide chlorhydrique dans la solution d'ammoniac.", reactif: "de l'acide", plus: "d'acide" },
};
const classement = (c: Configuration) =>
  ([["conso", "Consommées"], ["formee", "Formées"], ["spect", "Spectatrices"]] as const)
    .map(([role, titre]) => `${titre} : ${cles(c).filter((k) => ROLES[c][k] === role).map((k) => ESPECES[k]).join(", ") || "aucune"}.`)
    .join(" ");
const MAJ: Record<Configuration, [string, string]> = {
  "fort-fort": ["H₃O⁺, Cl⁻ et Na⁺", "Na⁺, Cl⁻ et HO⁻"],
  "faible-forte": ["CH₃COOH, CH₃COO⁻ et Na⁺", "CH₃COO⁻, Na⁺ et HO⁻"],
  "faible-fort": ["NH₃, NH₄⁺ et Cl⁻", "NH₄⁺, Cl⁻ et H₃O⁺"],
};

const def: ExperienceRab<E> = {
  num: 3,
  titre: "Espèces fortes et faibles",
  resume: "Trois mélanges : repère les espèces consommées, formées et spectatrices.",
  objectifs: [1, 4],
  hypotheses: ["Température de 25 °C, solutions diluées.", "Un acide fort ou une base forte est entièrement ionisé dans l'eau ; un acide faible ou une base faible ne l'est qu'en partie.", "Les concentrations tiennent compte de la dilution."],
  defaut: { config: "faible-forte", ...VIDE, v: 0 },
  Atelier,
  etapes: [
    { question: "Que contient une solution d'acide fort ou d'acide faible ?", explication: `Dans l'acide chlorhydrique, il n'y a plus de molécules HCl : seulement des ions. Dans l'acide éthanoïque à $1{,}2\\cdot10^{-2}$ mol/L, seuls ${fr((alone("faible-forte").A / 1.2e-2) * 100, 1)} % environ des molécules sont ionisées.`, relation: "$\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}$", conclusion: "Dans un acide faible, la molécule est l'espèce majoritaire.", etat: { config: "faible-forte", ...VIDE, v: 0 } },
    { question: "Dans HCl + NaOH, qui réagit ?", equation: `$${SYSTEMES["fort-fort"].equation}$`, explication: "Les ions hydronium et hydroxyde réagissent. Les ions sodium et chlorure restent inchangés : ils sont spectateurs.", conclusion: "Consommées : hydronium et hydroxyde ; formée : eau.", etat: { ...remplie("fort-fort"), v: 9 } },
    { question: "Et avec un acide faible ?", equation: `$${SYSTEMES["faible-forte"].equation}$`, explication: "La molécule d'acide éthanoïque cède son proton à l'ion hydroxyde. Sa base conjuguée, l'ion éthanoate, est formée.", conclusion: "Seul l'ion sodium est spectateur.", etat: { ...remplie("faible-forte"), v: 9 } },
    { question: "Pourquoi l'acide faible réagit-il presque totalement avec la soude ?", explication: "La constante de cette réaction est très grande : l'ion hydroxyde est une base beaucoup plus forte que l'ion éthanoate.", relation: `$K=\\dfrac{K_a}{K_e}\\approx ${sciK(K_ACIDE, 2)}$`, conclusion: "Un acide faible dans l'eau s'ionise peu ; face à une base forte, il réagit pratiquement totalement.", etat: { ...remplie("faible-forte"), v: 18 } },
    { question: "Synthèse : et l'ammoniac avec l'acide chlorhydrique ?", equation: `$${SYSTEMES["faible-fort"].equation}$`, explication: "L'ammoniac capte un proton et devient l'ion ammonium, son acide conjugué. L'ion chlorure est spectateur.", conclusion: "Trois mélanges, trois équations ; à chaque fois, des espèces consommées, formées et spectatrices.", etat: { ...remplie("faible-fort"), v: 9 } },
  ],
  guidees: [
    { id: "g3-1", titre: "Deux espèces fortes", situation: "On verse de la soude dans de l'acide chlorhydrique.", hypothese: "Quels ions crois-tu retrouver à la fin ?", prediction: { question: "Les ions chlorure $\\mathrm{Cl^-}$ vont :", choix: ["disparaître", "être formés", "rester en même quantité"], bonne: 2 }, depart: { config: "fort-fort", ...VIDE, v: 0 }, manipulation: "Classe les cinq espèces, contrôle, puis verse 9 mL de soude.", manipulee: (e) => e.config === "fort-fort" && juste(e) && Math.abs(e.v - 9) < 0.01, solution: { ...remplie("fort-fort"), v: 9 }, observation: (e) => { const s = etat(dosageDe(e.config), e.v); return `Avec ${fr(e.v, 1)} mL de soude, $[\\mathrm{Cl^-}]\\approx ${sciK(s.anion, 2)}$ mol/L et $[\\mathrm{H_3O^+}]\\approx ${sciK(s.h, 2)}$ mol/L.`; }, exploitation: { question: "La concentration de $\\mathrm{Cl^-}$ a diminué parce que :", choix: ["le volume total a augmenté", "Cl⁻ a réagi avec HO⁻", "Cl⁻ s'est échappé"], bonne: 0, explication: "La quantité de Cl⁻ ne change pas : seule la dilution fait baisser sa concentration." }, conclusion: "Spectateur : quantité constante, concentration qui peut varier par dilution." },
    { id: "g3-2", titre: "Un acide faible", situation: "On verse de la soude dans l'acide éthanoïque.", hypothese: "Que devient la molécule CH₃COOH ?", prediction: { question: "La réaction forme surtout :", choix: ["des ions hydronium", "des ions éthanoate", "des molécules d'acide éthanoïque"], bonne: 1 }, depart: { config: "faible-forte", ...VIDE, v: 0 }, manipulation: "Classe les espèces, contrôle, puis verse 9 mL de soude.", manipulee: (e) => e.config === "faible-forte" && juste(e) && Math.abs(e.v - 9) < 0.01, solution: { ...remplie("faible-forte"), v: 9 }, observation: (e) => { const s = etat(dosageDe(e.config), e.v); return `$[\\mathrm{CH_3COOH}]\\approx ${sciK(s.AH, 2)}$ mol/L, $[\\mathrm{CH_3COO^-}]\\approx ${sciK(s.A, 2)}$ mol/L et $[\\mathrm{HO^-}]\\approx ${sciK(s.oh, 2)}$ mol/L.`; }, exploitation: { question: "L'ion hydroxyde versé :", choix: ["reste en solution", "est spectateur", "est presque entièrement consommé"], bonne: 2, explication: "Sa concentration reste très faible tant qu'il reste de l'acide." }, conclusion: "L'ion hydroxyde est consommé et l'ion éthanoate est formé." },
    { id: "g3-3", titre: "Une base faible", situation: "On verse de l'acide chlorhydrique dans l'ammoniac.", hypothese: "Quel ion sera spectateur ?", prediction: { question: "L'espèce formée à partir de l'ammoniac est :", choix: ["$\\mathrm{NH_4^+}$", "$\\mathrm{NH_2^-}$", "$\\mathrm{NO_3^-}$"], bonne: 0 }, depart: { config: "faible-fort", ...VIDE, v: 0 }, manipulation: "Classe les espèces, contrôle, puis verse 9 mL d'acide.", manipulee: (e) => e.config === "faible-fort" && juste(e) && Math.abs(e.v - 9) < 0.01, solution: { ...remplie("faible-fort"), v: 9 }, observation: (e) => { const s = etat(dosageDe(e.config), e.v); return `$[\\mathrm{NH_3}]\\approx ${sciK(s.B, 2)}$ mol/L, $[\\mathrm{NH_4^+}]\\approx ${sciK(s.BH, 2)}$ mol/L et $[\\mathrm{Cl^-}]\\approx ${sciK(s.anion, 2)}$ mol/L.`; }, exploitation: { question: "$\\mathrm{NH_4^+}$ est, pour $\\mathrm{NH_3}$ :", choix: ["un ion spectateur", "son acide conjugué", "un autre nom de la même espèce"], bonne: 1, explication: "Il a un proton de plus." }, conclusion: "L'ammoniac donne son acide conjugué ; Cl⁻ est spectateur." },
    { id: "g3-4", titre: "Quantités égales", situation: "On a 15,0 mL d'acide éthanoïque à 1,2·10⁻² mol/L et de la soude à 1,00·10⁻² mol/L.", hypothese: "Reste-t-il de l'acide quand on a versé juste ce qu'il faut de soude ?", prediction: { question: "Quand les quantités sont égales, la concentration de $\\mathrm{CH_3COOH}$ est :", choix: ["exactement nulle", "très petite mais non nulle", "égale à sa valeur de départ"], bonne: 1 }, depart: { ...remplie("faible-forte"), v: 0 }, manipulation: "Calcule le volume de soude qui apporte autant de HO⁻ qu'il y a d'acide, puis règle-le.", manipulee: (e) => e.config === "faible-forte" && juste(e) && Math.abs(e.v - VE) < 0.01, solution: { ...remplie("faible-forte"), v: VE }, observation: (e) => { const s = etat(dosageDe(e.config), e.v); return `À ${fr(e.v, 1)} mL, $[\\mathrm{CH_3COOH}]\\approx ${sciK(s.AH, 2)}$ mol/L, à peu près comme $[\\mathrm{HO^-}]\\approx ${sciK(s.oh, 2)}$ mol/L.`; }, exploitation: { question: "Le milieu obtenu contient surtout :", choix: ["de l'ion éthanoate et des ions sodium", "de l'acide éthanoïque et de la soude", "de l'eau pure"], bonne: 0, explication: "La réaction a pratiquement tout transformé en ion éthanoate." }, conclusion: "Consommé ne veut pas dire rigoureusement nul à l'équilibre." },
  ],
  defis: [
    { id: "d3-1", niveau: "decouverte", tirer: (r) => { const c = choisir(r, CONFIGS); const bon = c === "fort-fort" ? "Na⁺ et Cl⁻" : c === "faible-forte" ? "Na⁺" : "Cl⁻"; return { id: "d3-1", niveau: "decouverte", titre: "Les spectateurs", consigne: "Quels sont les ions spectateurs ?", donnees: [`Mélange : ${NOMS[c]}`], saisie: "choix", choix: melanger(r, bon, ["Na⁺ et Cl⁻", "Na⁺", "Cl⁻", "H₃O⁺ et HO⁻"].filter((x) => x !== bon)), indices: ["Liste les ions apportés par chaque solution.", "Cherche ceux qui n'apparaissent pas dans l'équation."], correction: `Équation : $${SYSTEMES[c].equation}$. Les ions spectateurs sont : ${bon}.` }; } },
    { id: "d3-2", niveau: "decouverte", tirer: (r) => { const c = choisir(r, CONFIGS); return { id: "d3-2", niveau: "decouverte", titre: "Classer les espèces", consigne: `Classe toutes les espèces du mélange ${NOMS[c]}.`, donnees: ["Trois rôles : consommée, formée, spectatrice."], saisie: "etat", etat: { depart: { config: c, ...VIDE, v: 0 }, cible: (e) => e.config === c && juste(e), solution: remplie(c), consigneCommande: "Choisis un rôle pour chaque espèce." }, indices: ["Écris d'abord l'équation de la réaction.", "Le solvant produit par la réaction est compté comme formé."], correction: `Équation : $${SYSTEMES[c].equation}$. ${classement(c)}` }; } },
    { id: "d3-3", niveau: "application", tirer: (r) => { const c = choisir(r, ["faible-forte", "faible-fort"] as const); const ct = surGrille(r, 8, 15, 1); const v = surGrille(r, 4, 9, 0.5); const att = (ct * v) / 1000; const forme = c === "faible-forte" ? "d'ion éthanoate" : "d'ion ammonium"; return { id: "d3-3", niveau: "application", titre: "Quantité formée", consigne: `Calcule la quantité ${forme} formée, en mmol. Le réactif versé est entièrement consommé.`, donnees: [`Mélange : ${NOMS[c]}`, `Solution à titrer : 20,0 mL à $2{,}0\\cdot10^{-2}$ mol/L`, `Solution versée : $C=${ct}\\cdot10^{-3}$ mol/L, $V=${String(v).replace(".", ",")}$ mL`], saisie: "nombre", nombre: { attendu: att, tolRel: 0.02, unite: "mmol" }, indices: ["Regarde les coefficients de l'équation.", "La quantité formée est égale à la quantité de réactif versé."], correction: `$n=CV=${ct}\\cdot10^{-3}\\times ${String(v).replace(".", "{,}")}=${String(arrondi(att, 4)).replace(".", "{,}")}$ mmol.` }; } },
    { id: "d3-4", niveau: "application", tirer: (r) => { const c = choisir(r, ["faible-forte", "faible-fort"] as const); const c0 = surGrille(r, 16, 24, 1); const v0 = surGrille(r, 10, 15, 1); const v = surGrille(r, 4, 9, 0.5); const att = (c0 * v0 - 12 * v) / 1000; const nom = c === "faible-forte" ? "d'acide éthanoïque" : "d'ammoniac"; return { id: "d3-4", niveau: "application", titre: "Quantité restante", consigne: `Calcule la quantité ${nom} qui n'a pas réagi, en mmol (bilan de la réaction).`, donnees: [`Solution à titrer : $V_0=${v0}$ mL à $C_0=${c0}\\cdot10^{-3}$ mol/L`, `${c === "faible-forte" ? "Soude" : "Acide chlorhydrique"} versé(e) : $C=1{,}2\\cdot10^{-2}$ mol/L, $V=${String(v).replace(".", ",")}$ mL`], saisie: "nombre", nombre: { attendu: att, tolRel: 0.02, unite: "mmol" }, indices: ["Calcule la quantité présente au départ.", "Retire ce qui a été consommé par le réactif versé."], correction: `$n=C_0V_0-CV=${String(arrondi((c0 * v0) / 1000, 4)).replace(".", "{,}")}-${String(arrondi((12 * v) / 1000, 4)).replace(".", "{,}")}=${String(arrondi(att, 4)).replace(".", "{,}")}$ mmol.` }; } },
    { id: "d3-5", niveau: "raisonnement", tirer: (r) => { const a = choisir(r, [...ACIDES, { nom: "ion ammonium (base : ammoniac + H₃O⁺)", pKa: 9.25, forme: "" }]); const base = a.forme === ""; const att = base ? a.pKa : 14 - a.pKa; return { id: "d3-5", niveau: "raisonnement", titre: "Une réaction presque totale", consigne: "Calcule log K, le logarithme décimal de la constante de la réaction.", donnees: base ? [`$\\mathrm{NH_3}+\\mathrm{H_3O^+}\\rightarrow\\mathrm{NH_4^+}+\\mathrm{H_2O}$`, "$\\mathrm{p}K_a(\\mathrm{NH_4^+}/\\mathrm{NH_3})=9{,}25$", "$K=\\dfrac{1}{K_a}$"] : [`$${a.forme}\\rightarrow\\text{base conjuguée}+\\mathrm{H_2O}$`, `Acide : ${a.nom}, $\\mathrm{p}K_a=${String(a.pKa).replace(".", "{,}")}$`, "$K=\\dfrac{K_a}{K_e}$ et $K_e=1{,}0\\cdot10^{-14}$"], saisie: "nombre", nombre: { attendu: att, tolAbs: 0.05 }, indices: ["Prends le logarithme décimal de l'expression donnée.", "Rappelle-toi que pKa = −log Ka."], correction: `$\\log K=${base ? "\\mathrm{p}K_a" : "14-\\mathrm{p}K_a"}=${fr(att).replace(",", "{,}")}$. $K$ est très grande : la réaction est pratiquement totale.` }; } },
    { id: "d3-6", niveau: "raisonnement", tirer: (r) => { const c = choisir(r, CONFIGS); const k = choisir(r, [0, 1] as const); const bon = MAJ[c][k]; const autres = [MAJ[c][1 - k], ...CONFIGS.filter((x) => x !== c).map((x) => MAJ[x][k])]; return { id: "d3-6", niveau: "raisonnement", titre: "Qui domine ?", consigne: "Quelles sont les principales espèces dissoutes (hors eau) ?", donnees: [SENS[c].phrase, k === 0 ? `On a versé environ la moitié ${SENS[c].reactif} nécessaire.` : `On a versé nettement plus ${SENS[c].plus} que nécessaire.`], saisie: "choix", choix: melanger(r, bon, autres), indices: ["Cherche d'abord le réactif qui manque : il est presque entièrement consommé.", "N'oublie pas les ions spectateurs."], correction: `Principales espèces : ${bon}.` }; } },
  ],
};
export default def;
