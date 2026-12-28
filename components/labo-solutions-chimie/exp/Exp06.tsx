"use client";

/** Expérience 6 : quantité de matière et concentration (balance, volume final, n = m/M, C = n/V, Cm = m/V). */
import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { concentration, concentrationMassique, masseMolaire, quantite } from "@/lib/solutionsChimie/chimie";
import { COMPOSES, COMPOSES_IDS, C_MAX, type ComposeId } from "@/lib/solutionsChimie/donnees";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Avertissement, Btn, CurseurNombre, IonSvg, LegendeIons, ResultatsTable } from "../commun";
import { NombreLie, melanger, net, sig, texDec, texNb } from "./06/outils";

export interface E6 {
  compose: ComposeId;
  /** Masse pesée (g). */
  m: number;
  /** Volume final (L). */
  V: number;
  uM: "g" | "mg";
  uV: "mL" | "L";
  /** Nombre de lignes de calcul affichées : 0 données, 1 n, 2 C, 3 Cm. */
  affiche: 0 | 1 | 2 | 3;
}

export function calc6(e: E6) {
  const M = masseMolaire(e.compose);
  const n = quantite(e.m, M);
  const C = concentration(n, e.V);
  const Cm = concentrationMassique(e.m, e.V);
  return { M, n, C, Cm };
}

const defaut: E6 = { compose: "NaCl", m: 5.85, V: 0.25, uM: "g", uV: "mL", affiche: 3 };
const etat = (p: Partial<E6>): Partial<E6> => ({ ...defaut, ...p });

function Scene({ e }: { e: E6; set: (p: Partial<E6>) => void; mode: string; reduit: boolean }) {
  const { M, C } = calc6(e);
  const c = COMPOSES[e.compose];
  const tas = Math.sqrt(Math.min(1, e.m / 50));
  const niveau = 262 - 150 * Math.min(1, e.V / 1);
  const motifs = Math.max(1, Math.min(12, Math.round((Math.min(C, 2) / 2) * 12)));
  const lectureM = e.uM === "mg" ? `${sig(e.m * 1000, 4)} mg` : `${sig(e.m, 4)} g`;
  const lectureV = e.uV === "L" ? `${sig(e.V, 3)} L` : `${sig(e.V * 1000, 3)} mL`;
  const cases: Array<[number, number]> = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) cases.push([398 + k * 36, 246 - r * 34]);
  return (
    <svg viewBox="0 0 600 320" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12, maxWidth: "100%" }}>
      <title>Balance et récipient de volume final réglable</title>
      <desc>{`Une masse de ${lectureM} de ${c.texte} est pesée, puis dissoute pour obtenir un volume final de ${lectureV}. La masse molaire vaut ${sig(M, 4)} grammes par mole et la concentration ${sig(C, 3)} moles par litre.`}</desc>
      <text x={130} y={34} textAnchor="middle" fontSize={24} fontWeight={700} fill="#102A66">Balance</text>
      <rect x={80} y={236} width={100} height={22} rx={4} fill="#475569" />
      <rect x={30} y={226} width={200} height={12} rx={4} fill="#94A3B8" />
      <rect x={40} y={262} width={180} height={50} rx={10} fill="#1E293B" />
      <text x={130} y={297} textAnchor="middle" fontSize={26} fontWeight={800} fill="#86EFAC">{lectureM}</text>
      <path d={`M ${130 - 20 - 70 * tas} 224 Q 130 ${224 - 14 - 54 * tas} ${130 + 20 + 70 * tas} 224 Z`} fill="#E2E8F0" stroke="#64748B" strokeWidth={2} />
      <text x={130} y={64} textAnchor="middle" fontSize={22} fill="#102A66">{`soluté : ${c.texte} (s)`}</text>
      <text x={130} y={92} textAnchor="middle" fontSize={22} fill="#102A66">{`M = ${sig(M, 4)} g·mol⁻¹`}</text>
      <path d="M 252 150 H 330" stroke="#2563EB" strokeWidth={4} fill="none" markerEnd="url(#fl6)" />
      <defs>
        <marker id="fl6" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#2563EB" /></marker>
      </defs>
      <text x={290} y={134} textAnchor="middle" fontSize={22} fill="#102A66">eau</text>
      <path d="M 380 80 V 270 Q 380 280 392 280 H 548 Q 560 280 560 270 V 80" fill="none" stroke="#334155" strokeWidth={3} />
      <path d={`M 382 ${niveau} H 558 V 270 Q 558 278 548 278 H 392 Q 382 278 382 270 Z`} fill="#BFDBFE" opacity={0.85} />
      {[0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={366} x2={380} y1={262 - 150 * v} y2={262 - 150 * v} stroke="#334155" strokeWidth={2} />
          <text x={362} y={268 - 150 * v} textAnchor="end" fontSize={18} fill="#334155">{v === 1 ? "1 L" : `${String(v).replace(".", ",")}`}</text>
        </g>
      ))}
      {cases.slice(0, motifs).map(([x, y], k) => (
        <g key={k}>
          <IonSvg ion={c.cation.ion} x={x - 7} y={y} echelle={0.8} />
          <IonSvg ion={c.anion.ion} x={x + 11} y={y} echelle={0.8} />
        </g>
      ))}
      <text x={470} y={34} textAnchor="middle" fontSize={24} fontWeight={700} fill="#102A66">Solution</text>
      <text x={470} y={62} textAnchor="middle" fontSize={22} fill="#102A66">{`V = ${lectureV}`}</text>
    </svg>
  );
}

