"use client";

/** Expérience 14 — Calculer et comparer les concentrations ioniques (objectifs 6 et 7). */
import type { ExperienceDef, Defi } from "@/lib/solutionsChimie/types";
import {
  Ke, fr, h3oDepuisPH, nature, ohDepuisH3O, ohDepuisPH, pHNeutre, phDepuisOH, rapportH3O, h3oDepuisOH, pH as phDe,
  type Nature,
} from "@/lib/solutionsChimie/chimie";
import { C_MAX, KE, PKE, TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { choisir, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Btn, ChampNombre, CurseurNombre, ResultatsTable, Riche } from "../commun";
import { BoutonsTemperature, PH_MIN, TXT_NATURE, SYMBOLE_NATURE, p10, phMax, sciC, texC, tn } from "./13/ph";

type Mode = 1 | 2 | 3 | 4;
export interface E14 {
  mode: Mode;
  saisie: string;
  saisie2: string;
  typeKe: "pKe" | "Ke";
  T: Temperature;
  pHB: number;
}

interface Resultat {
  pH: number;
  h3o: number;
  oh: number;
  T: Temperature;
  nature: Nature;
  demarche: string[];
}

const TXT_MODE: Record<Mode, string> = {
  1: "1. pH connu",
  2: "2. [H₃O⁺] connue",
  3: "3. [OH⁻] connue",
  4: "4. Ke ou pKe connu",
};

const proche = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.abs(b);

/** Cherche la température du programme dont Ke (ou pKe) vaut la valeur lue ; null sinon. */
function temperatureDepuis(type: "pKe" | "Ke", v: number): Temperature | null {
  for (const t of TEMPERATURES) if (proche(v, type === "pKe" ? PKE[t] : KE[t])) return t;
  return null;
}

/** Résolution complète selon le mode ; renvoie un message (français) si la saisie n'est pas exploitable. */
export function resoudre(e: E14): Resultat | { erreur: string | null } {
  const lirePH = (brut: string, T: Temperature) => lireNombre(brut, { min: PH_MIN, max: phMax(T), nom: "Le pH" });
  const fin = (pHv: number, h: number, oh: number, T: Temperature, demarche: string[]): Resultat => {
    const n = nature(pHv, T);
    return {
      pH: pHv, h3o: h, oh, T, nature: n,
      demarche: [
        ...demarche,
        `Contrôle : $[\\mathrm{H_3O^+}]\\times[\\mathrm{OH^-}]=${texC(h)}\\times${texC(oh)}\\approx${texC(h * oh)}=K_e$ (${T} °C).`,
        `Le pH de neutralité vaut $\\dfrac{pK_e}{2}=\\dfrac{${PKE[T]}}{2}=${tn(pHNeutre(T), 1)}$ : la solution est ${TXT_NATURE[n]}.`,
      ],
    };
  };
  const T = e.T;
  if (e.mode === 1) {
    const l = lirePH(e.saisie, T);
    if (!l.ok) return { erreur: e.saisie.trim() === "" ? null : l.raison };
    const p = l.valeur, h = h3oDepuisPH(p), oh = ohDepuisPH(p, T);
    return fin(p, h, oh, T, [
      `Donnée : $pH=${tn(p)}$ à ${T} °C ($pK_e=${PKE[T]}$).`,
      `$[\\mathrm{H_3O^+}]=10^{-pH}=${p10(-p)}=${texC(h)}$ mol·L⁻¹.`,
      `$[\\mathrm{OH^-}]=10^{pH-pK_e}=${p10(p - PKE[T])}=${texC(oh)}$ mol·L⁻¹.`,
    ]);
  }
  if (e.mode === 2) {
    const l = lireNombre(e.saisie, { min: Ke(T) / C_MAX, max: C_MAX, strictementPositif: true, nom: "[H₃O⁺]" });
    if (!l.ok) return { erreur: e.saisie.trim() === "" ? null : l.raison };
    const h = l.valeur, p = phDe(h), oh = ohDepuisH3O(h, T);
    return fin(p, h, oh, T, [
      `Donnée : $[\\mathrm{H_3O^+}]=${texC(h)}$ mol·L⁻¹ à ${T} °C.`,
      `$pH=-\\log[\\mathrm{H_3O^+}]=-\\log(${texC(h)})=${tn(p)}$.`,
      `$[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}=\\dfrac{${texC(Ke(T))}}{${texC(h)}}=${texC(oh)}$ mol·L⁻¹.`,
    ]);
  }
  if (e.mode === 3) {
    const l = lireNombre(e.saisie, { min: Ke(T) / C_MAX, max: C_MAX, strictementPositif: true, nom: "[OH⁻]" });
    if (!l.ok) return { erreur: e.saisie.trim() === "" ? null : l.raison };
    const oh = l.valeur, p = phDepuisOH(oh, T), h = h3oDepuisOH(oh, T);
    return fin(p, h, oh, T, [
      `Donnée : $[\\mathrm{OH^-}]=${texC(oh)}$ mol·L⁻¹ à ${T} °C ($pK_e=${PKE[T]}$).`,
      `$pH=pK_e+\\log[\\mathrm{OH^-}]=${PKE[T]}+\\log(${texC(oh)})=${tn(p)}$.`,
      `$[\\mathrm{H_3O^+}]=10^{-pH}=${p10(-p)}=${texC(h)}$ mol·L⁻¹.`,
    ]);
  }
  // mode 4 : Ke ou pKe donné ; la température se déduit des valeurs du programme.
  const lk = lireNombre(e.saisie, { strictementPositif: true, nom: e.typeKe === "pKe" ? "pKe" : "Ke" });
  if (!lk.ok) return { erreur: e.saisie.trim() === "" ? null : lk.raison };
  const Tk = temperatureDepuis(e.typeKe, lk.valeur);
  if (Tk === null) {
    return { erreur: "Valeur non prise en charge : le programme donne pKe = 15, 14 ou 13 (Ke = 10⁻¹⁵, 10⁻¹⁴ ou 10⁻¹³) à 0, 25 ou 60 °C." };
  }
  const lp = lirePH(e.saisie2, Tk);
  if (!lp.ok) return { erreur: e.saisie2.trim() === "" ? null : lp.raison };
  const p = lp.valeur, h = h3oDepuisPH(p), oh = ohDepuisPH(p, Tk);
  return fin(p, h, oh, Tk, [
    `Donnée : ${e.typeKe === "pKe" ? `$pK_e=${PKE[Tk]}$` : `$K_e=${texC(KE[Tk])}$`}, donc $K_e=${texC(KE[Tk])}$ et $pK_e=${PKE[Tk]}$ : la température du programme est ${Tk} °C.`,
    `Donnée : $pH=${tn(p)}$, donc $[\\mathrm{H_3O^+}]=10^{-pH}=${texC(h)}$ mol·L⁻¹.`,
    `$[\\mathrm{OH^-}]=10^{pH-pK_e}=${p10(p - PKE[Tk])}=${texC(oh)}$ mol·L⁻¹.`,
  ]);
}

const estRes = (r: ReturnType<typeof resoudre>): r is Resultat => "pH" in r;

/** Phrase de comparaison : jamais « plus acide », toujours un rapport de concentrations. */
export function phraseComparaison(pHA: number, pHB: number): string {
  const r = rapportH3O(pHA, pHB);
  const fmt = (x: number) => (x >= 1000 ? sciC(x) : fr(x, x < 10 ? 2 : 1));
  if (Math.abs(r - 1) < 1e-9) return "Les deux solutions ont la même [H₃O⁺].";
  return r > 1
    ? `La [H₃O⁺] de A est ${fmt(r)} fois plus grande que celle de B.`
    : `La [H₃O⁺] de A est ${fmt(1 / r)} fois plus petite que celle de B.`;
}

// --- Scène : chaîne [H₃O⁺] – pH – [OH⁻] -------------------------------------------------------------------------------
function Boite({ y, nom, valeur, role }: { y: number; nom: string; valeur: string; role: "donnee" | "calcule" | "attente" }) {
  return (
    <g>
      <rect x={30} y={y} width={540} height={84} rx={12} fill={role === "donnee" ? "#DBEAFE" : "#fff"} stroke="#102A66" strokeWidth={role === "donnee" ? 5 : 2} strokeDasharray={role === "calcule" ? "10 5" : undefined} />
      <text x={48} y={y + 38} fontSize={26} fontWeight={700} fill="#102A66">{nom}</text>
      <text x={552} y={y + 38} fontSize={26} fontWeight={700} fill="#1E3A8A" textAnchor="end">{valeur}</text>
      <text x={48} y={y + 70} fontSize={22} fill="#102A66">{role === "donnee" ? "donnée" : role === "calcule" ? "calculée" : "à calculer"}</text>
    </g>
  );
}
function Scene({ e }: { e: E14 }) {
  const r = resoudre(e);
  const ok = estRes(r);
  const T = ok ? r.T : e.T;
  const role = (cle: "h" | "p" | "o"): "donnee" | "calcule" | "attente" => {
    if (!ok) return "attente";
    const donnee = e.mode === 1 || e.mode === 4 ? "p" : e.mode === 2 ? "h" : "o";
    return donnee === cle ? "donnee" : "calcule";
  };
  return (
    <svg viewBox="0 0 600 430" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Relations entre pH, [H₃O⁺] et [OH⁻]</title>
      <desc>{ok ? `À ${T} °C : pH ${fr(r.pH, 2)}, [H₃O⁺] = ${sciC(r.h3o)} mol·L⁻¹, [OH⁻] = ${sciC(r.oh)} mol·L⁻¹.` : "Saisis une donnée pour calculer les deux autres grandeurs."}</desc>
      <Boite y={10} nom="[H₃O⁺]" valeur={ok ? `${sciC(r.h3o)} mol·L⁻¹` : "—"} role={role("h")} />
      <text x={300} y={128} fontSize={22} textAnchor="middle" fill="#102A66">↕ pH = −log[H₃O⁺] ; [H₃O⁺] = 10^(−pH)</text>
      <Boite y={146} nom="pH" valeur={ok ? fr(r.pH, 2) : "—"} role={role("p")} />
      <text x={300} y={264} fontSize={22} textAnchor="middle" fill="#102A66">↕ [OH⁻] = 10^(pH − pKe)</text>
      <Boite y={282} nom="[OH⁻]" valeur={ok ? `${sciC(r.oh)} mol·L⁻¹` : "—"} role={role("o")} />
      <text x={300} y={398} fontSize={22} textAnchor="middle" fill="#102A66">{`${T} °C : pKe = ${PKE[T]} ; Ke = ${sciC(KE[T])}`}</text>
      <text x={300} y={424} fontSize={22} fontWeight={700} textAnchor="middle" fill="#102A66">{ok ? `Solution ${TXT_NATURE[r.nature]} : [H₃O⁺] ${SYMBOLE_NATURE[r.nature]} [OH⁻]` : "En attente d'une donnée valide"}</text>
    </svg>
  );
}

function Controles({ e, set, interactif }: { e: E14; set: (p: Partial<E14>) => void; interactif: boolean }) {
  const r = resoudre(e);
  const ok = estRes(r);
  const unite = e.mode === 2 || e.mode === 3 ? "mol·L⁻¹" : undefined;
  const etiq = e.mode === 1 ? "pH connu" : e.mode === 2 ? "[H₃O⁺] connue" : e.mode === 3 ? "[OH⁻] connue" : e.typeKe === "pKe" ? "pKe connu" : "Ke connu";
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Donnée connue" className="grid grid-cols-2 gap-2">
        {([1, 2, 3, 4] as Mode[]).map((m) => (
          <Btn key={m} pressed={e.mode === m} plein={e.mode === m} disabled={!interactif} onClick={() => set({ mode: m, saisie: m === 4 ? (e.typeKe === "pKe" ? "14" : "1e-14") : m === 1 ? "3,5" : m === 2 ? "2,5e-4" : "1e-3", saisie2: "7" })}>
            {TXT_MODE[m]}
          </Btn>
        ))}
      </div>
      {e.mode !== 4 && <BoutonsTemperature T={e.T} disabled={!interactif} onChange={(t) => set({ T: t })} />}
      {e.mode === 4 && (
        <div role="group" aria-label="Type de donnée" className="flex flex-wrap gap-2">
          <Btn pressed={e.typeKe === "pKe"} plein={e.typeKe === "pKe"} disabled={!interactif} onClick={() => set({ typeKe: "pKe", saisie: "14" })}>Je connais pKe</Btn>
          <Btn pressed={e.typeKe === "Ke"} plein={e.typeKe === "Ke"} disabled={!interactif} onClick={() => set({ typeKe: "Ke", saisie: "1e-14" })}>Je connais Ke</Btn>
        </div>
      )}
      <ChampNombre etiquette={etiq} valeur={e.saisie} onChange={(saisie) => set({ saisie })} unite={unite} disabled={!interactif} invite={e.mode === 2 || e.mode === 3 ? "Ex. 2,5e-4" : e.mode === 4 ? (e.typeKe === "pKe" ? "Ex. 14" : "Ex. 1e-14") : "Ex. 3,5"} />
      {e.mode === 4 && <ChampNombre etiquette="pH connu" valeur={e.saisie2} onChange={(saisie2) => set({ saisie2 })} disabled={!interactif} invite="Ex. 7" />}
      {!ok && r.erreur && <p role="alert" className="m-0 text-sm font-medium text-rose-700">{r.erreur}</p>}
      <div aria-live="polite" className="rounded-lg border border-[#dbe7ff] bg-white p-3">
        <p className="m-0 mb-1 text-sm font-bold text-[#102A66]">Démarche pas à pas</p>
        {ok ? (
          <ol className="m-0 flex list-decimal flex-col gap-1 pl-5 text-sm text-fh-ardoise">
            {r.demarche.map((d, k) => <li key={k}><Riche texte={d} /></li>)}
          </ol>
        ) : (
          <p className="m-0 text-sm text-fh-ardoise">Saisis la donnée connue : les étapes du calcul s&apos;affichent ici.</p>
        )}
      </div>
      {ok && (
        <ResultatsTable
          lignes={[
            { grandeur: "pH", valeur: fr(r.pH, 2) },
            { grandeur: "$[\\mathrm{H_3O^+}]$", valeur: `$${texC(r.h3o)}$`, unite: "mol·L⁻¹" },
            { grandeur: "$[\\mathrm{OH^-}]$", valeur: `$${texC(r.oh)}$`, unite: "mol·L⁻¹" },
            { grandeur: "Température", valeur: `${r.T} °C` },
          ]}
        />
      )}
      <div className="flex flex-col gap-2 rounded-lg border border-[#dbe7ff] bg-white p-3">
        <p className="m-0 text-sm font-bold text-[#102A66]">Comparer avec une solution B (même température)</p>
        <CurseurNombre etiquette="pH de la solution B" valeur={e.pHB} onChange={(v) => set({ pHB: v })} min={0} max={14} pas={0.1} decimales={1} disabled={!interactif} />
        <p aria-live="polite" className="m-0 text-sm font-semibold text-[#102A66]">
          {ok ? phraseComparaison(r.pH, e.pHB) : "Calcule d'abord le pH de la solution A."}
        </p>
      </div>
    </div>
  );
}

