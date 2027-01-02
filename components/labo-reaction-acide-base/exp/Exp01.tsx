"use client";

/** Expérience 1 — Reconnaître une réaction acide-base. */
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, Grille, Riche, Selecteur } from "../commun";
import { melanger, Retour } from "./aide01-06";

type Nature = "" | "ab" | "preci" | "redox" | "dissol";
interface Rx {
  nom: string;
  eq: string;
  nature: Exclude<Nature, "">;
  /** Réaction acide-base : acide, base, base conjuguée de l'acide, acide conjugué de la base. */
  r?: [string, string, string, string];
  /** Autres transformations : réactifs et produits proposés dans les listes, pour ne rien laisser deviner. */
  especes?: [string[], string[]];
}
const RX = {
  fort: { nom: "acide chlorhydrique + soude", eq: "\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow\\mathrm{H_2O}+\\mathrm{H_2O}", nature: "ab", r: ["H₃O⁺", "HO⁻", "H₂O", "H₂O"] },
  ethan: { nom: "acide éthanoïque + soude", eq: "\\mathrm{CH_3COOH}+\\mathrm{HO^-}\\rightarrow\\mathrm{CH_3COO^-}+\\mathrm{H_2O}", nature: "ab", r: ["CH₃COOH", "HO⁻", "CH₃COO⁻", "H₂O"] },
  ammon: { nom: "ammoniac + acide chlorhydrique", eq: "\\mathrm{NH_3}+\\mathrm{H_3O^+}\\rightarrow\\mathrm{NH_4^+}+\\mathrm{H_2O}", nature: "ab", r: ["H₃O⁺", "NH₃", "H₂O", "NH₄⁺"] },
  ammonium: { nom: "ion ammonium + soude", eq: "\\mathrm{NH_4^+}+\\mathrm{HO^-}\\rightarrow\\mathrm{NH_3}+\\mathrm{H_2O}", nature: "ab", r: ["NH₄⁺", "HO⁻", "NH₃", "H₂O"] },
  formique: { nom: "acide méthanoïque + soude", eq: "\\mathrm{HCOOH}+\\mathrm{HO^-}\\rightarrow\\mathrm{HCOO^-}+\\mathrm{H_2O}", nature: "ab", r: ["HCOOH", "HO⁻", "HCOO⁻", "H₂O"] },
  benzoate: { nom: "ion benzoate + acide chlorhydrique", eq: "\\mathrm{C_6H_5COO^-}+\\mathrm{H_3O^+}\\rightarrow\\mathrm{C_6H_5COOH}+\\mathrm{H_2O}", nature: "ab", r: ["H₃O⁺", "C₆H₅COO⁻", "H₂O", "C₆H₅COOH"] },
  agcl: { nom: "ions argent + ions chlorure", eq: "\\mathrm{Ag^+}+\\mathrm{Cl^-}\\rightarrow\\mathrm{AgCl_{(s)}}", nature: "preci", especes: [["Ag⁺", "Cl⁻"], ["AgCl"]] },
  cuoh: { nom: "ions cuivre(II) + soude", eq: "\\mathrm{Cu^{2+}}+2\\,\\mathrm{HO^-}\\rightarrow\\mathrm{Cu(OH)_{2(s)}}", nature: "preci", especes: [["Cu²⁺", "HO⁻"], ["Cu(OH)₂"]] },
  zinc: { nom: "zinc + ions cuivre(II)", eq: "\\mathrm{Zn}+\\mathrm{Cu^{2+}}\\rightarrow\\mathrm{Zn^{2+}}+\\mathrm{Cu}", nature: "redox", especes: [["Zn", "Cu²⁺"], ["Zn²⁺", "Cu"]] },
  fer: { nom: "fer + acide chlorhydrique", eq: "\\mathrm{Fe}+2\\,\\mathrm{H_3O^+}\\rightarrow\\mathrm{Fe^{2+}}+\\mathrm{H_2}+2\\,\\mathrm{H_2O}", nature: "redox", especes: [["Fe", "H₃O⁺"], ["Fe²⁺", "H₂", "H₂O"]] },
  nacl: { nom: "chlorure de sodium dans l'eau", eq: "\\mathrm{NaCl_{(s)}}\\rightarrow\\mathrm{Na^+}+\\mathrm{Cl^-}", nature: "dissol", especes: [["NaCl"], ["Na⁺", "Cl⁻"]] },
  sucre: { nom: "saccharose dans l'eau", eq: "\\mathrm{C_{12}H_{22}O_{11(s)}}\\rightarrow\\mathrm{C_{12}H_{22}O_{11(aq)}}", nature: "dissol", especes: [["C₁₂H₂₂O₁₁ solide"], ["C₁₂H₂₂O₁₁ dissous"]] },
} satisfies Record<string, Rx>;
type Id = keyof typeof RX;
const rx = (id: Id): Rx => RX[id];
const IDS = Object.keys(RX) as Id[];
const NATURES: { id: Nature; libelle: string }[] = [
  { id: "", libelle: "— à choisir —" },
  { id: "ab", libelle: "réaction acide-base" },
  { id: "preci", libelle: "précipitation" },
  { id: "redox", libelle: "oxydoréduction" },
  { id: "dissol", libelle: "dissolution" },
];
const PARTICULES = [
  { id: "", libelle: "— à choisir —" },
  { id: "e", libelle: "un électron" },
  { id: "h", libelle: "un proton H⁺" },
  { id: "ho", libelle: "un ion HO⁻" },
];

