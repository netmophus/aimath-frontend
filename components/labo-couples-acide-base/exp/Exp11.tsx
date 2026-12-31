"use client";

/** Expérience 11 — Électroneutralité et conservation de la matière. */
import { acideFaible, baseFaible, baseForte, selAcide, selBasique, type Solution } from "@/lib/couplesAcideBase/moteur";
import { sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier, surGrille } from "@/lib/solutionsChimie/rng";
import { Carte, CurseurNombre, Grille, Riche, Selecteur } from "../commun";
import { melanger, nb } from "./aide07-12";

type Sys = "acide" | "ammoniac" | "ethanoate" | "nh4cl" | "chaux";
type Coef = Record<string, number>;
interface E {
  sys: Sys;
  x: number;
  /** Coefficients choisis : bilan de matière, côté des cations, côté des anions. */
  m: Coef;
  p: Coef;
  n: Coef;
}
interface Ligne { id: string; z: number; famille: "couple" | "eau" | "spectateur"; val: (s: Solution) => number }
const H: Ligne = { id: "H₃O⁺", z: 1, famille: "eau", val: (s) => s.h };
const OH: Ligne = { id: "OH⁻", z: -1, famille: "eau", val: (s) => s.oh };
const l = (id: string, z: number, famille: Ligne["famille"], val: Ligne["val"]): Ligne => ({ id, z, famille, val });
const acide = (s: Solution) => s.acide;
const base = (s: Solution) => s.base;
const spect = (s: Solution) => s.spectateur;

/** `matiere` : relation attendue (C = somme des termes). */
const SYSTEMES: Record<Sys, { libelle: string; lignes: Ligne[]; matiere: Coef; calc: (C: number) => Solution; xMax: number }> = {
  acide: { libelle: "Acide éthanoïque (acide faible)", lignes: [l("CH₃COOH", 0, "couple", acide), l("CH₃COO⁻", -1, "couple", base), H, OH], matiere: { "CH₃COOH": 1, "CH₃COO⁻": 1 }, calc: (C) => acideFaible(C, 4.76), xMax: 0 },
  ammoniac: { libelle: "Ammoniac (base faible)", lignes: [l("NH₃", 0, "couple", base), l("NH₄⁺", 1, "couple", acide), H, OH], matiere: { "NH₃": 1, "NH₄⁺": 1 }, calc: (C) => baseFaible(C, 9.25), xMax: 0 },
  ethanoate: { libelle: "Éthanoate de sodium", lignes: [l("Na⁺", 1, "spectateur", spect), l("CH₃COO⁻", -1, "couple", base), l("CH₃COOH", 0, "couple", acide), H, OH], matiere: { "CH₃COOH": 1, "CH₃COO⁻": 1 }, calc: (C) => selBasique(C, 4.76), xMax: 0 },
  nh4cl: { libelle: "Chlorure d'ammonium", lignes: [l("NH₄⁺", 1, "couple", acide), l("NH₃", 0, "couple", base), l("Cl⁻", -1, "spectateur", spect), H, OH], matiere: { "NH₄⁺": 1, "NH₃": 1 }, calc: (C) => selAcide(C, 9.25), xMax: 0 },
  chaux: { libelle: "Hydroxyde de calcium (ion doublement chargé)", lignes: [l("Ca²⁺", 2, "spectateur", spect), H, OH], matiere: { "Ca²⁺": 1 }, calc: (C) => baseForte(C, 2, 1e-2), xMax: -2 },
};
const OPTIONS = (Object.keys(SYSTEMES) as Sys[]).map((id) => ({ id, libelle: SYSTEMES[id].libelle }));

const egal = (choisi: Coef, attendu: Coef) => [...new Set([...Object.keys(choisi), ...Object.keys(attendu)])].every((k) => (choisi[k] ?? 0) === (attendu[k] ?? 0));
const charges = (sys: Sys, signe: 1 | -1): Coef => Object.fromEntries(SYSTEMES[sys].lignes.filter((x) => Math.sign(x.z) === signe).map((x) => [x.id, Math.abs(x.z)]));
const matiereOk = (e: E) => egal(e.m, SYSTEMES[e.sys].matiere);
const chargeOk = (e: E) => egal(e.p, charges(e.sys, 1)) && egal(e.n, charges(e.sys, -1));
const calc = (e: E) => SYSTEMES[e.sys].calc(10 ** Math.min(e.x, SYSTEMES[e.sys].xMax));

