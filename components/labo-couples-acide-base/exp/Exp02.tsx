"use client";

/** Expérience 2 — Transfert de proton : identifier donneur et accepteur, construire l'équation, l'animer. */
import { useState } from "react";

import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { Alerte, Btn, Carte, Grille, ResultatsTable, Riche, Selecteur, useAnimation } from "../commun";
import { bilan, chargeTxt, coupleTex, defiChoix, defiEtat, defiNombre, esp, f } from "./aide01-06";

/** d : donneur ; a : accepteur ; pd : base conjuguée du donneur ; pa : acide conjugué de l'accepteur. */
interface Reaction { titre: string; reactifs: [string, string]; d: string; a: string; pd: string; pa: string; fleche: string }
const REACTIONS: Record<string, Reaction> = {
  r1: { titre: "acide éthanoïque + eau", reactifs: ["AcH", "H2O"], d: "AcH", a: "H2O", pd: "Ac", pa: "H3O", fleche: "\\rightleftharpoons" },
  r2: { titre: "ammoniac + eau", reactifs: ["NH3", "H2O"], d: "H2O", a: "NH3", pd: "OH", pa: "NH4", fleche: "\\rightleftharpoons" },
  r3: { titre: "ion éthanoate + ion hydronium", reactifs: ["Ac", "H3O"], d: "H3O", a: "Ac", pd: "H2O", pa: "AcH", fleche: "\\rightarrow" },
  r4: { titre: "ion ammonium + eau", reactifs: ["NH4", "H2O"], d: "NH4", a: "H2O", pd: "NH3", pa: "H3O", fleche: "\\rightleftharpoons" },
};
const PRODUITS = ["Ac", "AcH", "H3O", "H2O", "OH", "NH4", "NH3"];

interface E { t: string; d: string; a: string; pd: string; pa: string; vu: boolean }
const VIDE = { d: "", a: "", pd: "", pa: "", vu: false };
const juste = (e: E) => { const r = REACTIONS[e.t]; return e.d === r.d && e.a === r.a && e.pd === r.pd && e.pa === r.pa; };
const rempli = (e: E) => e.d !== "" && e.a !== "" && e.pd !== "" && e.pa !== "";
const equation = (r: Reaction) => `${f(r.reactifs[0])} + ${f(r.reactifs[1])} $${r.fleche}$ ${f(r.pd)} + ${f(r.pa)}`;

