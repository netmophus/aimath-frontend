"use client";

/** Expérience 7 : concentration initiale C et concentrations effectives des ions (dissolution complète). */
import type { ActiviteGuidee, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { bilanCharges, concentrationsEffectives } from "@/lib/solutionsChimie/chimie";
import { COMPOSES, COMPOSES_IDS, IONS, type ComposeId, type IonId } from "@/lib/solutionsChimie/donnees";
import { choisir, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { Avertissement, Btn, CurseurNombre, IonSvg, LegendeIons, Riche, STYLE_IONS } from "../commun";
import { NombreLie, melanger, sig, texDec, texNb } from "./06/outils";

export interface E7 {
  ids: ComposeId[];
  c: number;
}

const ordre = (ids: readonly ComposeId[]) => COMPOSES_IDS.filter((i) => ids.includes(i));
const SEUIL_MODELE = 1;

/** Concentrations effectives et bilan de charges pour un composé. */
export function ligne7(id: ComposeId, c: number) {
  const [cat, an] = concentrationsEffectives(id, c);
  const b = bilanCharges({ [cat.ion]: cat.valeur, [an.ion]: an.valeur } as Partial<Record<IonId, number>>);
  return { cat, an, total: cat.valeur + an.valeur, equilibre: b.equilibre, positives: b.positives, negatives: b.negatives };
}
const AXES = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
const axeDe = (max: number) => AXES.find((a) => a >= max - 1e-12) ?? 20;

function Scene({ e }: { e: E7; set: (p: Partial<E7>) => void; mode: string; reduit: boolean }) {
  const ids = e.ids.length ? ordre(e.ids) : (["NaCl"] as ComposeId[]);
  const lignes = ids.map((id) => ({ id, ...ligne7(id, e.c) }));
  const axe = axeDe(Math.max(...lignes.map((l) => Math.max(l.cat.valeur, l.an.valeur))));
  const H = 56 + 104 * lignes.length;
  const X0 = 84, LONG = 330;
  const xC = X0 + (LONG * e.c) / axe;
  const resume = lignes.map((l) => `${COMPOSES[l.id].texte} : ${IONS[l.cat.ion].texte} ${sig(l.cat.valeur, 3)}, ${IONS[l.an.ion].texte} ${sig(l.an.valeur, 3)} mol par litre`).join(" ; ");
  return (
    <svg viewBox={`0 0 600 ${H}`} width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12, maxWidth: "100%" }}>
      <title>Concentrations effectives des ions pour plusieurs composés</title>
      <desc>{`Concentration initiale C = ${sig(e.c, 3)} mol par litre. ${resume}.`}</desc>
      <text x={300} y={30} textAnchor="middle" fontSize={21} fill="#102A66">{`Barre pleine = ${sig(axe, 2)} mol·L⁻¹ ; pointillé = C = ${sig(e.c, 3)}`}</text>
      {lignes.map((l, k) => {
        const y0 = 48 + k * 104;
        const c = COMPOSES[l.id];
        const bar = (valeur: number, y: number, ion: IonId, nu: number) => {
          const w = Math.max(3, (LONG * valeur) / axe);
          return (
            <g>
              <text x={X0 - 8} y={y + 20} textAnchor="end" fontSize={22} fontWeight={700} fill="#102A66">{IONS[ion].texte}</text>
              <rect x={X0} y={y} width={w} height={26} rx={4} fill={STYLE_IONS[ion].fill} />
              <text x={X0 + w + 8} y={y + 21} fontSize={22} fill="#102A66">{`${sig(valeur, 3)} (${nu > 1 ? nu : ""}C)`}</text>
            </g>
          );
        };
        const icones: Array<[IonId, number]> = [];
        for (let i = 0; i < c.cation.nu; i++) icones.push([c.cation.ion, i]);
        for (let i = 0; i < c.anion.nu; i++) icones.push([c.anion.ion, i]);
        return (
          <g key={l.id}>
            <line x1={8} x2={592} y1={y0 - 6} y2={y0 - 6} stroke="#BFDBFE" strokeWidth={1.5} />
            <text x={10} y={y0 + 22} fontSize={24} fontWeight={800} fill="#102A66">{c.texte}</text>
            <text x={200} y={y0 + 22} fontSize={20} fill="#334155">1 unité →</text>
            {icones.map(([ion], i) => <IonSvg key={i} ion={ion} x={300 + i * 30} y={y0 + 15} echelle={0.95} />)}
            {bar(l.cat.valeur, y0 + 34, l.cat.ion, l.cat.nu)}
            {bar(l.an.valeur, y0 + 66, l.an.ion, l.an.nu)}
            <line x1={xC} x2={xC} y1={y0 + 30} y2={y0 + 96} stroke="#0F172A" strokeWidth={2} strokeDasharray="5 4" />
          </g>
        );
      })}
    </svg>
  );
}

