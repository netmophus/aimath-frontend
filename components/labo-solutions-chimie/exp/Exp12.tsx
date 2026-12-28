"use client";

import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { Ke, concentrationEauPure, fr, nature, pHNeutre, pKe, sci, texSci } from "@/lib/solutionsChimie/chimie";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Avertissement, Btn, CurseurNombre, ResultatsTable, Tex } from "../commun";
import { Scene12 } from "./12/Scene";
import { DEFAUT_12, PH_TEST_MAX, PH_TEST_MIN, etat12, fmtPH, texRacine, type E12 } from "./12/donnees";

function Controles12({ e, set, interactif }: { e: E12; set: (p: Partial<E12>) => void; interactif: boolean; mode: string }) {
  const s = etat12(e);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Température (trois valeurs du programme)" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Température :</span>
        {TEMPERATURES.map((t) => (
          <Btn key={t} pressed={e.T === t} plein={e.T === t} disabled={!interactif} onClick={() => set({ T: t as Temperature })}>{t} °C</Btn>
        ))}
      </div>
      <div className="min-w-0 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm text-[#102A66]">
        <p className="m-0 font-semibold">Eau pure à {e.T} °C</p>
        <Tex expr={`K_e=10^{-${pKe(e.T)}}\\qquad[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=\\sqrt{K_e}=\\sqrt{10^{-${pKe(e.T)}}}=${texRacine(e.T)}\\ \\mathrm{mol\\cdot L^{-1}}`} bloc />
        <Tex expr={`\\mathrm{pH}_{\\text{neutre}}=\\dfrac{\\mathrm{p}K_e}{2}=\\dfrac{${pKe(e.T)}}{2}=${String(s.phN).replace(".", "{,}")}`} bloc />
      </div>
      <ResultatsTable
        titre="Eau pure aux trois températures"
        lignes={TEMPERATURES.map((t) => ({
          grandeur: `${t === e.T ? "▶ " : ""}${t} °C`,
          valeur: `$K_e=${texSci(Ke(t), 1)}$ ; $[\\mathrm{H_3O^+}]=${texSci(concentrationEauPure(t), 2)}$ ; pH neutre $${String(pHNeutre(t)).replace(".", "{,}")}$`,
        }))}
      />
      <CurseurNombre
        etiquette="pH d'une solution à tester"
        valeur={e.pHtest}
        onChange={(v) => set({ pHtest: Math.round(v * 10) / 10 })}
        min={PH_TEST_MIN}
        max={PH_TEST_MAX}
        pas={0.1}
        decimales={1}
        disabled={!interactif}
      />
      <p className="m-0 text-sm font-semibold text-[#102A66]" aria-live="polite">
        À {e.T} °C, une solution de pH {fmtPH(e.pHtest)} est <span className="text-[#2563EB]">{s.nature}</span> (le pH neutre vaut {fmtPH(s.phN)}).
      </p>
      <Avertissement texte="Valeurs conventionnelles arrondies du programme, pour trois températures seulement. Il n'y a volontairement aucune valeur intermédiaire : pas de curseur de température. Le dessin est schématique : le nombre d'ions dessinés ne représente pas le nombre réel." />
    </div>
  );
}