const base: E14 = { mode: 1, saisie: "3,5", saisie2: "7", typeKe: "pKe", T: 25, pHB: 5 };
const lu = (e: E14) => { const l = lireNombre(e.saisie); return l.ok ? l.valeur : Number.NaN; };
const presque = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.abs(b) + 1e-12;

const etapes: ExperienceDef<E14>["etapes"] = [
  {
    titre: "Le pH est connu",
    quoi: "Tu saisis $pH=3$ à 25 °C : on obtient $[\\mathrm{H_3O^+}]=10^{-3}$ et $[\\mathrm{OH^-}]=10^{-11}$ mol·L⁻¹.",
    pourquoi: "Le pH est défini à partir de $[\\mathrm{H_3O^+}]$ ; on l'inverse avec la fonction puissance de 10.",
    propriete: "$[\\mathrm{H_3O^+}]=10^{-pH}$ et $[\\mathrm{OH^-}]=10^{pH-pK_e}$.",
    resultat: "Les deux concentrations se déduisent du pH et de $pK_e$.",
    etat: { mode: 1, saisie: "3", T: 25 },
  },
  {
    titre: "[H₃O⁺] est connue",
    quoi: "Tu saisis $[\\mathrm{H_3O^+}]=2{,}5\\times10^{-5}$ mol·L⁻¹ : le pH vaut 4,60 et $[\\mathrm{OH^-}]=4\\times10^{-10}$ mol·L⁻¹.",
    pourquoi: "Le logarithme décimal transforme la concentration en un pH ; le produit ionique donne l'autre concentration.",
    propriete: "$pH=-\\log[\\mathrm{H_3O^+}]$ et $[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}$.",
    resultat: "$pH=4{,}60$ : un nombre non entier, car 2,5 n'est pas une puissance de 10.",
    etat: { mode: 2, saisie: "2,5e-5", T: 25 },
  },
  {
    titre: "[OH⁻] est connue",
    quoi: "Tu saisis $[\\mathrm{OH^-}]=10^{-4}$ mol·L⁻¹ à 25 °C : le pH vaut 10 et $[\\mathrm{H_3O^+}]=10^{-10}$ mol·L⁻¹.",
    pourquoi: "On part de la relation $pH=pK_e+\\log[\\mathrm{OH^-}]$, qui découle de $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$.",
    propriete: "$pH=pK_e+\\log[\\mathrm{OH^-}]$.",
    resultat: "$pH=14+\\log(10^{-4})=10$ : la solution est basique.",
    etat: { mode: 3, saisie: "1e-4", T: 25 },
  },
  {
    titre: "Ke ou pKe est connu",
    quoi: "Tu donnes $pK_e=13$ et $pH=7$ : la température du programme est 60 °C et $[\\mathrm{OH^-}]=10^{-6}$ mol·L⁻¹.",
    pourquoi: "Seules trois valeurs de $K_e$ sont données au programme : chacune correspond à une température.",
    propriete: "$K_e=10^{-15}$ (0 °C), $10^{-14}$ (25 °C), $10^{-13}$ (60 °C).",
    resultat: "À 60 °C, le pH de neutralité vaut 6,5 : le pH 7 correspond à une solution basique.",
    etat: { mode: 4, typeKe: "pKe", saisie: "13", saisie2: "7" },
  },
  {
    titre: "Comparer deux solutions",
    quoi: "A a pH 3 et B a pH 5 : la $[\\mathrm{H_3O^+}]$ de A est 100 fois plus grande que celle de B.",
    pourquoi: "Le rapport des concentrations ne dépend que de la différence des pH.",
    propriete: "$\\dfrac{[\\mathrm{H_3O^+}]_A}{[\\mathrm{H_3O^+}]_B}=10^{pH_B-pH_A}$.",
    resultat: "On dit « la concentration est 100 fois plus grande », jamais « deux fois plus acide ».",
    etat: { mode: 1, saisie: "3", T: 25, pHB: 5 },
  },
  {
    titre: "Toujours contrôler avec Ke",
    quoi: "Pour chaque calcul, la ligne « Contrôle » vérifie que le produit $[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$ redonne $K_e$.",
    pourquoi: "Cette vérification détecte une erreur de signe ou d'exposant.",
    propriete: "$K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$ à température donnée.",
    resultat: "Si le produit ne vaut pas $K_e$, refais le calcul.",
    etat: { mode: 3, saisie: "1e-3", T: 60 },
  },
];

