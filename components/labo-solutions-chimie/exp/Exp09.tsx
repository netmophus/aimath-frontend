"use client";

/** Expérience 9 : conductivité électrique qualitative (montage virtuel en basse tension, aucun calcul de conductivité). */
import { useMemo, useState } from "react";

import type { ActiviteGuidee, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { concentrationsEffectives } from "@/lib/solutionsChimie/chimie";
import { COMPOSES, COMPOSES_IDS, IONS, type ComposeId, type IonId } from "@/lib/solutionsChimie/donnees";
import { choisir, creerRng, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { Avertissement, Btn, CurseurNombre, IonSvg, LegendeIons, ResultatsTable, Riche, useAnimation } from "../commun";
import { sig, texDec, texNb } from "./06/outils";

export interface E9 {
  sol: "pure" | "sucre" | "ionique";
  compose: ComposeId;
  c: number;
  circuit: boolean;
}

export const LAMPE = ["éteinte", "faible", "moyenne", "forte", "très forte"] as const;
const COURANT = ["très faible (non nul)", "faible", "moyen", "fort", "très fort"] as const;

/** Niveau qualitatif 0 à 4 : 0 pour l'eau pure et l'eau sucrée ; pour une solution ionique, il croît avec C (même composé). */
export function niveau9(e: E9): number {
  if (!e.circuit || e.sol !== "ionique") return 0;
  return e.c < 0.02 ? 1 : e.c < 0.1 ? 2 : e.c < 0.5 ? 3 : 4;
}
const LIQUIDE = (e: E9) => (e.sol === "pure" ? "Eau pure (distillée)" : e.sol === "sucre" ? "Eau sucrée" : `Solution de ${COMPOSES[e.compose].texte}`);
const porteurs = (e: E9) =>
  e.sol === "pure" ? "très peu d'ions (autoprotolyse de l'eau)" : e.sol === "sucre" ? "aucun porteur ajouté (molécules neutres)" : "ions mobiles en grand nombre";

interface Part { k: number; type: "ion" | "mol"; ion?: IonId; x0: number; y0: number; dir: 1 | -1 | 0; ph: number }
const ZX = 228, ZW = 144, ZY0 = 232, ZY1 = 290;

function particules(sol: E9["sol"], compose: ComposeId, palier: number): Part[] {
  const rng = creerRng(11 + (sol === "pure" ? 1 : sol === "sucre" ? 2 : 3 + COMPOSES_IDS.indexOf(compose)));
  const L: Part[] = [];
  const ajoute = (type: Part["type"], ion: IonId | undefined, dir: Part["dir"]) =>
    L.push({ k: L.length, type, ion, dir, x0: rng() * ZW, y0: ZY0 + rng() * (ZY1 - ZY0), ph: rng() * 6.28 });
  if (sol === "pure") { ajoute("ion", "H3O", 1); ajoute("ion", "OH", -1); }
  else if (sol === "sucre") for (let i = 0; i < 8; i++) ajoute("mol", undefined, 0);
  else {
    const k = [0, 2, 3, 4, 6][palier];
    const c = COMPOSES[compose];
    for (let i = 0; i < c.cation.nu * k; i++) ajoute("ion", c.cation.ion, 1);
    for (let i = 0; i < c.anion.nu * k; i++) ajoute("ion", c.anion.ion, -1);
  }
  return L;
}

function Scene({ e, reduit }: { e: E9; set: (p: Partial<E9>) => void; mode: string; reduit: boolean }) {
  const [t, setT] = useState(0);
  useAnimation(e.circuit && !reduit, (dt) => setT((x) => x + dt));
  const palier = e.c < 0.02 ? 1 : e.c < 0.1 ? 2 : e.c < 0.5 ? 3 : 4;
  const parts = useMemo(() => particules(e.sol, e.compose, palier), [e.sol, e.compose, palier]);
  const niv = niveau9(e);
  const v = 20 + 8 * niv;
  const lampe = LAMPE[niv];
  const ionique = e.sol === "ionique";
  const haut = 62;
  return (
    <svg viewBox="0 0 600 360" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12, maxWidth: "100%" }}>
      <title>Montage de conductivité en basse tension</title>
      <desc>{`${LIQUIDE(e)}. Circuit ${e.circuit ? "fermé" : "ouvert"}. Lampe ${lampe}. Porteurs de charge : ${porteurs(e)}. Pile de 4,5 volts, jamais le secteur.`}</desc>
      {/* fils */}
      <g stroke="#0F172A" strokeWidth={3} fill="none" strokeLinecap="round">
        <path d={`M 20 22 H 290 M 560 22 H 310 M 20 22 V ${haut} H 40 M 110 ${haut} H 138 M 182 ${haut} H 215 V 125 M 385 125 V ${haut} H 436 M 484 ${haut} H 560 V 22`} />
        <path d={e.circuit ? "M 290 22 H 310" : "M 290 22 L 306 6"} />
      </g>
      <text x={300} y={46} textAnchor="middle" fontSize={20} fill="#334155">{e.circuit ? "interrupteur fermé" : "interrupteur ouvert"}</text>
      {/* pile */}
      <rect x={40} y={haut - 16} width={70} height={32} rx={6} fill="#FDE68A" stroke="#92400E" strokeWidth={2} />
      <text x={75} y={haut + 7} textAnchor="middle" fontSize={20} fontWeight={800} fill="#78350F">4,5 V</text>
      <text x={30} y={haut - 22} textAnchor="middle" fontSize={26} fontWeight={800} fill="#0F172A">−</text>
      <text x={122} y={haut - 22} textAnchor="middle" fontSize={26} fontWeight={800} fill="#0F172A">+</text>
      {/* ampèremètre */}
      <circle cx={160} cy={haut} r={22} fill="#fff" stroke="#0F172A" strokeWidth={3} />
      <text x={160} y={haut + 8} textAnchor="middle" fontSize={22} fontWeight={800} fill="#0F172A">A</text>
      {/* lampe */}
      {niv > 0 && <circle cx={460} cy={haut} r={24 + niv * 5} fill="#FDE047" opacity={0.18 + 0.12 * niv} />}
      <circle cx={460} cy={haut} r={24} fill={niv > 0 ? "#FEF08A" : "#F1F5F9"} stroke="#0F172A" strokeWidth={3} />
      <path d={`M 446 ${haut + 10} Q 453 ${haut - 12} 460 ${haut + 4} Q 467 ${haut - 12} 474 ${haut + 10}`} fill="none" stroke="#0F172A" strokeWidth={2.5} />
      {Array.from({ length: niv }, (_, i) => {
        const a = (-150 + i * 40) * (Math.PI / 180);
        return <line key={i} x1={460 + Math.cos(a) * 38} y1={haut + Math.sin(a) * 38} x2={460 + Math.cos(a) * 50} y2={haut + Math.sin(a) * 50} stroke="#CA8A04" strokeWidth={3} strokeLinecap="round" />;
      })}
      {/* bécher et électrodes */}
      <path d="M 170 190 V 312 Q 170 322 182 322 H 418 Q 430 322 430 312 V 190" fill="none" stroke="#334155" strokeWidth={3} />
      <rect x={172} y={214} width={256} height={106} rx={6} fill="#BFDBFE" opacity={0.8} />
      <rect x={210} y={125} width={10} height={175} rx={3} fill="#475569" />
      <rect x={380} y={125} width={10} height={175} rx={3} fill="#475569" />
      <text x={188} y={165} textAnchor="middle" fontSize={26} fontWeight={800} fill="#0F172A">+</text>
      <text x={412} y={165} textAnchor="middle" fontSize={26} fontWeight={800} fill="#0F172A">−</text>
      {(ionique || e.sol === "pure") && e.circuit && (
        <g fontSize={17} fill="#0F172A">
          <text x={222} y={206}>← anions</text>
          <text x={378} y={206} textAnchor="end">cations →</text>
        </g>
      )}
      {parts.map((p) => {
        const tt = t / 1000;
        const x = p.type === "mol" ? ZX + ((((p.x0 + 5 * Math.sin(tt * 0.9 + p.ph)) % ZW) + ZW) % ZW) : ZX + ((((p.x0 + p.dir * v * tt) % ZW) + ZW) % ZW);
        const y = p.y0 + 3 * Math.sin(tt * 1.3 + p.ph);
        return p.type === "ion" ? (
          <IonSvg key={p.k} ion={p.ion!} x={x} y={y} echelle={0.8} />
        ) : (
          <g key={p.k} aria-hidden="true">
            <polygon points={`${x},${y - 11} ${x + 10},${y - 5} ${x + 10},${y + 5} ${x},${y + 11} ${x - 10},${y + 5} ${x - 10},${y - 5}`} fill="#E2E8F0" stroke="#475569" strokeWidth={2} />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill="#334155">0</text>
          </g>
        );
      })}
      <text x={300} y={344} textAnchor="middle" fontSize={22} fontWeight={700} fill="#102A66">{`${LIQUIDE(e)} — lampe ${lampe}`}</text>
    </svg>
  );
}