const etapes: EtapeComprendre<E12>[] = [
  {
    titre: "Eau pure à 25 °C",
    quoi: "À 25 °C, $K_e=10^{-14}$ et l'eau pure contient autant d'ions $\\mathrm{H_3O^+}$ que d'ions $\\mathrm{OH^-}$.",
    pourquoi: "Chaque autoprotolyse forme un ion de chaque sorte : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
    propriete: "Dans l'eau pure, $K_e=[\\mathrm{H_3O^+}]^2$ donc $[\\mathrm{H_3O^+}]=\\sqrt{K_e}$.",
    resultat: "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=\\sqrt{10^{-14}}=10^{-7}$ mol·L⁻¹ ; $\\mathrm{pH}_{\\text{neutre}}=14/2=7$.",
    etat: { T: 25, pHtest: 7 },
  },
  {
    titre: "Eau pure à 0 °C",
    quoi: "À 0 °C, $K_e=10^{-15}$ : l'eau pure contient moins d'ions qu'à 25 °C.",
    pourquoi: "$K_e$ diminue quand la température baisse.",
    propriete: "$[\\mathrm{H_3O^+}]=\\sqrt{10^{-15}}=10^{-7{,}5}\\approx3{,}2\\times10^{-8}$ mol·L⁻¹.",
    resultat: "$\\mathrm{pH}_{\\text{neutre}}=\\mathrm{p}K_e/2=15/2=7{,}5$.",
    etat: { T: 0, pHtest: 7.5 },
  },
  {
    titre: "Eau pure à 60 °C",
    quoi: "À 60 °C, $K_e=10^{-13}$ : l'eau pure contient plus d'ions qu'à 25 °C.",
    pourquoi: "$K_e$ augmente quand la température monte.",
    propriete: "$[\\mathrm{H_3O^+}]=\\sqrt{10^{-13}}=10^{-6{,}5}\\approx3{,}2\\times10^{-7}$ mol·L⁻¹.",
    resultat: "$\\mathrm{pH}_{\\text{neutre}}=13/2=6{,}5$.",
    etat: { T: 60, pHtest: 6.5 },
  },
  {
    titre: "Toujours neutre, mais pas au même pH",
    quoi: "À chaque température, l'eau pure a autant d'ions $\\mathrm{H_3O^+}$ que d'ions $\\mathrm{OH^-}$ : elle est neutre.",
    pourquoi: "La neutralité acido-basique s'écrit $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ ; ce n'est pas la même chose que l'électroneutralité.",
    propriete: "Le pH de neutralité vaut $\\mathrm{p}K_e/2$ : $7{,}5$ à 0 °C, $7$ à 25 °C, $6{,}5$ à 60 °C.",
    resultat: "Entre 0 et 60 °C, le pH neutre baisse d'une unité : le nombre 7 n'est pas universel.",
    etat: { T: 60, pHtest: 6.5 },
  },
  {
    titre: "Un pH de 7 à 60 °C",
    quoi: "À 60 °C, une solution de pH $7$ est classée comme basique.",
    pourquoi: "Son pH est supérieur au pH de neutralité $6{,}5$ de cette température.",
    propriete: "Acide : $\\mathrm{pH}<\\mathrm{pH}_{\\text{neutre}}$ ; basique : $\\mathrm{pH}>\\mathrm{pH}_{\\text{neutre}}$.",
    resultat: "Le même pH $7$ est neutre à 25 °C et basique à 60 °C : le classement dépend de la température.",
    etat: { T: 60, pHtest: 7 },
  },
  {
    titre: "Des valeurs conventionnelles",
    quoi: "Le programme donne trois valeurs : $10^{-15}$, $10^{-14}$ et $10^{-13}$ pour 0, 25 et 60 °C.",
    pourquoi: "Ce sont des valeurs arrondies, adaptées à des calculs sans machine.",
    propriete: "On n'interpole pas : pour une autre température, ces trois valeurs ne s'appliquent pas.",
    resultat: "Dans le laboratoire, la température se choisit avec trois boutons, jamais avec un curseur continu.",
    etat: { T: 25, pHtest: 7 },
  },
];