const guidees: ExperienceDef<E14>["guidees"] = [
  {
    id: "e14-g1",
    titre: "Du pH 9 à [OH⁻]",
    situation: "Une solution à 25 °C a un pH de 9. Tu cherches ses concentrations ioniques.",
    depart: { ...base, mode: 1, saisie: "3", T: 25 },
    manipulation: "Dans le mode « pH connu », saisis 9 (température 25 °C).",
    manipulee: (e) => e.mode === 1 && e.T === 25 && presque(lu(e), 9),
    prediction: { question: "Que vaut $[\\mathrm{OH^-}]$ à pH 9 et 25 °C ?", choix: ["$10^{-9}$ mol·L⁻¹", "$10^{-5}$ mol·L⁻¹", "$10^{5}$ mol·L⁻¹"], bonne: 1 },
    observation: (e) => {
      const r = resoudre(e);
      return estRes(r) ? `Pour pH ${fr(r.pH, 1)} à ${r.T} °C : [H₃O⁺] = ${sciC(r.h3o)} mol·L⁻¹ et [OH⁻] = ${sciC(r.oh)} mol·L⁻¹ ; solution ${TXT_NATURE[r.nature]}.` : "Saisis un pH valide pour voir les résultats.";
    },
    verification: "Compare la valeur de [OH⁻] affichée à ta prédiction et lis la ligne « Contrôle ».",
    explication: "$[\\mathrm{OH^-}]=10^{pH-pK_e}=10^{9-14}=10^{-5}$ mol·L⁻¹ ; le produit avec $10^{-9}$ redonne $10^{-14}$.",
    conclusion: "Du pH, on tire $[\\mathrm{H_3O^+}]$ avec $10^{-pH}$ et $[\\mathrm{OH^-}]$ avec $10^{pH-pK_e}$.",
  },
  {
    id: "e14-g2",
    titre: "De [H₃O⁺] au pH",
    situation: "Une solution à 25 °C contient $[\\mathrm{H_3O^+}]=2{,}5\\times10^{-4}$ mol·L⁻¹.",
    depart: { ...base, mode: 2, saisie: "1e-2", T: 25 },
    manipulation: "Dans le mode « [H₃O⁺] connue », saisis 2,5e-4.",
    manipulee: (e) => e.mode === 2 && presque(lu(e), 2.5e-4),
    prediction: { question: "Le pH est…", choix: ["3,6", "2,5", "4,6"], bonne: 0 },
    observation: (e) => {
      const r = resoudre(e);
      return estRes(r) ? `Pour [H₃O⁺] = ${sciC(r.h3o)} mol·L⁻¹ : pH = ${fr(r.pH, 2)} et [OH⁻] = ${sciC(r.oh)} mol·L⁻¹ ; solution ${TXT_NATURE[r.nature]}.` : "Saisis une concentration valide pour voir les résultats.";
    },
    verification: "Compare le pH affiché à ta prédiction : il est compris entre 3 et 4.",
    explication: "$pH=-\\log(2{,}5\\times10^{-4})=4-\\log 2{,}5\\approx 3{,}60$ : 2,5 est entre 1 et 10, donc le pH est entre 3 et 4.",
    conclusion: "Une concentration en $a\\times10^{-n}$ donne un pH compris entre $n-1$ et $n$.",
  },
  {
    id: "e14-g3",
    titre: "De [OH⁻] au pH à 60 °C",
    situation: "À 60 °C ($pK_e=13$), une solution contient $[\\mathrm{OH^-}]=10^{-3}$ mol·L⁻¹.",
    depart: { ...base, mode: 3, saisie: "1e-2", T: 25 },
    manipulation: "Choisis 60 °C et saisis 1e-3 dans le mode « [OH⁻] connue ».",
    manipulee: (e) => e.mode === 3 && e.T === 60 && presque(lu(e), 1e-3),
    prediction: { question: "Quel est le pH à 60 °C ?", choix: ["11", "10", "3"], bonne: 1 },
    observation: (e) => {
      const r = resoudre(e);
      return estRes(r) ? `À ${r.T} °C : pH = ${fr(r.pH, 2)} et [H₃O⁺] = ${sciC(r.h3o)} mol·L⁻¹ ; solution ${TXT_NATURE[r.nature]}.` : "Saisis une concentration valide pour voir les résultats.";
    },
    verification: "Compare avec ce que donnerait la même concentration à 25 °C (pH 11).",
    explication: "$pH=pK_e+\\log[\\mathrm{OH^-}]=13+\\log(10^{-3})=10$. À 25 °C, on aurait $14-3=11$ : $pK_e$ intervient.",
    conclusion: "Pour une même $[\\mathrm{OH^-}]$, le pH dépend de la température par $pK_e$.",
  },
];

