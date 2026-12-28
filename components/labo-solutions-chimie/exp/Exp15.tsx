"use client";

/** Expérience 15 — Solutions acides, neutres et basiques (objectifs 6 et 7). */
import type { ExperienceDef, Defi } from "@/lib/solutionsChimie/types";
import { concentrationEauPure, etatDepuisPH, fr, nature, pHNeutre, pKe, type Nature } from "@/lib/solutionsChimie/chimie";
import { TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { choisir } from "@/lib/solutionsChimie/rng";
import { Btn, CurseurNombre, ResultatsTable, Riche } from "../commun";
import { BoutonsTemperature, PH_MIN, SYMBOLE_NATURE, TXT_NATURE, clampPH, phMax, positionLog, sciC, texC, tn } from "./13/ph";

export interface E15 {
  pHA: number;
  pHB: number;
  pHC: number;
  T: Temperature;
  voir: boolean;
}

const CLES = ["pHA", "pHB", "pHC"] as const;
const LETTRES = ["A", "B", "C"] as const;

function Scene({ e }: { e: E15 }) {
  const T = e.T;
  const etats = CLES.map((c) => etatDepuisPH(clampPH(e[c], T), T));
  const HMAX = 140, BASE = 400;
  return (
    <svg viewBox="0 0 600 500" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Trois béchers de pH différents et comparaison de leurs concentrations</title>
      <desc>{`À ${T} °C, pH de neutralité ${fr(pHNeutre(T), 1)}. ` + etats.map((s, i) => `Bécher ${LETTRES[i]} : pH ${fr(s.pH, 1)}, [H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹, [OH⁻] = ${sciC(s.oh)} mol·L⁻¹${e.voir ? `, ${TXT_NATURE[s.nature]}` : ""}.`).join(" ")}</desc>
      <defs>
        <pattern id="e15-hach" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#FEE2E2" /><line x1="0" y1="0" x2="0" y2="10" stroke="#B91C1C" strokeWidth="3" /></pattern>
        <pattern id="e15-pts" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#DBEAFE" /><circle cx="6" cy="6" r="2.6" fill="#1D4ED8" /></pattern>
      </defs>
      <text x={300} y={28} fontSize={22} textAnchor="middle" fill="#102A66" fontWeight={700}>{`À ${T} °C : pH de neutralité = pKe/2 = ${fr(pHNeutre(T), 1)}`}</text>
      {etats.map((s, i) => {
        const cx = 100 + i * 200;
        const fond = e.voir ? (s.nature === "acide" ? "url(#e15-hach)" : s.nature === "basique" ? "url(#e15-pts)" : "#F0FDF4") : "#fff";
        const xh = cx - 70, xo = cx + 10;
        return (
          <g key={i}>
            <path d={`M${cx - 60} 50 L${cx - 55} 160 Q${cx - 55} 170 ${cx - 45} 170 L${cx + 45} 170 Q${cx + 55} 170 ${cx + 55} 160 L${cx + 60} 50`} fill="#fff" stroke="#102A66" strokeWidth={3} />
            <path d={`M${cx - 58} 90 L${cx - 55} 160 Q${cx - 55} 168 ${cx - 45} 168 L${cx + 45} 168 Q${cx + 55} 168 ${cx + 55} 160 L${cx + 58} 90 Z`} fill={fond} stroke="#102A66" strokeWidth={1.5} />
            <text x={cx} y={135} fontSize={30} fontWeight={700} textAnchor="middle" fill="#102A66" stroke="#fff" strokeWidth={6} paintOrder="stroke">{LETTRES[i]}</text>
            <text x={cx} y={202} fontSize={24} fontWeight={700} textAnchor="middle" fill="#102A66">{`pH ${fr(s.pH, 1)}`}</text>
            <rect x={xh} y={BASE - HMAX} width={60} height={HMAX} fill="#fff" stroke="#9fb4e6" />
            <rect x={xh} y={BASE - Math.max(2, HMAX * positionLog(s.h3o))} width={60} height={Math.max(2, HMAX * positionLog(s.h3o))} fill="#2563EB" />
            <rect x={xo} y={BASE - HMAX} width={60} height={HMAX} fill="#fff" stroke="#9fb4e6" />
            <rect x={xo} y={BASE - Math.max(2, HMAX * positionLog(s.oh))} width={60} height={Math.max(2, HMAX * positionLog(s.oh))} fill="#B45309" />
            <rect x={xo} y={BASE - Math.max(2, HMAX * positionLog(s.oh))} width={60} height={Math.max(2, HMAX * positionLog(s.oh))} fill="url(#e15-hach)" opacity={0.45} />
            <text x={xh + 30} y={BASE + 28} fontSize={22} textAnchor="middle" fill="#102A66">H₃O⁺</text>
            <text x={xo + 30} y={BASE + 28} fontSize={22} textAnchor="middle" fill="#102A66">OH⁻</text>
            <text x={cx} y={BASE + 62} fontSize={24} fontWeight={700} textAnchor="middle" fill="#102A66">{e.voir ? TXT_NATURE[s.nature] : "?"}</text>
            <text x={cx} y={BASE + 90} fontSize={22} textAnchor="middle" fill="#102A66">{e.voir ? `H₃O⁺ ${SYMBOLE_NATURE[s.nature]} OH⁻` : "H₃O⁺ ? OH⁻"}</text>
          </g>
        );
      })}
      <text x={300} y={230} fontSize={22} textAnchor="middle" fill="#102A66">Barres : échelle logarithmique de 10⁻¹⁶ à 10 mol·L⁻¹</text>
    </svg>
  );
}

const nomNature = (n: Nature) => TXT_NATURE[n];

function Controles({ e, set, interactif }: { e: E15; set: (p: Partial<E15>) => void; interactif: boolean }) {
  const T = e.T;
  const etats = CLES.map((c) => etatDepuisPH(clampPH(e[c], T), T));
  return (
    <div className="flex flex-col gap-3">
      <BoutonsTemperature
        T={T}
        disabled={!interactif}
        onChange={(t) => set({ T: t, pHA: clampPH(e.pHA, t), pHB: clampPH(e.pHB, t), pHC: clampPH(e.pHC, t) })}
      />
      {CLES.map((c, i) => (
        <CurseurNombre key={c} etiquette={`pH du bécher ${LETTRES[i]}`} valeur={etats[i].pH} onChange={(v) => set({ [c]: v } as Partial<E15>)} min={PH_MIN} max={phMax(T)} pas={0.1} decimales={1} disabled={!interactif} />
      ))}
      <Btn pressed={e.voir} disabled={!interactif} onClick={() => set({ voir: !e.voir })}>
        {e.voir ? "Masquer le caractère (à toi de le trouver)" : "Afficher le caractère"}
      </Btn>
      <ResultatsTable
        titre="Résultats"
        lignes={[
          { grandeur: "pH de neutralité $\\dfrac{pK_e}{2}$", valeur: fr(pHNeutre(T), 1) },
          ...etats.map((s, i) => ({
            grandeur: `Bécher ${LETTRES[i]}`,
            valeur: `pH ${fr(s.pH, 1)} : ${e.voir ? nomNature(s.nature) : "?"}`,
          })),
          ...etats.map((s, i) => ({
            grandeur: `$[\\mathrm{H_3O^+}]$ ; $[\\mathrm{OH^-}]$ (${LETTRES[i]})`,
            valeur: `$${texC(s.h3o)}$ ; $${texC(s.oh)}$`,
            unite: "mol·L⁻¹",
          })),
        ]}
      />
      <p className="m-0 text-sm text-fh-ardoise">
        <Riche texte="Attention : toute solution est électriquement neutre (électroneutralité). Les mots « acide, neutre, basique » comparent seulement $[\mathrm{H_3O^+}]$ et $[\mathrm{OH^-}]$." />
      </p>
    </div>
  );
}

const etapes: ExperienceDef<E15>["etapes"] = [
  {
    titre: "Trois béchers à 25 °C",
    quoi: "Les béchers A, B et C ont pour pH 3, 7 et 11 à 25 °C. Les barres comparent $[\\mathrm{H_3O^+}]$ et $[\\mathrm{OH^-}]$.",
    pourquoi: "Dans l'eau, les deux concentrations sont liées : quand l'une augmente, l'autre diminue.",
    propriete: "$K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=10^{-14}$ à 25 °C.",
    resultat: "A : $[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$ (acide) ; C : $[\\mathrm{H_3O^+}]<[\\mathrm{OH^-}]$ (basique).",
    etat: { pHA: 3, pHB: 7, pHC: 11, T: 25, voir: true },
  },
  {
    titre: "Le bécher neutre",
    quoi: "Dans le bécher B, les deux barres ont la même longueur : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=10^{-7}$ mol·L⁻¹.",
    pourquoi: "Une solution neutre vérifie $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=\\sqrt{K_e}$.",
    propriete: "$pH_{neutre}=\\dfrac{pK_e}{2}$.",
    resultat: "À 25 °C, $pH_{neutre}=\\dfrac{14}{2}=7$.",
    etat: { pHA: 3, pHB: 7, pHC: 11, T: 25, voir: true },
  },
  {
    titre: "Le même pH à 60 °C",
    quoi: "Tu passes à 60 °C sans changer les pH : le pH de neutralité devient 6,5. Le bécher B (pH 7) devient basique.",
    pourquoi: "$K_e$ augmente avec la température ($pK_e=13$ à 60 °C), donc $\\dfrac{pK_e}{2}$ diminue.",
    propriete: "La classification compare le pH à $\\dfrac{pK_e}{2}$.",
    resultat: "Un même pH ne désigne pas la même classification à toutes les températures.",
    etat: { pHA: 3, pHB: 7, pHC: 11, T: 60, voir: true },
  },
  {
    titre: "Le même pH à 0 °C",
    quoi: "À 0 °C, $pK_e=15$ et le pH de neutralité vaut 7,5. Le bécher B (pH 7) est cette fois acide.",
    pourquoi: "Le pH 7 est inférieur à 7,5 : $[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$.",
    propriete: "$pH_{neutre}=\\dfrac{pK_e}{2}=\\dfrac{15}{2}=7{,}5$ (valeur conventionnelle).",
    resultat: "Le pH 7 est neutre à 25 °C, acide à 0 °C, basique à 60 °C.",
    etat: { pHA: 3, pHB: 7, pHC: 11, T: 0, voir: true },
  },
  {
    titre: "Rendre B neutre à 0 °C",
    quoi: "Tu règles le bécher B sur pH 7,5 : les barres redeviennent égales.",
    pourquoi: "À 0 °C, $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=\\sqrt{10^{-15}}=10^{-7{,}5}$ mol·L⁻¹.",
    propriete: "Neutre signifie $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
    resultat: "B est neutre : pH = 7,5 à 0 °C.",
    etat: { pHA: 3, pHB: 7.5, pHC: 11, T: 0, voir: true },
  },
  {
    titre: "Électroneutralité et neutralité",
    quoi: "Même dans le bécher A (acide), la solution n'a aucune charge globale.",
    pourquoi: "Les ions positifs (dont $\\mathrm{H_3O^+}$) sont compensés par des ions négatifs : $\\sum_i z_i[A_i]=0$.",
    propriete: "Électroneutralité : propriété de toute solution. Neutralité acido-basique : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
    resultat: "Ne confonds pas « électriquement neutre » et « neutre » au sens du pH.",
    etat: { pHA: 3, pHB: 7, pHC: 11, T: 25, voir: true },
  },
  {
    titre: "Des états hypothétiques",
    quoi: "Tu compares ici un même pH pour trois températures, comme trois situations distinctes.",
    pourquoi: "Chauffer réellement une solution peut aussi faire évoluer son pH : le modèle ne le prédit pas.",
    propriete: "Le modèle étudié fixe $K_e$ à chaque température ; il ne décrit pas le chauffage.",
    resultat: "Tu étudies des états possibles, pas la transformation d'un même échantillon que l'on chauffe.",
    etat: { pHA: 3, pHB: 7, pHC: 11, T: 25, voir: true },
  },
];

const D: E15 = { pHA: 3, pHB: 7, pHC: 11, T: 25, voir: true };
const txtEtat = (e: E15) => {
  const s = etatDepuisPH(clampPH(e.pHB, e.T), e.T);
  return `À ${e.T} °C, le bécher B a un pH de ${fr(s.pH, 1)} (pH de neutralité ${fr(s.neutre, 1)}) : [H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹ et [OH⁻] = ${sciC(s.oh)} mol·L⁻¹ ; solution ${TXT_NATURE[s.nature]}.`;
};

const guidees: ExperienceDef<E15>["guidees"] = [
  {
    id: "e15-g1",
    titre: "Un pH un peu inférieur à 7",
    situation: "À 25 °C, le bécher B est neutre (pH 7).",
    depart: D,
    manipulation: "Règle le bécher B sur pH 6,5, la température restant à 25 °C.",
    manipulee: (e) => e.T === 25 && Math.abs(e.pHB - 6.5) < 0.05,
    prediction: { question: "Le bécher B à pH 6,5 et 25 °C est…", choix: ["acide", "neutre", "basique"], bonne: 0 },
    observation: txtEtat,
    verification: "Compare les deux barres du bécher B : laquelle est la plus longue ?",
    explication: "Le pH 6,5 est inférieur à $\\dfrac{pK_e}{2}=7$ : $[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$.",
    conclusion: "À 25 °C, tout pH inférieur à 7 correspond à une solution acide.",
  },
  {
    id: "e15-g2",
    titre: "Passer le bécher B à 60 °C",
    situation: "Le bécher B a pH 7 : il est neutre à 25 °C.",
    depart: D,
    manipulation: "Garde pH 7 pour B et choisis 60 °C.",
    manipulee: (e) => e.T === 60 && Math.abs(e.pHB - 7) < 0.05,
    prediction: { question: "À 60 °C, un pH de 7 correspond à une solution…", choix: ["acide", "neutre", "basique"], bonne: 2 },
    observation: txtEtat,
    verification: "Regarde les barres du bécher B : $[\\mathrm{OH^-}]$ est-elle devenue plus grande que $[\\mathrm{H_3O^+}]$ ?",
    explication: "À 60 °C, $pK_e=13$ : $pH_{neutre}=6{,}5$. Comme $7>6{,}5$, on a $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$.",
    conclusion: "Neutre ne veut pas dire « pH 7 » : cela veut dire $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.",
  },
  {
    id: "e15-g3",
    titre: "Trouver le pH neutre à 0 °C",
    situation: "À 0 °C, $K_e=10^{-15}$ (valeur du programme).",
    depart: D,
    manipulation: "Choisis 0 °C et règle B pour que les deux barres aient la même longueur.",
    manipulee: (e) => e.T === 0 && Math.abs(e.pHB - 7.5) < 0.05,
    prediction: { question: "À 0 °C, quel pH rend la solution neutre ?", choix: ["6,5", "7", "7,5"], bonne: 2 },
    observation: txtEtat,
    verification: "Vérifie que les valeurs de $[\\mathrm{H_3O^+}]$ et de $[\\mathrm{OH^-}]$ du tableau sont égales.",
    explication: "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=\\sqrt{10^{-15}}$, donc $pH=\\dfrac{pK_e}{2}=7{,}5$.",
    conclusion: "Le pH de neutralité vaut $\\dfrac{pK_e}{2}$ : il dépend de la température.",
  },
];

function defi1(rng: () => number): Defi<E15> {
  const T = choisir(rng, TEMPERATURES);
  const voulue = choisir(rng, [0, 1, 2] as const);
  const ecart = choisir(rng, [0.5, 1, 1.5]);
  const p = Number((pHNeutre(T) + (voulue === 0 ? -ecart : voulue === 2 ? ecart : 0)).toFixed(1));
  const rel = p < pKe(T) / 2 - 1e-9 ? 0 : p > pKe(T) / 2 + 1e-9 ? 2 : 1;
  const ordre = [0, 1, 2];
  for (let i = ordre.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
  }
  const lesOptions = ["$[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$", "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$", "$[\\mathrm{H_3O^+}]<[\\mathrm{OH^-}]$"];
  return {
    id: "e15-d1", niveau: "decouverte", titre: "Comparer [H₃O⁺] et [OH⁻]",
    consigne: "Quelle comparaison est correcte pour cette solution ?",
    donnees: [`Température : $${T}\\ °\\mathrm{C}$ ($pK_e=${pKe(T)}$)`, `$pH=${tn(p, 1)}$`],
    saisie: "choix",
    choix: { options: ordre.map((i) => lesOptions[i]), bonne: ordre.indexOf(rel) },
    indices: ["Calcule le pH de neutralité $\\dfrac{pK_e}{2}$.", `Ici il vaut ${fr(pKe(T) / 2, 1)}.`, "Un pH plus petit que celui de neutralité signifie $[\\mathrm{H_3O^+}]$ plus grande."],
    correction: `$pH_{neutre}=\\dfrac{${pKe(T)}}{2}=${tn(pKe(T) / 2, 1)}$ à ${T} °C. Le pH ${fr(p, 1)} est ${rel === 0 ? "inférieur" : rel === 2 ? "supérieur" : "égal"} à cette valeur, donc ${["$[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$ (acide)", "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ (neutre)", "$[\\mathrm{H_3O^+}]<[\\mathrm{OH^-}]$ (basique)"][rel]}.`,
  };
}

function defi2(rng: () => number): Defi<E15> {
  const T = choisir(rng, TEMPERATURES);
  if (rng() < 0.5) {
    return {
      id: "e15-d2", niveau: "application", titre: "pH de neutralité",
      consigne: "Calcule le pH de neutralité à cette température.",
      donnees: [`Température : $${T}\\ °\\mathrm{C}$`, `$K_e=${texC(10 ** -pKe(T))}$ ($pK_e=${pKe(T)}$)`],
      saisie: "nombre", nombre: { attendu: pKe(T) / 2, tolAbs: 0.03, invite: "Ex. 7" },
      erreursTypiques: [{ valeur: pKe(T), message: "Tu as donné $pK_e$ : divise-le par 2." }],
      indices: ["Une solution neutre vérifie $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.", "Alors $[\\mathrm{H_3O^+}]^2=K_e$, donc $pH=\\dfrac{pK_e}{2}$.", `Calcule $\\dfrac{${pKe(T)}}{2}$.`],
      correction: `$pH_{neutre}=\\dfrac{pK_e}{2}=\\dfrac{${pKe(T)}}{2}=${tn(pKe(T) / 2, 1)}$.`,
    };
  }
  const c = concentrationEauPure(T);
  return {
    id: "e15-d2", niveau: "application", titre: "Concentration d'une solution neutre",
    consigne: "Calcule $[\\mathrm{H_3O^+}]$ (en mol·L⁻¹) d'une solution neutre à cette température.",
    donnees: [`Température : $${T}\\ °\\mathrm{C}$`, `$K_e=${texC(10 ** -pKe(T))}$`],
    saisie: "nombre", nombre: { attendu: c, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-8" },
    erreursTypiques: [{ valeur: 10 ** -pKe(T), message: "Tu as donné $K_e$ : pour une solution neutre, $[\\mathrm{H_3O^+}]=\\sqrt{K_e}$." }],
    indices: ["Neutre : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$.", "Donc $[\\mathrm{H_3O^+}]^2=K_e$.", "$[\\mathrm{H_3O^+}]=\\sqrt{K_e}$."],
    correction: `$[\\mathrm{H_3O^+}]=\\sqrt{K_e}=\\sqrt{${texC(10 ** -pKe(T))}}=${texC(c)}$ mol·L⁻¹.`,
  };
}

function defi3(rng: () => number): Defi<E15> {
  const p = choisir(rng, [6.5, 6.6, 6.7, 6.8, 6.9, 7, 7.1, 7.2, 7.3, 7.4, 7.5]);
  const nat = (T: Temperature): Nature => nature(p, T);
  const decrit = (f: (T: Temperature) => Nature) => `0 °C : ${f(0)} ; 25 °C : ${f(25)} ; 60 °C : ${f(60)}`;
  const bonne = decrit(nat);
  const faux = [decrit(() => "acide"), decrit(() => "basique")];
  const k = Math.floor(rng() * 3);
  const options = [...faux]; options.splice(k, 0, bonne);
  return {
    id: "e15-d3", niveau: "raisonnement", titre: "Un même pH, trois températures",
    consigne: "Quelle description est correcte ? (états possibles, sans chauffage réel d'un échantillon)",
    donnees: [`$pH=${tn(p, 1)}$ pour la solution`, "Neutralité : 7,5 à 0 °C ; 7 à 25 °C ; 6,5 à 60 °C"],
    saisie: "choix", choix: { options, bonne: k },
    indices: ["Compare le pH aux trois pH de neutralité.", "Un pH inférieur à celui de neutralité est acide ; supérieur, basique.", `Ici le pH vaut ${fr(p, 1)}.`],
    correction: `Pour pH ${fr(p, 1)} : à 0 °C (7,5) il est ${nat(0)} ; à 25 °C (7) il est ${nat(25)} ; à 60 °C (6,5) il est ${nat(60)}.\nLe caractère dépend de la température, pas seulement du nombre 7.`,
  };
}

const def: ExperienceDef<E15> = {
  num: 15,
  famille: "ph",
  titre: "Solutions acides, neutres et basiques",
  objectifs: [6, 7],
  resume: "Règle le pH de trois béchers et la température, puis compare $[\\mathrm{H_3O^+}]$ et $[\\mathrm{OH^-}]$.",
  hypotheses: [
    "Valeurs conventionnelles du programme : $pK_e$ = 15, 14, 13 à 0, 25, 60 °C ; aucune interpolation.",
    "On compare des états hypothétiques : chauffer réellement une solution peut faire évoluer son pH, ce que ce modèle ne décrit pas.",
    "Électroneutralité (propriété de toute solution) et neutralité acido-basique ($[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$) sont deux notions différentes.",
  ],
  avertissement: "Résultats simulés ; les barres suivent une échelle logarithmique.",
  defaut: D,
  Scene: (p) => <Scene e={p.e} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} />,
  etapes,
  guidees,
  defis: [
    { id: "e15-d1", niveau: "decouverte", tirer: defi1 },
    { id: "e15-d2", niveau: "application", tirer: defi2 },
    { id: "e15-d3", niveau: "raisonnement", tirer: defi3 },
  ],
};
export default def;