const nom = (T: number) => `${T} °C`;
const guidees: ActiviteGuidee<E12>[] = [
  {
    id: "e12-g1",
    titre: "L'eau pure à 25 °C",
    situation: "Le programme donne $K_e=10^{-14}$ à 25 °C. Tu pars d'un réglage à 0 °C.",
    depart: { T: 0, pHtest: 7 },
    manipulation: "Choisis 25 °C avec le bouton de température.",
    manipulee: (e) => e.T === 25,
    prediction: {
      question: "Dans l'eau pure à 25 °C, que vaut $[\\mathrm{H_3O^+}]$ ?",
      choix: ["$10^{-7}$ mol·L⁻¹", "$10^{-14}$ mol·L⁻¹", "$7$ mol·L⁻¹"],
      bonne: 0,
    },
    observation: (e) => {
      const s = etat12(e);
      return `À ${nom(e.T)} : Ke = ${sci(s.Ke, 1)}, donc [H₃O⁺] = [OH⁻] = √Ke = ${sci(s.c, 2)} mol·L⁻¹, et le pH neutre vaut ${fmtPH(s.phN)}.`;
    },
    verification: "Compare ta prédiction à la ligne de l'encadré « Eau pure ».",
    explication: "Dans l'eau pure, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ donc $K_e=[\\mathrm{H_3O^+}]^2$ et $[\\mathrm{H_3O^+}]=\\sqrt{10^{-14}}=10^{-7}$ mol·L⁻¹. La valeur $10^{-14}$ est $K_e$, pas la concentration.",
    conclusion: "À 25 °C, l'eau pure a $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=10^{-7}$ mol·L⁻¹ et un pH de $7$.",
  },
  {
    id: "e12-g2",
    titre: "Chauffer l'eau pure",
    situation: "Tu compares l'eau pure à 25 °C et à 60 °C, en passant d'un bécher à l'autre sur le dessin.",
    depart: { T: 25, pHtest: 7 },
    manipulation: "Choisis 60 °C et regarde le nombre d'ions dessinés dans chaque bécher.",
    manipulee: (e) => e.T === 60,
    prediction: {
      question: "Quand la température passe de 25 à 60 °C, la concentration $[\\mathrm{H_3O^+}]$ de l'eau pure :",
      choix: ["augmente (environ 3 fois)", "diminue", "ne change pas"],
      bonne: 0,
    },
    observation: (e) => {
      const s = etat12(e);
      return `À ${nom(e.T)} : [H₃O⁺] = [OH⁻] = ${sci(s.c, 2)} mol·L⁻¹, soit ${fr(s.rapport25, 2)} fois la valeur à 25 °C (${sci(concentrationEauPure(25), 1)} mol·L⁻¹). L'eau pure reste neutre : les deux concentrations sont égales.`;
    },
    verification: "Compare ta prédiction au rapport affiché dans l'observation.",
    explication: "$K_e$ passe de $10^{-14}$ à $10^{-13}$ : il est multiplié par $10$. Comme $[\\mathrm{H_3O^+}]=\\sqrt{K_e}$, la concentration est multipliée par $\\sqrt{10}\\approx3{,}2$.",
    conclusion: "Quand la température monte, $K_e$ augmente : l'eau pure contient davantage d'ions, toujours en nombre égal pour $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$.",
  },
  {
    id: "e12-g3",
    titre: "Un pH de 7 n'est pas toujours neutre",
    situation: "Une solution a un pH de $7{,}0$. Tu la classes à 60 °C.",
    depart: { T: 25, pHtest: 6.5 },
    manipulation: "Choisis 60 °C et règle le pH testé à 7,0.",
    manipulee: (e) => e.T === 60 && Math.abs(e.pHtest - 7) < 0.05,
    prediction: {
      question: "À 60 °C, une solution de pH $7{,}0$ est :",
      choix: ["acide", "neutre", "basique"],
      bonne: 2,
    },
    observation: (e) => {
      const s = etat12(e);
      return `À ${nom(e.T)}, le pH neutre vaut ${fmtPH(s.phN)}. Une solution de pH ${fmtPH(e.pHtest)} est ${s.nature}.`;
    },
    verification: "Compare ta prédiction à la phrase en gras sous le curseur.",
    explication: "À 60 °C, $\\mathrm{pH}_{\\text{neutre}}=13/2=6{,}5$. Le pH $7{,}0$ est supérieur à $6{,}5$ : $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$, donc la solution est basique.",
    conclusion: "On compare toujours le pH au pH de neutralité de la température considérée : $7$ n'est la valeur neutre qu'à 25 °C.",
  },
];

// --- Défis ---------------------------------------------------------------------------------------------------------------