function Controles({ e, set, interactif }: { e: E7; set: (p: Partial<E7>) => void; interactif: boolean; mode: string }) {
  const ids = e.ids.length ? ordre(e.ids) : (["NaCl"] as ComposeId[]);
  const basculer = (id: ComposeId) => {
    const dedans = ids.includes(id);
    if (dedans && ids.length === 1) return;
    set({ ids: ordre(dedans ? ids.filter((x) => x !== id) : [...ids, id]) });
  };
  const ionsLegende = Array.from(new Set(ids.flatMap((id) => [COMPOSES[id].cation.ion, COMPOSES[id].anion.ion])));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Composés ioniques à comparer" className="flex flex-wrap gap-2">
        {COMPOSES_IDS.map((id) => (
          <Btn key={id} pressed={ids.includes(id)} plein={ids.includes(id)} disabled={!interactif} onClick={() => basculer(id)} label={`${COMPOSES[id].nom}, ${ids.includes(id) ? "sélectionné" : "non sélectionné"}`}>{COMPOSES[id].texte}</Btn>
        ))}
      </div>
      <CurseurNombre etiquette="Concentration initiale C" valeur={e.c} min={0.01} max={2} pas={0.01} decimales={2} unite="mol·L⁻¹" disabled={!interactif} onChange={(c) => set({ c: Number(c.toFixed(2)) })} />
      {interactif && <NombreLie etiquette="Saisir C (mol·L⁻¹)" valeur={e.c} unite="mol·L⁻¹" min={0.001} max={5} decimales={3} onValeur={(c) => set({ c })} />}
      <ul aria-label="Concentrations effectives" aria-live="polite" className="!m-0 flex !list-none flex-col gap-2 !p-0">
        {ids.map((id) => {
          const l = ligne7(id, e.c);
          const c = COMPOSES[id];
          const nu = (n: number) => (n > 1 ? `${n}` : "");
          const somme = [l.cat, l.an].map((x) => `(${IONS[x.ion].z > 0 ? "+" : "-"}${Math.abs(IONS[x.ion].z)})\\times${texNb(x.valeur, 3)}`).join("+");
          return (
            <li key={id} className="!mb-0 min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-3 text-sm text-fh-ardoise">
              <p className="m-0 font-bold text-[#102A66]"><Riche texte={`$${c.tex}$ : $C=${texNb(e.c, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
              <p className="m-0"><Riche texte={`$[${IONS[l.cat.ion].tex}]=${nu(c.cation.nu)}C=${texNb(l.cat.valeur, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
              <p className="m-0"><Riche texte={`$[${IONS[l.an.ion].tex}]=${nu(c.anion.nu)}C=${texNb(l.an.valeur, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
              <p className="m-0"><Riche texte={`Total des ions : $${c.cation.nu + c.anion.nu}\\,C=${texNb(l.total, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
              <p className="m-0"><Riche texte={`Électroneutralité : $${somme}=${l.equilibre ? "0" : "\\neq 0"}$`} /></p>
            </li>
          );
        })}
      </ul>
      <Avertissement texte="La concentration $C$ du soluté apporté n'est pas la concentration de chaque ion : $[\\mathrm{ion}]=\\nu\\,C$, où $\\nu$ est le nombre d'ions de cette espèce par unité de formule." />
      <p role="status" className="m-0 text-sm text-fh-ardoise">
        {e.c <= SEUIL_MODELE
          ? "Hypothèses du modèle : dissolution complète sans réaction secondaire significative ; concentration modérée (C ≤ 1 mol·L⁻¹), les ions interagissent peu : modèle applicable."
          : "Attention : au-delà de 1 mol·L⁻¹, les ions interagissent davantage et l'hypothèse « sans réaction secondaire significative » devient moins fiable. Les valeurs affichées restent celles du modèle."}
      </p>
      <LegendeIons ions={ionsLegende} note="Schéma : un motif représente une unité de formule ; le nombre de particules dessinées ne représente pas le nombre réel." />
    </div>
  );
}

const e7 = (ids: ComposeId[], c: number): Partial<E7> => ({ ids, c });

const etapes: EtapeComprendre<E7>[] = [
  {
    titre: "Un composé à un cation et un anion : NaCl",
    quoi: "Pour $C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ de $\\mathrm{NaCl}$, les deux barres ont la même longueur.",
    pourquoi: "Une unité de formule libère un ion $\\mathrm{Na^+}$ et un ion $\\mathrm{Cl^-}$ : $\\mathrm{NaCl}_{(s)}\\longrightarrow\\mathrm{Na^+}_{(aq)}+\\mathrm{Cl^-}_{(aq)}$.",
    propriete: "Dissolution complète : la quantité d'ions libérés est $\\nu\\times n$, donc $[\\mathrm{ion}]=\\nu\\,C$.",
    resultat: "$[\\mathrm{Na^+}]=[\\mathrm{Cl^-}]=C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: e7(["NaCl"], 0.1),
  },
  {
    titre: "Un anion en double : CaCl₂",
    quoi: "Avec $\\mathrm{CaCl_2}$ à la même $C$, la barre de $\\mathrm{Cl^-}$ est deux fois plus longue que celle de $\\mathrm{Ca^{2+}}$.",
    pourquoi: "$\\mathrm{CaCl_{2(s)}}\\longrightarrow\\mathrm{Ca^{2+}}_{(aq)}+2\\,\\mathrm{Cl^-}_{(aq)}$ : une unité de formule donne deux ions chlorure.",
    propriete: "Les coefficients stœchiométriques de l'équation de dissolution donnent les facteurs $\\nu$.",
    resultat: "$[\\mathrm{Ca^{2+}}]=C=0{,}10$ et $[\\mathrm{Cl^-}]=2C=0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: e7(["CaCl2"], 0.1),
  },
  {
    titre: "Un cation en double : Na₂SO₄",
    quoi: "Avec $\\mathrm{Na_2SO_4}$, c'est la barre du cation $\\mathrm{Na^+}$ qui est deux fois plus longue.",
    pourquoi: "$\\mathrm{Na_2SO_{4(s)}}\\longrightarrow2\\,\\mathrm{Na^+}_{(aq)}+\\mathrm{SO_4^{2-}}_{(aq)}$.",
    propriete: "Même méthode : lire les coefficients de l'équation.",
    resultat: "$[\\mathrm{Na^+}]=2C=0{,}20$ et $[\\mathrm{SO_4^{2-}}]=C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: e7(["Na2SO4"], 0.1),
  },
  {
    titre: "Comparer plusieurs composés à la même C",
    quoi: "Les trois composés ont la même concentration apportée $C$ mais des concentrations effectives différentes.",
    pourquoi: "Le nombre d'ions libérés par unité de formule dépend du composé : 2 pour $\\mathrm{NaCl}$, 3 pour $\\mathrm{CaCl_2}$ et $\\mathrm{Na_2SO_4}$.",
    propriete: "$C$ du soluté n'est pas la concentration de chaque espèce dissoute : c'est une concentration apportée.",
    resultat: "Total des ions : $2C$ pour $\\mathrm{NaCl}$, $3C$ pour $\\mathrm{CaCl_2}$ et pour $\\mathrm{Na_2SO_4}$.",
    etat: e7(["NaCl", "CaCl2", "Na2SO4"], 0.1),
  },
  {
    titre: "Augmenter C",
    quoi: "On passe à $C=0{,}25\\ \\mathrm{mol\\cdot L^{-1}}$ : toutes les barres s'allongent dans le même rapport.",
    pourquoi: "$[\\mathrm{ion}]=\\nu\\,C$ : à $\\nu$ fixé, la concentration effective est proportionnelle à $C$.",
    propriete: "Proportionnalité entre $C$ et $[\\mathrm{ion}]$ ; les rapports $[\\mathrm{Cl^-}]/[\\mathrm{Ca^{2+}}]=2$ ne changent pas.",
    resultat: "Pour $\\mathrm{CaCl_2}$ : $[\\mathrm{Ca^{2+}}]=0{,}25$ et $[\\mathrm{Cl^-}]=0{,}50\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: e7(["NaCl", "CaCl2", "Na2SO4"], 0.25),
  },
  {
    titre: "Vérifier l'électroneutralité et les hypothèses",
    quoi: "Pour chaque composé, la somme des charges positives est égale à celle des charges négatives.",
    pourquoi: "Une unité de formule est neutre : les ions qu'elle libère ont des charges qui se compensent.",
    propriete: "$\\sum_i z_i[\\mathrm{A_i}]=0$, avec dissolution complète et sans réaction secondaire significative (hypothèses du modèle).",
    resultat: "$\\mathrm{CaCl_2}$ : $(+2)\\times0{,}25+(-1)\\times0{,}50=0$.",
    etat: e7(["CaCl2", "Na2SO4"], 0.25),
  },
];

const guidees: ActiviteGuidee<E7>[] = [
  {
    id: "e07-g1",
    titre: "CaCl₂ : concentrations effectives",
    situation: "Une solution de chlorure de calcium est préparée avec $C=0{,}05\\ \\mathrm{mol\\cdot L^{-1}}$. Dissolution complète.",
    depart: e7(["CaCl2"], 0.05),
    manipulation: "Règle $C$ à $0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => e.ids.length === 1 && e.ids[0] === "CaCl2" && Math.abs(e.c - 0.2) < 0.006,
    prediction: { question: "Pour $\\mathrm{CaCl_2}$ à $C=0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$, que vaut $[\\mathrm{Cl^-}]$ ?", choix: ["$0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}40\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 2 },
    observation: (e) => { const l = ligne7(e.ids[0] ?? "CaCl2", e.c); return `Pour C = ${sig(e.c, 3)} mol·L⁻¹ de ${COMPOSES[e.ids[0] ?? "CaCl2"].texte} : [${IONS[l.cat.ion].texte}] = ${sig(l.cat.valeur, 3)} et [${IONS[l.an.ion].texte}] = ${sig(l.an.valeur, 3)} mol·L⁻¹.`; },
    verification: "Compare la valeur lue pour $[\\mathrm{Cl^-}]$ à ta prédiction, puis calcule $\\dfrac{[\\mathrm{Cl^-}]}{[\\mathrm{Ca^{2+}}]}$.",
    explication: "L'équation $\\mathrm{CaCl_2}_{(s)}\\longrightarrow\\mathrm{Ca^{2+}}_{(aq)}+2\\,\\mathrm{Cl^-}_{(aq)}$ montre deux ions chlorure par unité de formule : $[\\mathrm{Cl^-}]=2C$.",
    conclusion: "$[\\mathrm{Ca^{2+}}]=C$ et $[\\mathrm{Cl^-}]=2C$ ; $C$ n'est pas la concentration de $\\mathrm{Cl^-}$.",
  },
  {
    id: "e07-g2",
    titre: "NaCl et Na₂SO₄ à la même C",
    situation: "Deux solutions ont la même concentration apportée $C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ : l'une de chlorure de sodium, l'autre de sulfate de sodium.",
    depart: e7(["NaCl"], 0.1),
    manipulation: "Ajoute $\\mathrm{Na_2SO_4}$ à la sélection pour comparer les deux solutions.",
    manipulee: (e) => e.ids.includes("NaCl") && e.ids.includes("Na2SO4"),
    prediction: { question: "À la même $C$, quelle solution contient la plus grande concentration en ions $\\mathrm{Na^+}$ ?", choix: ["$\\mathrm{NaCl}$", "$\\mathrm{Na_2SO_4}$", "Les deux : même valeur"], bonne: 1 },
    observation: (e) => {
      const a = ligne7("NaCl", e.c), b = ligne7("Na2SO4", e.c);
      return `À C = ${sig(e.c, 3)} mol·L⁻¹ : [Na⁺] = ${sig(a.cat.valeur, 3)} mol·L⁻¹ pour NaCl et ${sig(b.cat.valeur, 3)} mol·L⁻¹ pour Na₂SO₄.`;
    },
    verification: "Lis les deux longueurs de barre de $\\mathrm{Na^+}$ : quel rapport trouves-tu ?",
    explication: "$\\mathrm{NaCl}$ libère un ion $\\mathrm{Na^+}$ par unité de formule, $\\mathrm{Na_2SO_4}$ en libère deux : $[\\mathrm{Na^+}]=C$ pour l'un, $2C$ pour l'autre.",
    conclusion: "Deux solutions de même $C$ peuvent avoir des concentrations effectives différentes pour un même ion.",
  },
  {
    id: "e07-g3",
    titre: "Mg(NO₃)₂ : total des ions",
    situation: "Une solution de nitrate de magnésium est préparée avec $C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: e7(["MgNO32"], 0.1),
    manipulation: "Règle $C$ à $0{,}30\\ \\mathrm{mol\\cdot L^{-1}}$ et lis le total des ions.",
    manipulee: (e) => e.ids.length === 1 && e.ids[0] === "MgNO32" && Math.abs(e.c - 0.3) < 0.006,
    prediction: { question: "Pour $C=0{,}30\\ \\mathrm{mol\\cdot L^{-1}}$ de $\\mathrm{Mg(NO_3)_2}$, le total des concentrations effectives des ions vaut ...", choix: ["$0{,}30\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}60\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}90\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 2 },
    observation: (e) => { const l = ligne7(e.ids[0] ?? "MgNO32", e.c); return `[Mg²⁺] = ${sig(l.cat.valeur, 3)} et [NO₃⁻] = ${sig(l.an.valeur, 3)} mol·L⁻¹ : total des ions = ${sig(l.total, 3)} mol·L⁻¹.`; },
    verification: "Additionne les deux concentrations lues et compare avec ta prédiction.",
    explication: "$\\mathrm{Mg(NO_3)_2}_{(s)}\\longrightarrow\\mathrm{Mg^{2+}}_{(aq)}+2\\,\\mathrm{NO_3^-}_{(aq)}$ : trois ions par unité de formule, donc $C+2C=3C$.",
    conclusion: "La concentration totale des ions vaut $(\\nu_++\\nu_-)\\,C$, ici $3C$.",
  },
];

const gen = (id: string, niveau: DefiGen<E7>["niveau"], tirer: DefiGen<E7>["tirer"]): DefiGen<E7> => ({ id, niveau, tirer });
const UN_CATION_DEUX_ANIONS: ComposeId[] = ["CaCl2", "MgCl2", "MgNO32"];

const defis: DefiGen<E7>[] = [
  gen("e07-d1", "decouverte", (rng) => {
    const cible = surGrille(rng, 0.05, 0.9, 0.05);
    return {
      id: "e07-d1", niveau: "decouverte", titre: "Trouver un composé à anion double",
      consigne: `Sélectionne un seul composé tel que la concentration de l'anion soit le double de celle du cation, et règle $C=${texDec(cible, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
      donnees: ["Composés disponibles : les sept composés ioniques du laboratoire.", "Dissolution complète, sans réaction secondaire significative."],
      saisie: "etat",
      etat: {
        cible: (s) => s.ids.length === 1 && UN_CATION_DEUX_ANIONS.includes(s.ids[0]) && Math.abs(s.c - cible) <= 0.011,
        depart: { ids: ["NaCl"], c: 0.1 },
        consigneCommande: "Utilise les boutons de composés et le curseur de $C$.",
      },
      indices: ["Cherche un composé dont la formule contient deux anions pour un cation.", "Il y a plusieurs possibilités : compare les formules et les barres de chaque composé.", "Les composés qui conviennent sont $\\mathrm{CaCl_2}$, $\\mathrm{MgCl_2}$ et $\\mathrm{Mg(NO_3)_2}$ ; vérifie que la barre de l'anion est deux fois plus longue que celle du cation."],
      correction: `Il faut $\\nu_{\\text{anion}}=2\\,\\nu_{\\text{cation}}$ : $\\mathrm{CaCl_2}$, $\\mathrm{MgCl_2}$ et $\\mathrm{Mg(NO_3)_2}$ conviennent (un seul composé sélectionné). Règle ensuite $C=${texDec(cible, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  }),
  gen("e07-d2", "application", (rng) => {
    const id = choisir(rng, COMPOSES_IDS);
    const c = COMPOSES[id];
    const cote = entier(rng, 0, 1) === 0 ? c.cation : c.anion;
    const C = surGrille(rng, 0.02, 0.52, 0.02);
    const attendu = cote.nu * C;
    return {
      id: "e07-d2", niveau: "application", titre: "Concentration effective d'un ion",
      consigne: `Calcule la concentration effective $[${IONS[cote.ion].tex}]$, en $\\mathrm{mol\\cdot L^{-1}}$.`,
      donnees: [`Solution de $${c.tex}$ (dissolution complète)`, `Concentration apportée : $C=${texDec(C, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$`],
      saisie: "nombre", nombre: { attendu, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 0,16" },
      erreursTypiques: cote.nu > 1 ? [{ valeur: C, message: "Tu as donné $C$ : combien d'ions de cette espèce une unité de formule libère-t-elle ?" }] : [],
      indices: ["Écris l'équation de dissolution du composé.", "Repère le coefficient de l'ion dans l'équation.", "$[\\mathrm{ion}]=\\nu\\times C$."],
      correction: `Équation : $${c.tex}_{(\\mathrm{s})}\\longrightarrow ${c.cation.nu > 1 ? c.cation.nu : ""}${IONS[c.cation.ion].tex}+${c.anion.nu > 1 ? c.anion.nu : ""}${IONS[c.anion.ion].tex}$.\n$[${IONS[cote.ion].tex}]=${cote.nu}\\times${texDec(C, 2)}=${texNb(attendu, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  }),
  gen("e07-d3", "raisonnement", (rng) => {
    const partage: Array<[IonId, ComposeId[]]> = [["Cl", ["NaCl", "KCl", "CaCl2", "MgCl2"]], ["Na", ["NaCl", "Na2SO4", "NaNO3"]], ["Mg", ["MgCl2", "MgNO32"]], ["NO3", ["MgNO32", "NaNO3"]]];
    const [ion, liste] = choisir(rng, partage);
    const [a, b] = melanger(rng, liste);
    const C = surGrille(rng, 0.05, 0.45, 0.05);
    const nu = (id: ComposeId) => (COMPOSES[id].cation.ion === ion ? COMPOSES[id].cation.nu : COMPOSES[id].anion.nu);
    const r = nu(b) / nu(a);
    const options = ["$\\dfrac{1}{2}$", "$1$", "$2$"];
    return {
      id: "e07-d3", niveau: "raisonnement", titre: "Comparer deux solutions de même C",
      consigne: `Quel est le rapport $\\dfrac{[${IONS[ion].tex}]_B}{[${IONS[ion].tex}]_A}$ ?`,
      donnees: [`Solution A : $${COMPOSES[a].tex}$, $C=${texDec(C, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$`, `Solution B : $${COMPOSES[b].tex}$, $C=${texDec(C, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$`],
      saisie: "choix", choix: { options, bonne: r === 0.5 ? 0 : r === 1 ? 1 : 2 },
      indices: ["Écris les deux équations de dissolution.", "Compare les coefficients de l'ion étudié dans les deux équations."],
      correction: `A : $[${IONS[ion].tex}]_A=${nu(a)}\\,C$ ; B : $[${IONS[ion].tex}]_B=${nu(b)}\\,C$.\nLe rapport vaut $\\dfrac{${nu(b)}\\,C}{${nu(a)}\\,C}=${r === 0.5 ? "\\dfrac{1}{2}" : r}$ : $C$ se simplifie, seuls les coefficients comptent.`,
    };
  }),
];

const def: ExperienceDef<E7> = {
  num: 7,
  famille: "concentrations",
  titre: "Concentration initiale et concentrations effectives",
  objectifs: [1, 3],
  resume: "Compare la concentration apportée $C$ d'un soluté et les concentrations effectives de ses ions : $[\\mathrm{Ca^{2+}}]=C$, $[\\mathrm{Cl^-}]=2C$ pour $\\mathrm{CaCl_2}$.",
  hypotheses: ["Dissolution complète, sans réaction secondaire significative.", "Concentration modérée : les ions interagissent peu (modèle fiable pour $C\\leqslant1\\ \\mathrm{mol\\cdot L^{-1}}$)."],
  avertissement: "Schéma : les barres sont proportionnelles aux concentrations (échelle indiquée) ; les motifs de particules ne représentent pas le nombre réel d'ions.",
  defaut: { ids: ["NaCl", "CaCl2", "Na2SO4"], c: 0.1 },
  Scene,
  Controles,
  etapes,
  guidees,
  defis,
};
export default def;
