"use client";

/** Expérience 5 — Manipuler la burette virtuelle : verser, lire le ménisque, relever le pH. */
import { CONFIGS, SYSTEMES, dosage, fr, pH, type Configuration } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Burette, Carte, Graphe, Grille, Selecteur } from "../commun";
import { arrondi, melanger } from "./aide01-06";

interface Mesure { v: number; pH: number }
interface E { config: Configuration; cm: number; vT: number; ctm: number; v: number; sonde: boolean; masque: boolean; mesures: Mesure[] }
const NOMS: Record<Configuration, string> = { "fort-fort": "HCl par NaOH", "faible-forte": "CH₃COOH par NaOH", "faible-fort": "NH₃ par HCl" };

const dosageDe = (e: Pick<E, "config" | "cm" | "vT" | "ctm">) => dosage(e.config, e.cm / 1000, e.vT, e.ctm / 1000);
const mesure = (e: Pick<E, "config" | "cm" | "vT" | "ctm">, v: number): Mesure => ({ v, pH: arrondi(pH(dosageDe(e), v)) });
const BASE = { config: "fort-fort" as Configuration, cm: 12, vT: 10, ctm: 10, v: 0, sonde: false, masque: false, mesures: [] as Mesure[] };
const memeDosage = (e: E, config: Configuration) => e.config === config && e.cm === BASE.cm && e.vT === BASE.vT && e.ctm === BASE.ctm && !e.masque;
const proche = (a: number, b: number) => Math.abs(a - b) < 0.026;
const aReleve = (e: E, v: number) => e.mesures.some((m) => proche(m.v, v));
/** Deux relevés voisins (0,2 mL au plus) entre lesquels le pH change d'au moins une unité. */
const sautReleve = (e: E) => e.mesures.some((m, k) => k > 0 && m.v - e.mesures[k - 1].v <= 0.201 && Math.abs(m.pH - e.mesures[k - 1].pH) >= 1);

function Atelier({ e, set, interactif, mode, reduit }: AtelierProps<E>) {
  const sys = SYSTEMES[e.config];
  const lecture = e.masque;
  const valeur = mesure(e, e.v).pH;
  const relever = () => set({ mesures: [...e.mesures.filter((m) => !proche(m.v, e.v)), mesure(e, e.v)].sort((a, b) => a.v - b.v) });
  return (
    <Grille>
      <Carte titre={lecture ? "Lis la burette" : "Le poste de dosage"}>
        {!lecture && mode !== "defis" && (
          <Selecteur etiquette="Dosage" valeur={e.config} options={CONFIGS.map((c) => ({ id: c, libelle: NOMS[c] }))} onChange={(config) => set({ config, v: 0, mesures: [] })} disabled={!interactif} />
        )}
        {!lecture && <p className="m-0">Bécher : {fr(e.vT, 1)} mL de {sys.titre}. Burette : {sys.titrant}, {fr(e.ctm, 1)}·10⁻³ mol/L.</p>}
        <Burette v={e.v} onChange={(v) => set({ v })} disabled={!interactif || lecture} reduit={reduit} titrant="solution titrante" montrerVolume={!lecture} libelleBecher="bécher" />
        {lecture && <p className="m-0">Dans la loupe, lis le bas du ménisque. Les graduations croissent vers le bas.</p>}
        {!lecture && mode !== "defis" && <p className="m-0">Loin d&apos;un changement rapide du pH, verse par 1 ou 5 mL. Dès que le pH varie vite, passe au goutte à goutte.</p>}
      </Carte>
      {!lecture && (
        <Carte titre="pH-mètre et mesures">
          <Btn pressed={e.sonde} plein={e.sonde} onClick={() => set({ sonde: !e.sonde })} disabled={!interactif}>{e.sonde ? "Électrode plongée" : "Plonger l'électrode"}</Btn>
          <p className="m-0 text-center text-2xl font-bold text-[#102A66]" aria-live="polite">{e.sonde ? `pH = ${fr(valeur)}` : "pH = ---"}</p>
          {interactif && (
            <div className="flex flex-wrap justify-center gap-2">
              <Btn plein onClick={relever} disabled={!e.sonde || e.mesures.length >= 40}>Relever cette mesure</Btn>
              <Btn onClick={() => set({ mesures: [] })} disabled={!e.mesures.length}>Effacer les mesures</Btn>
            </div>
          )}
          {e.mesures.length > 0 ? (
            <>
              <div className="max-h-56 overflow-auto">
                <table className="w-full border-collapse text-sm">
                  <caption className="text-left font-bold text-[#102A66]">Tableau de mesures</caption>
                  <thead><tr><th scope="col" className="border-b border-[#dbe7ff] px-2 text-right">V (mL)</th><th scope="col" className="border-b border-[#dbe7ff] px-2 text-right">pH</th></tr></thead>
                  <tbody>{e.mesures.map((m) => <tr key={m.v} className="border-b border-[#eef3ff]"><td className="px-2 text-right">{fr(m.v)}</td><td className="px-2 text-right">{fr(m.pH)}</td></tr>)}</tbody>
                </table>
              </div>
              <Graphe vMax={25} points={e.mesures} description={`Points mesurés : ${e.mesures.length} couples volume et pH`} />
            </>
          ) : (
            <p className="m-0">Aucune mesure enregistrée.</p>
          )}
        </Carte>
      )}
    </Grille>
  );
}