interface E {
  sys: Id;
  nature: Nature;
  particule: string;
  acide: string;
  base: string;
  baseConj: string;
  acideConj: string;
  controle: boolean;
  transfert: boolean;
}
const VIDE = { nature: "" as Nature, particule: "", acide: "", base: "", baseConj: "", acideConj: "", controle: false, transfert: false };

const juste = (e: E) => {
  const x = rx(e.sys);
  if (e.nature !== x.nature) return false;
  if (!x.r) return true;
  return e.particule === "h" && e.acide === x.r[0] && e.base === x.r[1] && e.baseConj === x.r[2] && e.acideConj === x.r[3];
};
const remplie = (id: Id): Partial<E> => {
  const x = rx(id);
  return x.r
    ? { sys: id, nature: x.nature, particule: "h", acide: x.r[0], base: x.r[1], baseConj: x.r[2], acideConj: x.r[3], controle: true }
    : { sys: id, nature: x.nature, controle: true };
};

function message(e: E): string {
  const x = rx(e.sys);
  if (e.nature === "") return "Choisis d'abord la nature de la transformation.";
  if (e.nature !== x.nature) return "La nature choisie ne convient pas. Demande-toi ce qui est échangé ou ce qui apparaît.";
  if (!x.r) return "Oui : ici aucun proton H⁺ ne passe d'une espèce à une autre.";
  if (e.particule !== "h") return "Dans une réaction acide-base, quelle particule passe d'une espèce à l'autre ?";
  if (e.acide !== x.r[0] || e.base !== x.r[1]) return "Acide et base : l'acide cède H⁺, la base le capte. Compare les formules avant et après.";
  if (!juste(e)) return "Espèces conjuguées : la base conjuguée est l'acide avec un H⁺ en moins.";
  return "Tout est juste.";
}

