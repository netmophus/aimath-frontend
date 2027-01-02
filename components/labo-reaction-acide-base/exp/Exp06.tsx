"use client";

/** Expérience 6 — L'équivalence stœchiométrique : bilan des quantités, réactif limitant et excès. */
import { CONFIGS, SYSTEMES, dosage, etat, fr, sciT, volumeEquivalent, type Configuration } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Grille, ResultatsTable, Riche, Selecteur } from "../commun";
import { arrondi, melanger } from "./aide01-06";

/** Concentrations en mmol/L (cm : titrée ; ctm : titrant), volumes en mL. */
interface E { config: Configuration; cm: number; vT: number; ctm: number; v: number; controle: boolean }
const NOMS: Record<Configuration, string> = { "fort-fort": "HCl par NaOH", "faible-forte": "CH₃COOH par NaOH", "faible-fort": "NH₃ par HCl" };
const dosageDe = (e: E) => dosage(e.config, e.cm / 1000, e.vT, e.ctm / 1000);
const veDe = (cm: number, vT: number, ctm: number) => (cm * vT) / ctm;
type Situation = "initial" | "avant" | "equivalence" | "apres";
const situationDe = (e: E): Situation => {
  const ve = veDe(e.cm, e.vT, e.ctm);
  if (Math.abs(e.v - ve) < 0.005) return "equivalence";
  return e.v === 0 ? "initial" : e.v < ve ? "avant" : "apres";
};
const ESPECES: Record<Configuration, Record<Situation, string>> = {
  "fort-fort": { initial: "H₃O⁺ et Cl⁻", avant: "H₃O⁺, Cl⁻, Na⁺", equivalence: "Na⁺ et Cl⁻", apres: "Na⁺, Cl⁻, HO⁻" },
  "faible-forte": { initial: "CH₃COOH", avant: "CH₃COOH, CH₃COO⁻, Na⁺", equivalence: "CH₃COO⁻ et Na⁺", apres: "CH₃COO⁻, Na⁺, HO⁻" },
  "faible-fort": { initial: "NH₃", avant: "NH₃, NH₄⁺, Cl⁻", equivalence: "NH₄⁺ et Cl⁻", apres: "NH₄⁺, Cl⁻, H₃O⁺" },
};
const TITRES: Record<Situation, string> = { initial: "Avant tout ajout", avant: "Avant l'équivalence", equivalence: "À l'équivalence", apres: "Après l'équivalence" };
const mmol = (mol: number) => fr(Math.abs(mol * 1000) < 5e-7 ? 0 : mol * 1000, 3);

function Tableaux({ e, verdict }: { e: E; verdict: boolean }) {
  const d = dosageDe(e);
  const s = etat(d, e.v);
  const sit = situationDe(e);
  const b = sit === "equivalence" ? { resteTitre: 0, produit: s.nTitre, excesTitrant: 0 } : s.bilan;
  const limitant = sit === "equivalence" ? "aucun : proportions stœchiométriques" : b.excesTitrant > 0 ? "l'espèce titrée (le titrant est en excès)" : "le titrant (l'espèce titrée est en excès)";
  const concentrations: [string, number][] = e.config === "fort-fort" ? [["[H₃O⁺]", s.h], ["[HO⁻]", s.oh], ["[Cl⁻]", s.anion], ["[Na⁺]", s.cation]]
    : e.config === "faible-forte" ? [["[CH₃COOH]", s.AH], ["[CH₃COO⁻]", s.A], ["[HO⁻]", s.oh], ["[H₃O⁺]", s.h], ["[Na⁺]", s.cation]]
      : [["[NH₃]", s.B], ["[NH₄⁺]", s.BH], ["[H₃O⁺]", s.h], ["[HO⁻]", s.oh], ["[Cl⁻]", s.anion]];
  return (
    <>
      <p className="m-0 font-bold text-[#102A66]" aria-live="polite">{verdict ? TITRES[sit] : "Compare les quantités, puis contrôle."}</p>
      <div className="min-w-0 overflow-x-auto">
        <ResultatsTable titre="Quantités (mmol), réaction supposée totale" lignes={[
          { grandeur: "n titrée au départ", valeur: mmol(s.nTitre) },
          { grandeur: "n titrant apportée", valeur: mmol(s.nTitrant) },
          { grandeur: "n consommée (de chaque)", valeur: mmol(b.produit) },
          { grandeur: "n titrée restante", valeur: mmol(b.resteTitre) },
          { grandeur: "n titrant en excès", valeur: mmol(b.excesTitrant) },
          ...(verdict ? [{ grandeur: "réactif limitant", valeur: limitant }, { grandeur: "principales espèces dissoutes", valeur: ESPECES[e.config][sit] }] : []),
        ]} />
      </div>
      <div className="min-w-0 overflow-x-auto">
        <ResultatsTable titre="Concentrations à l'équilibre (mol/L)" lignes={[...concentrations.map(([nom, c]) => ({ grandeur: nom, valeur: c === 0 ? "0" : sciT(c, 2) })), { grandeur: "pH (modèle, 25 °C)", valeur: fr(s.pH) }]} />
      </div>
      <p className="m-0">Le bilan compte des quantités de matière ; les concentrations à l&apos;équilibre ne sont jamais exactement nulles pour une espèce faible consommée.</p>
    </>
  );
}

