"use client";

/** Expérience 16 — Nivellement par l'eau : acides forts (atelier A) et bases fortes (atelier B). */
import { ACIDES_FORTS, BASES_FORTES } from "@/lib/couplesAcideBase/donnees";
import { acideFort, baseForte } from "@/lib/couplesAcideBase/moteur";
import { dec, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Alerte, BarresLog, Carte, CurseurNombre, Grille, ResultatsTable, Riche, Selecteur } from "../commun";
import { fr, melange, tx } from "./aide13-18";

type AcideId = (typeof ACIDES_FORTS)[number]["id"];
type BaseId = (typeof BASES_FORTES)[number]["id"];
interface E {
  atelier: "A" | "B";
  acide: AcideId;
  base: BaseId;
  /** log10 de la concentration apportée. */
  lc: number;
}
const trouveA = (id: AcideId) => ACIDES_FORTS.find((x) => x.id === id) ?? ACIDES_FORTS[0];
const trouveB = (id: BaseId) => BASES_FORTES.find((x) => x.id === id) ?? BASES_FORTES[0];
/** Concentration réellement étudiée : jamais au-delà de la limite de la base choisie. */
const conc = (e: E) => (e.atelier === "A" ? 10 ** e.lc : Math.min(10 ** e.lc, trouveB(e.base).cMax));
const solB = (id: BaseId, C: number) => {
  const b = trouveB(id);
  return baseForte(C, b.nOH, b.cMax);
};
const pHde = (e: E) => (e.atelier === "A" ? acideFort(conc(e)).pH : solB(e.base, conc(e)).pH);

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const A = e.atelier === "A";
  const C = conc(e);
  const a = trouveA(e.acide);
  const b = trouveB(e.base);
  const s = A ? acideFort(C) : solB(e.base, C);
  const equation = A
    ? `$${a.formule}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+${a.ion}$`
    : `$${b.formule}\\rightarrow ${b.ion}+${b.nOH === 2 ? "2\\," : ""}\\mathrm{OH^-}$`;
  const lignes = A
    ? ACIDES_FORTS.map((x) => ({ grandeur: `$${x.formule}$ : pH`, valeur: dec(acideFort(C).pH) }))
    : BASES_FORTES.map((x) => ({ grandeur: `$${x.formule}$ : pH`, valeur: C <= x.cMax * (1 + 1e-9) ? dec(solB(x.id, C).pH) : "non étudié (au-delà de la limite de solubilité retenue)" }));
  return (
    <Grille>
      <Carte titre="Réglages">
        <Selecteur etiquette="Atelier" valeur={e.atelier} options={[{ id: "A", libelle: "A : acides forts" }, { id: "B", libelle: "B : bases fortes" }]} onChange={(atelier) => set({ atelier })} disabled={!interactif} />
        {A ? (
          <Selecteur etiquette="Acide dissous" valeur={e.acide} options={ACIDES_FORTS.map((x) => ({ id: x.id, libelle: `${x.nom} (${x.id})` }))} onChange={(acide) => set({ acide })} disabled={!interactif} />
        ) : (
          <Selecteur etiquette="Base dissoute" valeur={e.base} options={BASES_FORTES.map((x) => ({ id: x.id, libelle: x.nom }))} onChange={(base) => set({ base, lc: Math.min(e.lc, Math.log10(trouveB(base).cMax)) })} disabled={!interactif} />
        )}
        <CurseurNombre etiquette="Concentration apportée C" valeur={Math.log10(C)} min={-6} max={A ? 0 : Math.log10(b.cMax)} pas={0.1} format={(v) => `${sciTxt(10 ** v)} mol/L`} onChange={(lc) => set({ lc })} disabled={!interactif} />
        {!A && b.id === "Ca(OH)2" && <Alerte>L&apos;hydroxyde de calcium est peu soluble : on se limite à 0,01 mol/L. Au-delà, une partie resterait à l&apos;état solide.</Alerte>}
        <div className="min-w-0 overflow-x-auto text-center"><Riche texte={equation} /></div>
      </Carte>
      <Carte titre="Solution obtenue">
        <BarresLog titre="Espèces dissoutes (mol/L)" items={[
          { nom: "H₃O⁺", valeur: s.h, texte: sciTxt(s.h), couleur: "#C2410C" },
          { nom: "OH⁻", valeur: s.oh, texte: sciTxt(s.oh), couleur: "#1D4ED8" },
          { nom: `${A ? a.ionTxt : b.ionTxt} (ion spectateur)`, valeur: C, texte: sciTxt(C), couleur: "#64748B" },
        ]} />
        <p className="m-0">L&apos;ion spectateur ne réagit pas avec l&apos;eau, mais il reste en solution.</p>
        <p className="m-0 font-semibold">pH = {fr(s.pH)}</p>
        <ResultatsTable titre={`Comparaison à C = ${sciTxt(C)} mol/L`} lignes={lignes} />
      </Carte>
    </Grille>
  );
}