function Controles({ e, set, interactif }: { e: E9; set: (p: Partial<E9>) => void; interactif: boolean; mode: string }) {
  const niv = niveau9(e);
  const ionique = e.sol === "ionique";
  const cc = ionique ? concentrationsEffectives(e.compose, e.c) : null;
  const ionsLeg: IonId[] = ionique ? [COMPOSES[e.compose].cation.ion, COMPOSES[e.compose].anion.ion] : e.sol === "pure" ? ["H3O", "OH"] : [];
  const lignes = [
    { grandeur: "Liquide", valeur: LIQUIDE(e) },
    { grandeur: "Circuit", valeur: e.circuit ? "fermé" : "ouvert" },
    { grandeur: "Lampe", valeur: e.circuit ? LAMPE[niv] : "éteinte (circuit ouvert)" },
    { grandeur: "Courant (qualitatif)", valeur: e.circuit ? COURANT[niv] : "nul" },
    { grandeur: "Porteurs de charge", valeur: porteurs(e) },
  ];
  if (cc) cc.forEach((x) => lignes.push({ grandeur: `$[${IONS[x.ion].tex}]$`, valeur: `$${texNb(x.valeur, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$` }));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Btn plein pressed={e.circuit} disabled={!interactif} onClick={() => set({ circuit: !e.circuit })}>{e.circuit ? "Ouvrir le circuit" : "Fermer le circuit"}</Btn>
      <div role="group" aria-label="Liquide à tester" className="flex flex-wrap gap-2">
        <Btn pressed={e.sol === "pure"} plein={e.sol === "pure"} disabled={!interactif} onClick={() => set({ sol: "pure" })}>Eau pure</Btn>
        <Btn pressed={e.sol === "sucre"} plein={e.sol === "sucre"} disabled={!interactif} onClick={() => set({ sol: "sucre" })}>Eau sucrée</Btn>
        <Btn pressed={ionique} plein={ionique} disabled={!interactif} onClick={() => set({ sol: "ionique" })}>Solution ionique</Btn>
      </div>
      <div role="group" aria-label="Composé ionique dissous" className="flex flex-wrap gap-2">
        {COMPOSES_IDS.map((id) => (
          <Btn key={id} pressed={ionique && e.compose === id} plein={ionique && e.compose === id} disabled={!interactif || !ionique} onClick={() => set({ compose: id })} label={`Composé ${COMPOSES[id].nom}`}>{COMPOSES[id].texte}</Btn>
        ))}
      </div>
      <CurseurNombre etiquette="Concentration C du soluté ionique" valeur={e.c} min={0.01} max={1} pas={0.01} decimales={2} unite="mol·L⁻¹" disabled={!interactif || !ionique} onChange={(c) => set({ c: Number(c.toFixed(2)) })} />
      <ResultatsTable titre="Observation (niveaux qualitatifs)" lignes={lignes} />
      <p role="status" className="m-0 text-sm text-fh-ardoise"><Riche texte={
        e.sol === "ionique" ? "Les ions mobiles sont les porteurs de charge : les cations vont vers l'électrode reliée au pôle −, les anions vers celle reliée au pôle +." : e.sol === "sucre" ? "Les molécules de saccharose sont neutres : elles n'apportent pas de porteurs de charge." : "L'eau pure conduit très peu, mais pas nulle : elle contient très peu d'ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$ (autoprotolyse)."} /></p>
      <Avertissement texte="Montage pédagogique en basse tension (pile de 4,5 V). Ne réalise jamais ce test avec le courant du secteur. Les niveaux de brillance sont qualitatifs : aucune valeur de conductivité n'est calculée, et ils ne se comparent que pour un même composé à des concentrations différentes." />
      {e.sol === "sucre" ? (
        <p className="m-0 text-sm text-fh-ardoise">Légende : l&apos;hexagone « 0 » représente une molécule neutre de saccharose.</p>
      ) : (
        <LegendeIons ions={ionsLeg} note="Schéma : le nombre de particules dessinées ne représente pas le nombre réel ; ce qui se passe aux électrodes n'est pas étudié ici." />
      )}
    </div>
  );
}

