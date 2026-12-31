"use client";

/** Expérience 10 — Inventaire des espèces chimiques. */
import { abondance, acideFaible, acideFort, baseFaible, baseForte, eauPure, selAcide, selBasique, type Solution } from "@/lib/couplesAcideBase/moteur";
import { KE } from "@/lib/couplesAcideBase/donnees";
import { sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Grille, Selecteur } from "../commun";
import { Jeton, melanger, nb } from "./aide07-12";

type Sys = "eau" | "hcl" | "naoh" | "ethanoique" | "methanoique" | "nh3" | "ethanoate" | "nh4cl";
interface E {
  sys: Sys;
  x: number;
  coche: string[];
  verifie: boolean;
}

/** Espèces : h = H₃O⁺, o = OH⁻, a = forme acide, b = forme basique, s = ion spectateur ; "eau" = solvant. */
interface Espece { txt: string; genre: "molécule" | "ion"; role: "eau" | "h" | "o" | "a" | "b" | "s" }
const H2O: Espece = { txt: "H₂O", genre: "molécule", role: "eau" };
const H: Espece = { txt: "H₃O⁺", genre: "ion", role: "h" };
const OH: Espece = { txt: "OH⁻", genre: "ion", role: "o" };
const sp = (txt: string, genre: Espece["genre"], role: Espece["role"]): Espece => ({ txt, genre, role });

const SYSTEMES: Record<Sys, { libelle: string; especes: Espece[]; pieges: string[]; calc: (C: number) => Solution }> = {
  eau: { libelle: "Eau pure", especes: [H2O, H, OH], pieges: ["Na⁺", "Cl⁻", "H₂"], calc: () => eauPure() },
  hcl: { libelle: "Acide chlorhydrique", especes: [H2O, H, OH, sp("Cl⁻", "ion", "s")], pieges: ["HCl", "Cl₂", "H⁻"], calc: acideFort },
  naoh: { libelle: "Hydroxyde de sodium", especes: [H2O, H, OH, sp("Na⁺", "ion", "s")], pieges: ["NaOH", "Na", "O²⁻"], calc: (C) => baseForte(C) },
  ethanoique: { libelle: "Acide éthanoïque", especes: [H2O, sp("CH₃COOH", "molécule", "a"), sp("CH₃COO⁻", "ion", "b"), H, OH], pieges: ["CH₃⁺", "Na⁺", "H₂"], calc: (C) => acideFaible(C, 4.76) },
  methanoique: { libelle: "Acide méthanoïque", especes: [H2O, sp("HCOOH", "molécule", "a"), sp("HCOO⁻", "ion", "b"), H, OH], pieges: ["CH₃COO⁻", "Na⁺", "CO₂"], calc: (C) => acideFaible(C, 3.75) },
  nh3: { libelle: "Ammoniac", especes: [H2O, sp("NH₃", "molécule", "b"), sp("NH₄⁺", "ion", "a"), OH, H], pieges: ["NH₄OH", "N₂", "Cl⁻"], calc: (C) => baseFaible(C, 9.25) },
  ethanoate: { libelle: "Éthanoate de sodium", especes: [H2O, sp("Na⁺", "ion", "s"), sp("CH₃COO⁻", "ion", "b"), sp("CH₃COOH", "molécule", "a"), H, OH], pieges: ["CH₃COONa", "NaOH", "Cl⁻"], calc: (C) => selBasique(C, 4.76) },
  nh4cl: { libelle: "Chlorure d'ammonium", especes: [H2O, sp("NH₄⁺", "ion", "a"), sp("Cl⁻", "ion", "s"), sp("NH₃", "molécule", "b"), H, OH], pieges: ["NH₄Cl", "HCl", "Na⁺"], calc: (C) => selAcide(C, 9.25) },
};
const OPTIONS = (Object.keys(SYSTEMES) as Sys[]).map((id) => ({ id, libelle: SYSTEMES[id].libelle }));

