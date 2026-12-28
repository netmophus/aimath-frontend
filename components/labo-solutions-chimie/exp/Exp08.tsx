"use client";

/** Expérience 8 : électroneutralité des solutions, Σ zᵢ[Aᵢ] = 0, balance symbolique des charges. */
import { useState } from "react";

import type { ActiviteGuidee, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { bilanCharges, concentrationComplement, type Solution } from "@/lib/solutionsChimie/chimie";
import { IONS, IONS_ORDRE, type IonId } from "@/lib/solutionsChimie/donnees";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Avertissement, Btn, LegendeIons, ResultatsTable, Riche, STYLE_IONS } from "../commun";
import { melanger, sig, texNb } from "./06/outils";

export interface E8 {
  c: Solution;
  /** Ion proposé pour compléter la composition. */
  compl: IonId;
}

const PAS = 0.01;
const C_ION_MAX = 1;
const arrondi = (x: number) => Math.round(x * 1e9) / 1e9;
const val = (c: Solution, ion: IonId) => c[ion] ?? 0;
const cloner = (c: Solution, ion: IonId, v: number): Solution => {
  const n: Solution = { ...c };
  const w = Math.min(C_ION_MAX, Math.max(0, arrondi(v)));
  if (w === 0) delete n[ion];
  else n[ion] = w;
  return n;
};
/** Charges positives, négatives et écart d'une composition. */
export const bilan8 = (c: Solution) => bilanCharges(c);

const POSITIFS = IONS_ORDRE.filter((i) => IONS[i].z > 0);
const NEGATIFS = IONS_ORDRE.filter((i) => IONS[i].z < 0);

const MAX_JETONS = 60;
function jetons(c: Solution, signe: 1 | -1) {
  const liste: IonId[] = [];
  for (const ion of IONS_ORDRE) {
    const z = IONS[ion].z;
    if (Math.sign(z) !== signe || !c[ion]) continue;
    const n = Math.round((Math.abs(z) * c[ion]!) / PAS);
    for (let i = 0; i < n; i++) liste.push(ion);
  }
  return liste;
}

function Scene({ e }: { e: E8; set: (p: Partial<E8>) => void; mode: string; reduit: boolean }) {
  const b = bilan8(e.c);
  const ref = Math.max(b.positives, b.negatives);
  const rapport = ref > 0 ? (b.positives - b.negatives) / ref : 0;
  const th = (-rapport * 12 * Math.PI) / 180;
  const L = 170, px = 300, py = 60;
  const lx = px - L * Math.cos(th), ly = py - L * Math.sin(th);
  const rx = px + L * Math.cos(th), ry = py + L * Math.sin(th);
  const panneau = (cx: number, cy: number, signe: 1 | -1) => {
    const liste = jetons(e.c, signe);
    const total = signe > 0 ? b.positives : b.negatives;
    const aff = liste.length === 0 && total > 0 ? ([signe > 0 ? POSITIFS[0] : NEGATIFS[0]] as IonId[]) : liste.slice(0, MAX_JETONS);
    const yPan = cy + 120;
    return (
      <g>
        <line x1={cx} y1={cy} x2={cx - 90} y2={yPan} stroke="#475569" strokeWidth={2} />
        <line x1={cx} y1={cy} x2={cx + 90} y2={yPan} stroke="#475569" strokeWidth={2} />
        <rect x={cx - 95} y={yPan} width={190} height={10} rx={4} fill="#64748B" />
        {aff.map((ion, k) => {
          const col = k % 10, row = Math.floor(k / 10);
          const x = cx - 85 + 9 + col * 18.5, y = yPan - 10 - row * 18;
          return (
            <g key={k}>
              <circle cx={x} cy={y} r={8.5} fill={STYLE_IONS[ion].fill} stroke="#fff" strokeWidth={1} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#fff">{signe > 0 ? "+" : "−"}</text>
            </g>
          );
        })}
        <text x={cx} y={yPan + 36} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">{signe > 0 ? "Charges +" : "Charges −"}</text>
        <text x={cx} y={yPan + 62} textAnchor="middle" fontSize={22} fill="#102A66">{`${sig(total, 3)} mol·L⁻¹`}</text>
      </g>
    );
  };
  return (
    <svg viewBox="0 0 600 372" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12, maxWidth: "100%" }}>
      <title>Balance symbolique des charges positives et négatives</title>
      <desc>{`Charges positives : ${sig(b.positives, 3)} mole de charge par litre. Charges négatives : ${sig(b.negatives, 3)}. ${b.equilibre ? "La balance est équilibrée : composition électroneutre." : "La balance penche : composition à corriger."}`}</desc>
      <polygon points="300,60 270,190 330,190" fill="#CBD5E1" stroke="#64748B" strokeWidth={2} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#0F172A" strokeWidth={6} strokeLinecap="round" />
      <circle cx={px} cy={py} r={9} fill="#0F172A" />
      {panneau(lx, ly, 1)}
      {panneau(rx, ry, -1)}
      <rect x={110} y={316} width={380} height={44} rx={10} fill={b.equilibre ? "#DCFCE7" : "#FEF3C7"} stroke={b.equilibre ? "#16A34A" : "#D97706"} strokeWidth={2} />
      <text x={300} y={346} textAnchor="middle" fontSize={25} fontWeight={800} fill={b.equilibre ? "#166534" : "#92400E"}>{b.equilibre ? "Électroneutre" : "À corriger"}</text>
    </svg>
  );
}

