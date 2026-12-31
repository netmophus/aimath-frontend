"use client";

/** Expérience 6 — Équilibre et réversibilité : évolution schématique, puis effet d'un peu d'acide fort. */
import { useState } from "react";

import { KE, couple } from "@/lib/couplesAcideBase/donnees";
import { dec, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Grille, Populations, ResultatsTable, Riche, useAnimation } from "../commun";
import { defiChoix, defiEtat, defiNombre } from "./aide01-06";

const PKA = couple("ethanoique").pKa;
const C0 = 0.1;

/**
 * Ajout d'acide chlorhydrique (ca mol/L, volume inchangé) à une solution à C0 = 0,10 mol/L d'éthanoate de sodium
 * (ethanoate = true) ou de chlorure de sodium. Électroneutralité + matière, résolue par dichotomie sur log[H3O+].
 */
function ajoutAcide(ethanoate: boolean, ca: number) {
  const Ka = 10 ** -PKA;
  const bilan = (h: number) => h - KE / h - ca + (ethanoate ? C0 - (C0 * Ka) / (Ka + h) : 0);
  let a = -15;
  let b = 1;
  for (let k = 0; k < 100; k++) {
    const m = (a + b) / 2;
    if (bilan(10 ** m) > 0) b = m;
    else a = m;
  }
  const h = 10 ** ((a + b) / 2);
  const A = ethanoate ? (C0 * Ka) / (Ka + h) : 0;
  return { h, pH: -Math.log10(h), A, AH: ethanoate ? C0 - A : 0, Na: C0, Cl: ca + (ethanoate ? 0 : C0) };
}

interface E { partie: "A" | "B"; depuis: "reactifs" | "produits"; t: number; vit: number; ca: number }
/** Modèle qualitatif : fraction x de produits, état final 0,35 (exagéré pour la lisibilité). */
const XE = 0.35;
const xDe = (e: E, t: number) => XE + ((e.depuis === "reactifs" ? 0 : 1) - XE) * Math.exp(-t / 1.8);

function Courbes({ e, titre, series }: { e: E; titre: string; series: Array<{ nom: string; couleur: string; tirets?: string; y: (x: number) => number }> }) {
  const pts = (y: (x: number) => number) => Array.from({ length: 41 }, (_, k) => (k / 40) * 10).filter((t) => t <= e.t + 1e-9).concat(e.t).map((t) => `${20 + t * 29},${90 - 75 * y(xDe(e, t))}`).join(" ");
  return (
    <figure className="!m-0 min-w-0">
      <figcaption className="text-sm font-bold text-[#102A66]">{titre}</figcaption>
      <svg viewBox="0 0 320 108" role="img" aria-label={`${titre} : ${series.map((s) => s.nom).join(" et ")} en fonction du temps (qualitatif)`} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
        <path d="M20 8 V90 H312" fill="none" stroke="#102A66" />
        <text x="312" y="104" textAnchor="end" fontSize="10" fill="#475569">temps (échelle arbitraire)</text>
        {series.map((s) => <polyline key={s.nom} points={pts(s.y)} fill="none" stroke={s.couleur} strokeWidth="2.5" strokeDasharray={s.tirets} />)}
      </svg>
      <ul className="!m-0 flex !list-none flex-wrap gap-x-3 !p-0 text-sm">
        {series.map((s) => <li key={s.nom} className="!mb-0" style={{ color: s.couleur }}>{s.tirets ? "- - " : "— "}{s.nom}</li>)}
      </ul>
    </figure>
  );
}