const attendues = (sys: Sys) => SYSTEMES[sys].especes.map((x) => x.txt);
const correct = (e: E) => e.coche.length === attendues(e.sys).length && attendues(e.sys).every((t) => e.coche.includes(t));
const reussi = (e: E) => e.verifie && correct(e);
const conc = (s: Solution, r: Espece["role"]) => (r === "h" ? s.h : r === "o" ? s.oh : r === "a" ? s.acide : r === "b" ? s.base : s.spectateur);
function classer(s: Solution, r: Espece["role"]): string {
  if (r === "eau") return "solvant, très majoritaire";
  if (s.type === "eau") return "en traces devant le solvant";
  const cmax = Math.max(s.h, s.oh, s.acide, s.base, s.spectateur);
  const a = abondance(conc(s, r), cmax);
  return a === "ultra-minoritaire" ? "ultra-minoritaire (non nulle)" : a;
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const sy = SYSTEMES[e.sys];
  const s = sy.calc(10 ** e.x);
  const propositions = [...sy.especes.map((x) => x.txt), ...sy.pieges].sort((a, b) => a.localeCompare(b, "fr"));
  const manque = attendues(e.sys).filter((t) => !e.coche.includes(t)).length;
  const trop = e.coche.filter((t) => !attendues(e.sys).includes(t)).length;
  return (
    <Grille>
      <Carte titre="Quelles espèces sont présentes ?">
        <Selecteur etiquette="Solution" valeur={e.sys} options={OPTIONS} onChange={(sys) => set({ sys, coche: [], verifie: false })} disabled={!interactif} />
        {e.sys !== "eau" && <CurseurNombre etiquette="Concentration apportée C" valeur={e.x} min={-4} max={0} pas={0.1} format={(v) => sciTxt(10 ** v)} unite="mol/L" onChange={(x) => set({ x })} disabled={!interactif} />}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Espèces proposées">
          {propositions.map((t) => <Jeton key={t} actif={e.coche.includes(t)} disabled={!interactif} onClick={() => set({ coche: e.coche.includes(t) ? e.coche.filter((x) => x !== t) : [...e.coche, t], verifie: false })}>{t}</Jeton>)}
        </div>
        <div><Btn plein disabled={!interactif || e.coche.length === 0} onClick={() => set({ verifie: true })}>Vérifier mon inventaire</Btn></div>
        <p role="status" className={`m-0 font-bold ${reussi(e) ? "text-emerald-700" : "text-amber-800"}`}>
          {!e.verifie ? "Coche les espèces, puis vérifie." : reussi(e) ? "Inventaire complet et exact." : `À revoir : ${manque} espèce(s) oubliée(s), ${trop} espèce(s) en trop.`}
        </p>
      </Carte>
      <Carte titre="Classement des espèces">
        {!reussi(e) ? <p className="m-0">Le tableau apparaît quand ton inventaire est exact.</p> : (
          <>
            <ul aria-live="polite" className="!m-0 flex !list-none flex-col gap-1 !p-0">
              {sy.especes.map((x) => (
                <li key={x.txt} className="!mb-0 rounded-lg border border-[#dbe7ff] px-2 py-1">
                  <p className="m-0 flex flex-wrap justify-between gap-x-2 font-bold text-[#102A66]"><span>{x.txt}</span><span>{x.role === "eau" ? "solvant" : `${sciTxt(conc(s, x.role), 3)} mol/L`}</span></p>
                  <p className="m-0">{x.genre === "ion" ? "ion" : "molécule"}{x.role === "s" ? ", spectateur" : ""} · {classer(s, x.role)}</p>
                </li>
              ))}
            </ul>
            <p className="m-0 text-xs">Convention de ce cours (non officielle) : on compare à l&apos;espèce dissoute la plus concentrée ; moins de 10 fois plus faible : majoritaire ; jusqu&apos;à un million de fois plus faible : minoritaire ; au-delà : ultra-minoritaire.</p>
          </>
        )}
      </Carte>
    </Grille>
  );
}

const tout = (sys: Sys) => ({ sys, coche: attendues(sys), verifie: true });
const vide = (sys: Sys, x = -1) => ({ sys, x, coche: [] as string[], verifie: false });
const calc = (e: E) => SYSTEMES[e.sys].calc(10 ** e.x);