const ecrire = (c: Coef) => Object.entries(c).filter(([, k]) => k > 0).map(([id, k]) => `${k > 1 ? `${k} ` : ""}[${id}]`).join(" + ") || "…";
const somme = (e: E, c: Coef) => SYSTEMES[e.sys].lignes.reduce((a, x) => a + (c[x.id] ?? 0) * x.val(calc(e)), 0);

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const sy = SYSTEMES[e.sys];
  const s = calc(e);
  const C = 10 ** Math.min(e.x, sy.xMax);
  const bouton = (cle: "m" | "p" | "n", id: string, titre: string) => {
    const k = e[cle][id] ?? 0;
    return (
      <button type="button" disabled={!interactif} aria-label={`${titre} : ${id}, coefficient ${k}`} onClick={() => set({ [cle]: { ...e[cle], [id]: (k + 1) % 3 } })} className={`min-h-11 min-w-0 rounded-lg border px-1 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:opacity-60 ${k ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66]"}`}>
        {titre} ×{k}
      </button>
    );
  };
  const bilan = (ok: boolean, titre: string) => <p className={`m-0 font-bold ${ok ? "text-emerald-700" : "text-amber-800"}`}>{ok ? "✓" : "✗"} {titre}</p>;
  return (
    <Grille>
      <Carte titre="Tableau des espèces (l'eau solvant n'y figure pas)">
        <Selecteur etiquette="Solution" valeur={e.sys} options={OPTIONS} onChange={(sys) => set({ sys, m: {}, p: {}, n: {} })} disabled={!interactif} />
        <CurseurNombre etiquette="Concentration apportée C" valeur={Math.min(e.x, sy.xMax)} min={-4} max={sy.xMax} pas={0.1} format={(v) => sciTxt(10 ** v)} unite="mol/L" onChange={(x) => set({ x })} disabled={!interactif} />
        <ul className="!m-0 flex !list-none flex-col gap-2 !p-0">
          {sy.lignes.map((x) => (
            <li key={x.id} className="!mb-0 flex min-w-0 flex-col gap-1 rounded-lg border border-[#dbe7ff] p-2">
              <p className="m-0 flex flex-wrap justify-between gap-x-2"><span className="font-bold text-[#102A66]">{x.id} <span className="font-normal">({x.famille})</span></span><span>{sciTxt(x.val(s), 3)} mol/L</span></p>
              <p className="m-0">charge {x.z > 0 ? `+${x.z}` : x.z === 0 ? "0" : "−1"} ; contribution : {x.z === 0 ? "aucune" : `${x.z > 0 ? "+" : "−"}${sciTxt(Math.abs(x.z) * x.val(s), 3)}`}</p>
              <div className="grid grid-cols-3 gap-1">
                {bouton("m", x.id, "Matière")}
                {bouton("p", x.id, "Positif")}
                {bouton("n", x.id, "Négatif")}
              </div>
            </li>
          ))}
        </ul>
      </Carte>
      <Carte titre="Tes deux relations">
        <p className="m-0 break-words rounded-lg bg-sky-50 p-2 font-semibold">Matière : C = {ecrire(e.m)}</p>
        <p className="m-0">C = {sciTxt(C, 3)} ; somme choisie = {sciTxt(somme(e, e.m), 3)} mol/L</p>
        <p className="m-0 break-words rounded-lg bg-sky-50 p-2 font-semibold">Électroneutralité : {ecrire(e.p)} = {ecrire(e.n)}</p>
        <p className="m-0">côté positif = {sciTxt(somme(e, e.p), 3)} ; côté négatif = {sciTxt(somme(e, e.n), 3)} mol/L</p>
        <div role="status">
          {bilan(matiereOk(e), "Conservation de la matière")}
          {bilan(chargeOk(e), "Électroneutralité")}
          {bilan(matiereOk(e) && chargeOk(e), matiereOk(e) && chargeOk(e) ? "Système cohérent : les deux relations sont établies" : "Système pas encore cohérent")}
        </div>
        <p className="m-0 text-xs"><Riche texte="Chaque appui fait passer le coefficient de 0 à 1, puis 2, puis 0. Une égalité numérique approchée ne suffit pas : chaque terme doit avoir un sens." /></p>
      </Carte>
    </Grille>
  );
}

