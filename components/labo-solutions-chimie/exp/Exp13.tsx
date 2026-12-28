"use client";

/** Expérience 13 — Échelle interactive du pH (objectifs 6 et 7). */
import type { ExperienceDef, Defi } from "@/lib/solutionsChimie/types";
import { etatDepuisPH, fr, nature, ohDepuisPH, pHNeutre, pKe, Ke, type Nature } from "@/lib/solutionsChimie/chimie";
import { TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, CurseurNombre, ResultatsTable, Riche } from "../commun";
import { BoutonsTemperature, PH_MIN, SYMBOLE_NATURE, TXT_NATURE, clampPH, phMax, positionLog, sciC, texC, tn } from "./13/ph";

export interface E13 {
  pH: number;
  T: Temperature;
}

const EXEMPLES: Array<{ nom: string; ph: number; txt: string }> = [
  { nom: "Jus de citron", ph: 2, txt: "environ 2" },
  { nom: "Vinaigre", ph: 3, txt: "environ 3" },
  { nom: "Café noir", ph: 5, txt: "environ 5" },
  { nom: "Lait", ph: 6.5, txt: "environ 6,5" },
  { nom: "Eau pure à 25 °C", ph: 7, txt: "7 (à 25 °C seulement)" },
  { nom: "Sang", ph: 7.4, txt: "environ 7,4" },
  { nom: "Eau de mer", ph: 8, txt: "environ 8" },
  { nom: "Eau savonneuse", ph: 10, txt: "environ 10" },
];

const X0 = 30, XW = 540;
const xPH = (v: number) => X0 + ((v + 1) / 17) * XW;
const BX0 = 30, BW = 540;

function Scene({ e }: { e: E13; set: (p: Partial<E13>) => void }) {
  const T = e.T;
  const p = clampPH(e.pH, T);
  const s = etatDepuisPH(p, T);
  const xn = xPH(s.neutre), xm = xPH(p);
  const lab = Math.min(520, Math.max(80, xm));
  const ticks = [0, 2, 4, 6, 8, 10, 12, 14];
  const wH = BW * positionLog(s.h3o), wO = BW * positionLog(s.oh);
  return (
    <svg viewBox="0 0 600 400" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
      <title>Échelle de pH et concentrations en ions</title>
      <desc>{`À ${T} °C, pH ${fr(p, 1)} : [H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹, [OH⁻] = ${sciC(s.oh)} mol·L⁻¹, solution ${TXT_NATURE[s.nature]}. pH de neutralité : ${fr(s.neutre, 1)}.`}</desc>
      <defs>
        <pattern id="e13-hach" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#FEE2E2" /><line x1="0" y1="0" x2="0" y2="10" stroke="#B91C1C" strokeWidth="3" /></pattern>
        <pattern id="e13-pts" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#DBEAFE" /><circle cx="6" cy="6" r="2.6" fill="#1D4ED8" /></pattern>
      </defs>
      <rect x={X0} y={70} width={Math.max(0, xn - X0)} height={44} fill="url(#e13-hach)" stroke="#102A66" strokeWidth={2} />
      <rect x={xn} y={70} width={X0 + XW - xn} height={44} fill="url(#e13-pts)" stroke="#102A66" strokeWidth={2} />
      <text x={X0 + 6} y={100} fontSize={22} fontWeight={700} fill="#7F1D1D" stroke="#FEE2E2" strokeWidth={5} paintOrder="stroke">acide</text>
      <text x={X0 + XW - 6} y={100} fontSize={22} fontWeight={700} fill="#1E3A8A" stroke="#DBEAFE" strokeWidth={5} paintOrder="stroke" textAnchor="end">basique</text>
      <line x1={xn} y1={64} x2={xn} y2={122} stroke="#102A66" strokeWidth={3} strokeDasharray="6 4" />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={xPH(t)} y1={114} x2={xPH(t)} y2={124} stroke="#102A66" strokeWidth={2} />
          <text x={xPH(t)} y={146} fontSize={22} textAnchor="middle" fill="#102A66">{t}</text>
        </g>
      ))}
      <text x={300} y={174} fontSize={22} textAnchor="middle" fill="#102A66">{`pH neutre à ${T} °C : ${fr(s.neutre, 1)}`}</text>
      <polygon points={`${xm - 12},40 ${xm + 12},40 ${xm},66`} fill="#2563EB" stroke="#102A66" strokeWidth={2} />
      <text x={lab} y={30} fontSize={24} fontWeight={700} textAnchor="middle" fill="#102A66">{`pH = ${fr(p, 1)}`}</text>

      <text x={BX0} y={210} fontSize={22} fill="#102A66">{`[H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹`}</text>
      <rect x={BX0} y={218} width={BW} height={24} fill="#fff" stroke="#9fb4e6" />
      <rect x={BX0} y={218} width={Math.max(2, wH)} height={24} fill="#2563EB" />
      <text x={BX0} y={278} fontSize={22} fill="#102A66">{`[OH⁻] = ${sciC(s.oh)} mol·L⁻¹`}</text>
      <rect x={BX0} y={286} width={BW} height={24} fill="#fff" stroke="#9fb4e6" />
      <rect x={BX0} y={286} width={Math.max(2, wO)} height={24} fill="#B45309" />
      <rect x={BX0} y={286} width={Math.max(2, wO)} height={24} fill="url(#e13-hach)" opacity={0.45} />
      {[-14, -7, 0].map((x) => (
        <g key={x}>
          <line x1={BX0 + (BW * (x + 16)) / 17} y1={312} x2={BX0 + (BW * (x + 16)) / 17} y2={322} stroke="#102A66" strokeWidth={2} />
          <text x={BX0 + (BW * (x + 16)) / 17} y={346} fontSize={22} textAnchor="middle" fill="#102A66">{x === 0 ? "1" : `10${x === -14 ? "⁻¹⁴" : "⁻⁷"}`}</text>
        </g>
      ))}
      <text x={300} y={384} fontSize={22} fontWeight={700} textAnchor="middle" fill="#102A66">
        {`Solution ${TXT_NATURE[s.nature]} : [H₃O⁺] ${SYMBOLE_NATURE[s.nature]} [OH⁻]`}
      </text>
    </svg>
  );
}