const def: ExperienceCab<E> = {
  num: 10,
  titre: "Inventaire des espèces",
  resume: "Recense les molécules et les ions d'une solution, puis classe-les selon leur abondance.",
  objectifs: [7, 10],
  hypotheses: ["25 °C, $K_e=10^{-14}$, solutions diluées.", "Les seuils « majoritaire / minoritaire / ultra-minoritaire » sont une convention du cours, pas une règle officielle.", "Une espèce ultra-minoritaire a une concentration très petite mais non nulle."],
  defaut: vide("ethanoique"),
  Atelier,
  etapes: [
    { question: "Qu'y a-t-il déjà dans l'eau pure ?", equation: "$2\\,\\mathrm{H_2O}\\rightleftharpoons\\mathrm{H_3O^+}+\\mathrm{OH^-}$", explication: "L'eau réagit très légèrement sur elle-même.", conclusion: "Trois espèces : H₂O, l'ion hydronium et l'ion hydroxyde.", etat: tout("eau") },
    { question: "Que devient un acide fort ?", equation: "$\\mathrm{HCl}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+\\mathrm{Cl^-}$", explication: "La réaction est totale : il ne reste pas de molécules HCl.", conclusion: "L'ion chlorure est spectateur.", etat: tout("hcl") },
    { question: "Et un acide faible ?", equation: "$\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}$", explication: "La réaction est limitée : la molécule et l'ion coexistent.", conclusion: "La molécule reste majoritaire.", etat: tout("ethanoique") },
    { question: "Que contient un sel dissous ?", equation: "$\\mathrm{CH_3COONa}\\rightarrow\\mathrm{CH_3COO^-}+\\mathrm{Na^+}$", explication: "Le solide se dissocie ; l'ion éthanoate réagit un peu avec l'eau.", conclusion: "Na⁺ est spectateur.", etat: tout("ethanoate") },
    { question: "Une espèce rare est-elle absente ?", explication: "Dans l'acide chlorhydrique, les ions hydroxyde sont extrêmement peu nombreux.", relation: "$[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}$", conclusion: "Leur concentration n'est jamais nulle.", etat: tout("hcl") },
  ],
  guidees: [
    { id: "g10-1", titre: "Acide chlorhydrique", situation: "On dissout du chlorure d'hydrogène dans l'eau, à 0,1 mol/L.", hypothese: "Que devient la molécule HCl dans l'eau ?", prediction: { question: "Dans la solution, on trouve des molécules HCl :", choix: ["beaucoup", "un peu", "pratiquement aucune : la réaction est totale"], bonne: 2 }, depart: vide("hcl"), manipulation: "Coche les espèces présentes puis vérifie.", manipulee: (e) => e.sys === "hcl" && reussi(e), observation: (e) => `Espèces : H₂O, H₃O⁺, Cl⁻ et OH⁻, avec $[\\mathrm{OH^-}]\\approx ${texNb(calc(e).oh)}$ mol/L.`, exploitation: { question: "Les ions OH⁻ sont ici :", choix: ["absents", "très rares mais présents", "majoritaires"], bonne: 1, explication: "L'autoprotolyse de l'eau impose leur présence." }, conclusion: "Un acide fort laisse dans l'eau H₃O⁺ et son ion spectateur." },
    { id: "g10-2", titre: "Acide éthanoïque", situation: "Une solution d'acide éthanoïque à 0,1 mol/L.", hypothese: "Trouve-t-on plus de molécules ou plus d'ions éthanoate ?", prediction: { question: "L'espèce dissoute la plus concentrée est :", choix: ["CH₃COOH", "CH₃COO⁻", "H₃O⁺"], bonne: 0 }, depart: vide("ethanoique"), manipulation: "Sans changer la concentration (0,1 mol/L), fais l'inventaire et vérifie.", manipulee: (e) => Math.abs(e.x + 1) < 0.05 && e.sys === "ethanoique" && reussi(e), observation: (e) => `[CH₃COOH] ≈ $${texNb(calc(e).acide)}$ mol/L ; [CH₃COO⁻] ≈ $${texNb(calc(e).base)}$ mol/L.`, exploitation: { question: "Les ions éthanoate sont, selon la convention du cours :", choix: ["majoritaires", "minoritaires", "absents"], bonne: 1, explication: "Ils sont environ cent fois moins nombreux que les molécules." }, conclusion: "Un acide faible est surtout présent sous sa forme moléculaire." },
    { id: "g10-3", titre: "Ammoniac", situation: "De l'ammoniac est dissous dans l'eau.", hypothese: "Quelle espèce ionique apparaît avec OH⁻ ?", prediction: { question: "La solution contient des molécules « NH₄OH » :", choix: ["oui, en majorité", "non", "oui, en petit nombre"], bonne: 1 }, depart: vide("nh3"), manipulation: "Fais l'inventaire et vérifie.", manipulee: (e) => e.sys === "nh3" && reussi(e), observation: (e) => `[NH₃] ≈ $${texNb(calc(e).base)}$ mol/L ; [NH₄⁺] ≈ $${texNb(calc(e).acide)}$ mol/L.`, exploitation: { question: "L'équation correcte est :", choix: ["NH₃ + H₂O ⇌ NH₄⁺ + OH⁻", "NH₃ → N + 3 H", "NH₃ + H₂O → NH₄OH"], bonne: 0, explication: "L'ammoniac capte un proton de l'eau, de façon limitée." }, conclusion: "Une base faible reste surtout sous sa forme moléculaire." },
    { id: "g10-4", titre: "Chlorure d'ammonium", situation: "On dissout du chlorure d'ammonium, un solide ionique.", hypothese: "Quels ions apporte le solide, et l'un d'eux réagit-il avec l'eau ?", prediction: { question: "L'ion spectateur est :", choix: ["NH₄⁺", "H₃O⁺", "Cl⁻"], bonne: 2 }, depart: vide("nh4cl"), manipulation: "Fais l'inventaire et vérifie.", manipulee: (e) => e.sys === "nh4cl" && reussi(e), observation: (e) => `[NH₄⁺] ≈ $${texNb(calc(e).acide)}$ mol/L ; [NH₃] ≈ $${texNb(calc(e).base)}$ mol/L ; [Cl⁻] ≈ $${texNb(calc(e).spectateur)}$ mol/L.`, exploitation: { question: "La solution est acide parce que :", choix: ["Cl⁻ cède un proton", "NH₄⁺ cède un proton à l'eau", "le solide reste entier"], bonne: 1, explication: "NH₄⁺ est l'acide du couple NH₄⁺ / NH₃." }, conclusion: "Un sel apporte des ions, dont certains peuvent réagir avec l'eau." },
  ],
  defis: [
    { id: "d10-1", niveau: "decouverte", tirer: (r) => ({ id: "d10-1", niveau: "decouverte", titre: "L'ion spectateur", consigne: "Dans une solution d'éthanoate de sodium, quel est l'ion spectateur ?", donnees: ["Solide dissous : $\\mathrm{CH_3COONa}$"], saisie: "choix", choix: melanger(r, "$\\mathrm{Na^+}$", ["$\\mathrm{CH_3COO^-}$", "$\\mathrm{OH^-}$"]), indices: ["Écris la dissociation du solide.", "Cherche l'ion qui ne cède ni ne capte de proton."], correction: "$\\mathrm{Na^+}$ ne participe à aucun transfert de proton." }) },
    { id: "d10-2", niveau: "decouverte", tirer: (r) => ({ id: "d10-2", niveau: "decouverte", titre: "L'intrus", consigne: "Quelle espèce est pratiquement absente d'une solution d'acide chlorhydrique ?", donnees: ["Acide chlorhydrique : acide fort"], saisie: "choix", choix: melanger(r, "La molécule $\\mathrm{HCl}$", ["L'ion $\\mathrm{OH^-}$", "L'ion $\\mathrm{Cl^-}$"]), indices: ["Que signifie « réaction totale » ?", "N'oublie pas que l'eau produit toujours ses deux ions."], correction: "La réaction de HCl avec l'eau est totale ; les ions $\\mathrm{OH^-}$, eux, restent présents en très petite quantité." }) },
    { id: "d10-3", niveau: "application", tirer: (r) => { const n = entier(r, 1, 4); const C = entier(r, 1, 9) * 10 ** -n; return { id: "d10-3", niveau: "application", titre: "Les ions rares d'un acide fort", consigne: "Calcule [OH⁻] (deux chiffres significatifs).", donnees: [`Acide chlorhydrique, $C=$ ${nb(C, 1)} mol/L`, "$K_e=10^{-14}$"], saisie: "nombre", nombre: { attendu: KE / C, tolRel: 0.05, unite: "mol/L" }, indices: ["Trouve d'abord la concentration des ions hydronium.", "Utilise le produit ionique de l'eau."], correction: `$[\\mathrm{H_3O^+}]\\approx C$, donc $[\\mathrm{OH^-}]=K_e/C\\approx ${texNb(KE / C)}$ mol/L.` }; } },
    { id: "d10-4", niveau: "application", tirer: (r) => { const C = entier(r, 1, 9) * 10 ** -entier(r, 1, 4); return { id: "d10-4", niveau: "application", titre: "Les ions rares d'une base forte", consigne: "Calcule [H₃O⁺] (deux chiffres significatifs).", donnees: [`Hydroxyde de sodium, $C=$ ${nb(C, 1)} mol/L`, "$K_e=10^{-14}$"], saisie: "nombre", nombre: { attendu: KE / C, tolRel: 0.05, unite: "mol/L" }, indices: ["Quelle concentration est fixée par la base ?", "Le produit des deux ions de l'eau est constant."], correction: `$[\\mathrm{OH^-}]\\approx C$, donc $[\\mathrm{H_3O^+}]=K_e/C\\approx ${texNb(KE / C)}$ mol/L.` }; } },
    { id: "d10-5", niveau: "raisonnement", tirer: () => ({ id: "d10-5", niveau: "raisonnement", titre: "Inventaire complet", consigne: "Fais l'inventaire exact du chlorure d'ammonium en solution, puis vérifie-le.", donnees: ["Solide dissous : $\\mathrm{NH_4Cl}$"], saisie: "etat", etat: { depart: vide("nh4cl"), cible: (e) => e.sys === "nh4cl" && reussi(e), consigneCommande: "Coche les espèces, appuie sur « Vérifier mon inventaire », puis valide ta réponse." }, indices: ["Pense aux ions apportés, au produit de la réaction avec l'eau et à l'eau elle-même.", "Il y a six espèces."], correction: "$\\mathrm{H_2O,\\ NH_4^+,\\ Cl^-,\\ NH_3,\\ H_3O^+,\\ OH^-}$." }) },
    { id: "d10-6", niveau: "raisonnement", tirer: (r) => { const C = [1, 2, 5][entier(r, 0, 2)] * 10 ** -entier(r, 1, 3); const s = acideFaible(C, 3.75); const cls = abondance(s.base, Math.max(s.acide, s.base, s.h)); const noms = ["majoritaire", "minoritaire", "ultra-minoritaire"]; const bon = cls; return { id: "d10-6", niveau: "raisonnement", titre: "Classer l'ion méthanoate", consigne: "Selon la convention du cours, comment classer l'ion méthanoate ?", donnees: [`Acide méthanoïque, $C=$ ${nb(C, 1)} mol/L`, `[HCOOH] $=$ ${nb(s.acide)} mol/L`, `[HCOO⁻] $=$ ${nb(s.base)} mol/L`, "Majoritaire : au plus faible d'un facteur inférieur à 10 devant l'espèce dissoute la plus concentrée ; minoritaire : facteur de 10 à 1 000 000 ; ultra-minoritaire : au-delà."], saisie: "choix", choix: melanger(r, bon, noms.filter((x) => x !== bon)), indices: ["Repère l'espèce dissoute la plus concentrée.", "Calcule le quotient de cette concentration par celle de l'ion méthanoate."], correction: `Rapport $\\approx ${texNb(Math.max(s.acide, s.base) / s.base)}$ : l'ion est ${bon}.` }; } },
  ],
};
export default def;