const defi1: DefiGen<E12> = {
  id: "e12-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const T = choisir(r, TEMPERATURES);
    const ordre = (n: number) => {
      const o = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [o[i], o[j]] = [o[j], o[i]];
      }
      return o;
    };
    if (r() < 0.5) {
      const vals = [6.5, 7, 7.5, 14];
      const texte = vals.map((v) => `$${String(v).replace(".", "{,}")}$`);
      const o = ordre(4);
      const bonne = vals.indexOf(pHNeutre(T));
      return {
        id: "e12-d1",
        niveau: "decouverte" as const,
        titre: "Défi 1 — Le pH de l'eau pure",
        consigne: `Quel est le pH de l'eau pure à ${T} °C ?`,
        donnees: [`Température : ${T} °C`, `À cette température, $K_e=10^{-${pKe(T)}}$`],
        saisie: "choix" as const,
        choix: { options: o.map((i) => texte[i]), bonne: o.indexOf(bonne) },
        indices: ["Dans l'eau pure, la solution est neutre : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.", "Le pH de neutralité vaut $\\mathrm{p}K_e/2$."],
        correction: `$\\mathrm{p}K_e=${pKe(T)}$ à ${T} °C, donc $\\mathrm{pH}_{\\text{neutre}}=\\dfrac{${pKe(T)}}{2}=${String(pHNeutre(T)).replace(".", "{,}")}$.\nNe confonds pas pH et $\\mathrm{p}K_e$ : à ${T} °C, $\\mathrm{p}K_e=${pKe(T)}$ (14 n'est la valeur de $\\mathrm{p}K_e$ qu'à 25 °C), et le pH de l'eau pure en est la moitié.`,
      };
    }
    const vals = [15, 14, 13, 7];
    const texte = vals.map((v) => `$10^{-${v}}$`);
    const o = ordre(4);
    const bonne = vals.indexOf(pKe(T));
    return {
      id: "e12-d1",
      niveau: "decouverte" as const,
      titre: "Défi 1 — Le produit ionique selon la température",
      consigne: `Quelle est la valeur de $K_e$ à ${T} °C d'après le programme ?`,
      donnees: [`Température : ${T} °C`],
      saisie: "choix" as const,
      choix: { options: o.map((i) => texte[i]), bonne: o.indexOf(bonne) },
      indices: ["Le programme donne trois valeurs : une par température (0, 25 et 60 °C).", "$K_e$ augmente quand la température monte."],
      correction: `Valeurs du programme : $K_e=10^{-15}$ à 0 °C, $10^{-14}$ à 25 °C, $10^{-13}$ à 60 °C. À ${T} °C : $K_e=10^{-${pKe(T)}}$.\nLa valeur $10^{-7}$ est une concentration d'eau pure à 25 °C, pas $K_e$.`,
    };
  },
};

const defi2: DefiGen<E12> = {
  id: "e12-d2",
  niveau: "application",
  tirer: (r) => {
    const T = choisir(r, TEMPERATURES);
    const base = { id: "e12-d2", niveau: "application" as const, saisie: "nombre" as const };
    const sorte = r();
    if (sorte < 0.65) {
      const c = concentrationEauPure(T);
      const ion = sorte < 0.33 ? "H_3O^+" : "OH^-";
      return {
        ...base,
        titre: "Défi 2 — Concentration des ions dans l'eau pure",
        consigne: `Calcule $[\\mathrm{${ion}}]$ de l'eau pure, en mol·L⁻¹ (réponse acceptée à 6 % près).`,
        donnees: [`Température : ${T} °C`, `$K_e = 10^{-${pKe(T)}}$`],
        nombre: { attendu: c, tolRel: 0.06, unite: "mol·L⁻¹", invite: "Ex. 3,2e-8" },
        erreursTypiques: [{ valeur: Ke(T), message: "Tu as donné $K_e$. Dans l'eau pure, $K_e=[\\mathrm{H_3O^+}]^2$ : prends la racine carrée." }],
        indices: ["Dans l'eau pure, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.", "Alors $K_e=[\\mathrm{H_3O^+}]^2$.", "Prends la racine carrée : $\\sqrt{10^{-n}}=10^{-n/2}$."],
        correction: `$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ donc $K_e=[\\mathrm{H_3O^+}]^2$ et $[\\mathrm{H_3O^+}]=\\sqrt{K_e}=\\sqrt{10^{-${pKe(T)}}}=${texRacine(T)}$ mol·L⁻¹.\nValeur numérique : ${sci(c, 2)} mol·L⁻¹. Une réponse à 6 % près est acceptée (par exemple $3\\times10^{-7}$ pour $3{,}2\\times10^{-7}$).`,
      };
    }
    const p = pHNeutre(T);
    return {
      ...base,
      titre: "Défi 2 — pH de neutralité",
      consigne: "Calcule le pH de l'eau pure (pH de neutralité) à cette température.",
      donnees: [`Température : ${T} °C`, `$K_e = 10^{-${pKe(T)}}$`],
      nombre: { attendu: p, tolAbs: 0.02, invite: "Ex. 7,5" },
      erreursTypiques: [{ valeur: pKe(T), tolRel: 0.001, message: `Tu as donné $\\mathrm{p}K_e=${pKe(T)}$. Le pH de neutralité vaut la moitié de $\\mathrm{p}K_e$.` }],
      indices: ["Calcule d'abord $\\mathrm{p}K_e=-\\log K_e$.", "Le pH de neutralité vaut $\\mathrm{p}K_e/2$."],
      correction: `$\\mathrm{p}K_e=-\\log K_e=${pKe(T)}$ ; $\\mathrm{pH}_{\\text{neutre}}=\\dfrac{\\mathrm{p}K_e}{2}=\\dfrac{${pKe(T)}}{2}=${String(p).replace(".", "{,}")}$.`,
    };
  },
};