const e9 = (p: Partial<E9>): Partial<E9> => ({ sol: "ionique", compose: "NaCl", c: 0.1, circuit: true, ...p });

const etapes: EtapeComprendre<E9>[] = [
  {
    titre: "Circuit ouvert : aucun courant",
    quoi: "Interrupteur ouvert, la lampe reste éteinte quelle que soit la solution.",
    pourquoi: "Le circuit n'est pas fermé : aucune charge ne peut circuler en boucle.",
    propriete: "Un courant ne circule que dans un circuit fermé contenant des porteurs de charge mobiles.",
    resultat: "Lampe éteinte, courant nul.",
    etat: e9({ circuit: false }),
  },
  {
    titre: "Eau pure",
    quoi: "Circuit fermé avec de l'eau pure : la lampe reste éteinte, le courant est très faible.",
    pourquoi: "L'eau pure contient très peu d'ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$ : très peu de porteurs de charge.",
    propriete: "L'eau pure n'est pas un isolant parfait : sa conductivité est très faible mais non nulle (autoprotolyse).",
    resultat: "Conduction très faible, non nulle.",
    etat: e9({ sol: "pure" }),
  },
  {
    titre: "Eau sucrée : molécules neutres",
    quoi: "Avec de l'eau sucrée, la lampe reste éteinte.",
    pourquoi: "Le saccharose se disperse en molécules neutres ; il n'apparaît pas de porteurs de charge supplémentaires.",
    propriete: "Une solution moléculaire ne contient, en plus de l'eau, que des molécules neutres : elle conduit très mal.",
    resultat: "Conduction très faible : pas d'ions apportés par le sucre.",
    etat: e9({ sol: "sucre" }),
  },
  {
    titre: "Eau salée : ions mobiles",
    quoi: "Avec une solution de $\\mathrm{NaCl}$ à $0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$, la lampe brille nettement ; on voit les ions se déplacer.",
    pourquoi: "Les ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ sont libres de se mouvoir : les cations vont vers le pôle −, les anions vers le pôle +.",
    propriete: "Une solution ionique conduit grâce à ses ions mobiles, porteurs de charge.",
    resultat: "Lampe forte : conduction nettement plus élevée que pour l'eau pure.",
    etat: e9({}),
  },
  {
    titre: "Moins d'ions par litre : conduction plus faible",
    quoi: "Avec $C=0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$ de $\\mathrm{NaCl}$, la lampe est faible.",
    pourquoi: "Il y a moins d'ions mobiles par litre, donc moins de charges transportées.",
    propriete: "À nature d'ions et température comparables, une solution plus pauvre en ions mobiles conduit moins bien (comparaison qualitative).",
    resultat: "Lampe faible.",
    etat: e9({ c: 0.01 }),
  },
  {
    titre: "Plus d'ions par litre : conduction plus forte",
    quoi: "Avec $C=0{,}50\\ \\mathrm{mol\\cdot L^{-1}}$ de $\\mathrm{NaCl}$, la lampe est très forte.",
    pourquoi: "Les concentrations effectives $[\\mathrm{Na^+}]=[\\mathrm{Cl^-}]=C$ augmentent : plus de porteurs de charge.",
    propriete: "Pour un même composé, la conduction augmente qualitativement avec la concentration.",
    resultat: "Lampe très forte. Aucune valeur chiffrée de conductivité n'est calculée.",
    etat: e9({ c: 0.5 }),
  },
  {
    titre: "Un autre composé : ne pas conclure trop vite",
    quoi: "Avec $\\mathrm{CaCl_2}$ à la même $C$, il y a plus d'ions par litre ($3C$ au lieu de $2C$), mais le simulateur qualitatif affiche le même niveau de lampe, car ce niveau ne dépend ici que de $C$.",
    pourquoi: "La conduction dépend aussi de la nature et de la charge des ions : le seul comptage des ions ne permet pas de classer deux composés différents, et le simulateur ne les compare pas au-delà de ce qui est affiché.",
    propriete: "Le cours compare la conduction seulement de façon qualitative, à nature d'ions comparable.",
    resultat: "Les deux solutions conduisent nettement mieux que l'eau pure ; leur classement n'est pas prévu ici.",
    etat: e9({ compose: "CaCl2" }),
  },
];