function Controles({ e, set, interactif }: { e: E13; set: (p: Partial<E13>) => void; interactif: boolean }) {
  const T = e.T;
  const p = clampPH(e.pH, T);
  const s = etatDepuisPH(p, T);
  return (
    <div className="flex flex-col gap-3">
      <BoutonsTemperature T={T} disabled={!interactif} onChange={(t) => set({ T: t, pH: clampPH(e.pH, t) })} />
      <CurseurNombre etiquette="pH" valeur={p} onChange={(v) => set({ pH: v })} min={PH_MIN} max={phMax(T)} pas={0.1} decimales={1} disabled={!interactif} />
      <ResultatsTable
        titre="Résultats"
        lignes={[
          { grandeur: "pH", valeur: fr(p, 1) },
          { grandeur: "$[\\mathrm{H_3O^+}]$", valeur: `$${texC(s.h3o)}$`, unite: "mol·L⁻¹" },
          { grandeur: "$[\\mathrm{OH^-}]$", valeur: `$${texC(s.oh)}$`, unite: "mol·L⁻¹" },
          { grandeur: "Classification", valeur: TXT_NATURE[s.nature] },
          { grandeur: "pH de neutralité", valeur: fr(s.neutre, 1) },
          { grandeur: "$K_e$", valeur: `$${texC(Ke(T))}$` },
        ]}
      />
      <div>
        <p className="m-0 mb-1 text-sm font-semibold text-[#102A66]">Exemples courants (valeurs indicatives, qui varient d&apos;un échantillon à l&apos;autre)</p>
        <div className="flex flex-wrap gap-2">
          {EXEMPLES.map((x) => (
            <Btn key={x.nom} disabled={!interactif} pressed={Math.abs(p - x.ph) < 0.05} onClick={() => set({ pH: clampPH(x.ph, T) })} label={`${x.nom} : pH ${x.txt}`}>
              {x.nom} ({x.txt})
            </Btn>
          ))}
        </div>
      </div>
      <p className="m-0 text-sm text-fh-ardoise"><Riche texte="L'échelle usuelle va de 0 à 14 à $25\ °\mathrm{C}$, mais ce n'est pas une limite universelle : ici le curseur va de −0,5 à $pK_e+0{,}5$." /></p>
    </div>
  );
}

