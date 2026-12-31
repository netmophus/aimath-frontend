"use client";

/** Expérience 3 — Double rôle de l'eau : base, acide, ou les deux (autoprotolyse). */
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { sci } from "@/lib/couplesAcideBase/format";
import { KE } from "@/lib/couplesAcideBase/donnees";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Alerte, Btn, Carte, Grille, ResultatsTable, Riche, Selecteur } from "../commun";
import { bilan, chargeTxt, coupleTex, defiChoix, defiEtat, defiNombre, esp, f } from "./aide01-06";

type Scene = "gagne" | "donne" | "auto";
/** Partenaire → espèce qu'il devient. */
const ACIDES: Record<string, string> = { AcH: "Ac", FoH: "Fo", NH4: "NH3", HCl: "Cl" };
const BASES: Record<string, string> = { NH3: "NH4", Me: "MeH", Ac: "AcH", Fo: "FoH" };
/** Espèces de l'activité de prédiction : rôle joué par l'eau face à elles. */
const A_PREDIRE: Record<string, "acide" | "base"> = { BzH: "base", Et: "acide", HCl: "base", Bz: "acide", EtH: "base", Me: "acide", ClAcH: "base", Fo: "acide" };

interface E { scene: Scene; part: string; x: string; choix: "" | "acide" | "base" }

function reaction(scene: Scene, part: string) {
  if (scene === "auto") return { r: ["H2O", "H2O"], p: ["H3O", "OH"], fleche: "\\rightleftharpoons" };
  if (scene === "gagne") {
    const a = part in ACIDES ? part : "AcH";
    return { r: [a, "H2O"], p: [ACIDES[a], "H3O"], fleche: a === "HCl" ? "\\rightarrow" : "\\rightleftharpoons" };
  }
  const b = part in BASES ? part : "NH3";
  return { r: [b, "H2O"], p: [BASES[b], "OH"], fleche: "\\rightleftharpoons" };
}
const equation = (scene: Scene, part: string) => { const x = reaction(scene, part); return `${f(x.r[0])} + ${f(x.r[1])} $${x.fleche}$ ${f(x.p[0])} + ${f(x.p[1])}`; };
const ROLE: Record<Scene, string> = {
  gagne: "L'eau reçoit un proton : elle est une base et devient l'ion hydronium.",
  donne: "L'eau cède un proton : elle est un acide et devient l'ion hydroxyde.",
  auto: "Une molécule d'eau cède un proton à une autre : l'une est un acide, l'autre une base.",
};

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const x = reaction(e.scene, e.part);
  const av = bilan(x.r);
  const ap = bilan(x.p);
  const boite = (id: string, cx: number, y: number, eau: boolean) => (
    <g>
      <rect x={cx - 62} y={y} width="124" height="32" rx="8" fill={eau ? "#DBEAFE" : "#FFEDD5"} stroke="#102A66" />
      <text x={cx} y={y + 21} textAnchor="middle" fontSize="13" fontWeight="700" fill="#102A66">{esp(id).txt}</text>
    </g>
  );
  const eauDonne = e.scene === "donne";
  const listeScene = e.scene === "gagne" ? ACIDES : BASES;
  return (
    <Grille>
      <Carte titre="Les trois scènes">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir une scène">
          {([["gagne", "L'eau gagne H⁺", "AcH"], ["donne", "L'eau donne H⁺", "NH3"], ["auto", "Autoprotolyse", "H2O"]] as const).map(([s, lib, part]) => (
            <Btn key={s} pressed={e.scene === s} onClick={() => set({ scene: s, part })} disabled={!interactif}>{lib}</Btn>
          ))}
        </div>
        {e.scene !== "auto" && <Selecteur etiquette="Partenaire de l'eau" valeur={x.r[0]} options={Object.keys(listeScene).map((id) => ({ id, libelle: esp(id).txt }))} onChange={(part) => set({ part })} disabled={!interactif} />}
        <svg viewBox="0 0 320 130" role="img" aria-label={ROLE[e.scene]} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
          {boite(x.r[0], 70, 8, e.scene === "auto")}
          {boite(x.r[1], 250, 8, true)}
          <path d={eauDonne || e.scene === "auto" ? "M250 46 Q160 82 74 46 M74 46 l4 11 M74 46 l12 1" : "M70 46 Q160 82 246 46 M246 46 l-12 1 M246 46 l-4 11"} fill="none" stroke="#DC2626" strokeWidth="2" />
          <text x="160" y="80" textAnchor="middle" fontSize="12" fontWeight="700" fill="#DC2626">transfert de H⁺</text>
          {boite(x.p[0], 70, 90, e.scene === "auto")}
          {boite(x.p[1], 250, 90, true)}
        </svg>
        <p className="m-0 font-semibold">{ROLE[e.scene]}</p>
        <p className="m-0 text-center"><Riche texte={equation(e.scene, e.part)} /></p>
      </Carte>
      <Carte titre="Couples et bilan">
        <ResultatsTable lignes={[
          { grandeur: "couple(s) de l'eau mis en jeu", valeur: e.scene === "gagne" ? coupleTex("H3O", "H2O") : e.scene === "donne" ? coupleTex("H2O", "OH") : `${coupleTex("H3O", "H2O")} ; ${coupleTex("H2O", "OH")}` },
          { grandeur: "charge totale (avant / après)", valeur: `${chargeTxt(av.charge)} / ${chargeTxt(ap.charge)}` },
          { grandeur: "atomes (avant)", valeur: av.atomes },
          { grandeur: "atomes (après)", valeur: ap.atomes },
          ...(e.scene === "auto" ? [{ grandeur: "$K_e$ à 25 °C", valeur: sci(KE, 2) }] : []),
        ]} />
        <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-sky-200 bg-sky-50 p-2">
          <p className="m-0 font-bold text-[#102A66]">À toi de prédire le rôle de l&apos;eau</p>
          <Selecteur etiquette="Espèce introduite dans l'eau" valeur={e.x} options={Object.keys(A_PREDIRE).map((id) => ({ id, libelle: esp(id).txt }))} onChange={(v) => set({ x: v, choix: "" })} disabled={!interactif} />
          <div className="flex flex-wrap gap-2">
            <Btn pressed={e.choix === "acide"} onClick={() => set({ choix: "acide" })} disabled={!interactif}>L&apos;eau sera un acide</Btn>
            <Btn pressed={e.choix === "base"} onClick={() => set({ choix: "base" })} disabled={!interactif}>L&apos;eau sera une base</Btn>
          </div>
          {e.choix !== "" && (e.choix === A_PREDIRE[e.x]
            ? <p role="status" className="m-0 font-semibold text-emerald-800">Juste : l&apos;eau {e.choix === "acide" ? "cède un proton à cette espèce" : "reçoit un proton de cette espèce"}.</p>
            : <Alerte>Pas encore. Cette espèce peut-elle céder ou recevoir un proton ?</Alerte>)}
        </div>
      </Carte>
    </Grille>
  );
}