const lecture = (v: number) => ({ depart: { ...BASE, v, masque: true }, cible: () => false });
const virg = (x: number, d = 2) => fr(x, d).replace(",", "{,}");

const def: ExperienceRab<E> = {
  num: 5,
  titre: "Manipuler la burette",
  resume: "Verse, lis le ménisque, relève le pH et ralentis quand il varie vite.",
  objectifs: [3, 4],
  hypotheses: ["pH calculé par le modèle à 25 °C et affiché à 0,01 près.", "La burette virtuelle contient 25 mL et son zéro est ajusté.", "Après chaque ajout, le mélange est considéré comme homogène."],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Par où commencer ?", explication: "La burette est remplie et ajustée à zéro. La prise d'essai est dans le bécher et l'électrode plonge dans la solution.", conclusion: "On relève le pH avant tout ajout.", etat: { sonde: true, mesures: [mesure(BASE, 0)] } },
    { question: "Comment verser loin du changement rapide ?", explication: "Au début, le pH varie lentement : des ajouts de 1 ou quelques mL suffisent.", conclusion: "Chaque ajout donne un couple (V ; pH).", etat: { sonde: true, v: 6, mesures: [0, 2, 4, 6].map((v) => mesure(BASE, v)) } },
    { question: "Et quand le pH commence à monter vite ?", explication: "On réduit les ajouts, jusqu'au goutte à goutte (0,05 mL environ).", conclusion: "Sans points rapprochés, le saut de pH serait mal tracé.", etat: { sonde: true, v: 11.9, mesures: [0, 2, 4, 6, 8, 10, 11, 11.5, 11.9].map((v) => mesure(BASE, v)) } },
    { question: "Comment lire la burette ?", explication: "L'œil à la hauteur du bas du ménisque, on lit la graduation, croissante vers le bas.", conclusion: "Le volume versé est la lecture finale moins la lecture initiale.", etat: { v: 7.3, sonde: false } },
    { question: "Synthèse : les mesures", explication: "On obtient un tableau volume et pH, puis les points sur un graphe.", relation: "$\\mathrm{pH}=f(V)$", conclusion: "Des mesures resserrées près du saut permettent de tracer la courbe.", etat: { sonde: true, v: 18, mesures: [0, 3, 6, 9, 11, 11.5, 11.9, 12, 12.1, 12.5, 14, 18].map((v) => mesure(BASE, v)) } },
  ],
  guidees: [
    { id: "g5-1", titre: "Verser un volume précis", situation: "10,0 mL d'acide chlorhydrique sont dans le bécher ; la burette, au zéro, contient de la soude.", hypothese: "Comment verser exactement le volume voulu ?", prediction: { question: "Pour verser 4,00 mL, on utilise :", choix: ["un seul grand ajout au hasard", "des ajouts connus, en surveillant la graduation", "le volume restant dans la bouteille"], bonne: 1 }, depart: { ...BASE }, manipulation: "Verse exactement 4,00 mL.", manipulee: (e) => memeDosage(e, "fort-fort") && proche(e.v, 4), solution: { v: 4 }, observation: (e) => `La graduation au bas du ménisque indique ${fr(e.v)} mL.`, exploitation: { question: "La graduation zéro d'une burette est :", choix: ["en haut", "en bas", "au milieu"], bonne: 0, explication: "Le niveau descend quand on verse, et la lecture augmente." }, conclusion: "Le volume versé se lit sur la graduation, au bas du ménisque." },
    { id: "g5-2", titre: "Premiers relevés", situation: "Même montage. Tu vas mesurer le pH au départ puis après 5 mL.", hypothese: "Le pH d'un acide va-t-il monter ou descendre quand on verse de la soude ?", prediction: { question: "Après 5 mL de soude, le pH sera :", choix: ["plus petit", "identique", "plus grand"], bonne: 2 }, depart: { ...BASE }, manipulation: "Plonge l'électrode, relève la mesure à 0 mL, verse 5,00 mL et relève à nouveau.", manipulee: (e) => memeDosage(e, "fort-fort") && e.sonde && aReleve(e, 0) && aReleve(e, 5), solution: { v: 5, sonde: true, mesures: [mesure(BASE, 0), mesure(BASE, 5)] }, observation: (e) => `Tes mesures : ${e.mesures.map((m) => `V = ${fr(m.v)} mL, pH = ${fr(m.pH)}`).join(" ; ")}.`, exploitation: { question: "Dans le tracé de la courbe, V est porté :", choix: ["en abscisse", "en ordonnée", "nulle part"], bonne: 0, explication: "On trace pH = f(V) : V horizontalement, pH verticalement." }, conclusion: "Chaque relevé donne un point de la courbe." },
    { id: "g5-3", titre: "Goutte à goutte", situation: "La burette a déjà versé 10,00 mL. Le pH va bientôt changer rapidement.", hypothese: "Pourquoi ralentir quand le pH monte vite ?", prediction: { question: "Près du changement rapide, une seule goutte peut :", choix: ["ne rien changer", "modifier le pH de plus d'une unité", "faire baisser le volume versé"], bonne: 1 }, depart: { ...BASE, v: 10, sonde: true }, manipulation: "Ralentis et relève souvent, jusqu'à avoir deux relevés espacés de 0,20 mL au plus dont les pH diffèrent d'au moins 1 unité.", manipulee: (e) => memeDosage(e, "fort-fort") && e.sonde && sautReleve(e), solution: { v: 12, mesures: [mesure(BASE, 11.9), mesure(BASE, 12)] }, observation: (e) => { const k = e.mesures.findIndex((m, i) => i > 0 && m.v - e.mesures[i - 1].v <= 0.201 && Math.abs(m.pH - e.mesures[i - 1].pH) >= 1); return k > 0 ? `Entre ${fr(e.mesures[k - 1].v)} mL et ${fr(e.mesures[k].v)} mL, le pH passe de ${fr(e.mesures[k - 1].pH)} à ${fr(e.mesures[k].pH)}.` : "Relève deux mesures rapprochées."; }, exploitation: { question: "Pourquoi resserrer les points ici ?", choix: ["Pour gagner du temps", "Pour que le pH change moins", "Pour tracer fidèlement la partie raide de la courbe"], bonne: 2, explication: "Sans points rapprochés, le saut serait deviné au lieu d'être mesuré." }, conclusion: "Les ajouts sont petits là où le pH varie vite." },
    { id: "g5-4", titre: "Doser une base", situation: "Le bécher contient maintenant 10,0 mL d'ammoniac ; la burette, de l'acide chlorhydrique.", hypothese: "Que fait le pH quand on verse de l'acide dans une base ?", prediction: { question: "Au cours du dosage, le pH va :", choix: ["diminuer", "augmenter", "rester à 7"], bonne: 0 }, depart: { ...BASE, config: "faible-fort" }, manipulation: "Plonge l'électrode, relève à 0 mL, puis verse jusqu'à obtenir un pH inférieur à 4 et relève-le.", manipulee: (e) => memeDosage(e, "faible-fort") && e.sonde && aReleve(e, 0) && e.mesures.some((m) => m.pH < 4), solution: { sonde: true, v: 13, mesures: [mesure({ ...BASE, config: "faible-fort" }, 0), mesure({ ...BASE, config: "faible-fort" }, 13)] }, observation: (e) => `Le pH est passé de ${fr(e.mesures[0].pH)} à ${fr(e.mesures[e.mesures.length - 1].pH)}.`, exploitation: { question: "La courbe pH = f(V) est ici :", choix: ["croissante", "horizontale", "décroissante"], bonne: 2, explication: "On ajoute un acide : le pH diminue." }, conclusion: "Le sens de variation du pH dépend de qui est versé." },
  ],
  defis: [
    { id: "d5-1", niveau: "decouverte", tirer: (r) => { const v = surGrille(r, 2, 23, 0.1); return { id: "d5-1", niveau: "decouverte", titre: "Lire le ménisque", consigne: "Lis le volume indiqué par la burette, en mL, à 0,1 mL près.", donnees: ["Le zéro de la burette est en haut."], saisie: "nombre", nombre: { attendu: v, tolAbs: 0.1, unite: "mL" }, etat: lecture(v), indices: ["Repère d'abord les deux graduations chiffrées qui encadrent le ménisque.", "Compte ensuite les petites divisions de 0,1 mL, en descendant."], correction: `Lecture au bas du ménisque : ${fr(v, 1)} mL.` }; } },
    { id: "d5-2", niveau: "decouverte", tirer: (r) => { const vite = choisir(r, [true, false]); const pas = vite ? choisir(r, [0.1, 0.2]) : choisir(r, [1, 2]); const a = surGrille(r, 3.2, 4.2, 0.1); const b = arrondi(a + (vite ? surGrille(r, 0.9, 1.6, 0.1) : surGrille(r, 0.1, 0.2, 0.05))); const bon = vite ? "Passer au goutte à goutte et relever souvent" : "Continuer par ajouts de 1 mL environ"; return { id: "d5-2", niveau: "decouverte", titre: "Quels ajouts ?", consigne: "D'après ces deux relevés, comment poursuivre ?", donnees: [`Après un ajout de ${fr(pas, 1)} mL, le pH est passé de ${fr(a)} à ${fr(b)}.`], saisie: "choix", choix: melanger(r, bon, [vite ? "Continuer par ajouts de 1 mL environ" : "Passer au goutte à goutte et relever souvent", "Vider le bécher et recommencer", "Verser tout le reste de la burette"]), indices: ["Compare la variation du pH au volume ajouté.", "Une grande variation pour un petit ajout signale une zone sensible."], correction: `Le pH a changé de ${fr(b - a)} pour ${fr(pas, 1)} mL : ${bon.toLowerCase()}.` }; } },
    { id: "d5-3", niveau: "application", tirer: (r) => { const v = surGrille(r, 6, 20, 0.05); return { id: "d5-3", niveau: "application", titre: "Verser et relever", consigne: `Verse exactement ${fr(v)} mL, plonge l'électrode et relève la mesure.`, donnees: ["Dosage de l'acide chlorhydrique par la soude ; burette au zéro."], saisie: "etat", etat: { depart: { ...BASE }, cible: (e) => memeDosage(e, "fort-fort") && e.sonde && proche(e.v, v) && aReleve(e, v), solution: { v, sonde: true, mesures: [mesure(BASE, v)] }, consigneCommande: "Utilise les boutons d'ajout puis « Relever cette mesure »." }, indices: ["Décompose le volume en grands ajouts, puis en gouttes de 0,05 mL.", "La mesure n'est gardée que si l'électrode est plongée et le bouton « Relever » utilisé."], correction: `Verse ${fr(v)} mL puis relève : le pH vaut alors ${fr(mesure(BASE, v).pH)}.` }; } },
    { id: "d5-4", niveau: "application", tirer: (r) => { const vi = surGrille(r, 0.5, 4, 0.1); const vf = arrondi(vi + surGrille(r, 5, 18, 0.1)); return { id: "d5-4", niveau: "application", titre: "Volume versé", consigne: "La burette n'avait pas été ajustée à zéro. Calcule le volume versé, en mL.", donnees: [`Lecture initiale : ${fr(vi, 1)} mL`, "Lecture finale : à lire sur la burette ci-dessous."], saisie: "nombre", nombre: { attendu: arrondi(vf - vi), tolAbs: 0.1, unite: "mL" }, etat: lecture(vf), indices: ["Lis d'abord le bas du ménisque.", "Le volume versé est la différence entre deux lectures."], correction: `$V=V_{\\text{final}}-V_{\\text{initial}}=${virg(vf, 1)}-${virg(vi, 1)}=${virg(vf - vi, 1)}$ mL.` }; } },
    { id: "d5-5", niveau: "raisonnement", tirer: (r) => { const v = surGrille(r, 8, 22, 0.1); const ct = surGrille(r, 10, 20, 1); const n = (ct * v) / 1000; return { id: "d5-5", niveau: "raisonnement", titre: "Quantité versée", consigne: "Lis la burette, puis calcule la quantité de réactif versée, en mmol.", donnees: [`Solution titrante : $C=${ct}\\cdot10^{-3}$ mol/L`, "La burette était au zéro au départ."], saisie: "nombre", nombre: { attendu: n, tolRel: 0.02, unite: "mmol" }, etat: lecture(v), indices: ["Il faut d'abord le volume versé.", "Quantité = concentration × volume ; avec V en mL, le résultat est en mmol."], correction: `$V=${virg(v, 1)}$ mL, donc $n=CV=${ct}\\cdot10^{-3}\\times ${virg(v, 1)}\\approx ${virg(n, 3)}$ mmol.` }; } },
    { id: "d5-6", niveau: "raisonnement", tirer: (r) => { const vT = surGrille(r, 8, 15, 1); const p = { ...BASE, cm: 10, vT, ctm: 10 }; return { id: "d5-6", niveau: "raisonnement", titre: "Arrêter au bon moment", consigne: "Verse de la soude jusqu'à ce que le pH-mètre affiche une valeur entre 4,0 et 5,0.", donnees: [`Bécher : ${vT} mL d'acide chlorhydrique`, "Solutions à 10·10⁻³ mol/L, burette au zéro."], saisie: "etat", etat: { depart: p, cible: (e) => e.config === "fort-fort" && e.cm === 10 && e.vT === vT && e.ctm === 10 && !e.masque && e.sonde && pH(dosageDe(e), e.v) >= 4 && pH(dosageDe(e), e.v) <= 5, solution: { sonde: true, v: arrondi(vT - 0.1) }, consigneCommande: "Plonge l'électrode et surveille le pH à chaque ajout." }, indices: ["Surveille l'écart entre deux affichages : il annonce la zone rapide.", "Quand le pH dépasse 3,5, n'ajoute plus qu'une goutte à la fois."], correction: `La fenêtre est très étroite : le volume convenable vaut environ ${fr(vT - 0.1)} mL. Le pH y varie très vite.` }; } },
  ],
};
export default def;