const etapes: ExperienceDef<E13>["etapes"] = [
  {
    titre: "Une solution neutre à 25 °C",
    quoi: "Le curseur est sur pH 7 à 25 °C : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=10^{-7}$ mol·L⁻¹.",
    pourquoi: "Quand les deux concentrations sont égales, chacune vaut $\\sqrt{K_e}$ avec $K_e=10^{-14}$.",
    propriete: "$K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$ et $pH=-\\log[\\mathrm{H_3O^+}]$.",
    resultat: "pH = 7 : la solution est neutre (c'est le pH de neutralité à 25 °C).",
    etat: { pH: 7, T: 25 },
  },
  {
    titre: "Une solution acide",
    quoi: "Tu places le curseur sur pH 3 : $[\\mathrm{H_3O^+}]=10^{-3}$ mol·L⁻¹ et $[\\mathrm{OH^-}]=10^{-11}$ mol·L⁻¹.",
    pourquoi: "Le pH est inférieur au pH de neutralité : $[\\mathrm{H_3O^+}]>[\\mathrm{OH^-}]$.",
    propriete: "$[\\mathrm{H_3O^+}]=10^{-pH}$ et $[\\mathrm{OH^-}]=10^{pH-pK_e}$.",
    resultat: "La solution est acide. Les deux barres logarithmiques sont très éloignées.",
    etat: { pH: 3, T: 25 },
  },
  {
    titre: "Un pH en moins, dix fois plus d'ions hydronium",
    quoi: "Tu passes de pH 3 à pH 2 : $[\\mathrm{H_3O^+}]$ passe de $10^{-3}$ à $10^{-2}$ mol·L⁻¹.",
    pourquoi: "L'échelle de pH est logarithmique : une unité de pH correspond à un facteur 10.",
    propriete: "$\\dfrac{[\\mathrm{H_3O^+}]_A}{[\\mathrm{H_3O^+}]_B}=10^{pH_B-pH_A}$.",
    resultat: "$[\\mathrm{H_3O^+}]$ est 10 fois plus grande, et $[\\mathrm{OH^-}]$ 10 fois plus petite.",
    etat: { pH: 2, T: 25 },
  },
  {
    titre: "Une solution basique",
    quoi: "Tu places le curseur sur pH 11 : $[\\mathrm{OH^-}]=10^{-3}$ mol·L⁻¹ et $[\\mathrm{H_3O^+}]=10^{-11}$ mol·L⁻¹.",
    pourquoi: "Le pH est supérieur au pH de neutralité : $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$.",
    propriete: "$[\\mathrm{OH^-}]=10^{pH-pK_e}$ avec $pK_e=14$ à 25 °C.",
    resultat: "La solution est basique.",
    etat: { pH: 11, T: 25 },
  },
  {
    titre: "Le même pH à 60 °C",
    quoi: "Tu gardes pH 7 mais tu choisis 60 °C : $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹ et $[\\mathrm{OH^-}]=10^{-6}$ mol·L⁻¹.",
    pourquoi: "À 60 °C, $pK_e=13$ : le pH de neutralité vaut $\\dfrac{pK_e}{2}=6{,}5$ (valeur conventionnelle du programme).",
    propriete: "La classification compare le pH à $\\dfrac{pK_e}{2}$, qui dépend de la température.",
    resultat: "Le pH 7 est supérieur à 6,5 : cet état est basique à 60 °C, alors qu'il est neutre à 25 °C.",
    etat: { pH: 7, T: 60 },
  },
  {
    titre: "Au-delà de l'échelle usuelle",
    quoi: "Tu places le curseur sur pH −0,3 : $[\\mathrm{H_3O^+}]$ vaut environ 2 mol·L⁻¹.",
    pourquoi: "$10^{0{,}3}\\approx 2$ : un pH négatif correspond à une concentration supérieure à 1 mol·L⁻¹.",
    propriete: "Le pH est défini par $-\\log[\\mathrm{H_3O^+}]$ : rien n'impose qu'il reste entre 0 et 14.",
    resultat: "Le pH peut sortir de l'intervalle de 0 à 14. Ici, c'est une extrapolation au-delà du domaine usuel : le modèle de solution peu concentrée n'est pas valable pour $[\\mathrm{H_3O^+}]$ élevée (au-delà de 1 mol·L⁻¹ environ), le pH négatif applique seulement la définition. La simulation s'arrête à 5 mol·L⁻¹ au plus.",
    etat: { pH: -0.3, T: 25 },
  },
];