function PartieA({ e, set, interactif, reduit }: AtelierProps<E>) {
  const [joue, setJoue] = useState(false);
  const actif = joue && interactif && !reduit && e.t < 10;
  useAnimation(actif, (dt) => set({ t: Math.min(10, e.t + (dt / 1000) * e.vit) }));
  const x = xDe(e, e.t);
  return (
    <Grille>
      <Carte titre="Commandes">
        <p className="m-0"><Riche texte="$\mathrm{CH_3COOH + H_2O}$ $\rightleftharpoons$ $\mathrm{CH_3COO^- + H_3O^+}$" /></p>
        <div className="flex flex-wrap gap-2">
          <Btn pressed={e.depuis === "reactifs"} onClick={() => { setJoue(false); set({ depuis: "reactifs", t: 0 }); }} disabled={!interactif}>Partir des réactifs</Btn>
          <Btn pressed={e.depuis === "produits"} onClick={() => { setJoue(false); set({ depuis: "produits", t: 0 }); }} disabled={!interactif}>Partir des produits</Btn>
        </div>
        <div className="flex flex-wrap gap-2">
          {reduit
            ? <Btn plein onClick={() => set({ t: Math.min(10, e.t + 1) })} disabled={!interactif || e.t >= 10}>Avancer d&apos;un pas</Btn>
            : <Btn plein onClick={() => setJoue((v) => !v)} disabled={!interactif || e.t >= 10}>{actif ? "Pause" : "Lecture"}</Btn>}
          <Btn onClick={() => { setJoue(false); set({ t: 0 }); }} disabled={!interactif}>Recommencer</Btn>
        </div>
        {!reduit && <CurseurNombre etiquette="Vitesse de l'animation" valeur={e.vit} min={0.5} max={3} pas={0.5} decimales={1} onChange={(vit) => set({ vit })} disabled={!interactif} />}
        <p className="m-0 text-fh-ardoise/80">La vitesse de l&apos;animation n&apos;est pas une constante cinétique mesurée. Les proportions sont exagérées : en réalité, très peu de molécules d&apos;acide sont ionisées.</p>
        <Populations titre="Espèces du couple" especes={[
          { nom: "CH₃COOH", valeur: 1 - x, couleur: "#C2410C", forme: "rond" },
          { nom: "CH₃COO⁻", valeur: x, couleur: "#1D4ED8", forme: "carre" },
        ]} />
        <p role="status" className="m-0 font-semibold">{e.t >= 8 ? "Équilibre atteint : les deux réactions continuent à la même vitesse." : "Le système évolue vers l'équilibre."}</p>
      </Carte>
      <Carte titre="Évolution qualitative">
        <Courbes e={e} titre="Concentrations" series={[
          { nom: "acide", couleur: "#C2410C", y: (v) => 1 - v },
          { nom: "base conjuguée", couleur: "#1D4ED8", tirets: "6 4", y: (v) => v },
        ]} />
        <Courbes e={e} titre="Vitesses des deux transformations" series={[
          { nom: "sens direct", couleur: "#0F766E", y: (v) => XE * (1 - v) },
          { nom: "sens inverse", couleur: "#7C3AED", tirets: "6 4", y: (v) => (1 - XE) * v },
        ]} />
      </Carte>
    </Grille>
  );
}

function PartieB({ e, set, interactif }: AtelierProps<E>) {
  const bac = (ethanoate: boolean) => {
    const s = ajoutAcide(ethanoate, e.ca);
    return (
      <Carte titre={ethanoate ? "Éthanoate de sodium, 0,10 mol/L" : "Chlorure de sodium, 0,10 mol/L"}>
        <p className="m-0"><Riche texte={ethanoate ? "$\\mathrm{CH_3COO^- + H_3O^+}$ $\\rightarrow$ $\\mathrm{CH_3COOH + H_2O}$" : "Les ions $\\mathrm{Cl^-}$ et $\\mathrm{Na^+}$ ne captent pas le proton : $\\mathrm{H_3O^+}$ reste."} /></p>
        <ResultatsTable lignes={[
          { grandeur: "pH avant ajout", valeur: dec(ajoutAcide(ethanoate, 0).pH) },
          { grandeur: "pH après ajout", valeur: dec(s.pH) },
          { grandeur: "$[\\mathrm{H_3O^+}]$ (mol/L)", valeur: sci(s.h) },
          ...(ethanoate ? [{ grandeur: "$[\\mathrm{CH_3COO^-}]$", valeur: sci(s.A, 3) }, { grandeur: "$[\\mathrm{CH_3COOH}]$", valeur: sci(s.AH, 3) }] : []),
          { grandeur: "$[\\mathrm{Na^+}]$", valeur: sci(s.Na, 3) },
          { grandeur: "$[\\mathrm{Cl^-}]$", valeur: sci(s.Cl, 3) },
        ]} />
        <Populations titre="Espèces dissoutes principales" especes={[
          ...(ethanoate ? [{ nom: "CH₃COO⁻", valeur: s.A, couleur: "#1D4ED8", forme: "carre" as const }, { nom: "CH₃COOH", valeur: s.AH, couleur: "#C2410C", forme: "rond" as const }] : []),
          { nom: "Na⁺", valeur: s.Na, couleur: "#7C3AED", forme: "losange" },
          { nom: "Cl⁻", valeur: s.Cl, couleur: "#0F766E", forme: "triangle" },
          { nom: "H₃O⁺", valeur: s.h, couleur: "#DC2626" },
        ]} />
      </Carte>
    );
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Carte titre="Ajouter la même petite quantité d'acide chlorhydrique">
        <CurseurNombre etiquette="Acide fort apporté (mol/L)" valeur={e.ca} min={0} max={0.01} pas={0.001} format={(v) => (v === 0 ? "aucun ajout" : sciTxt(v))} onChange={(ca) => set({ ca: Math.round(ca * 1000) / 1000 })} disabled={!interactif} />
        <p className="m-0 text-fh-ardoise/80">Le volume est supposé inchangé.</p>
      </Carte>
      <Grille>{bac(true)}{bac(false)}</Grille>
    </div>
  );
}