function Atelier({ e, set: maj, interactif, mode }: AtelierProps<E>) {
  // Tout changement de réglage annule le contrôle précédent.
  const set = (p: Partial<E>) => maj({ ...p, controle: false });
  const sys = SYSTEMES[e.config];
  const pas = (dv: number) => set({ v: arrondi(Math.min(100, Math.max(0, e.v + dv))) });
  return (
    <Grille>
      <Carte titre="Les réactifs">
        {mode === "defis" ? <p className="m-0 font-semibold">{NOMS[e.config]}</p> : <Selecteur etiquette="Dosage" valeur={e.config} options={CONFIGS.map((c) => ({ id: c, libelle: NOMS[c] }))} onChange={(config) => set({ config, v: 0 })} disabled={!interactif} />}
        <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$${sys.equation}$`} /></div>
        {mode === "defis" ? (
          <p className="m-0">Titrée : {e.vT} mL à {e.cm}·10⁻³ mol/L. Titrant : {e.ctm}·10⁻³ mol/L.</p>
        ) : (
          <>
            <CurseurNombre etiquette="Concentration titrée" valeur={e.cm} min={5} max={20} unite="·10⁻³ mol/L" onChange={(cm) => set({ cm })} disabled={!interactif} />
            <CurseurNombre etiquette="Volume initial" valeur={e.vT} min={5} max={25} unite="mL" onChange={(vT) => set({ vT })} disabled={!interactif} />
            <Selecteur etiquette="Concentration du titrant" valeur={String(e.ctm)} options={[5, 10, 20].map((c) => ({ id: String(c), libelle: `${c}·10⁻³ mol/L` }))} onChange={(c) => set({ ctm: Number(c) })} disabled={!interactif} />
          </>
        )}
        <CurseurNombre etiquette="Volume de titrant versé" valeur={e.v} min={0} max={100} pas={0.05} decimales={2} unite="mL" onChange={(v) => set({ v: arrondi(v) })} disabled={!interactif} />
        {interactif && (
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Ajuster le volume">
            {[-1, -0.05, 0.05, 1].map((dv) => <Btn key={dv} onClick={() => pas(dv)} label={`${dv > 0 ? "Ajouter" : "Retirer"} ${fr(Math.abs(dv), Math.abs(dv) < 1 ? 2 : 0)} mL`}>{dv > 0 ? "+" : "−"}{fr(Math.abs(dv), Math.abs(dv) < 1 ? 2 : 0)}</Btn>)}
          </div>
        )}
      </Carte>
      {mode !== "defis" && (
        <Carte titre="Le bilan">
          <Tableaux e={e} verdict={mode !== "guidee" || e.controle} />
          {mode === "guidee" && interactif && <Btn plein onClick={() => maj({ controle: true })}>Contrôler</Btn>}
        </Carte>
      )}
    </Grille>
  );
}

const P = (config: Configuration, cm: number, vT: number, ctm: number, v = 0): E => ({ config, cm, vT, ctm, v, controle: false });
const memes = (e: E, config: Configuration, cm: number, vT: number, ctm: number) => e.config === config && e.cm === cm && e.vT === vT && e.ctm === ctm;
const virg = (x: number, d = 2) => fr(x, d).replace(",", "{,}");
const obs = (e: E) => {
  const s = etat(dosageDe(e), e.v);
  return `Avec ${fr(e.v)} mL versés : n apportée = ${mmol(s.nTitrant)} mmol et n titrée au départ = ${mmol(s.nTitre)} mmol.`;
};

const def: ExperienceRab<E> = {
  num: 6,
  titre: "L'équivalence stœchiométrique",
  resume: "Suis les quantités de matière avant, pendant et après l'équivalence.",
  objectifs: [1, 4],
  hypotheses: ["Réaction de stœchiométrie 1 pour 1, considérée comme totale pour le bilan.", "Les concentrations à l'équilibre et le pH sont calculés à 25 °C, dilution comprise.", "L'équivalence se définit par les quantités de matière, pas par une valeur de pH."],
  defaut: P("faible-forte", 12, 15, 10),
  Atelier,
  etapes: [
    { question: "Que se passe-t-il quand on verse le titrant ?", equation: `$${SYSTEMES["faible-forte"].equation}$`, explication: "Chaque quantité de soude apportée consomme la même quantité d'acide éthanoïque.", conclusion: "Les coefficients 1 et 1 imposent cette égalité.", etat: { v: 0 } },
    { question: "Avant l'équivalence, qui manque ?", explication: "La soude versée est entièrement consommée. Il reste de l'acide : la soude est le réactif limitant.", relation: "$n(\\mathrm{acide\\ restant})=C_aV_a-C_bV_b$", conclusion: "L'acide est en excès.", etat: { v: 9 } },
    { question: "Qu'est-ce que l'équivalence ?", explication: "C'est l'instant où la quantité de titrant apportée est égale à la quantité d'espèce titrée initiale, dans les proportions de l'équation.", relation: "$C_aV_a=C_bV_{bE}$", conclusion: "Ici $V_{bE}=18{,}00$ mL.", etat: { v: 18 } },
    { question: "Après l'équivalence ?", explication: "Il n'y a plus d'acide à transformer : la soude supplémentaire reste en solution.", relation: "$n(\\mathrm{HO^-\\ en\\ excès})=C_bV_b-C_aV_a$", conclusion: "Le réactif limitant est maintenant l'acide.", etat: { v: 24 } },
    { question: "Synthèse : l'équivalence donne-t-elle toujours pH = 7 ?", explication: "Non. Avec l'acide éthanoïque, le milieu contient des ions éthanoate, base faible : il est basique à l'équivalence.", relation: "$n_{\\text{titrant apporté}}=n_{\\text{titré initial}}$", conclusion: "On reconnaît l'équivalence par le bilan, pas par le pH 7.", etat: { v: 18 } },
  ],
  guidees: [
    { id: "g6-1", titre: "Avant l'équivalence", situation: "15 mL d'acide éthanoïque à 12·10⁻³ mol/L, dosés par de la soude à 10·10⁻³ mol/L.", hypothese: "Que devient la soude que l'on verse au début ?", prediction: { question: "Au début du dosage, le réactif limitant est :", choix: ["la soude", "l'acide éthanoïque", "l'eau"], bonne: 0 }, depart: P("faible-forte", 12, 15, 10), manipulation: "Verse un volume strictement positif, qui laisse encore au moins 0,05 mmol d'acide.", manipulee: (e) => memes(e, "faible-forte", 12, 15, 10) && e.v > 0 && (180 - 10 * e.v) / 1000 >= 0.05 - 1e-9, solution: { v: 9 }, observation: obs, exploitation: { question: "Au même moment, le titrant en excès vaut :", choix: ["autant que l'acide", "zéro (bilan stœchiométrique)", "la moitié de l'acide"], bonne: 1, explication: "Avant l'équivalence, tout le titrant versé est consommé." }, conclusion: "Avant l'équivalence, le titrant est limitant." },
    { id: "g6-2", titre: "Trouver l'équivalence", situation: "12 mL d'acide chlorhydrique à 10·10⁻³ mol/L, dosés par de la soude à 10·10⁻³ mol/L.", hypothese: "Quel volume faut-il pour qu'aucun réactif ne reste en excès ?", prediction: { question: "À l'équivalence :", choix: ["le pH vaut toujours 7, quel que soit le dosage", "le volume versé est toujours 20 mL", "la quantité apportée égale la quantité initiale d'acide"], bonne: 2 }, depart: P("fort-fort", 10, 12, 10), manipulation: "Règle le volume versé pour que ni l'acide ni la soude ne soient en excès.", manipulee: (e) => memes(e, "fort-fort", 10, 12, 10) && Math.abs(e.v - 12) < 0.01, solution: { v: 12 }, observation: obs, exploitation: { question: "Les espèces dissoutes principales sont alors :", choix: ["Na⁺ et Cl⁻", "H₃O⁺ et Cl⁻", "Na⁺ et HO⁻"], bonne: 0, explication: "Il ne reste que les ions spectateurs (et l'eau)." }, conclusion: "Équivalence : les réactifs ont été mélangés dans les proportions de l'équation." },
    { id: "g6-3", titre: "Dépasser l'équivalence", situation: "10 mL d'ammoniac à 15·10⁻³ mol/L, dosés par de l'acide chlorhydrique à 10·10⁻³ mol/L.", hypothese: "Que devient l'acide versé quand il n'y a plus d'ammoniac ?", prediction: { question: "À 20 mL d'acide versé, il reste en excès :", choix: ["de l'ammoniac", "de l'acide (H₃O⁺)", "rien"], bonne: 1 }, depart: P("faible-fort", 15, 10, 10), manipulation: "Verse exactement 20,00 mL d'acide.", manipulee: (e) => memes(e, "faible-fort", 15, 10, 10) && Math.abs(e.v - 20) < 0.01, solution: { v: 20 }, observation: obs, exploitation: { question: "La quantité de H₃O⁺ en excès vaut, en mmol :", choix: ["0,200", "0,150", "0,050"], bonne: 2, explication: "0,200 mmol apportées moins 0,150 mmol consommées." }, conclusion: "Après l'équivalence, l'espèce titrée est limitante." },
    { id: "g6-4", titre: "Doubler la prise d'essai", situation: "On dose d'abord 10 mL d'acide chlorhydrique à 12·10⁻³ mol/L par de la soude à 10·10⁻³ mol/L.", hypothese: "Que devient le volume équivalent si l'on double la prise d'essai ?", prediction: { question: "Avec 20 mL d'acide, le volume équivalent :", choix: ["double", "ne change pas", "est divisé par 2"], bonne: 0 }, depart: P("fort-fort", 12, 10, 10, 12), manipulation: "Passe le volume initial à 20 mL, puis règle le volume versé à la nouvelle équivalence.", manipulee: (e) => memes(e, "fort-fort", 12, 20, 10) && Math.abs(e.v - 24) < 0.01, solution: { vT: 20, v: 24 }, observation: obs, exploitation: { question: "C'est parce que le volume équivalent est proportionnel :", choix: ["au volume de la burette", "à la quantité d'espèce titrée", "au pH final"], bonne: 1, explication: "Deux fois plus d'acide demande deux fois plus de soude." }, conclusion: "$V_E$ est proportionnel à la quantité d'espèce titrée initiale." },
  ],
  defis: [
    { id: "d6-1", niveau: "decouverte", tirer: (r) => { const n0 = surGrille(r, 0.1, 0.3, 0.01); const cas = choisir(r, ["moins", "plus", "egal"] as const); const n = arrondi(cas === "egal" ? n0 : cas === "moins" ? n0 - surGrille(r, 0.02, 0.08, 0.01) : n0 + surGrille(r, 0.02, 0.08, 0.01), 3); const bon = cas === "moins" ? "Le titrant" : cas === "plus" ? "L'espèce titrée" : "Aucun : c'est l'équivalence"; return { id: "d6-1", niveau: "decouverte", titre: "Le réactif limitant", consigne: "Quel est le réactif limitant ?", donnees: ["Réaction de coefficients 1 et 1.", `Espèce titrée au départ : ${fr(n0, 2)} mmol`, `Titrant apporté : ${fr(n, 2)} mmol`], saisie: "choix", choix: melanger(r, bon, ["Le titrant", "L'espèce titrée", "Aucun : c'est l'équivalence"].filter((x) => x !== bon)), indices: ["Compare les deux quantités.", "Le réactif limitant est celui qui s'épuise le premier."], correction: `${bon}.` }; } },
    { id: "d6-2", niveau: "decouverte", tirer: (r) => { const cm = surGrille(r, 6, 18, 1); const vT = surGrille(r, 8, 18, 1); const ctm = choisir(r, [10, 12, 15]); const ve = veDe(cm, vT, ctm); return { id: "d6-2", niveau: "decouverte", titre: "Calculer le volume équivalent", consigne: "Calcule le volume équivalent, en mL.", donnees: [`Prise d'essai : $${vT}$ mL à $${cm}\\cdot10^{-3}$ mol/L`, `Titrant : $${ctm}\\cdot10^{-3}$ mol/L`, "Réaction de coefficients 1 et 1."], saisie: "nombre", nombre: { attendu: ve, tolRel: 0.01, unite: "mL" }, indices: ["Écris l'égalité des quantités de matière à l'équivalence.", "La quantité est le produit d'une concentration par un volume."], correction: `$V_E=\\dfrac{C_aV_a}{C_b}=\\dfrac{${cm}\\times ${vT}}{${ctm}}\\approx ${virg(ve)}$ mL.` }; } },
    { id: "d6-3", niveau: "application", tirer: (r) => { const config = choisir(r, CONFIGS); const cm = surGrille(r, 6, 18, 1); const vT = surGrille(r, 8, 18, 1); const ctm = choisir(r, [10, 20]); const ve = arrondi(veDe(cm, vT, ctm)); return { id: "d6-3", niveau: "application", titre: "Atteindre l'équivalence", consigne: "Règle le volume versé à l'équivalence. Le bilan est caché : calcule-le toi-même.", donnees: [`Dosage : ${NOMS[config]}`, `Prise d'essai : ${vT} mL à ${cm}·10⁻³ mol/L`, `Titrant : ${ctm}·10⁻³ mol/L`], saisie: "etat", etat: { depart: P(config, cm, vT, ctm), cible: (e) => memes(e, config, cm, vT, ctm) && Math.abs(e.v - ve) < 0.03, solution: { v: ve }, consigneCommande: "Utilise le curseur et les boutons ±." }, indices: ["Quantités égales à l'équivalence, car les coefficients valent 1.", "Calcule la quantité de départ, puis le volume de titrant qui en apporte autant."], correction: `$V_E=\\dfrac{${cm}\\times ${vT}}{${ctm}}=${virg(ve)}$ mL.` }; } },
    { id: "d6-4", niveau: "application", tirer: (r) => { const cm = surGrille(r, 8, 15, 1); const vT = surGrille(r, 10, 16, 1); const ctm = 10; const ve = volumeEquivalent(dosage("fort-fort", cm / 1000, vT, ctm / 1000)); const v = arrondi(ve + surGrille(r, 3, 8, 0.5)); const n = (ctm * (v - ve)) / 1000; return { id: "d6-4", niveau: "application", titre: "Après l'équivalence", consigne: "Calcule la quantité d'ions hydroxyde en excès, en mmol.", donnees: [`Acide chlorhydrique : ${vT} mL à ${cm}·10⁻³ mol/L`, `Soude à ${ctm}·10⁻³ mol/L, ${fr(v, 2)} mL versés`], saisie: "nombre", nombre: { attendu: n, tolRel: 0.02, unite: "mmol" }, indices: ["Compare la quantité apportée à la quantité initiale d'acide.", "L'excès est la différence entre les deux."], correction: `$n_{\\text{excès}}=C_bV_b-C_aV_a=${virg((ctm * v) / 1000, 3)}-${virg((cm * vT) / 1000, 3)}=${virg(n, 3)}$ mmol.` }; } },
    { id: "d6-5", niveau: "raisonnement", tirer: (r) => { const vT = surGrille(r, 8, 20, 1); const ctm = choisir(r, [8, 10, 12, 15]); const ve = surGrille(r, 6, 22, 0.1); const c = (ctm * ve) / vT; return { id: "d6-5", niveau: "raisonnement", titre: "Retrouver la concentration", consigne: "Calcule la concentration de la solution titrée, en mmol/L.", donnees: [`Prise d'essai : ${vT} mL`, `Titrant : ${ctm}·10⁻³ mol/L`, `Volume équivalent mesuré : ${fr(ve, 1)} mL`, "Réaction de coefficients 1 et 1."], saisie: "nombre", nombre: { attendu: c, tolRel: 0.02, unite: "mmol/L" }, indices: ["À l'équivalence, les quantités sont égales.", "Calcule d'abord la quantité de titrant apportée."], correction: `$C_a=\\dfrac{C_bV_E}{V_a}=\\dfrac{${ctm}\\times ${virg(ve, 1)}}{${vT}}\\approx ${virg(c)}$ mmol/L.` }; } },
    { id: "d6-6", niveau: "raisonnement", tirer: (r) => { const config = choisir(r, CONFIGS); const cm = surGrille(r, 8, 15, 1); const bon = config === "fort-fort" ? "Neutre (pH égal à 7 à 25 °C)" : config === "faible-forte" ? "Basique (pH supérieur à 7)" : "Acide (pH inférieur à 7)"; return { id: "d6-6", niveau: "raisonnement", titre: "Le milieu à l'équivalence", consigne: "Quelle est la nature du milieu à l'équivalence ?", donnees: [`Dosage : ${NOMS[config]}`, `Solutions à environ ${cm}·10⁻³ mol/L, 25 °C`], saisie: "choix", choix: melanger(r, bon, ["Neutre (pH égal à 7 à 25 °C)", "Basique (pH supérieur à 7)", "Acide (pH inférieur à 7)"].filter((x) => x !== bon)), indices: ["Écris les espèces présentes à l'équivalence.", "Demande-toi si l'une d'elles est un acide ou une base dans l'eau."], correction: `Espèces principales : ${ESPECES[config].equivalence}. Le milieu est ${bon.toLowerCase()}.` }; } },
  ],
};
export default def;