const guidees: ExperienceDef<E13>["guidees"] = [
  {
    id: "e13-g1",
    titre: "Passer de pH 7 à pH 4",
    situation: "Une solution est à 25 °C. Le curseur est sur pH 7 : $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹.",
    depart: { pH: 7, T: 25 },
    manipulation: "Règle le curseur sur pH 4 (utilise les flèches du clavier pour être précis).",
    manipulee: (e) => e.T === 25 && Math.abs(e.pH - 4) < 0.05,
    prediction: {
      question: "Quand le pH passe de 7 à 4, par quel facteur $[\\mathrm{H_3O^+}]$ est-elle multipliée ?",
      choix: ["3", "1 000", "10 000 000"],
      bonne: 1,
    },
    observation: (e) => {
      const s = etatDepuisPH(clampPH(e.pH, e.T), e.T);
      return `À pH ${fr(s.pH, 1)} : [H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹ ; solution ${TXT_NATURE[s.nature]}.`;
    },
    verification: "Compare 10⁻⁴ à 10⁻⁷ : calcule le quotient et confronte-le à ta prédiction.",
    explication: "$\\dfrac{10^{-4}}{10^{-7}}=10^{3}=1000$ : trois unités de pH en moins donnent une concentration 1 000 fois plus grande.",
    conclusion: "Une différence de $n$ unités de pH correspond à un facteur $10^n$ sur $[\\mathrm{H_3O^+}]$.",
  },
  {
    id: "e13-g2",
    titre: "Le même pH, deux températures",
    situation: "Une solution a un pH de 6,8. À 25 °C, elle est acide car 6,8 est inférieur à 7.",
    depart: { pH: 6.8, T: 25 },
    manipulation: "Garde le pH à 6,8 et choisis la température 60 °C.",
    manipulee: (e) => e.T === 60 && Math.abs(e.pH - 6.8) < 0.05,
    prediction: {
      question: "À 60 °C (pH de neutralité 6,5), un pH de 6,8 correspond à une solution…",
      choix: ["acide", "neutre", "basique"],
      bonne: 2,
    },
    observation: (e) => {
      const s = etatDepuisPH(clampPH(e.pH, e.T), e.T);
      return `À ${e.T} °C et pH ${fr(s.pH, 1)} : [H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹, [OH⁻] = ${sciC(s.oh)} mol·L⁻¹ ; pH de neutralité ${fr(s.neutre, 1)} ; solution ${TXT_NATURE[s.nature]}.`;
    },
    verification: "Regarde la position du curseur par rapport au trait pointillé du pH de neutralité.",
    explication: "À 60 °C, $pK_e=13$ et le pH de neutralité vaut 6,5. Comme 6,8 > 6,5, on a $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$.",
    conclusion: "Le caractère acide, neutre ou basique se décide en comparant le pH à $\\dfrac{pK_e}{2}$, pas à 7 dans tous les cas.",
  },
  {
    id: "e13-g3",
    titre: "De pH 12 à la concentration en ions hydroxyde",
    situation: "Une solution est à 25 °C ($pK_e=14$). Tu veux connaître $[\\mathrm{OH^-}]$ quand le pH vaut 12.",
    depart: { pH: 7, T: 25 },
    manipulation: "Règle le curseur sur pH 12 à 25 °C.",
    manipulee: (e) => e.T === 25 && Math.abs(e.pH - 12) < 0.05,
    prediction: {
      question: "Que vaut $[\\mathrm{OH^-}]$ à pH 12 et 25 °C ?",
      choix: ["$10^{-12}$ mol·L⁻¹", "$10^{-2}$ mol·L⁻¹", "$10^{2}$ mol·L⁻¹"],
      bonne: 1,
    },
    observation: (e) => {
      const s = etatDepuisPH(clampPH(e.pH, e.T), e.T);
      return `À pH ${fr(s.pH, 1)} : [OH⁻] = ${sciC(s.oh)} mol·L⁻¹ et [H₃O⁺] = ${sciC(s.h3o)} mol·L⁻¹.`;
    },
    verification: "Lis la valeur de [OH⁻] dans le tableau et compare-la à ta prédiction.",
    explication: "$[\\mathrm{OH^-}]=10^{pH-pK_e}=10^{12-14}=10^{-2}$ mol·L⁻¹.",
    conclusion: "Un pH élevé signifie $[\\mathrm{H_3O^+}]$ très petite et $[\\mathrm{OH^-}]$ plus grande, avec toujours $[\\mathrm{H_3O^+}][\\mathrm{OH^-}]=K_e$.",
  },
];