const vide = (sys: Sys, x = -2) => ({ sys, x, m: {}, p: {}, n: {} });
const juste = (sys: Sys, x = -2) => ({ sys, x, m: SYSTEMES[sys].matiere, p: charges(sys, 1), n: charges(sys, -1) });
const fini = (sys: Sys) => (e: E) => e.sys === sys && matiereOk(e) && chargeOk(e);
const releve = (e: E) => `Matière : C = ${ecrire(e.m)}. Charges : ${ecrire(e.p)} = ${ecrire(e.n)}.`;

const def: ExperienceCab<E> = {
  num: 11,
  titre: "Charges et matière",
  resume: "Construis la relation de conservation de la matière et celle d'électroneutralité.",
  objectifs: [8],
  hypotheses: ["25 °C, solutions diluées.", "Volume constant : les bilans s'écrivent avec des concentrations.", "L'hydroxyde de calcium, peu soluble, est limité à $1{,}0\\cdot10^{-2}$ mol/L."],
  defaut: vide("acide"),
  Atelier,
  etapes: [
    { question: "Que devient l'acide apporté ?", equation: "$\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}$", explication: "Chaque molécule apportée est restée sous forme acide ou est devenue un ion éthanoate.", relation: "$C=[\\mathrm{CH_3COOH}]+[\\mathrm{CH_3COO^-}]$", conclusion: "C'est la conservation de la matière.", etat: juste("acide") },
    { question: "Une solution est-elle chargée ?", explication: "La solution est électriquement neutre : la charge positive totale compense la charge négative totale.", relation: "$[\\mathrm{H_3O^+}]=[\\mathrm{CH_3COO^-}]+[\\mathrm{OH^-}]$", conclusion: "C'est l'électroneutralité.", etat: juste("acide") },
    { question: "Et avec un ion spectateur ?", explication: "L'ion sodium ne réagit pas mais porte une charge : il figure dans le bilan des charges.", relation: "$[\\mathrm{Na^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{CH_3COO^-}]+[\\mathrm{OH^-}]$", conclusion: "Aucun ion ne doit être oublié.", etat: juste("ethanoate") },
    { question: "Comment compter un ion doublement chargé ?", explication: "Un ion calcium porte deux charges positives.", relation: "$2\\,[\\mathrm{Ca^{2+}}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$", conclusion: "Le coefficient est la charge de l'ion.", etat: juste("chaux") },
  ],
  guidees: [
    { id: "g11-1", titre: "Acide faible", situation: "Une solution d'acide éthanoïque à 0,01 mol/L.", hypothese: "Quelles espèces faut-il additionner pour retrouver C ?", prediction: { question: "La molécule CH₃COOH intervient dans :", choix: ["le bilan des charges seulement", "le bilan de matière seulement", "les deux bilans"], bonne: 1 }, depart: vide("acide"), manipulation: "Construis les deux relations avec les boutons du tableau.", manipulee: fini("acide"), observation: releve, exploitation: { question: "En milieu acide, on peut souvent négliger dans le bilan des charges :", choix: ["[OH⁻]", "[H₃O⁺]", "[CH₃COO⁻]"], bonne: 0, explication: "Les ions OH⁻ sont très rares devant les autres." }, conclusion: "Deux relations relient les concentrations inconnues." },
    { id: "g11-2", titre: "Sel basique", situation: "De l'éthanoate de sodium est dissous à 0,01 mol/L.", hypothese: "L'ion sodium doit-il apparaître quelque part ?", prediction: { question: "L'ion Na⁺ figure :", choix: ["dans le bilan des charges", "nulle part", "du côté des anions"], bonne: 0 }, depart: vide("ethanoate"), manipulation: "Construis les deux relations.", manipulee: fini("ethanoate"), observation: releve, exploitation: { question: "La concentration de Na⁺ est égale à :", choix: ["[CH₃COOH]", "[OH⁻]", "C"], bonne: 2, explication: "L'ion sodium ne réagit pas : tout ce qui a été apporté est là." }, conclusion: "L'ion spectateur compte dans les charges." },
    { id: "g11-3", titre: "Sel acide", situation: "Du chlorure d'ammonium est dissous à 0,01 mol/L.", hypothese: "Combien d'ions positifs différents y a-t-il ?", prediction: { question: "Le côté positif du bilan contient :", choix: ["NH₄⁺ seul", "NH₄⁺ et Cl⁻", "NH₄⁺ et H₃O⁺"], bonne: 2 }, depart: vide("nh4cl"), manipulation: "Construis les deux relations.", manipulee: fini("nh4cl"), observation: releve, exploitation: { question: "Le bilan de matière sur l'ammonium s'écrit :", choix: ["C = [NH₄⁺] + [NH₃]", "C = [NH₄⁺] + [Cl⁻]", "C = [NH₃] + [OH⁻]"], bonne: 0, explication: "L'azote apporté est soit dans NH₄⁺, soit dans NH₃." }, conclusion: "On suit séparément le couple et l'ion spectateur." },
    { id: "g11-4", titre: "Ion doublement chargé", situation: "Une solution d'hydroxyde de calcium à 0,001 mol/L.", hypothese: "Un ion Ca²⁺ compte-t-il comme un ion Na⁺ ?", prediction: { question: "Dans le bilan des charges, [Ca²⁺] est multipliée par :", choix: ["1", "2", "4"], bonne: 1 }, depart: vide("chaux", -3), manipulation: "Construis les deux relations, sans oublier les coefficients.", manipulee: fini("chaux"), observation: (e) => `${releve(e)} Ici [OH⁻] ≈ $${texNb(calc(e).oh)}$ mol/L.`, exploitation: { question: "La concentration en ions hydroxyde vaut environ :", choix: ["C", "C / 2", "2C"], bonne: 2, explication: "Chaque Ca(OH)₂ dissous libère deux ions hydroxyde." }, conclusion: "Le coefficient dans le bilan des charges est la charge de l'ion." },
  ],
  defis: [
    { id: "d11-1", niveau: "decouverte", tirer: () => ({ id: "d11-1", niveau: "decouverte", titre: "Bilan de matière", consigne: "Construis la relation de conservation de la matière pour l'ammoniac.", donnees: ["Seuls les boutons « Matière » sont évalués."], saisie: "etat", etat: { depart: vide("ammoniac"), cible: (e) => e.sys === "ammoniac" && matiereOk(e), consigneCommande: "Règle les coefficients « Matière »." }, indices: ["Sous quelles formes retrouve-t-on l'ammoniac apporté ?", "Deux espèces sont concernées, chacune avec le coefficient 1."], correction: "$C=[\\mathrm{NH_3}]+[\\mathrm{NH_4^+}]$." }) },
    { id: "d11-2", niveau: "decouverte", tirer: (r) => ({ id: "d11-2", niveau: "decouverte", titre: "Électroneutralité", consigne: "Choisis la relation d'électroneutralité du chlorure d'ammonium.", donnees: ["Espèces : $\\mathrm{NH_4^+,\\ NH_3,\\ Cl^-,\\ H_3O^+,\\ OH^-}$"], saisie: "choix", choix: melanger(r, "$[\\mathrm{NH_4^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$", ["$[\\mathrm{NH_4^+}]+[\\mathrm{NH_3}]=[\\mathrm{Cl^-}]$", "$[\\mathrm{NH_4^+}]+[\\mathrm{Cl^-}]=[\\mathrm{H_3O^+}]+[\\mathrm{OH^-}]$"]), indices: ["Seules les espèces chargées interviennent.", "Sépare les cations des anions."], correction: "Cations à gauche, anions à droite : $[\\mathrm{NH_4^+}]+[\\mathrm{H_3O^+}]=[\\mathrm{Cl^-}]+[\\mathrm{OH^-}]$." }) },
    { id: "d11-3", niveau: "application", tirer: (r) => { const C = entier(r, 1, 9) * 1e-3; return { id: "d11-3", niveau: "application", titre: "Les hydroxydes du calcium", consigne: "Calcule [OH⁻] (l'autoprotolyse de l'eau est négligeable).", donnees: [`Solution d'hydroxyde de calcium, $C=$ ${nb(C, 1)} mol/L`], saisie: "nombre", nombre: { attendu: 2 * C, tolRel: 0.02, unite: "mol/L" }, indices: ["Écris la dissolution du solide.", "Utilise l'électroneutralité avec la charge de l'ion calcium."], correction: `$[\\mathrm{OH^-}]\\approx2[\\mathrm{Ca^{2+}}]=2C=${texNb(2 * C)}$ mol/L.` }; } },
    { id: "d11-4", niveau: "application", tirer: (r) => { const C = surGrille(r, 0.02, 0.2, 0.01); const s = acideFaible(C, 3.75); return { id: "d11-4", niveau: "application", titre: "Trouver la molécule", consigne: "Calcule [HCOOH] (trois chiffres significatifs).", donnees: [`Acide méthanoïque, $C=$ ${nb(C, 2)} mol/L`, `$[\\mathrm{H_3O^+}]=$ ${nb(s.h)} mol/L`, "$[\\mathrm{OH^-}]$ est négligeable."], saisie: "nombre", nombre: { attendu: C - s.h, tolRel: 0.02, unite: "mol/L" }, indices: ["Commence par l'électroneutralité : quel ion en déduis-tu ?", "Utilise ensuite la conservation de la matière."], correction: `$[\\mathrm{HCOO^-}]\\approx[\\mathrm{H_3O^+}]$, puis $[\\mathrm{HCOOH}]=C-[\\mathrm{HCOO^-}]\\approx ${texNb(C - s.h, 3)}$ mol/L.` }; } },
    { id: "d11-5", niveau: "raisonnement", tirer: (r) => { const s = selBasique(surGrille(r, 0.02, 0.5, 0.01), 4.76); const pH = Number(s.pH.toFixed(2)); const v = 10 ** (pH - 14) - 10 ** -pH; return { id: "d11-5", niveau: "raisonnement", titre: "Combiner les deux bilans", consigne: "Calcule [CH₃COOH] dans la solution (deux chiffres significatifs).", donnees: [`Éthanoate de sodium, $C=$ ${nb(s.C, 2)} mol/L`, `$\\mathrm{pH}=${pH.toFixed(2).replace(".", "{,}")}$, $K_e=10^{-14}$`], saisie: "nombre", nombre: { attendu: v, tolRel: 0.05, unite: "mol/L" }, indices: ["Écris les deux relations et remarque que la concentration de Na⁺ est connue.", "Combine-les pour éliminer C : il ne reste que les ions de l'eau et la molécule."], correction: `$C+[\\mathrm{H_3O^+}]=[\\mathrm{CH_3COO^-}]+[\\mathrm{OH^-}]$ et $C=[\\mathrm{CH_3COOH}]+[\\mathrm{CH_3COO^-}]$, donc $[\\mathrm{CH_3COOH}]=[\\mathrm{OH^-}]-[\\mathrm{H_3O^+}]\\approx ${texNb(v)}$ mol/L.` }; } },
    { id: "d11-6", niveau: "raisonnement", tirer: () => ({ id: "d11-6", niveau: "raisonnement", titre: "Les charges de la chaux", consigne: "Construis la relation d'électroneutralité de la solution d'hydroxyde de calcium.", donnees: ["Seuls les boutons « Positif » et « Négatif » sont évalués."], saisie: "etat", etat: { depart: vide("chaux", -3), cible: (e) => e.sys === "chaux" && chargeOk(e), consigneCommande: "Règle les coefficients « Positif » et « Négatif »." }, indices: ["Classe les ions selon le signe de leur charge.", "Un des coefficients n'est pas égal à 1."], correction: "$2[\\mathrm{Ca^{2+}}]+[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$." }) },
  ],
};
export default def;
