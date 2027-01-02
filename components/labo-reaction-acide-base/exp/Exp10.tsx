"use client";

/** Expérience 10 — Comparer les trois courbes de dosage. */
import { useMemo } from "react";

import { CONFIGS, dosage, fr, pH, volumeEquivalent, type Configuration } from "@/lib/reactionAcideBase/labo";
import { courbe } from "@/lib/reactionAcideBase/moteur";
import type { AtelierProps, DefiRabGen, ExperienceRab, Niveau } from "@/lib/reactionAcideBase/types";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Graphe, Grille, Selecteur } from "../commun";
import { CAPACITE, Jeton, Reglages, donnees, dos, melanger, memes, mL, pres, tirage, type Reglage } from "./aide07-12";

type Type = "" | Configuration;
interface E extends Reglage {
  voir: boolean[];
  lecture: number;
  /** −1 : courbes nommées ; 0 à 5 : jeu anonyme A, B, C (ordre tiré au sort). */
  jeu: number;
  rep: Type[];
  verif: boolean;
}
const BASE = { c: 0.009, v0: 20, ct: 0.012 };
const DEFAUT: E = { ...BASE, voir: [true, true, true], lecture: 0, jeu: -1, rep: ["", "", ""], verif: false };
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const LETTRES = ["A", "B", "C"];
const MOTIFS = [undefined, "9 4", "2 3"];
const STYLE: Record<Configuration, { nom: string; court: string; couleur: string; tirets?: string; motif: string }> = {
  "fort-fort": { nom: "HCl dosé par NaOH", court: "fort", couleur: "#102A66", motif: "trait plein" },
  "faible-forte": { nom: "CH₃COOH dosé par NaOH", court: "éthan.", couleur: "#0F766E", tirets: "9 4", motif: "tirets" },
  "faible-fort": { nom: "NH₃ dosé par HCl", court: "NH₃", couleur: "#BE185D", tirets: "2 3", motif: "pointillés" },
};
/** Configuration représentée par la courbe de rang i (lettre i dans le jeu anonyme). */
const configDe = (jeu: number, i: number): Configuration => CONFIGS[jeu < 0 ? i : PERMS[jeu % 6][i]];
const bienIdentifie = (e: E) => e.jeu >= 0 && [0, 1, 2].every((i) => e.rep[i] === configDe(e.jeu, i));
const OPTIONS: Array<{ id: Type; libelle: string }> = [{ id: "", libelle: "— à choisir —" }, ...CONFIGS.map((id) => ({ id: id as Type, libelle: STYLE[id].nom }))];

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const anonyme = e.jeu >= 0;
  const courbes = useMemo(() => [0, 1, 2].map((i) => courbe(dosage(configDe(e.jeu, i), e.c, e.v0, e.ct), CAPACITE, 0.1)), [e.jeu, e.c, e.v0, e.ct]);
  const visibles = [0, 1, 2].filter((i) => anonyme || e.voir[i]);
  const nomCourt = (i: number) => (anonyme ? `courbe ${LETTRES[i]}` : STYLE[configDe(e.jeu, i)].nom);
  const table = !anonyme && (mode === "explorer" || mode === "comprendre");
  return (
    <Grille>
      <Carte titre="Trois dosages, mêmes réglages">
        <Reglages e={e} set={(p) => set({ ...p, verif: false })} disabled={!interactif || mode === "defis"} />
        {!anonyme && (
          <div className="flex flex-col gap-1" role="group" aria-label="Courbes affichées">
            {CONFIGS.map((id, i) => <Jeton key={id} actif={e.voir[i]} disabled={!interactif} onClick={() => set({ voir: e.voir.map((v, k) => (k === i ? !v : v)) })}>{`${STYLE[id].nom} (${STYLE[id].motif})`}</Jeton>)}
          </div>
        )}
        <CurseurNombre etiquette="Volume de lecture" valeur={e.lecture} min={0} max={CAPACITE} pas={0.1} unite="mL" onChange={(lecture) => set({ lecture })} disabled={!interactif} />
        {interactif && (
          <div className="flex flex-wrap gap-2">
            <Btn onClick={() => set({ lecture: Math.max(0, Math.round((e.lecture - 0.1) * 10) / 10) })}>− 0,1 mL</Btn>
            <Btn onClick={() => set({ lecture: Math.min(CAPACITE, Math.round((e.lecture + 0.1) * 10) / 10) })}>+ 0,1 mL</Btn>
            {mode === "explorer" && <Btn onClick={() => set({ jeu: anonyme ? -1 : Math.floor(Math.random() * 6), rep: ["", "", ""], verif: false })}>{anonyme ? "Revenir aux courbes nommées" : "Jeu : courbes sans nom"}</Btn>}
          </div>
        )}
      </Carte>
      <Carte titre={anonyme ? "Courbes A, B et C" : "Même repère"}>
        <Graphe vMax={CAPACITE} description={`Courbes pH = f(V) : ${visibles.map(nomCourt).join(", ")}. Lecture à ${mL(e.lecture)}.`}
          courbes={visibles.map((i) => {
            const s = STYLE[configDe(e.jeu, i)];
            return anonyme ? { pts: courbes[i], couleur: "#102A66", tirets: MOTIFS[i] } : { pts: courbes[i], couleur: s.couleur, tirets: s.tirets };
          })}
          points={visibles.map((i) => {
            const d = dos(configDe(e.jeu, i), e);
            const v = 2; // volume fixe : la position de l'étiquette ne renseigne pas sur Ve
            return { v, pH: pH(d, v), vide: true, couleur: anonyme ? "#102A66" : STYLE[configDe(e.jeu, i)].couleur, nom: anonyme ? LETTRES[i] : STYLE[configDe(e.jeu, i)].court };
          })}
          verticales={[{ v: e.lecture, nom: "lecture" }]} />
        <ul aria-label="Valeurs lues" className="!m-0 !list-none !p-0">
          {visibles.map((i) => <li key={i} className="!mb-0">{anonyme ? `Courbe ${LETTRES[i]} (${["trait plein", "tirets", "pointillés"][i]})` : STYLE[configDe(e.jeu, i)].nom} : pH = <strong>{fr(pH(dos(configDe(e.jeu, i), e), e.lecture))}</strong></li>)}
        </ul>
        {anonyme && (
          <>
            <p className="m-0">Des courbes peuvent se superposer sur une partie du graphe.</p>
            {LETTRES.map((l, i) => <Selecteur key={l} etiquette={`La courbe ${l} est celle de`} valeur={e.rep[i]} options={OPTIONS} disabled={!interactif} onChange={(t) => set({ rep: e.rep.map((x, k) => (k === i ? t : x)), verif: false })} />)}
            {interactif && mode !== "defis" && <div><Btn plein onClick={() => set({ verif: true })}>Vérifier mes réponses</Btn></div>}
            {e.verif && mode !== "defis" && <p role="status" className="m-0 font-bold">{bienIdentifie(e) ? "Les trois courbes sont bien identifiées." : "Pas encore : compare le pH initial et le sens de variation."}</p>}
          </>
        )}
        {table && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <caption className="text-left font-bold text-[#102A66]">Comparaison (25 °C)</caption>
              <thead><tr><th className="px-1 text-left">Dosage</th><th className="px-1">pH initial</th><th className="px-1">Ve (mL)</th><th className="px-1">pH à Ve</th><th className="px-1">Saut à ±1 % de Ve</th></tr></thead>
              <tbody>{visibles.map((i) => {
                const d = dos(configDe(e.jeu, i), e);
                const ve = volumeEquivalent(d);
                return <tr key={i} className="border-t border-[#e5edff]"><th className="px-1 text-left">{STYLE[d.config].nom}</th><td className="px-1 text-center">{fr(pH(d, 0))}</td><td className="px-1 text-center">{fr(ve)}</td><td className="px-1 text-center">{fr(pH(d, ve))}</td><td className="px-1 text-center">{fr(pH(d, 0.99 * ve), 1)} → {fr(pH(d, 1.01 * ve), 1)}</td></tr>;
              })}</tbody>
            </table>
          </div>
        )}
      </Carte>
    </Grille>
  );
}