function Controles({ e, set, interactif }: { e: E6; set: (p: Partial<E6>) => void; interactif: boolean; mode: string }) {
  const { M, n, C, Cm } = calc6(e);
  const dMasse = e.uM === "mg" ? { f: 1000, min: 10, max: 50000, pas: 10, d: 0 } : { f: 1, min: 0.01, max: 50, pas: 0.01, d: 2 };
  const dVol = e.uV === "L" ? { f: 1, min: 0.01, max: 1, pas: 0.005, d: 3 } : { f: 1000, min: 10, max: 1000, pas: 5, d: 0 };
  const mAff = net(e.m * dMasse.f);
  const vAff = net(e.V * dVol.f);
  const tex = COMPOSES[e.compose].tex;
  const lignes = [
    { grandeur: `$M(${tex})$`, valeur: `$${texNb(M, 4)}$`, unite: "$\\mathrm{g\\cdot mol^{-1}}$" },
    {
      grandeur: "Masse pesée",
      valeur: e.uM === "mg" ? `$${texNb(e.m * 1000, 4)}\\ \\mathrm{mg}=${texNb(e.m, 4)}\\ \\mathrm{g}$` : `$${texNb(e.m, 4)}\\ \\mathrm{g}$`,
    },
    {
      grandeur: "Volume final",
      valeur: e.uV === "mL" ? `$${texNb(e.V * 1000, 3)}\\ \\mathrm{mL}=${texNb(e.V, 3)}\\ \\mathrm{L}$` : `$${texNb(e.V, 3)}\\ \\mathrm{L}$`,
    },
  ];
  if (e.affiche >= 1) lignes.push({ grandeur: `$n=\\dfrac{m}{M}=\\dfrac{${texNb(e.m, 4)}}{${texNb(M, 4)}}$`, valeur: `$${texNb(n, 3)}$`, unite: "$\\mathrm{mol}$" });
  if (e.affiche >= 2) lignes.push({ grandeur: `$C=\\dfrac{n}{V}=\\dfrac{${texNb(n, 3)}}{${texNb(e.V, 3)}}$`, valeur: `$${texNb(C, 3)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" });
  if (e.affiche >= 3) {
    lignes.push({ grandeur: `$C_m=\\dfrac{m}{V}=\\dfrac{${texNb(e.m, 4)}}{${texNb(e.V, 3)}}$`, valeur: `$${texNb(Cm, 3)}$`, unite: "$\\mathrm{g\\cdot L^{-1}}$" });
    lignes.push({ grandeur: "$C\\times M$ (contrôle de $C_m$)", valeur: `$${texNb(C * M, 3)}$`, unite: "$\\mathrm{g\\cdot L^{-1}}$" });
  }
  const c = COMPOSES[e.compose];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Soluté" className="flex flex-wrap gap-2">
        {COMPOSES_IDS.map((id) => (
          <Btn key={id} pressed={e.compose === id} plein={e.compose === id} disabled={!interactif} onClick={() => set({ compose: id })} label={`Soluté ${COMPOSES[id].nom}`}>{COMPOSES[id].texte}</Btn>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <div role="group" aria-label="Unité de la masse" className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#102A66]">Unité de la masse :</span>
          {(["g", "mg"] as const).map((u) => <Btn key={u} pressed={e.uM === u} plein={e.uM === u} disabled={!interactif} onClick={() => set({ uM: u })}>{u}</Btn>)}
        </div>
        <CurseurNombre etiquette="Masse m" valeur={mAff} min={dMasse.min} max={dMasse.max} pas={dMasse.pas} decimales={dMasse.d} unite={e.uM} disabled={!interactif} onChange={(v) => set({ m: net(v / dMasse.f) })} />
        {interactif && <NombreLie etiquette={`Saisir la masse (en ${e.uM})`} valeur={mAff} unite={e.uM} min={0} max={e.uM === "mg" ? 1e6 : 1000} decimales={dMasse.d + 1} onValeur={(v) => set({ m: net(v / dMasse.f) })} />}
      </div>
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
        <div role="group" aria-label="Unité du volume" className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#102A66]">Unité du volume :</span>
          {(["mL", "L"] as const).map((u) => <Btn key={u} pressed={e.uV === u} plein={e.uV === u} disabled={!interactif} onClick={() => set({ uV: u })}>{u}</Btn>)}
        </div>
        <CurseurNombre etiquette="Volume final V" valeur={vAff} min={dVol.min} max={dVol.max} pas={dVol.pas} decimales={dVol.d} unite={e.uV} disabled={!interactif} onChange={(v) => set({ V: net(v / dVol.f) })} />
        {interactif && <NombreLie etiquette={`Saisir le volume (en ${e.uV})`} valeur={vAff} unite={e.uV} min={0} max={e.uV === "L" ? 5 : 5000} decimales={dVol.d + 1} onValeur={(v) => set({ V: net(v / dVol.f) })} />}
      </div>
      {interactif && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Calcul pas à pas">
          <Btn onClick={() => set({ affiche: Math.min(3, e.affiche + 1) as E6["affiche"] })} disabled={e.affiche >= 3}>Calcul suivant</Btn>
          <Btn onClick={() => set({ affiche: 3 })} disabled={e.affiche >= 3}>Tout afficher</Btn>
          <Btn onClick={() => set({ affiche: 0 })} disabled={e.affiche === 0}>Recommencer le calcul</Btn>
        </div>
      )}
      <ResultatsTable titre={`Calcul pour ${c.texte}`} lignes={lignes} />
      {C > C_MAX && <Avertissement texte={`Cette concentration dépasse $${texNb(C_MAX, 1)}\\ \\mathrm{mol\\cdot L^{-1}}$, limite du domaine de ce laboratoire : réduis la masse ou augmente le volume.`} />}
      <LegendeIons ions={[c.cation.ion, c.anion.ion]} note="Schéma : le nombre de particules dessinées ne représente pas le nombre réel ; il augmente avec C." />
    </div>
  );
}

const etapes: EtapeComprendre<E6>[] = [
  {
    titre: "Choisir le soluté et lire sa masse molaire",
    quoi: "On choisit le chlorure de sodium et on lit sa masse molaire $M(\\mathrm{NaCl})=58{,}5\\ \\mathrm{g\\cdot mol^{-1}}$.",
    pourquoi: "La masse molaire relie la masse pesée à la quantité de matière : elle vient de la somme des masses molaires atomiques ($23{,}0+35{,}5$).",
    propriete: "$M$ est la masse d'une mole de l'espèce ; elle s'exprime en $\\mathrm{g\\cdot mol^{-1}}$.",
    resultat: "$M(\\mathrm{NaCl})=58{,}5\\ \\mathrm{g\\cdot mol^{-1}}$.",
    etat: etat({ affiche: 0 }),
  },
  {
    titre: "Peser la masse m",
    quoi: "La balance indique $m=5{,}85\\ \\mathrm{g}$ de chlorure de sodium solide.",
    pourquoi: "La balance mesure une masse, pas un nombre de moles : il faut convertir.",
    propriete: "Une masse en milligrammes se convertit en grammes : $1\\ \\mathrm{g}=1000\\ \\mathrm{mg}$.",
    resultat: "$m=5{,}85\\ \\mathrm{g}$ (soit $5850\\ \\mathrm{mg}$).",
    etat: etat({ affiche: 0, uM: "mg" }),
  },
  {
    titre: "Convertir le volume en litres",
    quoi: "Le volume final est $250\\ \\mathrm{mL}$ ; pour calculer $C$ en $\\mathrm{mol\\cdot L^{-1}}$ on l'écrit en litres.",
    pourquoi: "L'unité de $C$ contient des litres : un volume laissé en mL fausserait le résultat d'un facteur 1000.",
    propriete: "$1\\ \\mathrm{L}=1000\\ \\mathrm{mL}$, donc $V=\\dfrac{250}{1000}\\ \\mathrm{L}$.",
    resultat: "$V=0{,}250\\ \\mathrm{L}$.",
    etat: etat({ affiche: 0, uV: "mL" }),
  },
  {
    titre: "Calculer la quantité de matière n",
    quoi: "On divise la masse par la masse molaire.",
    pourquoi: "Le nombre de moles dissoutes ne dépend pas du volume d'eau utilisé.",
    propriete: "$n=\\dfrac{m}{M}$.",
    resultat: "$n=\\dfrac{5{,}85}{58{,}5}=0{,}100\\ \\mathrm{mol}$.",
    etat: etat({ affiche: 1 }),
  },
  {
    titre: "Calculer la concentration C",
    quoi: "On divise la quantité de matière par le volume final de la solution.",
    pourquoi: "$C$ compare la quantité de soluté au volume de solution : la même quantité dans un volume plus grand donne une concentration plus faible.",
    propriete: "$C=\\dfrac{n}{V}$, avec $V$ en litres.",
    resultat: "$C=\\dfrac{0{,}100}{0{,}250}=0{,}400\\ \\mathrm{mol\\cdot L^{-1}}$.",
    etat: etat({ affiche: 2 }),
  },
  {
    titre: "Calculer la concentration massique et la relier à C",
    quoi: "On divise la masse par le volume, puis on vérifie la relation avec $C$.",
    pourquoi: "La concentration massique s'exprime en $\\mathrm{g\\cdot L^{-1}}$ ; comme $m=n\\times M$, elle vaut $C\\times M$.",
    propriete: "$C_m=\\dfrac{m}{V}$ et $C_m=C\\times M$.",
    resultat: "$C_m=\\dfrac{5{,}85}{0{,}250}=23{,}4\\ \\mathrm{g\\cdot L^{-1}}$ et $0{,}400\\times58{,}5=23{,}4$.",
    etat: etat({ affiche: 3 }),
  },
];

const guidees: ActiviteGuidee<E6>[] = [
  {
    id: "e06-g1",
    titre: "Effet de la masse sur la concentration",
    situation: "Tu prépares une solution de chlorure de sodium : $5{,}85\\ \\mathrm{g}$ dans un volume final de $250\\ \\mathrm{mL}$, soit $C=0{,}400\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: etat({ m: 5.85, V: 0.25, affiche: 3 }),
    manipulation: "Règle la masse à $11{,}7\\ \\mathrm{g}$ sans toucher au volume.",
    manipulee: (e) => e.uM === "g" && Math.abs(e.m - 11.7) < 0.006 && Math.abs(e.V - 0.25) < 1e-9,
    prediction: { question: "Quand on double la masse de soluté dans le même volume final, la concentration $C$ ...", choix: ["reste identique", "double", "est divisée par 2"], bonne: 1 },
    observation: (e) => { const r = calc6(e); return `Pour m = ${sig(e.m, 4)} g et V = ${sig(e.V, 3)} L : n = ${sig(r.n, 3)} mol et C = ${sig(r.C, 3)} mol·L⁻¹.`; },
    verification: "Compare la valeur de $C$ lue à celle du départ ($0{,}400\\ \\mathrm{mol\\cdot L^{-1}}$) : quel rapport observes-tu ?",
    explication: "$n=\\dfrac{m}{M}$ est proportionnelle à $m$, et $C=\\dfrac{n}{V}$ est proportionnelle à $n$ : à $V$ constant, doubler $m$ double $C$.",
    conclusion: "À volume final constant, la concentration est proportionnelle à la masse dissoute.",
  },
  {
    id: "e06-g2",
    titre: "Effet du volume final sur la concentration",
    situation: "Tu pèses $11{,}7\\ \\mathrm{g}$ de chlorure de sodium et tu prépares une solution de $250\\ \\mathrm{mL}$ ($C=0{,}800\\ \\mathrm{mol\\cdot L^{-1}}$).",
    depart: etat({ m: 11.7, V: 0.25, affiche: 3 }),
    manipulation: "Prépare une autre solution avec la même masse mais un volume final de $500\\ \\mathrm{mL}$ (règle le volume).",
    manipulee: (e) => Math.abs(e.m - 11.7) < 0.006 && Math.abs(e.V - 0.5) < 1e-9,
    prediction: { question: "Avec la même masse et un volume final deux fois plus grand, la concentration $C$ ...", choix: ["double", "reste identique", "est divisée par 2"], bonne: 2 },
    observation: (e) => { const r = calc6(e); return `Pour m = ${sig(e.m, 4)} g et V = ${sig(e.V, 3)} L : n = ${sig(r.n, 3)} mol (inchangée) et C = ${sig(r.C, 3)} mol·L⁻¹.`; },
    verification: "La quantité de matière $n$ a-t-elle changé ? Et la concentration $C$ ?",
    explication: "La quantité $n$ ne dépend que de $m$ et de $M$. $C=\\dfrac{n}{V}$ varie en sens inverse de $V$ : si $V$ double, $C$ est divisée par 2.",
    conclusion: "À masse constante, la concentration est inversement proportionnelle au volume final.",
  },
  {
    id: "e06-g3",
    titre: "Même masse, soluté différent",
    situation: "Tu pèses $5{,}85\\ \\mathrm{g}$ de chlorure de sodium, dissous dans un volume final de $250\\ \\mathrm{mL}$ : $C=0{,}400\\ \\mathrm{mol\\cdot L^{-1}}$.",
    depart: etat({ compose: "NaCl", m: 5.85, V: 0.25, affiche: 3 }),
    manipulation: "Remplace le soluté par le chlorure de potassium $\\mathrm{KCl}$ en gardant la même masse et le même volume.",
    manipulee: (e) => e.compose === "KCl" && Math.abs(e.m - 5.85) < 0.006 && Math.abs(e.V - 0.25) < 1e-9,
    prediction: { question: "Avec la même masse, $\\mathrm{KCl}$ (masse molaire plus grande) donne une concentration $C$ ...", choix: ["plus grande", "identique", "plus petite"], bonne: 2 },
    observation: (e) => { const r = calc6(e); return `${COMPOSES[e.compose].texte} : M = ${sig(r.M, 4)} g·mol⁻¹, n = ${sig(r.n, 3)} mol, C = ${sig(r.C, 3)} mol·L⁻¹ et Cm = ${sig(r.Cm, 3)} g·L⁻¹.`; },
    verification: "Compare $C$ et $C_m$ avec celles du départ : laquelle des deux a changé ?",
    explication: "Une mole de $\\mathrm{KCl}$ pèse plus qu'une mole de $\\mathrm{NaCl}$ : la même masse contient moins de moles ($n=\\dfrac{m}{M}$ diminue), donc $C$ diminue. La concentration massique $C_m=\\dfrac{m}{V}$ ne dépend pas de la nature du soluté.",
    conclusion: "À masse et volume égaux, la concentration en $\\mathrm{mol\\cdot L^{-1}}$ dépend de $M$ ; la concentration massique n'en dépend pas.",
  },
];

// --- Défis -------------------------------------------------------------------------------------------------------------

const gen = (id: string, niveau: DefiGen<E6>["niveau"], tirer: (rng: () => number) => Defi<E6>): DefiGen<E6> => ({ id, niveau, tirer });

const defis: DefiGen<E6>[] = [
  gen("e06-d1", "decouverte", (rng) => {
    const variante = entier(rng, 0, 2);
    if (variante === 0) {
      const mL = choisir(rng, [50, 100, 150, 250, 500, 750]);
      const bonnes = `$${texDec(mL / 1000, mL % 10 === 0 && mL < 1000 ? 3 : 3)}\\ \\mathrm{L}$`;
      const autres = [`$${texNb(mL, 3)}\\ \\mathrm{L}$`, `$${texNb(mL / 100, 3)}\\ \\mathrm{L}$`, `$${texNb(mL / 10000, 3)}\\ \\mathrm{L}$`];
      const options = melanger(rng, [bonnes, ...autres]);
      return {
        id: "e06-d1", niveau: "decouverte", titre: "Convertir un volume", consigne: "Choisis l'écriture correcte du volume en litres.",
        donnees: [`Volume final : $V=${texNb(mL, 3)}\\ \\mathrm{mL}$`], saisie: "choix", choix: { options, bonne: options.indexOf(bonnes) },
        indices: ["Combien de millilitres y a-t-il dans un litre ?", "Divise le nombre de mL par 1000."],
        correction: `$1\\ \\mathrm{L}=1000\\ \\mathrm{mL}$, donc $V=\\dfrac{${texNb(mL, 3)}}{1000}\\ \\mathrm{L}=${texDec(mL / 1000, 3)}\\ \\mathrm{L}$.`,
      };
    }
    if (variante === 1) {
      const mg = choisir(rng, [250, 500, 750, 1500, 2500, 4000]);
      const bonnes = `$${texNb(mg / 1000, 3)}\\ \\mathrm{g}$`;
      const autres = [`$${texNb(mg, 3)}\\ \\mathrm{g}$`, `$${texNb(mg / 100, 3)}\\ \\mathrm{g}$`, `$${texNb(mg * 1000, 3)}\\ \\mathrm{g}$`];
      const options = melanger(rng, [bonnes, ...autres]);
      return {
        id: "e06-d1", niveau: "decouverte", titre: "Convertir une masse", consigne: "Choisis l'écriture correcte de la masse en grammes.",
        donnees: [`Masse pesée : $m=${texNb(mg, 3)}\\ \\mathrm{mg}$`], saisie: "choix", choix: { options, bonne: options.indexOf(bonnes) },
        indices: ["Combien de milligrammes y a-t-il dans un gramme ?", "Divise le nombre de mg par 1000."],
        correction: `$1\\ \\mathrm{g}=1000\\ \\mathrm{mg}$, donc $m=\\dfrac{${texNb(mg, 3)}}{1000}\\ \\mathrm{g}=${texNb(mg / 1000, 3)}\\ \\mathrm{g}$.`,
      };
    }
    const bonnes = "$C=\\dfrac{m}{M\\times V}$";
    const options = melanger(rng, [bonnes, "$C=\\dfrac{m\\times M}{V}$", "$C=\\dfrac{M}{m\\times V}$", "$C=\\dfrac{m\\times V}{M}$"]);
    return {
      id: "e06-d1", niveau: "decouverte", titre: "Choisir la bonne relation", consigne: "Quelle expression donne la concentration $C$ en $\\mathrm{mol\\cdot L^{-1}}$ à partir de $m$, $M$ et $V$ ?",
      donnees: ["$m$ : masse de soluté (g) ; $M$ : masse molaire ($\\mathrm{g\\cdot mol^{-1}}$) ; $V$ : volume (L)"], saisie: "choix", choix: { options, bonne: options.indexOf(bonnes) },
      indices: ["Commence par la quantité de matière $n$ à partir de $m$ et $M$.", "Puis divise $n$ par $V$ : $C=\\dfrac{n}{V}$."],
      correction: "$n=\\dfrac{m}{M}$ puis $C=\\dfrac{n}{V}=\\dfrac{m}{M\\times V}$. On vérifie l'unité : $\\dfrac{\\mathrm{g}}{\\mathrm{g\\cdot mol^{-1}}\\times\\mathrm{L}}=\\mathrm{mol\\cdot L^{-1}}$.",
    };
  }),
  gen("e06-d2", "application", (rng) => {
    const id = choisir(rng, COMPOSES_IDS);
    const M = masseMolaire(id);
    const V_mL = choisir(rng, [100, 200, 250, 500, 1000]);
    const Cvis = choisir(rng, [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]);
    const mg = Math.round(Cvis * (V_mL / 1000) * M * 1000 / 10) * 10; // masse en mg, au centigramme près
    const enMg = rng() < 0.5;
    const mTexte = enMg ? `$m=${texNb(mg, 4)}\\ \\mathrm{mg}$` : `$m=${texDec(mg / 1000, 2)}\\ \\mathrm{g}$`;
    const attendu = mg / 1000 / M / (V_mL / 1000);
    return {
      id: "e06-d2", niveau: "application", titre: "Concentration d'une solution préparée",
      consigne: "Calcule la concentration $C$ de la solution, en $\\mathrm{mol\\cdot L^{-1}}$.",
      donnees: [`Soluté : $${COMPOSES[id].tex}$ (${COMPOSES[id].nom})`, `Masse pesée : ${mTexte}`, `Volume final : $V=${texNb(V_mL, 4)}\\ \\mathrm{mL}$`, `Masse molaire : $M=${texNb(M, 4)}\\ \\mathrm{g\\cdot mol^{-1}}$`],
      saisie: "nombre", nombre: { attendu, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 0,25" },
      erreursTypiques: [
        { valeur: attendu * 1000, tolRel: 0.03, message: enMg ? "Ton résultat est 1000 fois trop grand : tu as utilisé la masse en mg sans la convertir en g (1 g = 1000 mg), ou converti le volume dans le mauvais sens." : "Ton résultat est 1000 fois trop grand : tu as converti le volume dans le mauvais sens (de mL en L, on divise par 1000)." },
        { valeur: attendu / 1000, tolRel: 0.03, message: "Ton résultat est 1000 fois trop petit : tu as gardé le volume en mL ; convertis-le en litres." },
        { valeur: (mg / 1000) / (V_mL / 1000), tolRel: 0.03, message: "Tu as calculé une concentration massique : divise aussi par la masse molaire." },
      ],
      indices: ["Convertis d'abord la masse en grammes et le volume en litres.", "Calcule $n=\\dfrac{m}{M}$.", "Divise $n$ par $V$ (en litres)."],
      correction: `Conversions : $m=${texDec(mg / 1000, 2)}\\ \\mathrm{g}$ et $V=${texDec(V_mL / 1000, 3)}\\ \\mathrm{L}$.\n$n=\\dfrac{m}{M}=\\dfrac{${texDec(mg / 1000, 2)}}{${texNb(M, 4)}}\\approx${texNb(mg / 1000 / M, 3)}\\ \\mathrm{mol}$.\n$C=\\dfrac{n}{V}=\\dfrac{${texNb(mg / 1000 / M, 3)}}{${texDec(V_mL / 1000, 3)}}=${texNb(attendu, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  }),
  gen("e06-d3", "raisonnement", (rng) => {
    const variante = entier(rng, 0, 1);
    const ids = melanger(rng, COMPOSES_IDS);
    const [a, b] = [ids[0], ids[1]];
    const options = ["La solution A", "La solution B", "Les deux ont la même concentration $C$"];
    if (variante === 0) {
      const m = choisir(rng, [2, 3, 4, 5, 6, 8]);
      const V = choisir(rng, [100, 200, 250, 500]);
      const Ca = m / masseMolaire(a) / (V / 1000), Cb = m / masseMolaire(b) / (V / 1000);
      return {
        id: "e06-d3", niveau: "raisonnement", titre: "Même masse, même volume : laquelle est la plus concentrée ?",
        consigne: "Sans calculer les deux concentrations en détail, indique la solution de plus grande concentration $C$ (en $\\mathrm{mol\\cdot L^{-1}}$).",
        donnees: [`Solution A : $m=${texNb(m, 3)}\\ \\mathrm{g}$ de $${COMPOSES[a].tex}$, $V=${texNb(V, 3)}\\ \\mathrm{mL}$`, `Solution B : $m=${texNb(m, 3)}\\ \\mathrm{g}$ de $${COMPOSES[b].tex}$, $V=${texNb(V, 3)}\\ \\mathrm{mL}$`, `Masses molaires : $M_A=${texNb(masseMolaire(a), 4)}$ et $M_B=${texNb(masseMolaire(b), 4)}\\ \\mathrm{g\\cdot mol^{-1}}$`],
        saisie: "choix", choix: { options, bonne: Ca > Cb ? 0 : 1 },
        indices: ["Les masses et les volumes sont égaux : seule $M$ change.", "$C=\\dfrac{m}{M\\times V}$ : à $m$ et $V$ fixés, $C$ varie en sens inverse de $M$."],
        correction: `À $m$ et $V$ égaux, $C=\\dfrac{m}{M V}$ est la plus grande pour la masse molaire la plus petite.\nA : $C_A=${texNb(Ca, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$ ; B : $C_B=${texNb(Cb, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
      };
    }
    // Variante 2 : même soluté, masses et volumes différents (rapport écarté de 1)
    let m1 = 0, m2 = 0, V1 = 0, V2 = 0, r = 1;
    do {
      m1 = choisir(rng, [2, 3, 4, 5, 6, 8, 10]); m2 = choisir(rng, [2, 3, 4, 5, 6, 8, 10]);
      V1 = choisir(rng, [100, 200, 250, 500]); V2 = choisir(rng, [100, 200, 250, 500]);
      r = (m1 / V1) / (m2 / V2);
    } while (Math.abs(r - 1) < 0.05);
    const M = masseMolaire(a);
    const Ca = m1 / M / (V1 / 1000), Cb = m2 / M / (V2 / 1000);
    return {
      id: "e06-d3", niveau: "raisonnement", titre: "Même soluté, masses et volumes différents",
      consigne: `Les deux solutions contiennent $${COMPOSES[a].tex}$. Indique celle de plus grande concentration $C$.`,
      donnees: [`Solution A : $m=${texNb(m1, 3)}\\ \\mathrm{g}$, $V=${texNb(V1, 3)}\\ \\mathrm{mL}$`, `Solution B : $m=${texNb(m2, 3)}\\ \\mathrm{g}$, $V=${texNb(V2, 3)}\\ \\mathrm{mL}$`],
      saisie: "choix", choix: { options, bonne: Ca > Cb ? 0 : 1 },
      indices: ["Le soluté est le même : compare le rapport $\\dfrac{m}{V}$.", "Calcule $C_A$ et $C_B$, ou compare $\\dfrac{m_A}{V_A}$ et $\\dfrac{m_B}{V_B}$."],
      correction: `Même $M=${texNb(M, 4)}\\ \\mathrm{g\\cdot mol^{-1}}$ : $C$ est proportionnelle à $\\dfrac{m}{V}$.\n$C_A=${texNb(Ca, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$ et $C_B=${texNb(Cb, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
    };
  }),
];

const def: ExperienceDef<E6> = {
  num: 6,
  famille: "concentrations",
  titre: "Quantité de matière et concentration",
  objectifs: [1, 3],
  resume: "Pèse un soluté, fixe le volume final et calcule $n=\\dfrac{m}{M}$, $C=\\dfrac{n}{V}$ et $C_m=\\dfrac{m}{V}$ sans oublier les conversions d'unités.",
  hypotheses: ["Dissolution complète, sans réaction secondaire significative.", "Le volume final de la solution est celui lu sur le récipient ; la solution est préparée par dissolution, sans ajout d'eau pour la modifier ensuite."],
  avertissement: "Schéma : le nombre de particules dessinées ne représente pas le nombre réel. La balance et la verrerie sont simulées.",
  defaut,
  Scene,
  Controles,
  etapes,
  guidees,
  defis,
};
export default def;