function Atelier(p: AtelierProps<E>) {
  const { e, set, interactif } = p;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir la partie">
        <Btn pressed={e.partie === "A"} onClick={() => set({ partie: "A" })} disabled={!interactif}>A. Deux sens</Btn>
        <Btn pressed={e.partie === "B"} onClick={() => set({ partie: "B" })} disabled={!interactif}>B. Ajout d&apos;acide</Btn>
      </div>
      {e.partie === "A" ? <PartieA {...p} /> : <PartieB {...p} />}
    </div>
  );
}

const BASE: E = { partie: "A", depuis: "reactifs", t: 0, vit: 1, ca: 0 };
const vA = (e: E) => e.partie === "A" && e.depuis === "reactifs" && e.t >= 8;

const def: ExperienceCab<E> = {
  num: 6,
  titre: "Équilibre et réversibilité",
  resume: "Deux réactions opposées simultanées.",
  objectifs: [1],
  hypotheses: ["La partie B illustre la réversibilité : ce n\'est ni un dosage ni l\'étude des solutions tampons.", "Partie A : modèle qualitatif, proportions exagérées, temps arbitraire.", "Partie B : 25 °C, volume inchangé ; concentrations calculées par les bilans de matière et de charge."],
  avertissement: "Représentation schématique : la vitesse de l'animation n'est pas une vitesse réelle.",
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Que se passe-t-il au début ?", explication: "Au tout début, il y a surtout des réactifs : le sens direct est rapide, le sens inverse est encore très lent.", equation: "$\\mathrm{CH_3COOH + H_2O}$ $\\rightleftharpoons$ $\\mathrm{CH_3COO^- + H_3O^+}$", conclusion: "Les produits commencent à se former.", etat: { partie: "A", t: 0.3 } },
    { question: "Et ensuite ?", explication: "Le sens direct ralentit et le sens inverse s'accélère.", conclusion: "Les deux transformations ont lieu en même temps.", etat: { partie: "A", t: 2 } },
    { question: "Qu'est-ce que l'équilibre ?", explication: "Les deux vitesses sont égales : les concentrations ne varient plus.", relation: "$v_{\\text{direct}}=v_{\\text{inverse}}$", conclusion: "La réaction est limitée et l'équilibre est dynamique.", etat: { partie: "A", t: 10 } },
    { question: "Peut-on partir des produits ?", explication: "Le sens inverse domine d'abord, puis le même état d'équilibre est atteint.", conclusion: "La réaction est réversible.", etat: { partie: "A", depuis: "produits", t: 10 } },
    { question: "Que fait la base conjuguée face à un peu d'acide fort ?", explication: "L'ion éthanoate capte presque tous les ions hydronium ajoutés ; l'ion chlorure ne le fait pas.", equation: "$\\mathrm{CH_3COO^- + H_3O^+}$ $\\rightarrow$ $\\mathrm{CH_3COOH + H_2O}$", conclusion: "Le pH baisse beaucoup moins qu'avec le chlorure de sodium.", etat: { partie: "B", ca: 0.005 } },
  ],
  guidees: [
    { id: "g06-1", titre: "Vers l'équilibre", situation: "De l'acide éthanoïque vient d'être mis dans l'eau.", hypothese: "La réaction transformera-t-elle tout l'acide ?", prediction: { question: "Au bout d'un temps long :", choix: ["il ne reste plus d'acide", "il reste de l'acide et de la base conjuguée", "rien ne s'est passé"], bonne: 1 }, depart: BASE, manipulation: "Lance la lecture (ou avance pas à pas) jusqu'à l'équilibre.", manipulee: vA, observation: () => "Les concentrations deviennent constantes alors que les deux formes sont présentes.", exploitation: { question: "À l'équilibre, les réactions :", choix: ["se sont arrêtées", "n'ont lieu que dans un sens", "continuent à la même vitesse"], bonne: 2, explication: "L'équilibre est dynamique." }, conclusion: "La transformation est limitée." },
    { id: "g06-2", titre: "Partir des produits", situation: "On met en présence les ions éthanoate et hydronium.", hypothese: "Le système peut-il revenir vers l'acide ?", prediction: { question: "En partant des produits, à l'équilibre on trouve :", choix: ["la même composition qu'en partant des réactifs", "uniquement les produits", "uniquement les réactifs"], bonne: 0 }, depart: BASE, manipulation: "Choisis « Partir des produits », puis avance jusqu'à l'équilibre.", manipulee: (e) => e.partie === "A" && e.depuis === "produits" && e.t >= 8, observation: () => "Des molécules d'acide se forment jusqu'à la même composition d'équilibre (quantités de départ équivalentes).", exploitation: { question: "Cela montre que la réaction est :", choix: ["totale", "réversible", "impossible"], bonne: 1, explication: "Elle peut se faire dans les deux sens." }, conclusion: "La double flèche traduit la réversibilité." },
    { id: "g06-3", titre: "Un peu d'acide fort", situation: "Deux solutions : éthanoate de sodium et chlorure de sodium, à 0,10 mol/L.", hypothese: "Le pH baisse-t-il autant dans les deux ?", prediction: { question: "Après le même ajout d'acide fort, le pH le plus bas sera :", choix: ["avec l'éthanoate", "égal dans les deux", "avec le chlorure de sodium"], bonne: 2 }, depart: { ...BASE, partie: "B" }, manipulation: "Règle l'ajout d'acide sur 0,005 mol/L.", manipulee: (e) => e.partie === "B" && Math.abs(e.ca - 0.005) < 1e-6, observation: (e) => `pH ${dec(ajoutAcide(true, e.ca).pH)} avec l'éthanoate, pH ${dec(ajoutAcide(false, e.ca).pH)} avec le chlorure de sodium.`, exploitation: { question: "Les ions hydronium ajoutés à l'éthanoate :", choix: ["ont presque tous formé de l'acide éthanoïque", "sont restés en solution", "ont disparu sans réaction"], bonne: 0, explication: "Le transfert vers la base conjuguée est très avancé." }, conclusion: "Une base conjuguée d'acide faible capte les protons." },
    { id: "g06-4", titre: "Suivre la matière", situation: "On reste dans la solution d'éthanoate et on augmente l'ajout.", hypothese: "Que devient la quantité totale « éthanoïque + éthanoate » ?", prediction: { question: "La somme des concentrations des deux formes :", choix: ["augmente", "reste égale à 0,10 mol/L", "diminue"], bonne: 1 }, depart: { ...BASE, partie: "B" }, manipulation: "Règle l'ajout sur 0,010 mol/L.", manipulee: (e) => e.partie === "B" && Math.abs(e.ca - 0.01) < 1e-6, observation: (e) => { const s = ajoutAcide(true, e.ca); return `$[\\mathrm{CH_3COO^-}]=${texNb(s.A)}$ et $[\\mathrm{CH_3COOH}]=${texNb(s.AH)}$ mol/L ; somme : 0,10 mol/L.`; }, exploitation: { question: "Les ions $\\mathrm{Na^+}$ :", choix: ["ont réagi avec l'acide", "ont diminué de moitié", "n'ont pas changé"], bonne: 2, explication: "Ce sont des ions spectateurs." }, conclusion: "La matière du couple se conserve." },
  ],
  defis: [
    defiChoix("d06-1", "decouverte", () => ({ titre: "Sens de la double flèche", consigne: "Que signifie $\\rightleftharpoons$ ?", donnees: ["$\\mathrm{CH_3COOH + H_2O}$ $\\rightleftharpoons$ $\\mathrm{CH_3COO^- + H_3O^+}$"], options: ["Les deux sens ont lieu et la transformation est limitée", "La transformation est totale", "Les deux sens ont lieu l'un après l'autre, en alternance"], indices: ["Reste-t-il des réactifs à la fin ?", "Les deux réactions sont simultanées."], correction: "La double flèche indique une transformation limitée : les deux sens se produisent en même temps." })),
    defiEtat<E>("d06-2", "decouverte", (r) => {
      const depuis = choisir(r, ["reactifs", "produits"] as const);
      return { titre: "Atteindre l'équilibre", consigne: `Amène le système à l'équilibre en partant des ${depuis === "reactifs" ? "réactifs" : "produits"}.`, donnees: ["Partie A de la simulation."], depart: { ...BASE, partie: "B" }, cible: (e) => e.partie === "A" && e.depuis === depuis && e.t >= 8, commande: "Choisis la partie, le point de départ, puis lance la lecture ou avance pas à pas.", indices: ["Commence par la partie A.", "Attends que les courbes deviennent horizontales."], correction: "À l'équilibre, les courbes sont horizontales et les vitesses des deux sens sont égales." };
    }),
    defiNombre("d06-3", "application", (r) => {
      const ca = choisir(r, [0.002, 0.004, 0.006, 0.008]);
      return { titre: "Acide éthanoïque formé", consigne: "Calcule la concentration d'acide éthanoïque formé, en mmol/L (un chiffre après la virgule suffit).", donnees: [`Solution d'éthanoate de sodium à $0{,}10$ mol/L ; on apporte $${texNb(ca)}$ mol/L d'acide fort (volume inchangé).`, "La réaction avec l'éthanoate est pratiquement totale."], attendu: ca * 1000, tolAbs: 0.1, unite: "mmol/L", indices: ["Que deviennent les ions hydronium apportés ?", "Une mole d'ions hydronium donne une mole d'acide."], correction: `$[\\mathrm{CH_3COOH}]\\approx${texNb(ca)}$ mol/L, soit ${ca * 1000} mmol/L.` };
    }),
    defiNombre("d06-4", "application", (r) => {
      const ca = choisir(r, [0.001, 0.002, 0.005, 0.01]);
      return { titre: "pH avec le chlorure de sodium", consigne: "Calcule le pH après l'ajout (une décimale).", donnees: [`Solution de chlorure de sodium à $0{,}10$ mol/L ; on apporte $${texNb(ca)}$ mol/L d'acide fort (volume inchangé).`], attendu: ajoutAcide(false, ca).pH, tolAbs: 0.05, indices: ["Les ions du sel ne réagissent pas.", "$[\\mathrm{H_3O^+}]$ est égale à la concentration apportée."], correction: `$\\mathrm{pH}=-\\log(${texNb(ca)})\\approx${texNb(ajoutAcide(false, ca).pH)}$.` };
    }),
    defiChoix("d06-5", "raisonnement", (r) => {
      const ca = choisir(r, [0.003, 0.006, 0.009]);
      return { titre: "Expliquer l'écart", consigne: "Pourquoi le pH baisse-t-il moins avec l'éthanoate de sodium ?", donnees: [`Même ajout de $${texNb(ca)}$ mol/L d'acide fort aux deux solutions à $0{,}10$ mol/L.`], options: ["L'ion éthanoate capte la plus grande partie des protons apportés", "L'ion sodium capte les protons", "L'acide fort devient faible dans cette solution"], indices: ["Cherche une base parmi les espèces présentes.", "L'ion sodium est spectateur dans les deux cas."], correction: "L'ion éthanoate, base conjuguée d'un acide faible, forme $\\mathrm{CH_3COOH}$ ; les ions hydronium restent très peu nombreux." };
    }),
    defiNombre("d06-6", "raisonnement", (r) => {
      const ca = choisir(r, [0.002, 0.005, 0.008]);
      const s = ajoutAcide(true, ca);
      return { titre: "Bilan de charge", consigne: "Calcule [CH₃COO⁻] en mol/L avec trois chiffres significatifs.", donnees: [`$[\\mathrm{Na^+}]=0{,}100$ mol/L et $[\\mathrm{Cl^-}]=${texNb(ca)}$ mol/L.`, "$[\\mathrm{H_3O^+}]$ et $[\\mathrm{OH^-}]$ sont négligeables devant ces valeurs."], attendu: s.A, tolRel: 0.005, unite: "mol/L", indices: ["La solution est électriquement neutre.", "Charges positives et négatives ont la même concentration totale."], correction: `$[\\mathrm{Na^+}]=[\\mathrm{Cl^-}]+[\\mathrm{CH_3COO^-}]$, donc $[\\mathrm{CH_3COO^-}]\\approx${texNb(s.A, 3)}$ mol/L.` };
    }),
  ],
};
export default def;