const saut = (id: Configuration) => {
  const d = dos(id, BASE);
  const ve = volumeEquivalent(d);
  return Math.abs(pH(d, 1.01 * ve) - pH(d, 0.99 * ve));
};
const VE = volumeEquivalent(dos("fort-fort", BASE));
const initiaux = (e: E) => [0, 1, 2].filter((i) => e.voir[i]).map((i) => `${STYLE[CONFIGS[i]].nom} : ${fr(pH(dos(CONFIGS[i], e), e.lecture))}`).join(" ; ");

/** Identifier les trois courbes anonymes (manipulation des listes). */
const defiIdentifier = (id: string, niveau: Niveau): DefiRabGen<E> => ({
  id, niveau, tirer: (r) => {
    const x = tirage(r);
    const jeu = entier(r, 0, 5);
    const rep = [0, 1, 2].map((i) => configDe(jeu, i));
    return {
      id, niveau, titre: "Qui est qui ?", consigne: "Associe chaque courbe A, B, C à son dosage.", donnees: donnees(x), saisie: "etat",
      etat: { depart: { ...x, jeu, rep: ["", "", ""] }, solution: { rep }, cible: (e) => e.jeu === jeu && memes(e, x) && bienIdentifie(e), consigneCommande: "Utilise les trois listes sous le graphe." },
      indices: ["Regarde d'abord quelle courbe descend.", "Pour les deux courbes montantes, compare le pH initial et le pH au volume équivalent."],
      correction: `${rep.map((c, i) => `${LETTRES[i]} : ${STYLE[c].nom}`).join(" ; ")}. La courbe descendante est celle de la base. L'acide faible démarre plus haut que l'acide fort et son saut est en milieu basique.`,
    };
  },
});