const DEPART: E = { scene: "auto", part: "H2O", x: "BzH", choix: "" };
const def: ExperienceCab<E> = {
  num: 3,
  titre: "Double rôle de l'eau",
  resume: "L'eau, base ou acide selon le partenaire.",
  objectifs: [5],
  hypotheses: ["Schémas à l'échelle d'une molécule ; les flèches indiquent seulement le sens du transfert.", "Eau à 25 °C, Ke = 10⁻¹⁴."],
  avertissement: "Représentation schématique.",
  defaut: { scene: "gagne", part: "AcH", x: "BzH", choix: "" },
  Atelier,
  etapes: [
    { question: "Face à un acide, que fait l'eau ?", explication: "Elle reçoit le proton cédé par l'acide.", equation: equation("gagne", "AcH"), conclusion: "L'eau est la base du couple de l'ion hydronium.", etat: { scene: "gagne", part: "AcH" } },
    { question: "Face à une base, que fait l'eau ?", explication: "Elle cède un proton à la base.", equation: equation("donne", "NH3"), conclusion: "L'eau est l'acide du couple de l'ion hydroxyde.", etat: { scene: "donne", part: "NH3" } },
    { question: "Et dans l'eau pure ?", explication: "Très peu de molécules échangent un proton entre elles : c'est l'autoprotolyse.", equation: equation("auto", "H2O"), relation: "$K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$", conclusion: "À 25 °C, $K_e=10^{-14}$.", etat: { scene: "auto" } },
    { question: "Que dire des charges ?", explication: "Deux molécules neutres donnent un ion positif et un ion négatif.", relation: "$[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]=10^{-7}\\,\\mathrm{mol\\cdot L^{-1}}$", conclusion: "L'eau pure reste électriquement neutre.", etat: { scene: "auto" } },
  ],
  guidees: [
    { id: "g03-1", titre: "L'eau et un acide", situation: "On introduit de l'acide méthanoïque dans l'eau.", hypothese: "L'eau reçoit-elle ou cède-t-elle un proton ?", prediction: { question: "L'ion issu de l'eau sera :", choix: ["$\\mathrm{OH^-}$", "$\\mathrm{H_3O^+}$", "aucun"], bonne: 1 }, depart: DEPART, manipulation: "Choisis la scène « L'eau gagne H⁺ », puis le partenaire HCOOH.", manipulee: (e) => e.scene === "gagne" && e.part === "FoH", observation: (e) => equation(e.scene, e.part), exploitation: { question: "Le couple de l'eau mis en jeu est :", choix: ["$\\mathrm{H_3O^+/H_2O}$", "$\\mathrm{H_2O/OH^-}$", "$\\mathrm{HCOOH/HCOO^-}$"], bonne: 0, explication: "L'eau est la forme basique de ce couple." }, conclusion: "Face à un acide, l'eau est une base." },
    { id: "g03-2", titre: "L'eau et une base", situation: "On introduit de la méthylamine dans l'eau.", hypothese: "Que devient la molécule d'eau ?", prediction: { question: "Face à la méthylamine, l'eau joue le rôle :", choix: ["d'une base", "d'un solvant sans réaction", "d'un acide"], bonne: 2 }, depart: DEPART, manipulation: "Choisis la scène « L'eau donne H⁺ », puis le partenaire CH₃NH₂.", manipulee: (e) => e.scene === "donne" && e.part === "Me", observation: (e) => equation(e.scene, e.part), exploitation: { question: "La charge totale des produits vaut :", choix: ["+1", "0", "−1"], bonne: 1, explication: "Un ion +1 et un ion −1, comme la charge nulle des réactifs." }, conclusion: "Face à une base, l'eau est un acide." },
    { id: "g03-3", titre: "L'autoprotolyse", situation: "On observe de l'eau pure.", hypothese: "L'eau pure contient-elle des ions ?", prediction: { question: "Dans l'eau pure à 25 °C :", choix: ["il y a autant de $\\mathrm{H_3O^+}$ que de $\\mathrm{OH^-}$", "il n'y a aucun ion", "il y a surtout des $\\mathrm{H_3O^+}$"], bonne: 0 }, depart: { scene: "gagne", part: "AcH" }, manipulation: "Choisis la scène « Autoprotolyse ».", manipulee: (e) => e.scene === "auto", observation: () => "Une molécule d'eau cède un proton à une autre : il se forme $\\mathrm{H_3O^+}$ et $\\mathrm{OH^-}$ en quantités égales.", exploitation: { question: "Cette transformation est :", choix: ["totale", "très limitée", "impossible"], bonne: 1, explication: "Seulement $10^{-7}$ mol/L de chaque ion à 25 °C." }, conclusion: "L'eau joue à la fois les deux rôles." },
    { id: "g03-4", titre: "Prédire le rôle", situation: "On introduit de l'éthylamine dans l'eau.", hypothese: "Comment deviner le rôle de l'eau avant d'écrire l'équation ?", prediction: { question: "Face à $\\mathrm{C_2H_5NH_2}$, l'eau :", choix: ["reçoit un proton", "cède un proton", "ne fait rien"], bonne: 1 }, depart: DEPART, manipulation: "Dans « À toi de prédire », choisis C₂H₅NH₂ puis le rôle de l'eau.", manipulee: (e) => e.x === "Et" && e.choix === "acide", observation: () => "L'éthylamine est une base : l'eau lui cède un proton.", exploitation: { question: "Pour prédire le rôle de l'eau, on regarde :", choix: ["la couleur de l'espèce", "le volume d'eau", "si l'espèce est un acide ou une base"], bonne: 2, explication: "L'eau prend le rôle opposé à celui du partenaire." }, conclusion: "L'eau s'adapte à son partenaire." },
  ],
  defis: [
    defiChoix("d03-1", "decouverte", (r) => {
      const a = choisir(r, ["AcH", "FoH", "NH4"]);
      return { titre: "Quel rôle ?", consigne: "Quel est le rôle de l'eau dans cette transformation ?", donnees: [equation("gagne", a)], options: ["base", "acide", "spectateur"], indices: ["Compare l'eau à l'espèce qu'elle devient.", "A-t-elle gagné ou perdu un atome H ?"], correction: "L'eau devient $\\mathrm{H_3O^+}$ : elle a reçu un proton, c'est une base." };
    }),
    defiChoix("d03-2", "decouverte", (r) => {
      const b = choisir(r, ["NH3", "Me", "Ac", "Fo"]);
      return { titre: "L'ion formé par l'eau", consigne: "Quel ion se forme à partir de l'eau ?", donnees: [`On introduit ${f(b)} dans l'eau.`], options: [f("OH"), f("H3O"), "Aucun ion"], indices: ["Cette espèce est-elle un acide ou une base ?", "Si le partenaire reçoit un proton, l'eau en perd un."], correction: equation("donne", b) };
    }),
    defiNombre("d03-3", "application", (r) => {
      const n = entier(r, 2, 9);
      return { titre: "Ions de l'autoprotolyse", consigne: "Combien d'ions hydroxyde se sont formés en même temps (nombre entier) ?", donnees: [`Par autoprotolyse, il s'est formé $${n}\\cdot10^{-7}$ mol d'ions hydronium dans un échantillon d'eau pure.`, "Donne le nombre $N$ tel que $n(\\mathrm{OH^-})=N\\cdot10^{-7}$ mol."], attendu: n, tolAbs: 0.01, indices: ["Regarde les coefficients de l'équation.", "Chaque transfert forme un ion de chaque sorte."], correction: `$n(\\mathrm{OH^-})=n(\\mathrm{H_3O^+})=${n}\\cdot10^{-7}$ mol, donc $N=${n}$.` };
    }),
    defiEtat<E>("d03-4", "application", (r) => {
      const gagne = r() < 0.5;
      const part = choisir(r, gagne ? ["FoH", "NH4", "HCl"] : ["Me", "Ac", "Fo"]);
      return { titre: "Mettre en scène", consigne: `Affiche la transformation où ${f(part)} réagit avec l'eau.`, donnees: ["Choisis la bonne scène puis le bon partenaire."], depart: DEPART, cible: (e) => e.scene === (gagne ? "gagne" : "donne") && e.part === part, commande: "Utilise les boutons de scène et la liste.", indices: ["Demande-toi d'abord si le partenaire cède ou reçoit un proton.", "Un acide fait gagner un proton à l'eau."], correction: equation(gagne ? "gagne" : "donne", part) };
    }),
    defiChoix("d03-5", "raisonnement", (r) => {
      const a = choisir(r, ["AcH", "FoH", "HCl"]);
      const b = choisir(r, ["NH3", "Me"]);
      return { titre: "Deux situations", consigne: "Dans laquelle l'eau est-elle un acide ?", donnees: [`Situation 1 : ${f(a)} dans l'eau.`, `Situation 2 : ${f(b)} dans l'eau.`], options: ["La situation 2", "La situation 1", "Les deux"], indices: ["Identifie la nature de chaque espèce introduite.", "L'eau est un acide seulement face à une base."], correction: `${f(b)} est une base : l'eau lui cède un proton. Avec ${f(a)}, l'eau est une base.` };
    }),
    defiChoix("d03-6", "raisonnement", () => ({ titre: "Neutralité de l'eau pure", consigne: "Pourquoi l'eau pure reste-t-elle électriquement neutre malgré l'autoprotolyse ?", donnees: ["Équation : " + equation("auto", "H2O")], options: ["Il se forme autant de charges positives que de charges négatives", "Les ions formés n'ont pas de charge", "Aucun ion ne se forme"], indices: ["Compte les ions formés à chaque transfert.", "Additionne leurs charges."], correction: "Chaque transfert forme un ion $\\mathrm{H_3O^+}$ et un ion $\\mathrm{OH^-}$ : la charge totale reste nulle." })),
  ],
};
export default def;