function Atelier({ e, set, interactif, reduit }: AtelierProps<E>) {
  const r = REACTIONS[e.t];
  const [p, setP] = useState(0);
  const [joue, setJoue] = useState(false);
  const ok = juste(e);
  useAnimation(joue && !reduit && p < 1, (dt) => setP((x) => Math.min(1, x + dt / 2500)));
  const pos = reduit || !interactif ? 1 : p;
  const opts = (ids: string[]) => [{ id: "", libelle: "— choisis —" }, ...ids.map((id) => ({ id, libelle: esp(id).txt }))];
  const changer = (x: Partial<E>) => { setP(0); setJoue(false); set({ ...x, vu: false }); };
  const gauche = ok && e.vu;
  const xd = r.d === r.reactifs[0] ? 70 : 250;
  const xa = 320 - xd;
  const hx = xd + (xa - xd) * pos;
  const hy = 34 - 22 * Math.sin(Math.PI * pos);
  const av = bilan(r.reactifs);
  const ap = bilan([r.pd, r.pa]);
  return (
    <Grille>
      <Carte titre="Analyse la transformation">
        <Selecteur etiquette="Transformation" valeur={e.t} options={Object.entries(REACTIONS).map(([id, x]) => ({ id, libelle: x.titre }))} onChange={(t) => changer({ t, ...VIDE })} disabled={!interactif} />
        <p className="m-0"><Riche texte={`Réactifs : ${f(r.reactifs[0])} et ${f(r.reactifs[1])}.`} /></p>
        <Selecteur etiquette="Donneur de proton" valeur={e.d} options={opts(r.reactifs)} onChange={(d) => changer({ d })} disabled={!interactif} />
        <Selecteur etiquette="Accepteur de proton" valeur={e.a} options={opts(r.reactifs)} onChange={(a) => changer({ a })} disabled={!interactif} />
        <Selecteur etiquette="Le donneur devient" valeur={e.pd} options={opts(PRODUITS)} onChange={(pd) => changer({ pd })} disabled={!interactif} />
        <Selecteur etiquette="L'accepteur devient" valeur={e.pa} options={opts(PRODUITS)} onChange={(pa) => changer({ pa })} disabled={!interactif} />
        {rempli(e) && !ok && <Alerte>Au moins un choix ne convient pas. Vérifie : le donneur perd un proton, l&apos;accepteur en gagne un.</Alerte>}
      </Carte>
      <Carte titre="Équation et animation schématique">
        {ok ? (
          <>
            <p className="m-0 text-center font-semibold"><Riche texte={equation(r)} /></p>
            <p className="m-0"><Riche texte={`Couples : ${coupleTex(r.d, r.pd)} et ${coupleTex(r.pa, r.a)}.`} /></p>
            {interactif && (
              <div className="flex flex-wrap gap-2">
                <Btn plein onClick={() => { setP(0); setJoue(true); set({ vu: true }); }}>Lancer le transfert</Btn>
                {!reduit && <Btn onClick={() => setJoue((v) => !v)} disabled={!e.vu || p >= 1}>{joue ? "Arrêter" : "Reprendre"}</Btn>}
              </div>
            )}
            <svg viewBox="0 0 320 112" role="img" aria-label={gauche || !interactif ? `Schéma : un proton passe de ${esp(r.d).txt} à ${esp(r.a).txt}` : "Schéma des deux réactifs avant le transfert"} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
              {[{ x: xd, av: r.d, ap: r.pd, c: "#FFEDD5" }, { x: xa, av: r.a, ap: r.pa, c: "#DBEAFE" }].map((m) => (
                <g key={m.c}>
                  <circle cx={m.x} cy="68" r="34" fill={m.c} stroke="#102A66" />
                  <text x={m.x} y="72" textAnchor="middle" fontSize="12" fontWeight="700" fill="#102A66">{esp((gauche || !interactif) && pos >= 1 ? m.ap : m.av).txt}</text>
                </g>
              ))}
              {(gauche || !interactif) && (
                <g>
                  {(reduit || !interactif) && <path d={`M${xd} 30 Q160 -4 ${xa} 30`} fill="none" stroke="#DC2626" strokeDasharray="5 4" />}
                  <circle cx={hx} cy={hy} r="10" fill="#DC2626" />
                  <text x={hx} y={hy + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">H⁺</text>
                </g>
              )}
              <text x="160" y="110" textAnchor="middle" fontSize="10" fill="#475569">schématique : ni tailles ni vitesses réelles</text>
            </svg>
            <ResultatsTable titre="Vérification" lignes={[
              { grandeur: "atomes des réactifs", valeur: av.atomes },
              { grandeur: "atomes des produits", valeur: ap.atomes },
              { grandeur: "charge totale (avant / après)", valeur: `${chargeTxt(av.charge)} / ${chargeTxt(ap.charge)}` },
            ]} />
          </>
        ) : (
          <p className="m-0">L&apos;équation apparaîtra quand tes quatre choix seront corrects.</p>
        )}
      </Carte>
    </Grille>
  );
}

const complet = (t: string): Partial<E> => { const r = REACTIONS[t]; return { t, d: r.d, a: r.a, pd: r.pd, pa: r.pa, vu: true }; };
const fait = (t: string) => (e: E) => e.t === t && juste(e) && e.vu;
const CONSIGNE = "Choisis le donneur, l'accepteur et les deux produits, puis lance le transfert.";

const def: ExperienceCab<E> = {
  num: 2,
  titre: "Transfert de proton",
  resume: "Identifie donneur et accepteur, construis l'équation.",
  objectifs: [1, 4, 5],
  hypotheses: ["Animation schématique : elle ne montre ni le mécanisme réel ni les vitesses.", "Le proton passe directement du donneur à l'accepteur : il n'est jamais libre dans l'eau."],
  avertissement: "Représentation schématique.",
  defaut: { t: "r1", ...VIDE },
  Atelier,
  etapes: [
    { question: "Que fait l'acide éthanoïque dans l'eau ?", explication: "Il cède un proton à une molécule d'eau.", equation: equation(REACTIONS.r1), conclusion: "Acide éthanoïque : donneur ; eau : accepteur.", etat: complet("r1") },
    { question: "Que fait l'ammoniac dans l'eau ?", explication: "L'ammoniac reçoit un proton de l'eau.", equation: equation(REACTIONS.r2), conclusion: "Cette fois l'eau est le donneur.", etat: complet("r2") },
    { question: "Que se passe-t-il entre l'ion éthanoate et l'ion hydronium ?", explication: "L'ion hydronium cède un proton à l'ion éthanoate. La transformation est très avancée.", equation: equation(REACTIONS.r3), conclusion: "Une transformation acide-base met toujours en jeu deux couples.", etat: complet("r3") },
    { question: "Que vérifie une équation correcte ?", explication: "Les atomes et la charge totale sont les mêmes avant et après.", equation: equation(REACTIONS.r4), relation: "$\\sum z_{\\text{réactifs}}=\\sum z_{\\text{produits}}$", conclusion: "Aucun proton libre n'apparaît dans le bilan.", etat: complet("r4") },
  ],
  guidees: [
    { id: "g02-1", titre: "Qui donne le proton ?", situation: "On verse un peu d'acide éthanoïque dans l'eau.", hypothese: "Entre l'acide et l'eau, qui donne un proton ?", prediction: { question: "Le donneur sera :", choix: ["l'eau", "l'acide éthanoïque", "les deux à la fois"], bonne: 1 }, depart: { t: "r1", ...VIDE }, manipulation: CONSIGNE, manipulee: fait("r1"), observation: () => equation(REACTIONS.r1), exploitation: { question: "L'eau joue ici le rôle :", choix: ["d'une base", "d'un acide", "d'un spectateur"], bonne: 0, explication: "Elle reçoit le proton et devient $\\mathrm{H_3O^+}$." }, conclusion: "Un acide cède son proton à l'eau, qui forme l'ion hydronium." },
    { id: "g02-2", titre: "L'ammoniac dans l'eau", situation: "On dissout de l'ammoniac dans l'eau.", hypothese: "L'eau joue-t-elle le même rôle qu'avec un acide ?", prediction: { question: "Quel ion, venant de l'eau, apparaît ?", choix: ["$\\mathrm{H_3O^+}$", "$\\mathrm{O^{2-}}$", "$\\mathrm{OH^-}$"], bonne: 2 }, depart: { t: "r2", ...VIDE }, manipulation: CONSIGNE, manipulee: fait("r2"), observation: () => equation(REACTIONS.r2), exploitation: { question: "Le couple auquel appartient l'ion ammonium est :", choix: ["$\\mathrm{H_2O/OH^-}$", "$\\mathrm{NH_4^+/NH_3}$", "$\\mathrm{H_3O^+/H_2O}$"], bonne: 1, explication: "$\\mathrm{NH_4^+}$ est l'acide conjugué de $\\mathrm{NH_3}$." }, conclusion: "Face à une base, l'eau cède un proton." },
    { id: "g02-3", titre: "Éthanoate et hydronium", situation: "On ajoute une solution acide à une solution d'éthanoate de sodium.", hypothese: "Quel ion cède un proton ?", prediction: { question: "Après le transfert, on obtient :", choix: ["de l'acide éthanoïque et de l'eau", "des ions hydroxyde", "du dihydrogène"], bonne: 0 }, depart: { t: "r3", ...VIDE }, manipulation: CONSIGNE, manipulee: fait("r3"), observation: () => equation(REACTIONS.r3), exploitation: { question: "La charge totale des réactifs vaut :", choix: ["+2", "−1", "0"], bonne: 2, explication: "Un ion −1 et un ion +1 : la somme est nulle, comme celle des produits." }, conclusion: "La charge se conserve pendant le transfert." },
    { id: "g02-4", titre: "L'ion ammonium", situation: "On dissout du chlorure d'ammonium dans l'eau.", hypothese: "Un ion positif peut-il être un acide ?", prediction: { question: "L'ion ammonium dans l'eau :", choix: ["reçoit un proton", "cède un proton", "ne peut rien échanger"], bonne: 1 }, depart: { t: "r4", ...VIDE }, manipulation: CONSIGNE, manipulee: fait("r4"), observation: () => equation(REACTIONS.r4), exploitation: { question: "La double flèche indique que la transformation :", choix: ["est limitée et réversible", "est totale", "n'a pas lieu"], bonne: 0, explication: "Les deux sens se produisent simultanément." }, conclusion: "L'ion ammonium est un acide faible dans l'eau." },
  ],
  defis: [
    defiChoix("d02-1", "decouverte", (r) => {
      const x = REACTIONS[choisir(r, ["r1", "r2", "r4"])];
      return { titre: "Repérer le donneur", consigne: "Quelle espèce cède un proton ?", donnees: [`$\\text{Équation :}$ ${equation(x)}`], options: [f(x.d), f(x.a), "Aucune des deux"], indices: ["Compare chaque réactif à ce qu'il devient.", "Le donneur perd un atome H et une charge +1."], correction: `${f(x.d)} devient ${f(x.pd)} : il a cédé un proton.` };
    }),
    defiChoix("d02-2", "decouverte", (r) => {
      const x = REACTIONS[choisir(r, ["r1", "r2", "r3", "r4"])];
      return { titre: "Repérer les couples", consigne: "Quels sont les deux couples mis en jeu ?", donnees: [equation(x)], options: [`${coupleTex(x.d, x.pd)} et ${coupleTex(x.pa, x.a)}`, `${coupleTex(x.d, x.a)} et ${coupleTex(x.pa, x.pd)}`, `${coupleTex(x.d, x.pa)} et ${coupleTex(x.a, x.pd)}`], indices: ["Un couple réunit deux espèces qui diffèrent d'un proton.", "Associe chaque réactif au produit qui en provient."], correction: `${coupleTex(x.d, x.pd)} et ${coupleTex(x.pa, x.a)}.` };
    }),
    defiNombre("d02-3", "application", (r) => {
      const x = REACTIONS[choisir(r, ["r1", "r2", "r3", "r4"])];
      const tot = bilan(x.reactifs);
      const h = x.reactifs.reduce((s, id) => s + (esp(id).atomes.H ?? 0), 0);
      return { titre: "Conserver les atomes", consigne: "Combien d'atomes H au total dans les produits (nombre entier) ?", donnees: [`Réactifs : ${f(x.reactifs[0])} et ${f(x.reactifs[1])}.`], attendu: h, tolAbs: 0.01, indices: ["Les atomes se conservent.", "Compte les H des deux réactifs."], correction: `Réactifs : ${tot.atomes}. Les produits en contiennent autant : ${h} atomes H.` };
    }),
    defiEtat<E>("d02-4", "application", (r) => {
      const t = choisir(r, ["r2", "r3", "r4"]);
      return { titre: "Construire l'équation", consigne: `Construis l'équation de la transformation « ${REACTIONS[t].titre} ».`, donnees: ["Donne le donneur, l'accepteur et les deux produits (le transfert n'a pas besoin d'être lancé)."], depart: { t: "r1", ...VIDE }, cible: (e) => e.t === t && juste(e), commande: "Choisis la transformation puis fais tes quatre choix.", indices: ["Cherche d'abord quelle espèce peut céder un proton.", "Le donneur perd un proton, l'accepteur le gagne."], correction: equation(REACTIONS[t]) };
    }),
    defiChoix("d02-5", "raisonnement", (r) => {
      const x = REACTIONS[choisir(r, ["r1", "r2", "r4"])];
      return { titre: "Sens inverse", consigne: "Dans le sens inverse (de droite à gauche), quelle espèce cède le proton ?", donnees: [equation(x)], options: [f(x.pa), f(x.pd), f(x.d)], indices: ["Lis l'équation à partir de la droite.", "Cherche le produit qui a gagné un proton à l'aller."], correction: `Au retour, ${f(x.pa)} rend le proton à ${f(x.pd)}.` };
    }),
    defiNombre("d02-6", "raisonnement", (r) => {
      const [a, b] = choisir(r, [["NH4", "OH"], ["H3O", "OH"], ["AcH", "OH"], ["H3O", "NH3"]]);
      const q = esp(a).charge + esp(b).charge;
      return { titre: "Charge des produits", consigne: "Sans écrire les produits, donne leur charge totale (nombre entier).", donnees: [`Réactifs : ${f(a)} et ${f(b)}.`], attendu: q, tolAbs: 0.01, indices: ["La charge totale se conserve.", "Additionne les charges des réactifs."], correction: `${chargeTxt(esp(a).charge)} et ${chargeTxt(esp(b).charge)} : la somme vaut ${chargeTxt(q)}, pour les réactifs comme pour les produits.` };
    }),
  ],
};
export default def;