const def: ExperienceRab<E> = {
  num: 10,
  titre: "Comparer les trois courbes",
  resume: "Superpose les trois dosages officiels et reconnais chacun à son allure.",
  objectifs: [2, 4],
  hypotheses: ["Température de 25 °C, solutions diluées.", "Les trois dosages utilisent les mêmes concentrations et le même volume initial.", "$\\mathrm{p}K_a$ : 4,76 (acide éthanoïque) et 9,25 (ion ammonium)."],
  defaut: DEFAUT,
  Atelier,
  etapes: [
    { question: "Quelle courbe descend ?", explication: "Quand on dose une base par un acide, le pH diminue. Quand on dose un acide par une base, il augmente.", conclusion: "Le sens de variation dit si le titré est un acide ou une base.", etat: { voir: [true, true, true] } },
    { question: "Que dit le pH initial ?", explication: "À la même concentration, l'acide fort démarre plus bas que l'acide faible.", relation: "$\\mathrm{pH}_{\\text{initial}}$ : acide fort $<$ acide faible", conclusion: "Le pH initial renseigne sur la force de l'espèce titrée.", etat: { voir: [true, true, false] } },
    { question: "Les volumes équivalents sont-ils différents ?", explication: "Les trois réactions sont en proportions 1 pour 1. Avec les mêmes quantités, le volume équivalent est le même.", relation: "$C_0V_0=C_TV_{e}$", conclusion: "Ve ne dit rien sur la force de l'acide ou de la base.", etat: { lecture: 15 } },
    { question: "Que vaut le pH à l'équivalence ?", explication: "Il dépend des espèces formées : ions spectateurs seuls, ion éthanoate (basique) ou ion ammonium (acide).", conclusion: "Neutre, basique ou acide à 25 °C selon le dosage.", etat: { lecture: 15 } },
    { question: "Comment reconnaître une courbe ?", explication: "Regarde le sens, le pH initial, la position et la hauteur du saut. Le saut est le plus grand pour fort par fort.", conclusion: "Ces quatre indices suffisent pour les trois dosages du programme.", etat: { jeu: -1, lecture: 0 } },
  ],
  guidees: [
    { id: "g10-1", titre: "Les trois pH de départ", situation: "Les trois solutions titrées ont la même concentration.", hypothese: "Range les trois pH initiaux du plus petit au plus grand.", prediction: { question: "Le pH initial le plus petit est celui :", choix: ["de l'acide éthanoïque", "de l'acide chlorhydrique", "de l'ammoniac"], bonne: 1 }, depart: { ...DEFAUT, lecture: 5 }, manipulation: "Garde les trois courbes et place le volume de lecture à 0 mL.", manipulee: (e) => e.jeu < 0 && memes(e, BASE) && e.voir.every(Boolean) && e.lecture === 0, solution: { lecture: 0 }, observation: (e) => `pH lus à V = 0 : ${initiaux(e)}.`, exploitation: { question: "Les deux acides diffèrent parce que :", choix: ["l'acide faible réagit partiellement avec l'eau", "l'acide faible est plus concentré", "l'acide fort contient des ions Na⁺"], bonne: 0, explication: "À concentration égale, l'acide fort donne plus d'ions hydronium." }, conclusion: "Un acide faible a un pH initial plus élevé qu'un acide fort de même concentration." },
    { id: "g10-2", titre: "Après l'équivalence", situation: "On compare les deux acides dosés par la soude.", hypothese: "Les deux courbes restent-elles différentes jusqu'au bout ?", prediction: { question: "Bien après l'équivalence, les deux courbes montantes :", choix: ["s'écartent de plus en plus", "sont presque confondues", "se mettent à descendre"], bonne: 1 }, depart: { ...DEFAUT }, manipulation: "Masque la courbe de l'ammoniac et lis à 22,0 mL.", manipulee: (e) => e.jeu < 0 && memes(e, BASE) && e.voir[0] && e.voir[1] && !e.voir[2] && pres(e.lecture, 22), solution: { voir: [true, true, false], lecture: 22 }, observation: (e) => `pH lus à ${mL(e.lecture)} : ${initiaux(e)}.`, exploitation: { question: "Pourquoi sont-elles confondues ?", choix: ["les deux acides deviennent forts", "l'excès de soude impose le pH dans les deux cas", "il n'y a plus d'eau"], bonne: 1, explication: "Le même excès de base forte, dans le même volume, donne presque le même pH." }, conclusion: "La fin de la courbe dépend surtout du titrant." },
    { id: "g10-3", titre: "Le pH à l'équivalence", situation: "On compare les trois pH au volume équivalent.", hypothese: "Ces trois pH sont-ils égaux à 7 ?", prediction: { question: "À l'équivalence, le dosage de CH₃COOH donne un pH :", choix: ["supérieur à 7", "égal à 7", "inférieur à 7"], bonne: 0 }, depart: { ...DEFAUT }, manipulation: "Avec les trois courbes affichées, lis au volume équivalent calculé à partir des données (à 0,1 mL près).", manipulee: (e) => e.jeu < 0 && memes(e, BASE) && e.voir.every(Boolean) && pres(e.lecture, VE, 0.1), solution: { lecture: VE }, observation: (e) => `pH lus à ${mL(e.lecture)} : ${initiaux(e)}.`, exploitation: { question: "Quel dosage a un milieu acide à l'équivalence ?", choix: ["HCl par NaOH", "CH₃COOH par NaOH", "NH₃ par HCl"], bonne: 2, explication: "Il s'y forme l'ion ammonium, un acide faible." }, conclusion: "Le pH à l'équivalence dépend des espèces présentes." },
    { id: "g10-4", titre: "La hauteur du saut", situation: "On compare la variation de pH autour de Ve.", hypothese: "Quelle courbe a le saut le plus grand ?", prediction: { question: "Le plus grand saut est obtenu avec :", choix: ["un acide faible et une base forte", "un acide fort et une base forte", "une base faible et un acide fort"], bonne: 1 }, depart: { ...DEFAUT }, manipulation: "Affiche seulement la courbe de l'acide chlorhydrique et lis à 15,2 mL.", manipulee: (e) => e.jeu < 0 && memes(e, BASE) && e.voir[0] && !e.voir[1] && !e.voir[2] && pres(e.lecture, 15.2, 0.05), solution: { voir: [true, false, false], lecture: 15.2 }, observation: (e) => `Acide fort à ${mL(e.lecture)} : pH ${fr(pH(dos("fort-fort", e), e.lecture))}. Variations de pH à ±1 % de Ve : fort ${fr(saut("fort-fort"), 1)} ; éthanoïque ${fr(saut("faible-forte"), 1)} ; ammoniac ${fr(saut("faible-fort"), 1)}.`, exploitation: { question: "Un grand saut permet :", choix: ["un repérage plus facile de l'équivalence", "de supprimer la burette", "de connaître le pKa"], bonne: 0, explication: "Le pH change très vite : le volume de l'équivalence est bien marqué." }, conclusion: "Le saut est d'autant plus net que les deux réactifs sont forts." },
  ],
  defis: [
    defiIdentifier("d10-1", "decouverte"),
    { id: "d10-2", niveau: "decouverte", tirer: (r) => {
      const x = tirage(r);
      const jeu = entier(r, 0, 5);
      const i = [0, 1, 2].findIndex((k) => configDe(jeu, k) === "faible-fort");
      return { id: "d10-2", niveau: "decouverte", titre: "La courbe de la base", consigne: "Quelle courbe correspond au dosage d'une base ?", donnees: donnees(x), saisie: "choix", choix: { options: LETTRES.map((l) => `Courbe ${l}`), bonne: i }, etat: { cible: () => false, depart: { ...x, jeu } }, indices: ["Suis chaque courbe de gauche à droite.", "Verser un acide dans une base fait varier le pH dans un seul sens."], correction: `C'est la courbe ${LETTRES[i]} : elle est la seule à descendre.` };
    } },
    { id: "d10-3", niveau: "application", tirer: (r) => {
      const x = tirage(r);
      const id = choisir(r, CONFIGS);
      const d = dos(id, x);
      const v = Math.round(volumeEquivalent(d) * choisir(r, [0.3, 0.4, 0.5, 0.6]) * 10) / 10;
      return { id: "d10-3", niveau: "application", titre: "Lire sur une courbe", consigne: `Lis le pH à ${mL(v)} sur la courbe du dosage « ${STYLE[id].nom} » (à 0,1 près).`, donnees: donnees(x), saisie: "nombre", nombre: { attendu: Math.round(pH(d, v) * 100) / 100, tolAbs: 0.1 }, etat: { cible: () => false, depart: { ...x } }, indices: ["Règle le volume de lecture sur la valeur demandée.", "Repère la ligne qui porte le nom du bon dosage."], correction: `À ${mL(v)}, ce dosage a un pH de ${fr(pH(d, v))}.` };
    } },
    { id: "d10-4", niveau: "application", tirer: (r) => {
      const x = tirage(r);
      const id = choisir(r, CONFIGS);
      const ve = volumeEquivalent(dos(id, x));
      return { id: "d10-4", niveau: "application", titre: "Placer la lecture à l'équivalence", consigne: `Place le volume de lecture à l'équivalence du dosage « ${STYLE[id].nom} », à 0,1 mL près.`, donnees: donnees(x), saisie: "etat", etat: { depart: { ...x }, solution: { lecture: Math.round(ve * 10) / 10 }, cible: (e) => e.jeu < 0 && memes(e, x) && pres(e.lecture, ve, 0.1) }, indices: ["La réaction est en proportions 1 pour 1.", "Calcule le volume à partir de $C_0V_0=C_TV_{e}$."], correction: `$V_{e}=\\dfrac{C_0V_0}{C_T}$, soit environ ${mL(ve, 2)}. Il est le même pour les trois dosages avec ces réglages.` };
    } },
    defiIdentifier("d10-5", "raisonnement"),
    { id: "d10-6", niveau: "raisonnement", tirer: (r) => {
      const x = tirage(r);
      const t = choisir(r, [
        { q: "Une courbe monte, part d'un pH proche de 3,4 et son saut est centré au-dessus de 7. Quel est le titré ?", j: "Un acide faible", f: ["Un acide fort", "Une base faible"] },
        { q: "Une courbe descend et son saut est centré au-dessous de 7. Quel est le titrant ?", j: "Un acide fort", f: ["Une base forte", "Un acide faible"] },
        { q: "Une courbe monte, part d'un pH proche de 2 et son saut, très grand, est centré sur 7 à 25 °C. Quel dosage est-ce ?", j: "Un acide fort par une base forte", f: ["Un acide faible par une base forte", "Une base faible par un acide fort"] },
      ]);
      return { id: "d10-6", niveau: "raisonnement", titre: "Raisonner sur une description", consigne: t.q, donnees: donnees(x).slice(0, 1), saisie: "choix", choix: melanger(r, t.j, t.f), indices: ["Le sens de variation donne la nature du titré.", "La position du saut dépend de l'espèce formée à l'équivalence."], correction: `Réponse : ${t.j}.` };
    } },
  ],
};
export default def;