function Schema({ e, reduit }: { e: E; reduit: boolean }) {
  const r = rx(e.sys).r;
  if (!r) return null;
  const [a, b, bc, ac] = r;
  const t = e.transfert;
  return (
    <figure className="!m-0 flex min-w-0 flex-col gap-1">
      <svg viewBox="0 0 300 120" role="img" aria-label={t ? `Après transfert : ${bc} à gauche, ${ac} à droite` : `Avant transfert : ${a} à gauche, ${b} à droite, le proton H plus est sur ${a}`} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
        <circle cx="70" cy="66" r="36" fill="#FFEDD5" stroke="#9A3412" />
        <circle cx="230" cy="66" r="36" fill="#DBEAFE" stroke="#1D4ED8" />
        <text x="70" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill="#102A66">{t ? bc : a}</text>
        <text x="230" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill="#102A66">{t ? ac : b}</text>
        <g style={{ transform: `translate(${t ? 80 : 0}px,0)`, transition: reduit ? "none" : "transform 1.2s ease-in-out" }}>
          <circle cx="110" cy="38" r="13" fill="#fff" stroke="#0F766E" strokeWidth="2" />
          <text x="110" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F766E">H⁺</text>
        </g>
        <text x="150" y="114" textAnchor="middle" fontSize="11" fill="#334155">schéma, pas à l&apos;échelle moléculaire</text>
      </svg>
    </figure>
  );
}

function Atelier({ e, set, interactif, mode, reduit }: AtelierProps<E>) {
  const x = rx(e.sys);
  const maj = (p: Partial<E>) => set({ ...p, controle: false, transfert: false });
  const reactifs = x.r ? [x.r[0], x.r[1]] : x.especes![0];
  const produits = x.r ? [...new Set([x.r[2], x.r[3]])] : x.especes![1];
  const opts = (l: string[]) => [{ id: "", libelle: "— à choisir —" }, ...[...l].sort().map((s) => ({ id: s, libelle: s }))];
  const libre = mode === "comprendre";
  const schemaVisible = !!x.r && mode !== "defis" && (libre || (e.controle && juste(e)));
  return (
    <Grille>
      <Carte titre="La transformation à analyser">
        {mode === "defis" ? <p className="m-0 font-semibold">{x.nom}</p> : <Selecteur etiquette="Mélange étudié" valeur={e.sys} options={IDS.map((id) => ({ id, libelle: rx(id).nom }))} onChange={(sys) => set({ sys, ...VIDE })} disabled={!interactif} />}
        <div className="min-w-0 overflow-x-auto text-center"><Riche texte={`$${x.eq}$`} /></div>
        <Selecteur etiquette="Nature de la transformation" valeur={e.nature} options={NATURES} onChange={(nature) => maj({ nature })} disabled={!interactif} />
        {e.nature === "ab" && (
          <>
            <Selecteur etiquette="Particule transférée" valeur={e.particule} options={PARTICULES} onChange={(particule) => maj({ particule })} disabled={!interactif} />
            <Selecteur etiquette="L'acide (il cède la particule)" valeur={e.acide} options={opts(reactifs)} onChange={(acide) => maj({ acide })} disabled={!interactif} />
            <Selecteur etiquette="La base (elle la capte)" valeur={e.base} options={opts(reactifs)} onChange={(base) => maj({ base })} disabled={!interactif} />
            <Selecteur etiquette="Base conjuguée de cet acide" valeur={e.baseConj} options={opts(produits)} onChange={(baseConj) => maj({ baseConj })} disabled={!interactif} />
            <Selecteur etiquette="Acide conjugué de cette base" valeur={e.acideConj} options={opts(produits)} onChange={(acideConj) => maj({ acideConj })} disabled={!interactif} />
          </>
        )}
        {interactif && mode !== "defis" && <Btn plein onClick={() => set({ controle: true })}>Contrôler mes réponses</Btn>}
        {interactif && mode !== "defis" && e.controle && <Retour ok={juste(e)}>{message(e)}</Retour>}
      </Carte>
      {mode !== "defis" && (
        <Carte titre="Le transfert du proton">
          {schemaVisible ? (
            <>
              <Schema e={e} reduit={reduit} />
              {interactif && <Btn pressed={e.transfert} onClick={() => set({ transfert: !e.transfert })}>{e.transfert ? "Revenir avant le transfert" : "Transférer le proton"}</Btn>}
              <p className="m-0" aria-live="polite">{e.transfert && x.r ? `${x.r[0]} a cédé un H⁺ et devient ${x.r[2]}. ${x.r[1]} l'a capté et devient ${x.r[3]}.` : "Le proton est encore sur l'acide."}</p>
            </>
          ) : (
            <p className="m-0">Le schéma apparaît quand une réaction acide-base est reconnue, avec des réponses justes et contrôlées.</p>
          )}
        </Carte>
      )}
    </Grille>
  );
}