/** Défi 1 : classification d'un pH à une température donnée. */
function defi1(rng: () => number): Defi<E13> {
  const T = choisir(rng, TEMPERATURES);
  const voulue = choisir(rng, ["acide", "neutre", "basique"] as const);
  const ecart = choisir(rng, [0.5, 1, 1.5, 2]);
  const decalage = voulue === "neutre" ? 0 : voulue === "acide" ? -ecart : ecart;
  const p = Number((pHNeutre(T) + decalage).toFixed(1));
  const n: Nature = nature(p, T);
  const options = ["acide", "neutre", "basique"];
  return {
    id: "e13-d1", niveau: "decouverte", titre: "Acide, neutre ou basique ?",
    consigne: "Classe cette solution en comparant son pH au pH de neutralité.",
    donnees: [`Température : $${T}\\ °\\mathrm{C}$`, `$pK_e=${pKe(T)}$`, `$pH=${tn(p, 1)}$`],
    saisie: "choix", choix: { options, bonne: options.indexOf(n) },
    indices: ["Le pH de neutralité vaut $\\dfrac{pK_e}{2}$.", `Ici, $\\dfrac{pK_e}{2}=${tn(pHNeutre(T), 1)}$.`, "Si le pH est plus petit : acide ; égal : neutre ; plus grand : basique."],
    correction: `À ${T} °C, $pK_e=${pKe(T)}$ donc le pH de neutralité est $\\dfrac{${pKe(T)}}{2}=${tn(pHNeutre(T), 1)}$.\nLe pH ${fr(p, 1)} est ${p < pHNeutre(T) - 1e-9 ? "inférieur à" : p > pHNeutre(T) + 1e-9 ? "supérieur à" : "égal à"} cette valeur : la solution est ${n}.`,
  };
}