const DEPART: E = { atelier: "A", acide: "HCl", base: "NaOH", lc: -2 };
const proche = (e: E, lc: number) => Math.abs(e.lc - lc) < 0.05;
const obsA = (e: E) => `${trouveA(e.acide).id} à $C=${texNb(conc(e))}$ mol/L : $[\\mathrm{H_3O^+}]=${texNb(acideFort(conc(e)).h)}$ mol/L, $[${trouveA(e.acide).ion}]=${texNb(conc(e))}$ mol/L, pH = ${dec(pHde(e))}.`;
const obsB = (e: E) => `${trouveB(e.base).nom} à $C=${texNb(conc(e))}$ mol/L : $[\\mathrm{OH^-}]=${texNb(solB(e.base, conc(e)).oh)}$ mol/L, $[${trouveB(e.base).ion}]=${texNb(conc(e))}$ mol/L, pH = ${dec(pHde(e))}.`;

const def: ExperienceCab<E> = {
  num: 16,
  titre: "Nivellement par l'eau",
  resume: "Compare des acides forts puis des bases fortes dans les mêmes conditions.",
  objectifs: [6, 12],
  hypotheses: [
    "Température de 25 °C, solutions diluées, autoprotolyse de l'eau prise en compte.",
    "Les acides forts comparés sont monoprotiques. L'hydroxyde de calcium est limité à 0,01 mol/L.",
  ],
  defaut: DEPART,
  Atelier,
  etapes: [
    { question: "Que fait un acide fort dans l'eau ?", equation: "$\\mathrm{HCl}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+\\mathrm{Cl^-}$", explication: "La transformation est totale : il ne reste pratiquement pas de molécules d'acide, seulement l'ion hydronium et l'ion chlorure.", relation: "$[\\mathrm{H_3O^+}]\\approx C$", conclusion: "Dans une solution d'acide fort, on trouve les ions formés, pas l'acide apporté.", etat: { atelier: "A", acide: "HCl" } },
    { question: "Un autre acide fort donne-t-il un autre pH ?", equation: "$\\mathrm{HNO_3}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+\\mathrm{NO_3^-}$", explication: "Seul l'ion spectateur change.", conclusion: "À concentration égale, même concentration en ions hydronium : l'eau nivelle leurs forces.", etat: { atelier: "A", acide: "HNO3" } },
    { question: "Pourquoi parle-t-on de nivellement ?", explication: "L'ion hydronium est l'acide le plus fort qui puisse exister en quantité notable dans l'eau : tout acide plus fort lui cède son proton.", conclusion: "Dans l'eau, on ne peut pas classer les acides forts entre eux.", etat: { atelier: "A", acide: "HI" } },
    { question: "Et pour les bases fortes ?", equation: "$\\mathrm{NaOH}\\rightarrow\\mathrm{Na^+}+\\mathrm{OH^-}$", explication: "L'ion hydroxyde est la base la plus forte qui puisse exister en quantité notable dans l'eau.", relation: "$[\\mathrm{H_3O^+}]=\\dfrac{K_e}{[\\mathrm{OH^-}]}$", conclusion: "NaOH et KOH de même concentration donnent le même pH.", etat: { atelier: "B", base: "NaOH" } },
    { question: "Pourquoi l'hydroxyde de calcium est-il particulier ?", equation: "$\\mathrm{Ca(OH)_2}\\rightarrow\\mathrm{Ca^{2+}}+2\\,\\mathrm{OH^-}$", explication: "Chaque unité dissoute libère deux ions hydroxyde, mais ce solide est peu soluble.", relation: "$[\\mathrm{OH^-}]\\approx2C$", conclusion: "La relation n'est utilisable que tant que tout le solide est dissous.", etat: { atelier: "B", base: "Ca(OH)2", lc: -3 } },
  ],
  guidees: [
    { id: "g16-1", titre: "Changer d'acide fort", situation: "Une solution d'acide chlorhydrique à 0,01 mol/L est remplacée par une solution d'acide nitrique de même concentration.", hypothese: "Le pH va-t-il changer ?", prediction: { question: "Le pH de la solution d'acide nitrique sera :", choix: ["plus petit", "identique", "plus grand"], bonne: 1 }, depart: DEPART, manipulation: "Choisis l'acide nitrique sans changer la concentration.", manipulee: (e) => e.atelier === "A" && e.acide === "HNO3" && proche(e, -2), observation: obsA, exploitation: { question: "Ce qui a changé dans la solution est :", choix: ["l'ion spectateur", "la concentration en ions hydronium", "la valeur de Ke"], bonne: 0, explication: "Cl⁻ est remplacé par NO₃⁻ ; les ions hydronium sont aussi concentrés." }, conclusion: "L'eau nivelle les acides forts." },
    { id: "g16-2", titre: "Diluer un acide fort", situation: "On dilue dix fois une solution d'acide bromhydrique à 0,1 mol/L.", hypothese: "Comment le pH évolue-t-il ?", prediction: { question: "Après la dilution, le pH :", choix: ["est divisé par 10", "ne change pas", "augmente d'une unité"], bonne: 2 }, depart: { ...DEPART, acide: "HBr", lc: -1 }, manipulation: "Règle la concentration sur 0,01 mol/L.", manipulee: (e) => e.atelier === "A" && proche(e, -2), observation: obsA, exploitation: { question: "La concentration en ions hydronium a été :", choix: ["divisée par 10", "divisée par 2", "conservée"], bonne: 0, explication: "Elle suit la concentration apportée, et le pH est un logarithme." }, conclusion: "Diviser par 10 la concentration d'un acide fort augmente le pH d'environ une unité." },
    { id: "g16-3", titre: "Deux ions hydroxyde", situation: "On compare la soude et l'eau de chaux à 0,001 mol/L.", hypothese: "Ces deux bases donnent-elles le même pH ?", prediction: { question: "Dans la solution d'hydroxyde de calcium, $[\\mathrm{OH^-}]$ est :", choix: ["la même", "double", "deux fois plus faible"], bonne: 1 }, depart: { ...DEPART, atelier: "B", lc: -3 }, manipulation: "Choisis l'hydroxyde de calcium sans changer la concentration.", manipulee: (e) => e.atelier === "B" && e.base === "Ca(OH)2" && proche(e, -3), observation: obsB, exploitation: { question: "Le pH est alors :", choix: ["un peu plus grand qu'avec la soude", "deux fois plus grand", "identique"], bonne: 0, explication: "Doubler [OH⁻] augmente le pH de log 2, soit environ 0,3." }, conclusion: "Il faut tenir compte du coefficient 2." },
    { id: "g16-4", titre: "Changer de cation", situation: "On remplace l'hydroxyde de sodium par l'hydroxyde de potassium à 0,01 mol/L.", hypothese: "Le cation a-t-il une influence sur le pH ?", prediction: { question: "Le pH avec KOH sera :", choix: ["plus grand", "plus petit", "identique"], bonne: 2 }, depart: { ...DEPART, atelier: "B" }, manipulation: "Choisis l'hydroxyde de potassium.", manipulee: (e) => e.atelier === "B" && e.base === "KOH" && proche(e, -2), observation: obsB, exploitation: { question: "L'ion potassium :", choix: ["disparaît", "reste en solution sans réagir", "donne un proton à l'eau"], bonne: 1, explication: "C'est un ion spectateur : présent mais sans rôle acido-basique." }, conclusion: "Les bases fortes sont nivelées à la force de l'ion hydroxyde." },
  ],
  defis: [
    { id: "d16-1", niveau: "decouverte", tirer: (r) => { const a = choisir(r, ACIDES_FORTS); return { id: "d16-1", niveau: "decouverte", titre: "Recenser les ions", consigne: `Quel ion spectateur contient une solution d'${a.nom} ?`, donnees: [`Soluté : $${a.formule}$ (acide fort)`], saisie: "choix", choix: melange(r, `$${a.ion}$`, ["$\\mathrm{H_3O^+}$", "$\\mathrm{OH^-}$"]), indices: ["Écris l'équation de la réaction avec l'eau.", "L'ion spectateur est ce qui reste de l'acide après le départ du proton."], correction: `$${a.formule}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+${a.ion}$.` }; } },
    { id: "d16-2", niveau: "decouverte", tirer: (r) => { const a = choisir(r, ACIDES_FORTS); const n = entier(r, 1, 4); return { id: "d16-2", niveau: "decouverte", titre: "pH d'un acide fort", consigne: "Calcule le pH (une décimale).", donnees: [`Solution d'${a.nom}, $C=10^{-${n}}$ mol/L, 25 °C`], saisie: "nombre", nombre: { attendu: n, tolAbs: 0.02 }, indices: ["La réaction avec l'eau est totale.", "La concentration en ions hydronium est égale à C ; utilise pH = −log[H₃O⁺]."], correction: `$[\\mathrm{H_3O^+}]=C=10^{-${n}}$ mol/L, donc $\\mathrm{pH}=${n}{,}0$.` }; } },
    { id: "d16-3", niveau: "application", tirer: (r) => { const C = entier(r, 2, 9) * 1e-3; return { id: "d16-3", niveau: "application", titre: "Coefficient 2", consigne: "Calcule la concentration en ions hydroxyde (mol/L).", donnees: [`Hydroxyde de calcium entièrement dissous, $C=${texNb(C)}$ mol/L`], saisie: "nombre", nombre: { attendu: 2 * C, tolRel: 0.02, unite: "mol/L" }, indices: ["Écris l'équation de dissolution.", "Regarde le nombre d'ions hydroxyde libérés par unité."], correction: `$[\\mathrm{OH^-}]=2C=${texNb(2 * C)}$ mol/L.` }; } },
    { id: "d16-4", niveau: "application", tirer: (r) => { const b = BASES_FORTES[entier(r, 0, 1)]; const C = entier(r, 2, 9) * 10 ** -entier(r, 2, 4); const res = 14 + Math.log10(C); return { id: "d16-4", niveau: "application", titre: "pH d'une base forte", consigne: "Calcule le pH (deux décimales).", donnees: [`Solution d'${b.nom}, $C=${texNb(C)}$ mol/L`, "$K_e=10^{-14}$ à 25 °C"], saisie: "nombre", nombre: { attendu: res, tolAbs: 0.03 }, indices: ["Détermine d'abord la concentration en ions hydroxyde.", "Passe à [H₃O⁺] avec Ke, puis au pH."], correction: `$[\\mathrm{H_3O^+}]=10^{-14}/${texNb(C)}$, d'où $\\mathrm{pH}\\approx${tx(res)}$.` }; } },
    { id: "d16-5", niveau: "raisonnement", tirer: (r) => { const C = entier(r, 1, 5) * 1e-3; return { id: "d16-5", niveau: "raisonnement", titre: "Même pH, autre base", consigne: "Quelle concentration de soude donne le même pH que cette eau de chaux ? (mol/L)", donnees: [`Hydroxyde de calcium entièrement dissous, $C=${texNb(C)}$ mol/L, 25 °C`], saisie: "nombre", nombre: { attendu: 2 * C, tolRel: 0.02, unite: "mol/L" }, indices: ["Même pH signifie même concentration d'un certain ion.", "Compare le nombre d'ions hydroxyde fournis par chacune des deux bases."], correction: `Il faut la même $[\\mathrm{OH^-}]=2C$, donc $C(\\mathrm{NaOH})=${texNb(2 * C)}$ mol/L.` }; } },
    { id: "d16-6", niveau: "raisonnement", tirer: (r) => { const lc = choisir(r, [-4, -3.5, -3, -2.5]); const pH = 14 + Math.log10(2 * 10 ** lc); return { id: "d16-6", niveau: "raisonnement", titre: "Préparer un pH avec l'eau de chaux", consigne: `Avec l'hydroxyde de calcium, obtiens un pH de ${fr(pH)} à 0,02 près.`, donnees: ["Atelier B, 25 °C, $K_e=10^{-14}$", "Hydroxyde de calcium entièrement dissous jusqu'à $0{,}01$ mol/L"], saisie: "etat", etat: { depart: DEPART, cible: (e) => e.atelier === "B" && e.base === "Ca(OH)2" && Math.abs(pHde(e) - pH) <= 0.02, consigneCommande: "Choisis l'atelier, la base, puis la concentration." }, indices: ["Du pH, remonte à la concentration en ions hydroxyde.", "La concentration apportée en hydroxyde de calcium est la moitié de [OH⁻]."], correction: `$[\\mathrm{OH^-}]=10^{${tx(pH)}-14}$, puis $C=[\\mathrm{OH^-}]/2\\approx${texNb(10 ** lc)}$ mol/L.` }; } },
  ],
};
export default def;