const AB = IDS.filter((id) => rx(id).r);
const AB4 = AB.filter((id) => id !== "fort");
const COUPLE_BASE: Partial<Record<Id, string>> = { fort: "H₂O / HO⁻", ethan: "H₂O / HO⁻", ammon: "NH₄⁺ / NH₃", ammonium: "H₂O / HO⁻", formique: "H₂O / HO⁻", benzoate: "C₆H₅COOH / C₆H₅COO⁻" };
const COUPLES = ["H₂O / HO⁻", "H₃O⁺ / H₂O", "NH₄⁺ / NH₃", "CH₃COOH / CH₃COO⁻", "HCOOH / HCOO⁻", "C₆H₅COOH / C₆H₅COO⁻"];
const NOM_NATURE: Record<Exclude<Nature, "">, string> = { ab: "Réaction acide-base", preci: "Précipitation", redox: "Oxydoréduction", dissol: "Dissolution" };
const EAU = [
  { eq: "\\mathrm{CH_3COOH}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{CH_3COO^-}+\\mathrm{H_3O^+}", role: "base" },
  { eq: "\\mathrm{NH_3}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{NH_4^+}+\\mathrm{HO^-}", role: "acide" },
  { eq: "\\mathrm{HCl}+\\mathrm{H_2O}\\rightarrow\\mathrm{H_3O^+}+\\mathrm{Cl^-}", role: "base" },
  { eq: "\\mathrm{C_6H_5COO^-}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{C_6H_5COOH}+\\mathrm{HO^-}", role: "acide" },
  { eq: "\\mathrm{NH_4^+}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{NH_3}+\\mathrm{H_3O^+}", role: "base" },
  { eq: "\\mathrm{HCOO^-}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{HCOOH}+\\mathrm{HO^-}", role: "acide" },
  { eq: "\\mathrm{NaCl_{(s)}}\\rightarrow\\mathrm{Na^+}+\\mathrm{Cl^-}\\ \\text{(dans l'eau)}", role: "ni" },
] as const;

