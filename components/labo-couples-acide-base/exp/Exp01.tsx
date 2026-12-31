"use client";

/** Expérience 1 — Construire un couple : ajouter ou retirer un proton à une espèce. */
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { Alerte, Btn, Carte, Grille, ResultatsTable, Riche, Selecteur } from "../commun";
import { PAIRES, bilan, chargeTxt, coupleTex, defiChoix, defiEtat, defiNombre, esp, f } from "./aide01-06";

interface E {
  id: string;
  /** +1 : proton gagné ; −1 : proton cédé ; 0 : rien. */
  op: number;
}
const LISTE = ["AcH", "Ac", "FoH", "Fo", "BzH", "Bz", "ClAcH", "ClAc", "NH4", "NH3", "EtH", "Et", "MeH", "Me", "H3O", "H2O", "OH"];
const OPTIONS = LISTE.map((id) => ({ id, libelle: esp(id).txt }));
const apresCession = (id: string) => PAIRES.find(([a]) => a === id)?.[1];
const apresGain = (id: string) => PAIRES.find(([, b]) => b === id)?.[0];

function refus(id: string, op: number): string {
  if (op < 0) return id === "OH" ? "Dans ce chapitre, OH⁻ n'a pas de forme plus basique : il ne cède pas de proton dans l'eau." : `${esp(id).txt} ne cède pas de proton dans les couples de ce chapitre.`;
  return `${esp(id).txt} ne reçoit pas de proton supplémentaire dans les couples de ce chapitre.`;
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const depart = esp(e.id);
  const cible = e.op < 0 ? apresCession(e.id) : e.op > 0 ? apresGain(e.id) : undefined;
  const fin = cible ? esp(cible) : null;
  const acide = fin ? (e.op < 0 ? depart : fin) : null;
  const base = fin ? (e.op < 0 ? fin : depart) : null;
  const autres = (id: string) => bilan([id]).atomes.split(", ").filter((x) => !x.startsWith("H :")).join(", ");
  return (
    <Grille>
      <Carte titre="Construis le couple">
        <Selecteur etiquette="Espèce de départ" valeur={e.id} options={OPTIONS} onChange={(id) => set({ id, op: 0 })} disabled={!interactif} />
        <div className="flex flex-wrap gap-2">
          <Btn pressed={e.op === 1} onClick={() => set({ op: 1 })} disabled={!interactif}>Ajouter un proton</Btn>
          <Btn pressed={e.op === -1} onClick={() => set({ op: -1 })} disabled={!interactif}>Retirer un proton</Btn>
          <Btn onClick={() => set({ op: 0 })} disabled={!interactif}>Réinitialiser</Btn>
        </div>
        <svg viewBox="0 0 320 110" role="img" aria-label={fin ? `${depart.txt} devient ${fin.txt} en ${e.op > 0 ? "recevant" : "cédant"} un proton` : `Espèce de départ : ${depart.txt}`} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
          <rect x="6" y="40" width="112" height="40" rx="8" fill="#FFEDD5" stroke="#102A66" />
          <text x="62" y="65" textAnchor="middle" fontSize="14" fontWeight="700" fill="#102A66">{depart.txt}</text>
          <path d="M126 60 H190 M182 54 L190 60 L182 66" fill="none" stroke="#102A66" strokeWidth="2" />
          <rect x="202" y="40" width="112" height="40" rx="8" fill="#DBEAFE" stroke="#102A66" strokeDasharray={fin ? undefined : "5 4"} />
          <text x="258" y="65" textAnchor="middle" fontSize="14" fontWeight="700" fill="#102A66">{fin ? fin.txt : "?"}</text>
          {fin && (
            <g>
              <circle cx="158" cy="30" r="13" fill="#DC2626" />
              <text x="158" y="35" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">H⁺</text>
              <text x="160" y="98" textAnchor="middle" fontSize="11" fill="#475569">{e.op > 0 ? "proton reçu d'un partenaire" : "proton cédé à un partenaire"}</text>
            </g>
          )}
        </svg>
        <p className="m-0 text-fh-ardoise/80">Un proton n&apos;existe pas seul dans l&apos;eau : il passe d&apos;une espèce à une autre.</p>
        {e.op !== 0 && !fin && <Alerte>{refus(e.id, e.op)}</Alerte>}
      </Carte>
      <Carte titre="Analyse">
        {fin && acide && base ? (
          <>
            <ResultatsTable lignes={[
              { grandeur: "nouvelle espèce", valeur: f(fin.id) },
              { grandeur: "charge (avant → après)", valeur: `${chargeTxt(depart.charge)} → ${chargeTxt(fin.charge)}` },
              { grandeur: "atomes H (avant → après)", valeur: `${depart.atomes.H} → ${fin.atomes.H}` },
              { grandeur: "autres atomes, avant", valeur: autres(depart.id) || "aucun" },
              { grandeur: "autres atomes, après", valeur: autres(fin.id) || "aucun" },
              { grandeur: "forme acide", valeur: f(acide.id) },
              { grandeur: "forme basique", valeur: f(base.id) },
            ]} />
            <p className="m-0 font-semibold"><Riche texte={`Couple acide/base : ${coupleTex(acide.id, base.id)}.`} /></p>
          </>
        ) : (
          <p className="m-0">Choisis une opération pour voir la nouvelle espèce, les charges et les atomes.</p>
        )}
      </Carte>
    </Grille>
  );
}