const mant = [1, 2, 2.5, 3, 4, 5, 6, 8] as const;

function defi1(rng: () => number): Defi<E14> {
  const T = choisir(rng, TEMPERATURES);
  const sens = rng() < 0.5 ? 0 : 1;
  const bonnes = [
    "$pH=pK_e+\\log[\\mathrm{OH^-}]$",
    "$[\\mathrm{OH^-}]=10^{pH-pK_e}$",
  ];
  const faux = sens === 0
    ? ["$pH=-\\log[\\mathrm{OH^-}]$", "$pH=pK_e-\\log[\\mathrm{OH^-}]$"]
    : ["$[\\mathrm{OH^-}]=10^{-pH}$", "$[\\mathrm{OH^-}]=10^{pK_e-pH}$"];
  const bonne = Math.floor(rng() * 3);
  const options = [...faux]; options.splice(bonne, 0, bonnes[sens]);
  return {
    id: "e14-d1", niveau: "decouverte", titre: sens === 0 ? "Quelle formule pour le pH ?" : "Quelle formule pour [OH⁻] ?",
    consigne: sens === 0 ? "Tu connais $[\\mathrm{OH^-}]$ et la température. Quelle relation donne le pH ?" : "Tu connais le pH et la température. Quelle relation donne $[\\mathrm{OH^-}]$ ?",
    donnees: [`Température : $${T}\\ °\\mathrm{C}$, donc $pK_e=${PKE[T]}$`],
    saisie: "choix", choix: { options, bonne },
    indices: ["Pars de $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$.", "Prends le logarithme décimal : $-\\log K_e=pK_e$ et $-\\log[\\mathrm{H_3O^+}]=pH$.", "Isole ensuite la grandeur demandée dans l'égalité obtenue, en surveillant les signes."],
    correction: "De $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$, le logarithme donne $-pK_e=-pH+\\log[\\mathrm{OH^-}]$.\nDonc $pH=pK_e+\\log[\\mathrm{OH^-}]$ et $[\\mathrm{OH^-}]=10^{pH-pK_e}$.",
  };
}