const def: ExperienceRab<E> = {
  num: 1,
  titre: "Reconnaître une réaction acide-base",
  resume: "Repère le proton $\\mathrm{H^+}$ échangé, l'acide, la base et leurs espèces conjuguées.",
  objectifs: [1],
  hypotheses: ["Définition de Brönsted : un acide cède un proton $\\mathrm{H^+}$, une base le capte.", "Le proton n'existe pas seul dans l'eau : il passe directement d'une espèce à une autre.", "Le dessin du transfert est un schéma, pas à l'échelle moléculaire."],
  defaut: { sys: "ethan", ...VIDE },
  Atelier,
  etapes: [
    { question: "Qu'est-ce qu'un acide, qu'est-ce qu'une base ?", explication: "Selon Brönsted, un acide est une espèce capable de céder un proton $\\mathrm{H^+}$. Une base est capable d'en capter un.", relation: "$\\text{Acide}\\rightleftharpoons\\text{Base}+\\mathrm{H^+}$", conclusion: "Les deux espèces de cette écriture forment un couple acide/base.", etat: { sys: "ethan", ...VIDE } },
    { question: "Que se passe-t-il quand la soude rencontre l'acide éthanoïque ?", equation: `$${RX.ethan.eq}$`, explication: "L'acide éthanoïque cède un proton. L'ion hydroxyde le capte et devient une molécule d'eau.", conclusion: "Une réaction acide-base est un transfert de proton.", etat: remplie("ethan") },
    { question: "Où sont les deux couples ?", equation: `$${RX.ethan.eq}$`, explication: "Premier couple : l'acide éthanoïque et l'ion éthanoate. Second couple : l'eau et l'ion hydroxyde.", relation: "$\\mathrm{CH_3COOH}/\\mathrm{CH_3COO^-}\\quad \\mathrm{H_2O}/\\mathrm{HO^-}$", conclusion: "Une réaction acide-base met toujours en jeu deux couples.", etat: { ...remplie("ethan"), transfert: true } },
    { question: "Toute réaction avec des ions est-elle acide-base ?", equation: `$${RX.cuoh.eq}$`, explication: "Les ions hydroxyde s'associent aux ions cuivre(II) et un solide apparaît. Aucun proton n'est transféré.", conclusion: "C'est une précipitation, pas une réaction acide-base.", etat: remplie("cuoh") },
    { question: "Synthèse : comment reconnaître une réaction acide-base ?", explication: "Cherche une espèce qui perd un $\\mathrm{H^+}$ et une autre qui le gagne. Un solide qui se forme, des électrons échangés ou une simple dissolution sont d'autres transformations.", relation: "$\\text{Acide}_1+\\text{Base}_2\\rightarrow\\text{Base}_1+\\text{Acide}_2$", conclusion: "Proton transféré, deux couples, espèces conjuguées.", etat: { ...remplie("ammon"), transfert: true } },
  ],
  guidees: [
    { id: "g1-1", titre: "Soude et acide éthanoïque", situation: "On mélange une solution d'acide éthanoïque et de la soude.", hypothese: "Selon toi, qu'est-ce qui passe d'une espèce à l'autre ?", prediction: { question: "Quelle espèce jouera le rôle d'acide ?", choix: ["$\\mathrm{HO^-}$", "$\\mathrm{CH_3COOH}$", "$\\mathrm{H_2O}$"], bonne: 1 }, depart: { sys: "ethan", ...VIDE }, manipulation: "Choisis la nature, puis désigne la particule, l'acide, la base et les conjuguées. Contrôle tes réponses.", manipulee: (e) => e.sys === "ethan" && juste(e), solution: remplie("ethan"), observation: (e) => `Dans le mélange « ${rx(e.sys).nom} », l'acide choisi est ${e.acide} et la base choisie est ${e.base}.`, exploitation: { question: "La base conjuguée de $\\mathrm{CH_3COOH}$ est :", choix: ["$\\mathrm{CH_3COO^-}$", "$\\mathrm{HO^-}$", "$\\mathrm{H_3O^+}$"], bonne: 0, explication: "C'est l'acide qui a perdu un proton." }, conclusion: "L'acide éthanoïque cède un proton à l'ion hydroxyde." },
    { id: "g1-2", titre: "Suivre le proton avec l'ammoniac", situation: "On verse de l'acide chlorhydrique dans une solution d'ammoniac.", hypothese: "L'ammoniac peut-il être une base alors qu'il ne contient pas HO ?", prediction: { question: "L'ammoniac va :", choix: ["céder un proton", "rester inchangé", "capter un proton"], bonne: 2 }, depart: { sys: "ammon", ...VIDE }, manipulation: "Identifie toutes les espèces, contrôle, puis appuie sur « Transférer le proton ».", manipulee: (e) => e.sys === "ammon" && juste(e) && e.transfert, solution: { ...remplie("ammon"), transfert: true }, observation: (e) => `Le proton est passé de ${e.acide} à ${e.base}, qui devient ${e.acideConj}.`, exploitation: { question: "L'ammoniac est une base parce qu'il :", choix: ["contient des ions hydroxyde", "capte un proton", "contient de l'azote dissous"], bonne: 1, explication: "La définition de Brönsted ne demande pas d'ion HO⁻ : capter un proton suffit." }, conclusion: "$\\mathrm{NH_3}$ est la base du couple $\\mathrm{NH_4^+}/\\mathrm{NH_3}$." },
    { id: "g1-3", titre: "Un solide apparaît", situation: "On ajoute de la soude à une solution contenant des ions cuivre(II).", hypothese: "La présence d'ions hydroxyde suffit-elle pour dire « acide-base » ?", prediction: { question: "On va observer :", choix: ["un précipité bleu", "un dégagement de dihydrogène", "une dissolution"], bonne: 0 }, depart: { sys: "cuoh", ...VIDE }, manipulation: "Choisis la nature de la transformation et contrôle.", manipulee: (e) => e.sys === "cuoh" && juste(e), solution: remplie("cuoh"), observation: () => "Les ions $\\mathrm{Cu^{2+}}$ et $\\mathrm{HO^-}$ s'associent en un solide, l'hydroxyde de cuivre(II). Aucun proton n'est échangé.", exploitation: { question: "Pourquoi n'est-ce pas une réaction acide-base ?", choix: ["Parce qu'il y a de l'eau", "Parce que les ions sont colorés", "Parce qu'aucun proton n'est transféré"], bonne: 2, explication: "Le critère est le transfert d'un proton H⁺." }, conclusion: "La présence de $\\mathrm{HO^-}$ ne suffit pas : il faut un transfert de proton." },
    { id: "g1-4", titre: "Un acide qui fait autre chose", situation: "On plonge du fer dans de l'acide chlorhydrique : un gaz se dégage.", hypothese: "Un acide participe-t-il forcément à une réaction acide-base ?", prediction: { question: "Le fer métallique va :", choix: ["capter des protons et rester solide", "céder des électrons", "se dissoudre sans se transformer"], bonne: 1 }, depart: { sys: "fer", ...VIDE }, manipulation: "Choisis la nature de la transformation et contrôle.", manipulee: (e) => e.sys === "fer" && juste(e), solution: remplie("fer"), observation: () => "Le fer devient $\\mathrm{Fe^{2+}}$ en cédant des électrons ; les ions $\\mathrm{H_3O^+}$ donnent du dihydrogène.", exploitation: { question: "La particule échangée est ici :", choix: ["l'électron", "le proton", "l'ion chlorure"], bonne: 0, explication: "Un transfert d'électrons caractérise l'oxydoréduction." }, conclusion: "La présence d'un acide ne suffit pas : l'action sur le fer est une oxydoréduction." },
  ],
  defis: [
    { id: "d1-1", niveau: "decouverte", tirer: (r) => { const id = choisir(r, IDS); const x = rx(id); const autres = (Object.keys(NOM_NATURE) as (keyof typeof NOM_NATURE)[]).filter((n) => n !== x.nature).map((n) => NOM_NATURE[n]); return { id: "d1-1", niveau: "decouverte", titre: "Quelle transformation ?", consigne: "Indique la nature de cette transformation.", donnees: [`$${x.eq}$`], saisie: "choix", choix: melanger(r, NOM_NATURE[x.nature], autres), indices: ["Regarde ce qui change entre les réactifs et les produits.", "Cherche un H qui change d'espèce, un solide qui apparaît ou disparaît, ou des charges qui changent sur un métal."], correction: `C'est une ${NOM_NATURE[x.nature].toLowerCase()}.` }; } },
    { id: "d1-2", niveau: "decouverte", tirer: (r) => { const id = choisir(r, AB4); const q = rx(id).r!; return { id: "d1-2", niveau: "decouverte", titre: "Trouver l'acide", consigne: "Quelle espèce joue le rôle d'acide dans cette réaction ?", donnees: [`$${rx(id).eq}$`], saisie: "choix", choix: melanger(r, q[0], [q[1], q[2], q[3]]), indices: ["L'acide est un réactif.", "Compare chaque réactif à ce qu'il devient : lequel a perdu un H ?"], correction: `L'acide est ${q[0]} : il cède un proton et devient ${q[2]}.` }; } },
    { id: "d1-3", niveau: "application", tirer: (r) => { const id = choisir(r, AB4); return { id: "d1-3", niveau: "application", titre: "Analyser une réaction", consigne: `Analyse complètement le mélange « ${rx(id).nom} ».`, donnees: [`$${rx(id).eq}$`], saisie: "etat", etat: { depart: { sys: id, ...VIDE }, cible: (e) => e.sys === id && juste(e), solution: remplie(id), consigneCommande: "Choisis la nature, la particule, l'acide, la base et les deux conjuguées." }, indices: ["Commence par repérer l'espèce qui perd un H.", "Chaque conjuguée ne diffère de son partenaire que d'un proton."], correction: `Acide ${rx(id).r![0]}, base ${rx(id).r![1]}, base conjuguée ${rx(id).r![2]}, acide conjugué ${rx(id).r![3]}. Particule transférée : le proton H⁺.` }; } },
    { id: "d1-4", niveau: "application", tirer: (r) => { const id = choisir(r, AB4); const bon = COUPLE_BASE[id]!; const q = rx(id).r!; return { id: "d1-4", niveau: "application", titre: "Le couple de la base", consigne: "À quel couple appartient la base qui capte le proton ?", donnees: [`$${rx(id).eq}$`], saisie: "choix", choix: melanger(r, bon, COUPLES.filter((c) => c !== bon && !c.split(" / ").includes(q[1])).slice(0, 3)), indices: ["Trouve d'abord la base parmi les réactifs.", "Le couple s'écrit acide / base : l'acide est la base avec un H⁺ en plus."], correction: `La base est ${q[1]} ; elle devient ${q[3]}. Le couple est ${bon}.` }; } },
    { id: "d1-5", niveau: "raisonnement", tirer: (r) => { const a = choisir(r, AB); const autres: Id[] = [choisir(r, ["agcl", "cuoh"] as const), choisir(r, ["zinc", "fer"] as const), choisir(r, ["nacl", "sucre"] as const)]; return { id: "d1-5", niveau: "raisonnement", titre: "L'intrus inversé", consigne: "Une seule de ces équations est une réaction acide-base. Laquelle ?", donnees: ["Regarde les formules, pas les noms."], saisie: "choix", choix: melanger(r, `$${rx(a).eq}$`, autres.map((i) => `$${rx(i).eq}$`)), indices: ["Un acide ou une base présents ne suffisent pas.", "Cherche l'équation où un proton passe d'un réactif à l'autre."], correction: `La réaction acide-base est $${rx(a).eq}$ : un proton passe de ${rx(a).r![0]} à ${rx(a).r![1]}.` }; } },
    { id: "d1-6", niveau: "raisonnement", tirer: (r) => { const x = choisir(r, EAU); const noms = { acide: "Acide : elle cède un proton", base: "Base : elle capte un proton", ni: "Ni acide ni base : aucun proton échangé" }; const autres = (Object.keys(noms) as (keyof typeof noms)[]).filter((k) => k !== x.role).map((k) => noms[k]); return { id: "d1-6", niveau: "raisonnement", titre: "Le rôle de l'eau", consigne: "Quel rôle joue l'eau dans cette transformation ?", donnees: [`$${x.eq}$`], saisie: "choix", choix: melanger(r, noms[x.role], [...autres, "Elle est à la fois l'acide et la base de la réaction"]), indices: ["Regarde ce que devient la molécule d'eau.", "Compare avec les ions hydronium et hydroxyde."], correction: x.role === "acide" ? "L'eau devient $\\mathrm{HO^-}$ : elle a cédé un proton, c'est un acide ici." : x.role === "base" ? "L'eau devient $\\mathrm{H_3O^+}$ : elle a capté un proton, c'est une base ici." : "Les ions du solide se séparent dans l'eau : il n'y a aucun transfert de proton." }; } },
  ],
};
export default def;