const guidees: ActiviteGuidee<E9>[] = [
  {
    id: "e09-g1",
    titre: "De l'eau pure à l'eau salée",
    situation: "Circuit fermé avec de l'eau pure : la lampe est éteinte.",
    depart: e9({ sol: "pure" }),
    manipulation: "Choisis « Solution ionique » avec $\\mathrm{NaCl}$ à $C=0{,}10\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => e.sol === "ionique" && e.compose === "NaCl" && e.circuit && Math.abs(e.c - 0.1) < 0.006,
    prediction: { question: "Que fait la lampe quand on remplace l'eau pure par l'eau salée ?", choix: ["Elle reste éteinte", "Elle brille nettement", "Elle brille moins qu'avec l'eau pure"], bonne: 1 },
    observation: (e) => `${LIQUIDE(e)} : lampe ${LAMPE[niveau9(e)]}, courant ${e.circuit ? COURANT[niveau9(e)] : "nul"}.`,
    verification: "Observe aussi le sens de déplacement des ions : où vont les cations, où vont les anions ?",
    explication: "$\\mathrm{NaCl}$ libère des ions $\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ mobiles : ce sont des porteurs de charge. L'eau pure en contient très peu.",
    conclusion: "Une solution ionique conduit nettement mieux que l'eau pure.",
  },
  {
    id: "e09-g2",
    titre: "L'eau sucrée conduit-elle ?",
    situation: "Un circuit ouvert contient de l'eau sucrée (saccharose dissous).",
    depart: e9({ sol: "sucre", circuit: false }),
    manipulation: "Ferme le circuit et observe la lampe.",
    manipulee: (e) => e.sol === "sucre" && e.circuit,
    prediction: { question: "Que fait la lampe avec l'eau sucrée, circuit fermé ?", choix: ["Elle reste éteinte", "Elle brille nettement"], bonne: 0 },
    observation: (e) => `${LIQUIDE(e)}, circuit ${e.circuit ? "fermé" : "ouvert"} : lampe ${e.circuit ? LAMPE[niveau9(e)] : "éteinte"}. Porteurs de charge : ${porteurs(e)}.`,
    verification: "Regarde les particules : y a-t-il des ions mobiles dans l'eau sucrée ?",
    explication: "Le saccharose se disperse en molécules neutres. Il n'apporte pas d'ions : pas de porteurs de charge supplémentaires.",
    conclusion: "Dissoudre n'implique pas produire des ions : le sucre ne rend pas l'eau conductrice.",
  },
  {
    id: "e09-g3",
    titre: "Influence de la concentration",
    situation: "Une solution de $\\mathrm{NaCl}$ à $0{,}01\\ \\mathrm{mol\\cdot L^{-1}}$ fait briller la lampe faiblement.",
    depart: e9({ c: 0.01 }),
    manipulation: "Règle $C$ à $0{,}50\\ \\mathrm{mol\\cdot L^{-1}}$.",
    manipulee: (e) => e.sol === "ionique" && e.compose === "NaCl" && Math.abs(e.c - 0.5) < 0.006,
    prediction: { question: "Quand $C$ augmente (même composé), la lampe ...", choix: ["brille plus", "brille moins", "ne change pas"], bonne: 0 },
    observation: (e) => `C = ${sig(e.c, 3)} mol·L⁻¹ : lampe ${LAMPE[niveau9(e)]}. ${e.c < 0.05 ? "Peu de particules dessinées" : "Beaucoup de particules dessinées"} (schéma).`,
    verification: "Compare le niveau de la lampe au niveau de départ (faible).",
    explication: "Plus $C$ est grande, plus les concentrations effectives $[\\mathrm{Na^+}]=[\\mathrm{Cl^-}]=C$ sont grandes : il y a plus de porteurs de charge par litre.",
    conclusion: "Pour un même composé, la conduction augmente qualitativement avec la concentration.",
  },
];