const cpl = (i: number) => PAIRES[i];
const def: ExperienceCab<E> = {
  num: 1,
  titre: "Construire un couple",
  resume: "Ajoute ou retire un proton à une espèce.",
  objectifs: [1, 4],
  hypotheses: ["Solutions aqueuses à 25 °C ; seuls les couples du chapitre sont proposés.", "Le proton est toujours échangé avec un partenaire : il n'est jamais libre dans l'eau."],
  defaut: { id: "AcH", op: 0 },
  Atelier,
  etapes: [
    { question: "Qu'est-ce qu'un acide au sens de ce chapitre ?", explication: "Un acide est une espèce capable de céder un proton à un partenaire.", equation: "$\\mathrm{CH_3COOH}$ cède un proton", conclusion: "Ce qui reste est la base conjuguée.", etat: { id: "AcH", op: -1 } },
    { question: "Qu'est-ce qu'une base ?", explication: "Une base est une espèce capable de recevoir un proton.", equation: "$\\mathrm{NH_3}$ reçoit un proton", conclusion: "Ce qui se forme est l'acide conjugué.", etat: { id: "NH3", op: 1 } },
    { question: "Qu'est-ce qu'un couple acide/base ?", explication: "Les deux formes ne diffèrent que d'un proton.", relation: "$\\text{Acide} \\rightleftharpoons \\text{Base} + \\mathrm{H^+}$", conclusion: "C'est une écriture formelle : le proton est toujours transmis à un partenaire.", etat: { id: "Ac", op: 1 } },
    { question: "Qu'est-ce qui change, qu'est-ce qui est conservé ?", explication: "La charge et le nombre d'atomes H changent d'une unité. Les autres atomes sont conservés.", relation: "$z_{\\text{acide}}=z_{\\text{base}}+1$", conclusion: "La forme acide a une charge de plus que la forme basique.", etat: { id: "NH4", op: -1 } },
    { question: "L'eau peut-elle jouer les deux rôles ?", explication: "L'eau est la base du couple de l'ion hydronium et l'acide du couple de l'ion hydroxyde.", equation: `${coupleTex("H3O", "H2O")} et ${coupleTex("H2O", "OH")}`, conclusion: "L'eau appartient à deux couples.", etat: { id: "H2O", op: 1 } },
  ],
  guidees: [
    { id: "g01-1", titre: "Base conjuguée d'un acide", situation: "On part de l'acide méthanoïque $\\mathrm{HCOOH}$.", hypothese: "Que devient cet acide après avoir cédé un proton ?", prediction: { question: "La charge de l'espèce obtenue sera :", choix: ["+1", "0", "−1"], bonne: 2 }, depart: { id: "FoH", op: 0 }, manipulation: "Retire un proton à l'acide méthanoïque.", manipulee: (e) => e.id === "FoH" && e.op === -1, observation: () => "On obtient l'ion méthanoate $\\mathrm{HCOO^-}$, de charge −1.", exploitation: { question: "Dans le couple obtenu, $\\mathrm{HCOO^-}$ est :", choix: ["la forme basique", "la forme acide", "un ion spectateur"], bonne: 0, explication: "Il peut reprendre un proton : c'est la base conjuguée." }, conclusion: "Céder un proton donne la base conjuguée." },
    { id: "g01-2", titre: "Acide conjugué d'une base", situation: "On part de l'éthylamine $\\mathrm{C_2H_5NH_2}$.", hypothese: "Que se passe-t-il quand une base reçoit un proton ?", prediction: { question: "L'espèce formée aura combien d'atomes H ?", choix: ["6", "8", "7"], bonne: 1 }, depart: { id: "Et", op: 0 }, manipulation: "Ajoute un proton à l'éthylamine.", manipulee: (e) => e.id === "Et" && e.op === 1, observation: () => "On obtient l'ion éthylammonium $\\mathrm{C_2H_5NH_3^+}$ : 8 atomes H, charge +1.", exploitation: { question: "Les atomes de carbone et d'azote :", choix: ["ont changé", "ont disparu", "sont conservés"], bonne: 2, explication: "Seul un proton est échangé." }, conclusion: "Recevoir un proton donne l'acide conjugué." },
    { id: "g01-3", titre: "Une opération impossible", situation: "On s'intéresse à l'ion hydroxyde.", hypothese: "Peut-on retirer un proton à n'importe quelle espèce ?", prediction: { question: "Si on essaie de retirer un proton à $\\mathrm{OH^-}$ dans ce chapitre :", choix: ["c'est refusé", "on obtient l'eau", "on obtient $\\mathrm{H_3O^+}$"], bonne: 0 }, depart: { id: "OH", op: 0 }, manipulation: "Essaie de retirer un proton à l'ion hydroxyde.", manipulee: (e) => e.id === "OH" && e.op === -1, observation: () => "L'opération est refusée : $\\mathrm{OH^-}$ n'a pas de forme plus basique ici.", exploitation: { question: "En revanche, $\\mathrm{OH^-}$ peut recevoir un proton et donner :", choix: ["$\\mathrm{H_3O^+}$", "$\\mathrm{H_2O}$", "$\\mathrm{O_2}$"], bonne: 1, explication: "C'est le couple $\\mathrm{H_2O/OH^-}$." }, conclusion: "Toutes les opérations ne donnent pas un couple du chapitre." },
    { id: "g01-4", titre: "L'eau dans deux couples", situation: "L'eau peut être travaillée dans les deux sens.", hypothese: "L'eau appartient-elle à un seul couple ?", prediction: { question: "Quand l'eau reçoit un proton, elle donne :", choix: ["$\\mathrm{OH^-}$", "$\\mathrm{H_3O^+}$", "$\\mathrm{H_2}$"], bonne: 1 }, depart: { id: "H2O", op: 0 }, manipulation: "Ajoute un proton à l'eau.", manipulee: (e) => e.id === "H2O" && e.op === 1, observation: () => "On obtient l'ion hydronium $\\mathrm{H_3O^+}$. En retirant un proton, on aurait obtenu $\\mathrm{OH^-}$.", exploitation: { question: "Dans le couple $\\mathrm{H_3O^+/H_2O}$, l'eau est :", choix: ["la forme acide", "le solvant seulement", "la forme basique"], bonne: 2, explication: "Elle peut recevoir un proton." }, conclusion: "L'eau est acide dans un couple et base dans un autre." },
  ],
  defis: [
    defiChoix("d01-1", "decouverte", (r) => {
      const [a, b] = cpl(choisir(r, [0, 1, 2, 3, 4, 5, 6]));
      return { titre: "Trouver la base conjuguée", consigne: "Choisis la base conjuguée.", donnees: [`Acide : ${f(a)}`], options: [f(b), f(a), f(b === "OH" ? "H3O" : "OH")], indices: ["La base conjuguée a un proton de moins.", "Sa charge est aussi diminuée d'une unité."], correction: `${f(a)} cède un proton et donne ${f(b)}.` };
    }),
    defiNombre("d01-2", "decouverte", (r) => {
      const [a, b] = cpl(choisir(r, [0, 1, 2, 4, 5, 6]));
      return { titre: "Charge de l'acide conjugué", consigne: "Donne la charge électrique de l'acide conjugué (nombre entier : −1, 0 ou 1).", donnees: [`Base : ${f(b)}`], attendu: esp(a).charge, tolAbs: 0.01, indices: ["L'acide conjugué a un proton de plus.", "Un proton apporte une charge +1."], correction: `L'acide conjugué est ${f(a)}, de charge ${chargeTxt(esp(a).charge)}.` };
    }),
    defiNombre("d01-3", "application", (r) => {
      const [a, b] = cpl(choisir(r, [1, 2, 3, 5, 6]));
      return { titre: "Compter les hydrogènes", consigne: "Combien d'atomes H contient l'acide conjugué (nombre entier) ?", donnees: [`Base : ${f(b)}`], attendu: esp(a).atomes.H ?? 0, tolAbs: 0.01, indices: ["Compte d'abord les H de la base, où qu'ils soient dans la formule.", "Ajoute un proton."], correction: `${f(a)} contient ${esp(a).atomes.H} atomes H.` };
    }),
    defiEtat<E>("d01-4", "application", (r) => {
      const [a, b] = cpl(choisir(r, [0, 1, 2, 4, 5, 6]));
      const gain = r() < 0.5;
      return { titre: "Fabriquer une espèce", consigne: `Obtiens l'espèce ${f(gain ? a : b)} avec la simulation.`, donnees: [`Elle appartient au couple ${coupleTex(a, b)}.`], depart: { id: "H2O", op: 0 }, cible: (e) => e.id === (gain ? b : a) && e.op === (gain ? 1 : -1), commande: "Choisis l'espèce de départ, puis ajoute ou retire un proton.", indices: ["Pars de l'autre forme du couple.", "Demande-toi si l'espèce voulue a un proton de plus ou de moins que celle de départ."], correction: `On part de ${f(gain ? b : a)} et on ${gain ? "ajoute" : "retire"} un proton.` };
    }),
    defiChoix("d01-5", "raisonnement", (r) => {
      const [a, b] = cpl(choisir(r, [0, 1, 4]));
      const faux = choisir(r, ["$\\mathrm{H_3O^+}/\\mathrm{OH^-}$", "$\\mathrm{NH_4^+}/\\mathrm{OH^-}$"]);
      return { titre: "Chercher l'intrus", consigne: "Laquelle de ces écritures n'est pas un couple acide/base conjugué ?", donnees: ["Un couple réunit deux espèces qui diffèrent d'un seul proton."], options: [faux, coupleTex(a, b), coupleTex("H3O", "H2O")], indices: ["Compare les deux espèces de chaque écriture.", "Compte les protons de différence et vérifie que les autres atomes sont les mêmes."], correction: `${faux} ne convient pas : les deux espèces ne diffèrent pas d'un seul proton.` };
    }),
    defiChoix("d01-6", "raisonnement", (r) => {
      const autre = choisir(r, ["Ac", "NH4", "H3O"]);
      return { titre: "Les deux rôles", consigne: "Quelle espèce est à la fois la forme acide d'un couple et la forme basique d'un autre, dans ce chapitre ?", donnees: [`Propositions : ${f("H2O")}, ${f("OH")}, ${f(autre)}.`], options: [f("H2O"), f("OH"), f(autre)], indices: ["Elle peut céder et recevoir un proton.", "C'est le solvant de toutes les solutions étudiées."], correction: `L'eau : ${coupleTex("H2O", "OH")} et ${coupleTex("H3O", "H2O")}.` };
    }),
  ],
};
export default def;