const NATURES = ["acide", "neutre", "basique"] as const;
const defi3: DefiGen<E12> = {
  id: "e12-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    const paires: Array<[number, number]> = [[0, 25], [0, 60], [25, 60]];
    const [T1, T2] = choisir(r, paires);
    const pH = surGrille(r, 6.0, 8.0, 0.1);
    const juste = [nature(pH, T1), nature(pH, T2)] as const;
    const tous: Array<readonly [string, string]> = [];
    for (const a of NATURES) for (const b of NATURES) tous.push([a, b]);
    const autres = tous.filter(([a, b]) => !(a === juste[0] && b === juste[1]));
    const melange = [...autres];
    for (let i = melange.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [melange[i], melange[j]] = [melange[j], melange[i]];
    }
    const lot = [juste as readonly [string, string], ...melange.slice(0, 3)];
    for (let i = lot.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [lot[i], lot[j]] = [lot[j], lot[i]];
    }
    const txt = (c: readonly [string, string]) => `À ${T1} °C : ${c[0]} ; à ${T2} °C : ${c[1]}`;
    const bonne = lot.findIndex((c) => c[0] === juste[0] && c[1] === juste[1]);
    const d: Defi<E12> = {
      id: "e12-d3",
      niveau: "raisonnement",
      titre: "Défi 3 — Même pH, deux températures",
      consigne: "Une solution a le pH indiqué. Comment la classes-tu aux deux températures ?",
      donnees: [`pH = ${fmtPH(pH)}`, `Températures : ${T1} °C et ${T2} °C`],
      saisie: "choix",
      choix: { options: lot.map(txt), bonne },
      indices: ["Cherche le pH de neutralité à chaque température : $\\mathrm{p}K_e/2$.", "Une solution est acide si son pH est inférieur au pH neutre, basique s'il est supérieur."],
      correction: `$\\mathrm{pH}_{\\text{neutre}}$ : $${String(pHNeutre(T1)).replace(".", "{,}")}$ à ${T1} °C et $${String(pHNeutre(T2)).replace(".", "{,}")}$ à ${T2} °C.\nAvec pH $=${fmtPH(pH).replace(",", "{,}")}$ : ${txt(juste)}.\nOn compare toujours le pH au pH de neutralité de la température considérée.`,
    };
    return d;
  },
};

const def: ExperienceDef<E12> = {
  num: 12,
  famille: "autoprotolyse",
  titre: "Influence de la température",
  objectifs: [4, 5],
  resume: "Compare l'eau pure à 0, 25 et 60 °C : $K_e$, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=\\sqrt{K_e}$ et pH de neutralité.",
  hypotheses: [
    "Eau pure (ou solution à l'équilibre) à l'une des trois températures du programme.",
    "Valeurs conventionnelles arrondies : $K_e=10^{-15}$, $10^{-14}$, $10^{-13}$ ; $\\mathrm{p}K_e=15$, $14$, $13$.",
    "Aucune interpolation entre les températures.",
  ],
  avertissement: "Schéma : le nombre d'ions dessinés ne représente pas le nombre réel ; il donne seulement l'ordre de variation.",
  defaut: DEFAUT_12,
  Scene: Scene12,
  Controles: Controles12,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
};
export default def;