const gen = (id: string, niveau: DefiGen<E9>["niveau"], tirer: DefiGen<E9>["tirer"]): DefiGen<E9> => ({ id, niveau, tirer });

export const AFFIRMATIONS9: Array<{ texte: string; vrai: boolean; explication: string; indice?: string }> = [
  { texte: "L'eau distillée a une conductivité électrique rigoureusement nulle.", vrai: false, explication: "Elle est très faible mais non nulle : l'eau pure contient très peu d'ions $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$." },
  { texte: "Dans l'eau salée, les porteurs de charge sont des ions mobiles.", vrai: true, explication: "$\\mathrm{Na^+}$ et $\\mathrm{Cl^-}$ sont libres de se déplacer : ils transportent la charge." },
  { texte: "L'eau sucrée contient des ions provenant du sucre dissous.", vrai: false, explication: "Le saccharose reste sous forme de molécules neutres : il n'apporte pas d'ions." },
  { texte: "À nature d'ions et température comparables, la solution la plus riche en ions mobiles conduit le mieux.", vrai: true, explication: "Plus il y a de porteurs de charge par litre, plus la conduction est élevée (comparaison qualitative)." },
  { texte: "On peut alimenter ce montage avec le courant du secteur.", vrai: false, explication: "On n'utilise jamais le secteur : une pile ou un générateur de 12 V au plus suffit (ici 4,5 V), par sécurité.", indice: "Pense au risque d'électrisation : quelle tension est sûre pour un élève ?" },
  { texte: "Si la lampe reste éteinte, la solution ne contient aucun ion.", vrai: false, explication: "Un résultat « très faible » montre que les ions sont très peu nombreux, pas qu'ils sont totalement absents." },
  { texte: "Deux solutions de composés différents et de même concentration C conduisent forcément de la même façon.", vrai: false, explication: "Le nombre et la nature des ions diffèrent : en général, la conduction n'est pas la même. Le simulateur affiche un même niveau pour une même $C$ sans comparer les composés." },
];