function defi2(rng: () => number): Defi<E14> {
  const type = entier(rng, 0, 2);
  const T = choisir(rng, TEMPERATURES);
  const a = choisir(rng, mant), k = entier(rng, 2, 6);
  const c = a * 10 ** -k;
  const cs = `${tn(a, 1)}\\times10^{-${k}}`;
  if (type === 0) {
    const p = surGrille(rng, 2, 12.5, 0.5);
    const h = h3oDepuisPH(p);
    return {
      id: "e14-d2", niveau: "application", titre: "De pH à [H₃O⁺]",
      consigne: "Calcule $[\\mathrm{H_3O^+}]$ en mol·L⁻¹ (notation scientifique acceptée).",
      donnees: [`$pH=${tn(p, 1)}$`], saisie: "nombre", nombre: { attendu: h, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
      erreursTypiques: [{ valeur: 10 ** p, message: "Le signe de l'exposant est faux : $[\\mathrm{H_3O^+}]=10^{-pH}$." }],
      indices: ["$pH=-\\log[\\mathrm{H_3O^+}]$.", "$[\\mathrm{H_3O^+}]=10^{-pH}$.", `Calcule $10^{-${tn(p, 1)}}$.`],
      correction: `$[\\mathrm{H_3O^+}]=10^{-pH}=10^{-${tn(p, 1)}}=${texC(h)}$ mol·L⁻¹.`,
    };
  }
  if (type === 1) {
    const p = phDepuisOH(c, T);
    return {
      id: "e14-d2", niveau: "application", titre: "De [OH⁻] au pH",
      consigne: "Calcule le pH (arrondi au centième).",
      donnees: [`Température : $${T}\\ °\\mathrm{C}$ ($pK_e=${PKE[T]}$)`, `$[\\mathrm{OH^-}]=${cs}$ mol·L⁻¹`],
      saisie: "nombre", nombre: { attendu: p, tolAbs: 0.03, invite: "Ex. 10,6" },
      erreursTypiques: [{ valeur: -Math.log10(c), message: "Tu as oublié $pK_e$ : ici $pH=pK_e+\\log[\\mathrm{OH^-}]$, et non $-\\log[\\mathrm{OH^-}]$." }],
      indices: ["Utilise $pH=pK_e+\\log[\\mathrm{OH^-}]$.", "Calcule le logarithme décimal de $[\\mathrm{OH^-}]$ à la calculatrice.", `Remplace $pK_e=${PKE[T]}$ (valeur à ${T} °C) et fais attention au signe du logarithme.`],
      correction: `$pH=pK_e+\\log[\\mathrm{OH^-}]=${PKE[T]}+\\log(${cs})=${PKE[T]}+(${tn(Math.log10(c))})=${tn(p)}$.`,
    };
  }
  const p = phDe(c);
  return {
    id: "e14-d2", niveau: "application", titre: "De [H₃O⁺] au pH",
    consigne: "Calcule le pH (arrondi au centième).",
    donnees: [`$[\\mathrm{H_3O^+}]=${cs}$ mol·L⁻¹`], saisie: "nombre", nombre: { attendu: p, tolAbs: 0.03, invite: "Ex. 3,6" },
    erreursTypiques: [{ valeur: Math.log10(c), message: "Tu as oublié le signe moins : $pH=-\\log[\\mathrm{H_3O^+}]$." }],
    indices: ["$pH=-\\log[\\mathrm{H_3O^+}]$.", "Calcule le logarithme décimal de $[\\mathrm{H_3O^+}]$ à la calculatrice.", "Le pH est l'opposé de ce logarithme : fais attention au signe."],
    correction: `$pH=-\\log(${cs})=${tn(p)}$.`,
  };
}

function defi3(rng: () => number): Defi<E14> {
  const diff = choisir(rng, [0.3, 1, 1.5, 2, 2.5, 3]);
  const a = surGrille(rng, 1, 8, 0.5);
  const b = Number((a + diff).toFixed(1));
  const r = rapportH3O(a, b);
  return {
    id: "e14-d3", niveau: "raisonnement", titre: "Comparer deux solutions",
    consigne: "À la même température, $[\\mathrm{H_3O^+}]$ de A est combien de fois plus grande que celle de B ? (nombre sans unité)",
    donnees: [`Solution A : $pH=${tn(a, 1)}$`, `Solution B : $pH=${tn(b, 1)}$`],
    saisie: "nombre", nombre: { attendu: r, tolRel: 0.03, invite: "Ex. 100" },
    erreursTypiques: [
      { valeur: diff, message: "Tu as fait la différence des pH : le rapport des concentrations est une puissance de 10 de cette différence." },
      { valeur: 1 / r, message: "Tu as inversé le rapport : la solution de pH le plus petit a la plus grande $[\\mathrm{H_3O^+}]$." },
    ],
    indices: ["Un pH plus petit signifie une $[\\mathrm{H_3O^+}]$ plus grande.", "$\\dfrac{[\\mathrm{H_3O^+}]_A}{[\\mathrm{H_3O^+}]_B}=10^{pH_B-pH_A}$.", `$pH_B-pH_A=${tn(diff, 1)}$.`],
    correction: `$\\dfrac{[\\mathrm{H_3O^+}]_A}{[\\mathrm{H_3O^+}]_B}=10^{-${tn(a, 1)}}\\times10^{${tn(b, 1)}}=10^{${tn(diff, 1)}}\\approx${tn(r, r < 10 ? 2 : 1)}$.\nLa $[\\mathrm{H_3O^+}]$ de A est donc environ ${fr(r, r < 10 ? 2 : 1)} fois plus grande que celle de B.`,
  };
}

const def: ExperienceDef<E14> = {
  num: 14,
  famille: "ph",
  titre: "Calculer et comparer les concentrations ioniques",
  objectifs: [6, 7],
  resume: "Passe du pH aux concentrations $[\\mathrm{H_3O^+}]$, $[\\mathrm{OH^-}]$ et inversement, avec la démarche pas à pas.",
  hypotheses: [
    "Solution aqueuse à l'équilibre, modélisée comme peu concentrée (valable jusqu'à environ 1 mol·L⁻¹ ; au-delà, un pH négatif est une extrapolation de la définition) ; $K_e$ aux valeurs conventionnelles du programme (0, 25, 60 °C), sans interpolation.",
    "Les valeurs saisies restent dans le domaine du laboratoire (concentrations de 5 mol·L⁻¹ au plus).",
  ],
  avertissement: "Résultats simulés. On compare des concentrations (« N fois plus grande »), pas des degrés d'acidité.",
  defaut: base,
  Scene: (p) => <Scene e={p.e} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} />,
  etapes,
  guidees,
  defis: [
    { id: "e14-d1", niveau: "decouverte", tirer: defi1 },
    { id: "e14-d2", niveau: "application", tirer: defi2 },
    { id: "e14-d3", niveau: "raisonnement", tirer: defi3 },
  ],
};
export default def;