/** Défi 2 : [H₃O⁺] ou [OH⁻] à partir du pH. */
function defi2(rng: () => number): Defi<E13> {
  const ph = surGrille(rng, 2, 12.5, 0.5);
  if (rng() < 0.5) {
    const h = 10 ** -ph;
    return {
      id: "e13-d2", niveau: "application", titre: "De pH à [H₃O⁺]",
      consigne: "Calcule $[\\mathrm{H_3O^+}]$ en mol·L⁻¹ (notation scientifique acceptée, par exemple 3,2e-5).",
      donnees: [`$pH=${tn(ph, 1)}$`],
      saisie: "nombre", nombre: { attendu: h, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
      erreursTypiques: [{ valeur: 10 ** ph, message: "Le signe de l'exposant est faux : $[\\mathrm{H_3O^+}]=10^{-pH}$." }],
      indices: ["Utilise la définition du pH : $pH=-\\log[\\mathrm{H_3O^+}]$.", "On inverse : $[\\mathrm{H_3O^+}]=10^{-pH}$.", `Calcule $10^{-${tn(ph, 1)}}$ avec ta calculatrice.`],
      correction: `$[\\mathrm{H_3O^+}]=10^{-pH}=10^{-${tn(ph, 1)}}=${texC(h)}$ mol·L⁻¹.`,
    };
  }
  const T = choisir(rng, TEMPERATURES);
  const oh = ohDepuisPH(ph, T);
  return {
    id: "e13-d2", niveau: "application", titre: "De pH à [OH⁻]",
    consigne: "Calcule $[\\mathrm{OH^-}]$ en mol·L⁻¹ (notation scientifique acceptée).",
    donnees: [`Température : $${T}\\ °\\mathrm{C}$ ($pK_e=${pKe(T)}$)`, `$pH=${tn(ph, 1)}$`],
    saisie: "nombre", nombre: { attendu: oh, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
    erreursTypiques: [{ valeur: 10 ** -ph, message: "Tu as calculé $[\\mathrm{H_3O^+}]$ ; demande-toi comment passer à $[\\mathrm{OH^-}]$ avec $K_e$." }],
    indices: ["Deux chemins : $[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}$ ou une formule directe avec $pK_e$.", "$[\\mathrm{OH^-}]=10^{pH-pK_e}$.", `L'exposant vaut $${tn(ph, 1)}-${pKe(T)}=${tn(ph - pKe(T), 1)}$.`],
    correction: `$[\\mathrm{H_3O^+}]=10^{-${tn(ph, 1)}}$ puis $[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}=\\dfrac{${texC(Ke(T))}}{10^{-${tn(ph, 1)}}}$.\nSoit $[\\mathrm{OH^-}]=10^{pH-pK_e}=10^{${tn(ph - pKe(T), 1)}}=${texC(oh)}$ mol·L⁻¹.`,
  };
}

/** Défi 3 : régler T et pH pour que [OH⁻] = 10^k [H₃O⁺]. */
function defi3(rng: () => number): Defi<E13> {
  const T = choisir(rng, TEMPERATURES);
  const k = choisir(rng, [-6, -4, -3, -2, 2, 3, 4, 6]);
  const cible = (pKe(T) + k) / 2;
  const rel = k > 0 ? `$10^{${k}}$ fois plus grande que` : `$10^{${-k}}$ fois plus petite que`;
  return {
    id: "e13-d3", niveau: "raisonnement", titre: "Régler le pH selon un rapport",
    consigne: `Choisis la température ${T} °C puis règle le pH pour que $[\\mathrm{OH^-}]$ soit ${rel} $[\\mathrm{H_3O^+}]$.`,
    donnees: [`Température demandée : $${T}\\ °\\mathrm{C}$ ($pK_e=${pKe(T)}$)`, "Précision demandée : 0,05 unité de pH"],
    saisie: "etat",
    etat: {
      cible: (e) => e.T === T && Math.abs(e.pH - cible) <= 0.06,
      depart: { T: 25, pH: 7 },
      consigneCommande: `Règle la température sur ${T} °C puis le pH.`,
    },
    indices: ["Le rapport vaut $\\dfrac{[\\mathrm{OH^-}]}{[\\mathrm{H_3O^+}]}=10^{pH-pK_e}\\times10^{pH}$.", `Il vaut $10^{2\\,pH-pK_e}$ : cherche $2\\,pH-pK_e=${k}$.`, `Donc $pH=\\dfrac{pK_e+(${k})}{2}$.`],
    correction: `$\\dfrac{[\\mathrm{OH^-}]}{[\\mathrm{H_3O^+}]}=10^{pH-pK_e}\\times10^{pH}=10^{2pH-pK_e}$.\nOn veut $10^{${k}}$, donc $2\\,pH-${pKe(T)}=${k}$ et $pH=\\dfrac{${pKe(T)}+(${k})}{2}=${tn(cible, 1)}$.`,
  };
}

const def: ExperienceDef<E13> = {
  num: 13,
  famille: "ph",
  titre: "Échelle interactive du pH",
  objectifs: [6, 7],
  resume: "Déplace un curseur de pH et lis $[\\mathrm{H_3O^+}]$, $[\\mathrm{OH^-}]$ et le caractère de la solution.",
  hypotheses: [
    "Solution aqueuse à l'équilibre, modélisée comme peu concentrée (valable jusqu'à environ 1 mol·L⁻¹ ; au-delà, les valeurs de pH négatif ou supérieur à $pK_e$ sont des extrapolations) ; $K_e$ prend les valeurs conventionnelles du programme (0, 25 et 60 °C), sans interpolation.",
    "Les exemples courants donnent des valeurs indicatives : le pH d'un échantillon réel varie.",
    "On explore des états possibles : on n'ajoute pas d'ions isolés sans contre-ions.",
  ],
  avertissement: "Résultats simulés. L'échelle de 0 à 14 n'est pas une limite universelle.",
  defaut: { pH: 3, T: 25 },
  Scene: (p) => <Scene e={p.e} set={p.set} />,
  Controles: (p) => <Controles e={p.e} set={p.set} interactif={p.interactif} />,
  etapes,
  guidees,
  defis: [
    { id: "e13-d1", niveau: "decouverte", tirer: defi1 },
    { id: "e13-d2", niveau: "application", tirer: defi2 },
    { id: "e13-d3", niveau: "raisonnement", tirer: defi3 },
  ],
};
export default def;