const defis: DefiGen<E9>[] = [
  gen("e09-d1", "decouverte", (rng) => {
    const k = entier(rng, 0, 2);
    const id = choisir(rng, COMPOSES_IDS);
    const Cd = choisir(rng, [0.1, 0.15, 0.2, 0.25, 0.4, 0.5]);
    const liquide = k === 0 ? "de l'eau distillée" : k === 1 ? "de l'eau sucrée (saccharose dissous)" : `une solution aqueuse de $${COMPOSES[id].tex}$ à $${texDec(Cd, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$`;
    const ion = k === 2;
    return {
      id: "e09-d1", niveau: "decouverte", titre: "Prévoir la lampe",
      consigne: "Prévois l'état de la lampe du montage de conductivité en basse tension (pile 4,5 V).",
      donnees: [`Liquide testé : ${liquide}`, "Circuit fermé, deux électrodes dans le liquide."],
      saisie: "choix", choix: { options: ["La lampe brille nettement", "La lampe reste éteinte (ou presque)"], bonne: ion ? 0 : 1 },
      indices: ["Cherche si le liquide contient des ions mobiles en quantité appréciable.", ion ? "Un composé ionique dissous libère des ions." : "Ce liquide ne contient pratiquement que des molécules neutres ou très peu d'ions."],
      correction: ion ? `Le composé ionique se dissout en libérant des ions mobiles (porteurs de charge) : la lampe brille nettement.` : "Il n'y a pas d'ions en quantité appréciable (molécules neutres ou eau pure) : la lampe reste éteinte, le courant est très faible.",
    };
  }),
  gen("e09-d2", "application", (rng) => {
    const id = choisir(rng, COMPOSES_IDS);
    const c = COMPOSES[id];
    const C = surGrille(rng, 0.02, 0.52, 0.02);
    const attendu = (c.cation.nu + c.anion.nu) * C;
    return {
      id: "e09-d2", niveau: "application", titre: "Combien d'ions par litre ?",
      consigne: "Calcule la concentration totale des ions mobiles (somme des concentrations effectives), en $\\mathrm{mol\\cdot L^{-1}}$.",
      donnees: [`Solution de $${c.tex}$ (dissolution complète)`, `$C=${texDec(C, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$`],
      saisie: "nombre", nombre: { attendu, tolRel: 0.02, unite: "mol·L⁻¹", invite: "Ex. 0,30" },
      erreursTypiques: [{ valeur: C, message: "Tu as donné $C$ : compte tous les ions libérés par une unité de formule." }],
      indices: ["Écris l'équation de dissolution.", "Compte les ions libérés par une unité de formule (cation et anion).", "Multiplie ce nombre par $C$."],
      correction: `$[${IONS[c.cation.ion].tex}]=${c.cation.nu}\\times${texDec(C, 2)}$ et $[${IONS[c.anion.ion].tex}]=${c.anion.nu}\\times${texDec(C, 2)}$.\nTotal : $(${c.cation.nu}+${c.anion.nu})\\times${texDec(C, 2)}=${texNb(attendu, 3)}\\ \\mathrm{mol\\cdot L^{-1}}$.\nCe comptage ne suffit pas à comparer la conduction de deux composés différents.`,
    };
  }),
  gen("e09-d3", "raisonnement", (rng) => {
    const a = choisir(rng, AFFIRMATIONS9);
    return {
      id: "e09-d3", niveau: "raisonnement", titre: "Vrai ou faux ?",
      consigne: "Juge l'affirmation suivante.",
      donnees: [a.texte],
      saisie: "choix", choix: { options: ["Vrai", "Faux"], bonne: a.vrai ? 0 : 1 },
      indices: a.indice ? [a.indice, "Rappelle-toi : le montage pédagogique fonctionne en basse tension."] : ["Identifie les porteurs de charge dans la situation décrite.", "Rappelle-toi : conduction qualitative, eau pure très peu conductrice mais non nulle."],
      correction: `${a.vrai ? "Vrai." : "Faux."} ${a.explication}`,
    };
  }),
];

const def: ExperienceDef<E9> = {
  num: 9,
  famille: "concentrations",
  titre: "Conductivité électrique qualitative",
  objectifs: [1, 2, 3],
  resume: "Teste en basse tension eau pure, eau sucrée et solutions ioniques : la lampe renseigne qualitativement sur la présence d'ions mobiles.",
  hypotheses: ["Comparaison qualitative uniquement : aucune valeur de conductivité n'est calculée.", "Dissolution complète, sans réaction secondaire significative ; température constante."],
  avertissement: "Montage simulé en basse tension (pile 4,5 V) ; schéma : le nombre de particules dessinées ne représente pas le nombre réel.",
  defaut: { sol: "ionique", compose: "NaCl", c: 0.1, circuit: true },
  Scene,
  Controles,
  etapes,
  guidees,
  defis,
};
export default def;