const PRESETS: Array<{ nom: string; c: Solution }> = [
  { nom: "NaCl 0,10", c: { Na: 0.1, Cl: 0.1 } },
  { nom: "CaCl₂ 0,10", c: { Ca: 0.1, Cl: 0.2 } },
  { nom: "Na₂SO₄ 0,10", c: { Na: 0.2, SO4: 0.1 } },
  { nom: "Exemple à corriger", c: { Na: 0.1, Ca: 0.05, Cl: 0.1 } },
];

export function relation8(c: Solution): string {
  const termes = IONS_ORDRE.filter((i) => val(c, i) > 0).map((i) => `(${IONS[i].z > 0 ? "+" : "-"}${Math.abs(IONS[i].z)})\\times${texNb(val(c, i), 3)}`);
  if (termes.length === 0) return "\\sum_i z_i[\\mathrm{A_i}]=0\\quad(\\text{aucun ion})";
  const b = bilan8(c);
  const somme = b.equilibre ? "0" : `${b.ecart > 0 ? "+" : "-"}${texNb(Math.abs(b.ecart), 3)}`;
  return `\\sum_i z_i[\\mathrm{A_i}]=${termes.join("+")}=${somme}`;
}

function Controles({ e, set, interactif }: { e: E8; set: (p: Partial<E8>) => void; interactif: boolean; mode: string }) {
  const [message, setMessage] = useState("");
  const b = bilan8(e.c);
  const comp = concentrationComplement(e.c, e.compl);
  const present = IONS_ORDRE.filter((i) => val(e.c, i) > 0);
  const maj = (ion: IonId, delta: number) => set({ c: cloner(e.c, ion, val(e.c, ion) + delta) });
  const verdict = b.positives === 0 && b.negatives === 0
    ? "Aucun ion : ajoute des ions avec les boutons + ."
    : b.equilibre
      ? "Composition électroneutre : elle peut représenter une solution aqueuse."
      : `À corriger : excès de charges ${b.ecart > 0 ? "positives" : "négatives"} de ${sig(Math.abs(b.ecart), 3)} mol·L⁻¹. Une telle composition ne correspond pas à une solution aqueuse réelle.`;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ul aria-label="Concentrations des ions" className="!m-0 flex !list-none flex-col gap-1.5 !p-0">
        {IONS_ORDRE.map((ion) => (
          <li key={ion} className="!mb-0 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dbe7ff] bg-white px-2 py-1">
            <span className="min-w-0 text-sm font-bold text-[#102A66]">{IONS[ion].texte} <span className="font-normal text-fh-ardoise/80">{IONS[ion].nom}</span></span>
            <span className="flex shrink-0 items-center gap-1.5">
              <Btn onClick={() => maj(ion, -PAS)} disabled={!interactif || val(e.c, ion) <= 0} label={`Retirer 0,01 mol par litre de ${IONS[ion].texte}`}>−</Btn>
              <output className="min-w-[5.5rem] text-center text-sm font-bold text-[#2563EB]" aria-label={`Concentration de ${IONS[ion].texte}`}>{sig(val(e.c, ion), 3)}</output>
              <Btn onClick={() => maj(ion, PAS)} disabled={!interactif || val(e.c, ion) >= C_ION_MAX} label={`Ajouter 0,01 mol par litre de ${IONS[ion].texte}`}>+</Btn>
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 text-sm text-fh-ardoise/80">Chaque appui sur + ou − change la concentration de 0,01 mol·L⁻¹.</p>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <label htmlFor="ion-compl" className="text-sm font-semibold text-[#102A66]">Compléter avec l&apos;ion :</label>
        <select
          id="ion-compl"
          value={e.compl}
          disabled={!interactif}
          onChange={(ev) => { set({ compl: ev.target.value as IonId }); setMessage(""); }}
          className="min-h-11 rounded-lg border border-[#c9d8f5] bg-white px-2 text-sm text-[#102A66]"
        >
          {IONS_ORDRE.map((i) => <option key={i} value={i}>{IONS[i].texte}</option>)}
        </select>
        <Btn
          disabled={!interactif || comp === null}
          onClick={() => {
            if (comp === null) return;
            set({ c: cloner(e.c, e.compl, comp) });
            setMessage(`[${IONS[e.compl].texte}] = ${sig(comp, 3)} mol·L⁻¹ rétablit l'électroneutralité.`);
          }}
        >Compléter</Btn>
        <p className="m-0 w-full text-sm text-fh-ardoise" aria-live="polite">
          {comp === null
            ? `Impossible avec ${IONS[e.compl].texte} : les autres ions apportent déjà trop de charges de ce signe.`
            : `Valeur nécessaire : [${IONS[e.compl].texte}] = ${sig(comp, 3)} mol·L⁻¹.`} {message}
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Compositions types">
        <Btn disabled={!interactif} onClick={() => set({ c: {} })}>Tout vider</Btn>
        {PRESETS.map((p) => <Btn key={p.nom} disabled={!interactif} onClick={() => set({ c: { ...p.c } })}>{p.nom}</Btn>)}
      </div>
      <ResultatsTable
        titre="Bilan des charges"
        lignes={[
          { grandeur: "Somme des charges positives", valeur: `$${texNb(b.positives, 3)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
          { grandeur: "Somme des charges négatives", valeur: `$${texNb(b.negatives, 3)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
          { grandeur: "Bilan global (+ moins −)", valeur: b.equilibre ? "$0$" : `$${b.ecart > 0 ? "+" : "-"}${texNb(Math.abs(b.ecart), 3)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
        ]}
      />
      <p className="m-0 min-w-0 overflow-x-auto text-sm text-fh-ardoise"><Riche texte={`$${relation8(e.c)}$`} /></p>
      <p role="status" className={`m-0 rounded-lg border px-3 py-2 text-sm font-semibold ${b.equilibre && present.length > 0 ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>{verdict}</p>
      <Avertissement texte="L'électroneutralité (somme des charges nulle) est différente de la neutralité acido-basique ($[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$). Ici, $[\\mathrm{H_3O^+}]$ et $[\\mathrm{OH^-}]$ se règlent librement : le produit ionique de l'eau n'est pas imposé (voir expériences 10 et 11)." />
      <LegendeIons ions={IONS_ORDRE} note="Schéma : chaque pastille de la balance représente 0,01 mol·L⁻¹ de charge (60 pastilles au plus) ; elle porte le signe + ou −." />
    </div>
  );
}

const e8 = (c: Solution, compl: IonId = "Cl"): Partial<E8> => ({ c, compl });

const etapes: EtapeComprendre<E8>[] = [
  {
    titre: "Chlorure de sodium : deux ions de charges opposées",
    quoi: "Une solution de $\\mathrm{NaCl}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ contient $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ : la balance est équilibrée.",
    pourquoi: "Chaque unité de formule est neutre : elle libère autant de charges positives que de charges négatives.",
    propriete: "Électroneutralité : la somme des charges des ions par litre est nulle, $\\sum_i z_i[\\mathrm{A_i}]=0$.",
    resultat: "$(+1)\\times0{,}10+(-1)\\times0{,}10=0$.",
    etat: e8({ Na: 0.1, Cl: 0.1 }),
  },
  {
    titre: "Charges portées par chaque ion",
    quoi: "Avec $\\mathrm{Ca^{2+}}$ à $0{,}05$ et $\\mathrm{Cl^-}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, la balance reste équilibrée.",
    pourquoi: "Un ion $\\mathrm{Ca^{2+}}$ porte deux charges élémentaires : sa concentration compte deux fois dans la somme des charges positives.",
    propriete: "Dans la somme, chaque concentration est multipliée par la charge $z_i$ de l'ion (en valeur algébrique).",
    resultat: "$(+2)\\times0{,}05+(-1)\\times0{,}10=0$.",
    etat: e8({ Ca: 0.05, Cl: 0.1 }),
  },
  {
    titre: "CaCl₂ : deux fois plus d'ions chlorure",
    quoi: "Pour $\\mathrm{CaCl_2}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, on trouve $[\\mathrm{Ca^{2+}}]=0{,}10$ et $[\\mathrm{Cl^-}]=0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$.",
    pourquoi: "La stœchiométrie de la dissolution impose $[\\mathrm{Cl^-}]=2[\\mathrm{Ca^{2+}}]$, ce qui compense la charge double du cation.",
    propriete: "Dissolution complète d'un composé neutre : l'électroneutralité est automatiquement respectée.",
    resultat: "$(+2)\\times0{,}10+(-1)\\times0{,}20=0$.",
    etat: e8({ Ca: 0.1, Cl: 0.2 }),
  },
  {
    titre: "Une composition déséquilibrée",
    quoi: "Avec $\\mathrm{Na^+}$ à $0{,}10$, $\\mathrm{Ca^{2+}}$ à $0{,}05$ et $\\mathrm{Cl^-}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, la balance penche du côté des charges positives.",
    pourquoi: "Les charges positives valent $0{,}20$ et les négatives $0{,}10$ : il manque des charges négatives.",
    propriete: "Une composition qui ne vérifie pas $\\sum_i z_i[\\mathrm{A_i}]=0$ est « à corriger » : elle ne représente pas une solution aqueuse réelle.",
    resultat: "Écart : $+0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ de charges positives en excès.",
    etat: e8({ Na: 0.1, Ca: 0.05, Cl: 0.1 }),
  },
  {
    titre: "Compléter la composition",
    quoi: "On ajoute des ions $\\mathrm{Cl^-}$ jusqu'à équilibrer la balance.",
    pourquoi: "Il faut $0{,}20-0{,}10=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ de charges négatives de plus ; chaque $\\mathrm{Cl^-}$ en apporte une.",
    propriete: "$[\\mathrm{Cl^-}]=\\dfrac{\\sum_{z>0}z_i[\\mathrm{A_i}]-\\sum_{\\text{autres anions}}|z_j|[\\mathrm{A_j}]}{|z_{\\mathrm{Cl^-}}|}$.",
    resultat: "$[\\mathrm{Cl^-}]=0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$ : la composition est électroneutre.",
    etat: e8({ Na: 0.1, Ca: 0.05, Cl: 0.2 }),
  },
  {
    titre: "Eau pure : très peu d'ions, mais toujours équilibrés",
    quoi: "L'eau pure contient des ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$ en très faible quantité (ordre de grandeur : $10^{-7}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ °\\mathrm{C}$).",
    pourquoi: "Ces ions proviennent de l'autoprotolyse de l'eau, qui en forme autant d'un signe que de l'autre.",
    propriete: "L'électroneutralité s'applique à toutes les solutions, y compris l'eau pure.",
    resultat: "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ : la balance est équilibrée.",
    etat: e8({ H3O: 1e-7, OH: 1e-7 }, "OH"),
  },
  {
    titre: "Électroneutralité n'est pas neutralité acido-basique",
    quoi: "Une solution contenant $\\mathrm{H_3O^+}$ et $\\mathrm{Cl^-}$ à $0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$ est électroneutre.",
    pourquoi: "Les charges se compensent, mais $[\\mathrm{H_3O^+}]$ y est très supérieure à $[\\mathrm{OH^-}]$ : la solution n'est pas neutre au sens acido-basique.",
    propriete: "Électroneutralité : $\\sum_i z_i[\\mathrm{A_i}]=0$. Neutralité acido-basique : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$. Ce sont deux notions distinctes.",
    resultat: "Balance équilibrée, mais solution acide.",
    etat: e8({ H3O: 0.01, Cl: 0.01 }, "Cl"),
  },
];

const guidees: ActiviteGuidee<E8>[] = [
  {
    id: "e08-g1",
    titre: "Équilibrer des ions sodium",
    situation: "Une composition ne contient que des ions $\\mathrm{Na^+}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ : la balance penche.",
    depart: e8({ Na: 0.1 }),
    manipulation: "Ajoute des ions $\\mathrm{Cl^-}$ (boutons + ou « Compléter ») jusqu'à équilibrer la balance.",
    manipulee: (e) => val(e.c, "Cl") > 0 && bilan8(e.c).equilibre,
    prediction: { question: "Quelle concentration de $\\mathrm{Cl^-}$ équilibre $[\\mathrm{Na^+}]=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ ?", choix: ["$0{,}05\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}20\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 1 },
    observation: (e) => { const b = bilan8(e.c); return `[Cl⁻] = ${sig(val(e.c, "Cl"), 3)} mol·L⁻¹ ; charges + : ${sig(b.positives, 3)} ; charges − : ${sig(b.negatives, 3)} mol·L⁻¹ ; ${b.equilibre ? "électroneutre" : "à corriger"}.`; },
    verification: "La valeur de $[\\mathrm{Cl^-}]$ qui équilibre la balance est-elle celle que tu avais prévue ?",
    explication: "Un ion $\\mathrm{Na^+}$ porte une charge $+1$, un ion $\\mathrm{Cl^-}$ une charge $-1$ : pour que $\\sum_i z_i[\\mathrm{A_i}]=0$, il faut $[\\mathrm{Cl^-}]=[\\mathrm{Na^+}]$.",
    conclusion: "Pour des ions de charges $+1$ et $-1$, les concentrations sont égales dans une solution électroneutre.",
  },
  {
    id: "e08-g2",
    titre: "Un anion de charge double",
    situation: "Une composition contient $\\mathrm{Na^+}$ à $0{,}10$, $\\mathrm{K^+}$ à $0{,}10$ et $\\mathrm{Mg^{2+}}$ à $0{,}05\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: e8({ Na: 0.1, K: 0.1, Mg: 0.05 }, "SO4"),
    manipulation: "Choisis $\\mathrm{SO_4^{2-}}$ dans la liste « Compléter avec l'ion » puis appuie sur « Compléter ».",
    manipulee: (e) => val(e.c, "SO4") > 0 && bilan8(e.c).equilibre,
    prediction: { question: "Les charges positives valent $0{,}30\\ \\mathrm{mol\\cdot L^{-1}}$. Quelle valeur de $[\\mathrm{SO_4^{2-}}]$ les compense ?", choix: ["$0{,}30\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}15\\ \\mathrm{mol\\cdot L^{-1}}$", "$0{,}60\\ \\mathrm{mol\\cdot L^{-1}}$"], bonne: 1 },
    observation: (e) => { const b = bilan8(e.c); return `Charges + : ${sig(b.positives, 3)} mol·L⁻¹ ; [SO₄²⁻] = ${sig(val(e.c, "SO4"), 3)} mol·L⁻¹ donne : charges − = ${sig(b.negatives, 3)} mol·L⁻¹.`; },
    verification: "Compare la concentration de $\\mathrm{SO_4^{2-}}$ aux charges positives : quel est le rapport ?",
    explication: "Un ion sulfate porte deux charges négatives : $2\\times[\\mathrm{SO_4^{2-}}]=0{,}30$, donc $[\\mathrm{SO_4^{2-}}]=0{,}15\\ \\mathrm{mol\\cdot L^{-1}}$.",
    conclusion: "La concentration d'un ion complémentaire vaut les charges à compenser divisées par $|z|$.",
  },
  {
    id: "e08-g3",
    titre: "Ajouter un ion sans contre-ion",
    situation: "La composition $\\mathrm{Na^+}$ à $0{,}10$ et $\\mathrm{Cl^-}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$ est électroneutre.",
    depart: e8({ Na: 0.1, Cl: 0.1 }, "Cl"),
    manipulation: "Ajoute seulement $0{,}03\\ \\mathrm{mol\\cdot L^{-1}}$ d'ions $\\mathrm{Ca^{2+}}$ (3 appuis sur +), sans toucher aux autres ions.",
    manipulee: (e) => Math.abs(val(e.c, "Ca") - 0.03) < 1e-6 && Math.abs(val(e.c, "Na") - 0.1) < 1e-6 && Math.abs(val(e.c, "Cl") - 0.1) < 1e-6,
    prediction: { question: "Après cet ajout, la composition est ...", choix: ["à corriger : excès de charges positives", "toujours électroneutre", "à corriger : excès de charges négatives"], bonne: 0 },
    observation: (e) => { const b = bilan8(e.c); return `Charges + : ${sig(b.positives, 3)} mol·L⁻¹ ; charges − : ${sig(b.negatives, 3)} mol·L⁻¹ ; écart : ${sig(Math.abs(b.ecart), 3)} mol·L⁻¹ (${b.equilibre ? "équilibré" : b.ecart > 0 ? "excès de charges +" : "excès de charges −"}).`; },
    verification: "Lis l'écart : correspond-il à $2\\times0{,}03$ ?",
    explication: "Les ions $\\mathrm{Ca^{2+}}$ ajoutés apportent $2\\times0{,}03=0{,}06\\ \\mathrm{mol\\cdot L^{-1}}$ de charges positives sans charges négatives correspondantes.",
    conclusion: "On ne peut pas ajouter un ion seul : une solution réelle contient toujours des ions des deux signes, en quantités qui se compensent.",
  },
];

const gen = (id: string, niveau: DefiGen<E8>["niveau"], tirer: DefiGen<E8>["tirer"]): DefiGen<E8> => ({ id, niveau, tirer });
const fx = (v: number) => `$${texNb(v, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`;
const g2 = (v: number) => Number(v.toFixed(2));

const defis: DefiGen<E8>[] = [
  gen("e08-d1", "decouverte", (rng) => {
    const a = entier(rng, 1, 9) * PAS, bq = entier(rng, 0, 5) * PAS;
    const A = g2(a), B = g2(bq);
    const mono = choisir(rng, ["Na", "K"] as IonId[]), di = choisir(rng, ["Ca", "Mg"] as IonId[]);
    const c0: Solution = { [mono]: A };
    if (B > 0) c0[di] = B;
    const besoin = g2(A + 2 * B);
    return {
      id: "e08-d1", niveau: "decouverte", titre: "Équilibrer la balance",
      consigne: "Ajoute des ions chlorure pour obtenir une composition électroneutre.",
      donnees: [`$[${IONS[mono].tex}]=${texNb(A, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`, ...(B > 0 ? [`$[${IONS[di].tex}]=${texNb(B, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`] : []), "Les autres ions sont absents."],
      saisie: "etat",
      etat: {
        cible: (s) => { const b = bilanCharges(s.c, 1e-4); return b.equilibre && b.positives > 0; },
        depart: { c: c0, compl: "Cl" },
        consigneCommande: "Utilise les boutons + ou la fonction « Compléter » avec $\\mathrm{Cl^-}$.",
      },
      indices: ["Calcule la somme des charges positives : multiplie chaque concentration par la charge de l'ion.", "Il faut autant de charges négatives ; un ion $\\mathrm{Cl^-}$ porte une charge.", "Le total des charges positives doit être égal à la concentration de $\\mathrm{Cl^-}$ (charge $-1$)."],
      correction: `Charges positives : $(+1)\\times${texNb(A, 3)}${B > 0 ? `+(+2)\\times${texNb(B, 3)}` : ""}=${texNb(besoin, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.\nPour compenser avec $\\mathrm{Cl^-}$ (charge $-1$) : $[\\mathrm{Cl^-}]=${texNb(besoin, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  }),
  gen("e08-d2", "application", (rng) => {
    const inconnu = choisir(rng, ["Cl", "NO3", "SO4", "Na", "K", "Ca", "Mg"] as IonId[]);
    const oppose = IONS[inconnu].z > 0 ? NEGATIFS.filter((i) => i !== "OH") : POSITIFS.filter((i) => i !== "H3O");
    const nb = Math.min(oppose.length, entier(rng, 2, 3));
    const connus = melanger(rng, oppose).slice(0, nb);
    const valeurs = connus.map(() => g2(entier(rng, 1, 10) * 0.02));
    const charges = connus.reduce((s, i, k) => s + Math.abs(IONS[i].z) * valeurs[k], 0);
    const attendu = charges / Math.abs(IONS[inconnu].z);
    const sansCharge = valeurs.reduce((s, v) => s + v, 0);
    return {
      id: "e08-d2", niveau: "application", titre: "Trouver l'ion manquant",
      consigne: `La solution est électriquement neutre. Calcule $[${IONS[inconnu].tex}]$, en $\\mathrm{mol\\cdot L^{-1}}$.`,
      donnees: [...connus.map((i, k) => `$[${IONS[i].tex}]=${texNb(valeurs[k], 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`), `Ion à déterminer : $${IONS[inconnu].tex}$ (charge $${IONS[inconnu].z > 0 ? "+" : "-"}${Math.abs(IONS[inconnu].z)}$) ; aucun autre ion.`],
      saisie: "nombre", nombre: { attendu, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 0,12" },
      erreursTypiques: Math.abs(sansCharge - attendu) > 1e-9 ? [{ valeur: sansCharge, message: "Tu as additionné les concentrations sans tenir compte de la charge de chaque ion." }] : [],
      indices: ["Calcule la somme des charges du signe opposé : $\\sum |z_i|[\\mathrm{A_i}]$.", "Écris $\\sum_i z_i[\\mathrm{A_i}]=0$.", "Divise les charges à compenser par la valeur absolue de la charge de l'ion cherché."],
      correction: `Charges à compenser : ${connus.map((i, k) => `$${Math.abs(IONS[i].z)}\\times${texNb(valeurs[k], 3)}$`).join(" + ")} = ${fx(charges)}.\nL'ion cherché porte la charge $${Math.abs(IONS[inconnu].z)}$ : $[${IONS[inconnu].tex}]=\\dfrac{${texNb(charges, 3)}}{${Math.abs(IONS[inconnu].z)}}=${texNb(attendu, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  }),
  gen("e08-d3", "raisonnement", (rng) => {
    const a = entier(rng, 1, 4), bq = entier(rng, 1, 3);
    const total = a + 2 * bq; // en unités de 0,01
    const y = entier(rng, 0, Math.floor(total / 2));
    let x = total - 2 * y;
    const scenario = entier(rng, 0, 2);
    if (scenario === 1) x += entier(rng, 1, 3);
    if (scenario === 2) x = Math.max(0, x - entier(rng, 1, 3));
    if (x === 0 && y === 0) x = 1;
    const c: Solution = { Na: g2(a * PAS), Ca: g2(bq * PAS) };
    if (x > 0) c.Cl = g2(x * PAS);
    if (y > 0) c.SO4 = g2(y * PAS);
    const doubles = y > 0 ? "$\\mathrm{Ca^{2+}}$ et $\\mathrm{SO_4^{2-}}$" : "$\\mathrm{Ca^{2+}}$";
    const b = bilanCharges(c);
    const options = ["Composition électroneutre : elle peut représenter une solution aqueuse", "À corriger : excès de charges positives", "À corriger : excès de charges négatives"];
    return {
      id: "e08-d3", niveau: "raisonnement", titre: "Juger une composition",
      consigne: "Un camarade propose cette composition d'une solution. Que conclus-tu ?",
      donnees: IONS_ORDRE.filter((i) => c[i]).map((i) => `$[${IONS[i].tex}]=${texNb(c[i]!, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$`),
      saisie: "choix", choix: { options, bonne: b.equilibre ? 0 : b.ecart > 0 ? 1 : 2 },
      indices: ["Calcule séparément la somme des charges positives et celle des charges négatives.", `N'oublie pas la charge double de ${doubles}.`],
      correction: `Charges positives : $${texNb(b.positives, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$. Charges négatives : $${texNb(b.negatives, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.\n${b.equilibre ? "Elles sont égales : $\\sum_i z_i[\\mathrm{A_i}]=0$, la composition est électroneutre." : `Elles diffèrent de $${texNb(Math.abs(b.ecart), 3)}\\ \\mathrm{mol\\cdot L^{-1}}$ : la composition est à corriger.`}\nL'électroneutralité ne dit rien sur le caractère acide, neutre ou basique de la solution.`,
    };
  }),
];

const def: ExperienceDef<E8> = {
  num: 8,
  famille: "concentrations",
  titre: "Électroneutralité des solutions",
  objectifs: [3],
  resume: "Ajoute ou retire des ions et observe la balance des charges : une solution vérifie toujours $\\sum_i z_i[\\mathrm{A_i}]=0$.",
  hypotheses: ["Solution aqueuse homogène à l'équilibre : les charges positives et négatives se compensent.", "Les concentrations sont celles des ions en solution (modèle de dissolution complète)."],
  avertissement: "Schéma : les pastilles de la balance sont une représentation symbolique des charges, pas un nombre réel d'ions.",
  defaut: { c: { Na: 0.1, Ca: 0.05, Cl: 0.1 }, compl: "Cl" },
  Scene,
  Controles,
  etapes,
  guidees,
  defis,
};
export default def;
