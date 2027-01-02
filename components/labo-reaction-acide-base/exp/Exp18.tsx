"use client";

/** Expérience 18 — La solution inconnue : toute la démarche, une étape à la fois. */
import { useMemo } from "react";

import { courbe } from "@/lib/reactionAcideBase/moteur";
import { CONFIGS, INDICATEURS, SYSTEMES, dosage, fr, indicateur, indicateursConvenables, jugerPoints, pH, sciT, volumeEquivalent, type IndicateurId, type Point } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, creerRng, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Btn, Burette, Carte, ChampNombre, Graphe, Riche, Selecteur } from "../commun";
import { Reglage, TG0, Tangentes, bonneConstruction, memo, valideTg, type EtatTg } from "./aide13-18";

const convenables = memo(indicateursConvenables);

type Cle = "especes" | "titrant" | "montage" | "prelevement" | "burette" | "type" | "equation";
interface E extends EtatTg {
  graine: number;
  pas: number;
  especes: number;
  titrant: number;
  montage: number;
  prelevement: number;
  burette: number;
  type: number;
  equation: number;
  v: number;
  points: Point[];
  trace: boolean;
  lectureVe: string;
  lectureC: string;
  indic: IndicateurId | "";
  vDemi: number;
  lecturePKa: string;
}
const vide = (graine: number): E => ({ ...TG0, graine, pas: 0, especes: -1, titrant: -1, montage: -1, prelevement: -1, burette: -1, type: -1, equation: -1, v: 0, points: [], trace: false, lectureVe: "", lectureC: "", indic: "", vDemi: 0, lecturePKa: "" });

/** Échantillon fictif : le type et la concentration viennent de la graine. */
function scenario(graine: number) {
  const r = creerRng(graine);
  const config = CONFIGS[entier(r, 0, 2)];
  const c = surGrille(r, 0.009, 0.0175, 0.001);
  const ct = choisir(r, [0.01, 0.0125]);
  const d = dosage(config, c, 10, ct);
  return { config, c, ct, v0: 10, d, VE: volumeEquivalent(d), faible: config !== "fort-fort", basique: config === "faible-fort", pKa: SYSTEMES[config].pKa };
}
type Scenario = ReturnType<typeof scenario>;

const ETAPES = ["Les espèces", "Le titrant", "Le montage", "Le prélèvement", "La burette", "Les mesures", "La courbe", "Le type de dosage", "Les tangentes", "Le volume équivalent", "La concentration", "L'indicateur", "La demi-équivalence", "Le pKa", "Le bilan"] as const;
const I = { mesures: 5, courbe: 6, tangentes: 8, ve: 9, c: 10, indic: 11, demi: 12, pka: 13, bilan: 14 };
const TYPES = ["acide fort par base forte", "base faible par acide fort", "acide faible par base forte"];
const TYPE_DE = { "fort-fort": 0, "faible-fort": 1, "faible-forte": 2 } as const;
const EQUATIONS = [SYSTEMES["faible-forte"], SYSTEMES["fort-fort"], SYSTEMES["faible-fort"]];
const EQUATION_DE = { "faible-forte": 0, "fort-fort": 1, "faible-fort": 2 } as const;

interface Question { cle: Cle; question: string; choix: string[]; bonne: (s: Scenario) => number }
const QUESTIONS: Record<number, Question[]> = {
  0: [{ cle: "especes", question: "Dans le dosage, quel rôle jouera l'espèce dissoute dans l'échantillon ?", choix: ["Elle cédera un proton (acide)", "Elle captera un proton (base)", "Elle échangera des électrons"], bonne: (s) => (s.basique ? 1 : 0) }],
  1: [{ cle: "titrant", question: "Quelle solution titrante choisis-tu ?", choix: ["Acide chlorhydrique", "Soude (hydroxyde de sodium)", "Eau distillée"], bonne: (s) => (s.basique ? 0 : 1) }],
  2: [{ cle: "montage", question: "Que mets-tu dans la burette ?", choix: ["L'échantillon à doser", "La solution titrante, de concentration connue", "De l'eau distillée"], bonne: () => 1 }],
  3: [{ cle: "prelevement", question: "Avec quoi prélèves-tu exactement 10,0 mL d'échantillon ?", choix: ["Un bécher gradué", "Une éprouvette graduée", "Une pipette jaugée munie d'une propipette"], bonne: () => 2 }],
  4: [{ cle: "burette", question: "Comment prépares-tu la burette ?", choix: ["La rincer avec la solution titrante, la remplir, chasser la bulle d'air, ajuster le zéro", "La rincer à l'eau et la remplir sans autre précaution", "La remplir avec l'échantillon puis ajouter le titrant"], bonne: () => 0 }],
  7: [
    { cle: "type", question: "D'après l'allure de ta courbe, de quel dosage s'agit-il ?", choix: TYPES, bonne: (s) => TYPE_DE[s.config] },
    { cle: "equation", question: "Quelle est l'équation de la réaction support ?", choix: EQUATIONS.map((x) => `$${x.equation}$`), bonne: (s) => EQUATION_DE[s.config] },
  ],
};

const lu = (t: string) => { const l = lireNombre(t); return l.ok ? l.valeur : null; };
const proche = (t: string, attendu: number, marge: number) => { const x = lu(t); return x === null ? null : Math.abs(x - attendu) <= marge; };
const reponses = (e: E, s: Scenario, cles: Cle[]) => {
  const q = Object.values(QUESTIONS).flat().filter((x) => cles.includes(x.cle));
  return q.some((x) => e[x.cle] < 0) ? null : q.every((x) => e[x.cle] === x.bonne(s));
};
const tout = (...l: (boolean | null)[]) => (l.some((x) => x === null) ? null : l.every(Boolean));

/** true : réussi ; false : à revoir ; null : pas fait. Les compétences non mobilisées sont absentes (demi-équivalence en fort-fort). */
const courbeTracee = (e: E, s: Scenario) => e.trace && e.points.length >= 10 && jugerPoints(s.d, e.points).valide;

function competences(e: E, s: Scenario) {
  const tracee = courbeTracee(e, s);
  const points = e.points.length ? jugerPoints(s.d, e.points).valide && e.trace : null;
  const veOk = proche(e.lectureVe, s.VE, 0.3);
  const cOk = proche(e.lectureC, s.c, 0.04 * s.c);
  const o7 = s.faible ? tout(e.vDemi > 0 ? Math.abs(e.vDemi - s.VE / 2) <= 0.3 : null, proche(e.lecturePKa, s.pKa as number, 0.2)) : undefined;
  return [
    { n: 1, texte: "Reconnaître la réaction acide-base", ok: reponses(e, s, ["especes", "titrant", "equation"]) },
    // Un échantillon basique ne peut contenir que l'ammoniac : le type y est connu d'avance, O2 n'est pas évalué.
    { n: 2, texte: "Reconnaître l'allure de la courbe", ok: s.basique ? undefined : tracee ? reponses(e, s, ["type"]) : null },
    { n: 3, texte: "Tracer la courbe pH = f(V)", ok: points },
    { n: 4, texte: "Interpréter la courbe (Ve et concentration)", ok: tout(veOk, cOk) },
    { n: 5, texte: "Choisir l'indicateur", ok: !tracee || e.indic === "" ? null : convenables(s.d).includes(e.indic) },
    { n: 6, texte: "Utiliser la méthode des tangentes", ok: e.mediane ? valideTg(s.d, e) : null, assiste: e.niveau === "assiste" },
    { n: 7, texte: "Déterminer la demi-équivalence", ok: o7 },
  ];
}

function Atelier({ e, set, interactif, mode, reduit }: AtelierProps<E>) {
  const s = useMemo(() => scenario(e.graine), [e.graine]);
  const vMax = 25;
  const lisse = useMemo(() => courbe(s.d, Math.ceil((1.8 * s.VE) / 5) * 5), [s]);
  const bilan = jugerPoints(s.d, e.points);
  const courbePrete = e.points.length >= 10 && bilan.valide;
  const mesures = [...e.points].sort((a, b) => a.v - b.v);
  const pHm = Math.round(pH(s.d, e.v) * 100) / 100;
  const manque = <p className="m-0 font-semibold text-amber-800">Il faut d&apos;abord des mesures suffisantes (étape « Les mesures »).</p>;
  const question = (q: Question) => (
    <fieldset key={q.cle} className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-1 font-semibold text-[#102A66]">{q.question}</legend>
      {q.choix.map((c, k) => (
        <label key={k} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#c9d8f5] bg-white px-3 py-2">
          <input type="radio" name={`x18-${q.cle}`} checked={e[q.cle] === k} disabled={!interactif} onChange={() => set({ [q.cle]: k })} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
          <span className="min-w-0 overflow-x-auto"><Riche texte={c} /></span>
        </label>
      ))}
    </fieldset>
  );
  const pas = Math.min(I.bilan, Math.max(0, e.pas));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Carte titre={`Échantillon n° ${e.graine} — étape ${pas + 1} / ${ETAPES.length} : ${ETAPES[pas]}`}>
        <p className="m-0">
          Flacon fictif : solution {s.basique ? "basique" : "acide"} de concentration inconnue. Tu en prélèves {s.v0} mL. Titrants disponibles à {sciT(s.ct)} mol/L.
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Navigation entre les étapes">
          <Btn onClick={() => set({ pas: pas - 1 })} disabled={!interactif || pas === 0}>Étape précédente</Btn>
          <Btn plein onClick={() => set({ pas: pas + 1 })} disabled={!interactif || pas === I.bilan}>Étape suivante</Btn>
          {mode === "explorer" && <Btn onClick={() => set(vide(e.graine + 1))}>Nouvel échantillon</Btn>}
        </div>
      </Carte>

      {QUESTIONS[pas] && pas !== 7 && <Carte>{QUESTIONS[pas].map(question)}</Carte>}

      {pas === I.mesures && (
        <Carte titre="Verse, puis relève le pH">
          <Burette v={e.v} capacite={vMax} onChange={(v) => set({ v })} disabled={!interactif} reduit={reduit} titrant="solution titrante" libelleBecher="échantillon" />
          <p className="m-0 text-center font-bold text-[#102A66]" aria-live="polite">pH-mètre : {fr(pHm)}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Btn plein disabled={!interactif} onClick={() => set({ points: [...e.points.filter((p) => p.v !== e.v), { v: e.v, pH: pHm }] })}>Relever la mesure</Btn>
            <Btn disabled={!interactif || e.points.length === 0} onClick={() => set({ points: e.points.slice(0, -1) })}>Effacer la dernière</Btn>
          </div>
          <p className="m-0">{e.points.length} mesure(s). Il en faut au moins 10, serrées autour du saut et poursuivies après lui.</p>
          {mode !== "defis" && e.points.length >= 10 && <p className="m-0 font-semibold">{bilan.valide ? "Tes mesures sont bien réparties." : "Pas encore : ajoute des mesures avant, tout près et après le saut."}</p>}
          <div className="max-h-56 overflow-auto">
            <table className="w-full text-sm">
              <caption className="text-left font-bold text-[#102A66]">Tableau de mesures</caption>
              <thead><tr><th scope="col" className="text-left">V (mL)</th><th scope="col" className="text-left">pH</th></tr></thead>
              <tbody>{mesures.map((p) => <tr key={p.v} className="border-t border-[#e5edff]"><td>{fr(p.v)}</td><td>{fr(p.pH)}</td></tr>)}</tbody>
            </table>
          </div>
        </Carte>
      )}

      {(pas === I.courbe || pas === 7 || pas === I.ve || pas === I.c || pas === I.indic) && (
        <Carte titre="Ta courbe">
          <Graphe vMax={vMax} description="Courbe construite à partir de tes mesures."
            courbes={e.trace && mesures.length > 1 ? [{ pts: mesures }] : []}
            points={mesures}
            bandes={pas === I.indic && e.indic !== "" ? [{ bas: indicateur(e.indic).bas, haut: indicateur(e.indic).haut, couleur: indicateur(e.indic).couleurZone, nom: indicateur(e.indic).nom }] : []} />
          {pas === I.courbe && <Btn plein disabled={!interactif || mesures.length < 2} onClick={() => set({ trace: true })}>Tracer ma courbe</Btn>}
        </Carte>
      )}
      {pas === 7 && <Carte>{courbeTracee(e, s) ? QUESTIONS[7].map(question) : <p className="m-0 font-semibold text-amber-800">Relève d&apos;abord des mesures suffisantes, puis trace ta courbe (étapes « Les mesures » et « La courbe »).</p>}</Carte>}

      {pas === I.tangentes && (courbePrete ? <Tangentes d={s.d} e={e} set={set} interactif={interactif} mode={mode} comparer={false} points={mesures} /> : manque)}

      {pas === I.ve && (
        <Carte titre="Lis ton volume équivalent">
          <p className="m-0">Reporte la valeur trouvée avec les tangentes (tu peux revenir à cette étape).</p>
          <ChampNombre etiquette="Volume équivalent Ve" unite="mL" valeur={e.lectureVe} onChange={(lectureVe) => set({ lectureVe })} disabled={!interactif} />
        </Carte>
      )}
      {pas === I.c && (
        <Carte titre="Calcule la concentration de l'échantillon">
          <p className="m-0">Données : V = {s.v0} mL ; concentration du titrant : {sciT(s.ct)} mol/L ; ton Ve : {e.lectureVe || "à lire"} mL.</p>
          <ChampNombre etiquette="Concentration C" unite="mol/L" valeur={e.lectureC} onChange={(lectureC) => set({ lectureC })} disabled={!interactif} />
        </Carte>
      )}
      {pas === I.indic && !courbeTracee(e, s) && <Carte titre="Choisis l'indicateur"><p className="m-0 font-semibold text-amber-800">Trace d&apos;abord ta courbe à partir de mesures suffisantes.</p></Carte>}
      {pas === I.indic && courbeTracee(e, s) && (
        <Carte titre="Choisis l'indicateur">
          <Selecteur etiquette="Indicateur" valeur={e.indic} options={[{ id: "" as const, libelle: "choisir…" }, ...INDICATEURS.map((i) => ({ id: i.id, libelle: `${i.nom} (${fr(i.bas, 1)} – ${fr(i.haut, 1)})` }))]} onChange={(indic) => set({ indic })} disabled={!interactif} />
        </Carte>
      )}
      {(pas === I.demi || pas === I.pka) && (e.type < 0 ? <Carte titre="Demi-équivalence"><p className="m-0">Identifie d&apos;abord le type de dosage (étape « Le type de dosage »).</p></Carte> : e.type !== TYPE_DE["fort-fort"] ? (
        <Carte titre="Demi-équivalence">
          {courbePrete ? (
            <>
              <Graphe vMax={Math.ceil((1.8 * s.VE) / 5) * 5} description="Courbe complète du dosage, avec le point que tu places." courbes={[{ pts: lisse }]} points={e.vDemi > 0 ? [{ v: e.vDemi, pH: pH(s.d, e.vDemi), couleur: "#BE123C", nom: "M" }] : []} />
              <Reglage etiquette="Place le point M" valeur={e.vDemi} min={0} max={Math.ceil((1.8 * s.VE) / 5) * 5} pas={0.1} unite="mL" onChange={(vDemi) => set({ vDemi })} disabled={!interactif} />
              <p className="m-0 text-center font-bold text-[#102A66]">Au point M : pH = {fr(pH(s.d, e.vDemi))}</p>
              {pas === I.pka && <ChampNombre etiquette="pKa estimé du couple" valeur={e.lecturePKa} onChange={(lecturePKa) => set({ lecturePKa })} disabled={!interactif} />}
            </>
          ) : manque}
        </Carte>
      ) : <Carte titre="Demi-équivalence"><p className="m-0">D&apos;après ta réponse (acide fort par base forte), cette étape ne s&apos;applique pas. Vérifie le type à l&apos;étape « Le type de dosage », puis continue.</p></Carte>)}

      {pas === I.bilan && (
        <Carte titre="Conclusion et bilan">
          {mode === "defis" ? <p className="m-0">Le bilan n&apos;est pas affiché pendant les défis.</p> : (
            <>
              <ul className="!m-0 flex !list-none flex-col gap-1 !p-0" aria-live="polite">
                {competences(e, s).map((c) => (
                  <li key={c.n} className="!mb-0 rounded-lg border border-[#dbe7ff] px-2 py-1">
                    <strong>O{c.n}. {c.texte} : </strong>{c.ok === undefined ? "non évaluée dans ce scénario." : c.ok === null ? "pas encore faite." : c.ok ? ("assiste" in c && c.assiste ? "réussie (avec assistance)." : "réussie.") : "à revoir."}
                  </li>
                ))}
              </ul>
              <p className="m-0">Montage et gestes : {reponses(e, s, ["montage", "prelevement", "burette"]) === null ? "à compléter." : reponses(e, s, ["montage", "prelevement", "burette"]) ? "corrects." : "à revoir."}</p>
              {competences(e, s).every((c) => c.ok !== null && c.ok !== false) && (
                <p className="m-0 font-semibold text-emerald-800">Conclusion : {SYSTEMES[s.config].nom} ; concentration de l&apos;échantillon {sciT(s.c)} mol/L ; Ve = {fr(s.VE)} mL.</p>
              )}
            </>
          )}
        </Carte>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Réglages de référence (guidées et défis)

/** Mesures serrées autour du saut, au vingtième de mL. */
function mesuresDe(s: Scenario): Point[] {
  const vs = [0, 0.2, 0.4, 0.6, 0.75, 0.92, 0.96, 1, 1.04, 1.08, 1.15, 1.3].map((k) => Math.round(k * s.VE * 20) / 20);
  return [...new Set(vs)].map((v) => ({ v, pH: Math.round(pH(s.d, v) * 100) / 100 }));
}
const graineDe = (config: string, debut = 1) => {
  let g = debut;
  while (scenario(g).config !== config) g++;
  return g;
};
const G_ACIDE = graineDe("faible-forte");
const G_BASE = graineDe("faible-fort");
const G_FORT = graineDe("fort-fort");
const SA = scenario(G_ACIDE), SB = scenario(G_BASE), SF = scenario(G_FORT);
const toutesReponses = (s: Scenario): Partial<E> => Object.fromEntries(Object.values(QUESTIONS).flat().map((q) => [q.cle, q.bonne(s)]));

const def: ExperienceRab<E> = {
  num: 18,
  titre: "La solution inconnue",
  resume: "Mène tout un dosage sur un échantillon fictif : espèces, montage, mesures, courbe, tangentes, concentration, indicateur et pKa.",
  objectifs: [1, 2, 3, 4, 5, 6, 7],
  hypotheses: [
    "Échantillon fictif : le pH-mètre affiche les valeurs du modèle à 25 °C.",
    "L'échantillon contient une seule des trois espèces étudiées : HCl, CH₃COOH ou NH₃.",
    "Toute manipulation réelle se fait avec le professeur.",
  ],
  defaut: vide(7),
  Atelier,
  etapes: [
    { question: "Par quoi commencer ?", explication: "On identifie le rôle de l'espèce à doser (acide ou base), puis on choisit le titrant qui réagit avec elle.", conclusion: "Un acide se dose par une base forte, une base par un acide fort.", etat: { ...vide(G_ACIDE), pas: 0 } },
    { question: "Comment faire le montage ?", explication: "La solution titrante, de concentration connue, va dans la burette. L'échantillon est prélevé à la pipette jaugée avec une propipette.", conclusion: "La précision du résultat dépend de ces gestes.", etat: { ...vide(G_ACIDE), pas: 3 } },
    { question: "Comment obtenir la courbe ?", explication: "On verse, on relève le pH, et l'on resserre les mesures près du saut. Puis on trace pH = f(V).", conclusion: "L'allure de la courbe indique le type de dosage.", etat: { ...vide(G_ACIDE), ...{ points: mesuresDe(SA), trace: true }, pas: I.courbe } },
    { question: "Comment exploiter la courbe ?", explication: "La méthode des tangentes donne le point d'équivalence. La stœchiométrie donne la concentration.", relation: "$C\\,V=C'\\,V_e$", conclusion: "Ve se lit sur le graphe, C se calcule.", etat: { ...vide(G_ACIDE), ...bonneConstruction(SA.d, "assiste"), points: mesuresDe(SA), trace: true, pas: I.tangentes } },
    { question: "Que reste-t-il à conclure ?", explication: "On choisit un indicateur dont le virage est dans le saut. Pour une espèce faible, le pH à Ve/2 estime le pKa.", relation: "$\\mathrm{pH}_{V_e/2}\\approx\\mathrm{p}K_a$", conclusion: "Synthèse : espèces, montage, mesures, courbe, équivalence, concentration, indicateur et, si possible, pKa.", etat: { ...vide(G_ACIDE), points: mesuresDe(SA), vDemi: Math.round(SA.VE * 5) / 10, trace: true, type: TYPE_DE[SA.config], pas: I.pka } },
  ],
  guidees: [
    { id: "g18-1", titre: "Préparer le dosage", situation: `Échantillon n° ${G_BASE} : solution basique de concentration inconnue.`, hypothese: "Quel titrant et quel matériel utiliserais-tu ?", prediction: { question: "La solution à mettre dans la burette est :", choix: ["de la soude", "de l'acide chlorhydrique", "l'échantillon"], bonne: 1 }, depart: vide(G_BASE), manipulation: "Réponds aux cinq premières étapes : espèces, titrant, montage, prélèvement, burette.", manipulee: (e) => e.graine === G_BASE && reponses(e, SB, ["especes", "titrant", "montage", "prelevement", "burette"]) === true, solution: { ...toutesReponses(SB), pas: 4 }, observation: () => "Le montage est prêt : titrant acide dans la burette, 10 mL d'échantillon prélevés à la pipette jaugée.", exploitation: { question: "On utilise une pipette jaugée car :", choix: ["elle délivre un volume précis", "elle chauffe la solution", "elle mesure le pH"], bonne: 0, explication: "La concentration calculée dépend directement du volume prélevé." }, conclusion: "Un dosage commence par le choix du titrant et des gestes précis." },
    { id: "g18-2", titre: "Mesurer et tracer", situation: `Échantillon n° ${G_ACIDE} : solution acide de concentration inconnue.`, hypothese: "Comment répartiras-tu tes mesures ?", prediction: { question: "Les mesures doivent être les plus serrées :", choix: ["au tout début", "à la fin", "près du saut de pH"], bonne: 2 }, depart: { ...vide(G_ACIDE), pas: I.mesures }, manipulation: "Relève au moins 10 mesures bien réparties, puis trace ta courbe à l'étape suivante.", manipulee: (e) => e.graine === G_ACIDE && e.trace && jugerPoints(SA.d, e.points).valide, solution: { points: mesuresDe(SA), trace: true, pas: I.courbe }, observation: (e) => `Tu as relevé ${e.points.length} mesures, du pH ${fr(Math.min(...e.points.map((p) => p.pH)))} au pH ${fr(Math.max(...e.points.map((p) => p.pH)))}.`, exploitation: { question: "Pourquoi poursuivre après le saut ?", choix: ["pour vider la burette", "pour voir le second palier et tracer la deuxième tangente", "pour refroidir la solution"], bonne: 1, explication: "La méthode des tangentes utilise les deux côtés du saut." }, conclusion: "Une bonne courbe a des points avant, pendant et après le saut." },
    { id: "g18-3", titre: "Trouver la concentration", situation: `Échantillon n° ${G_FORT} : tes mesures sont déjà faites et la courbe tracée.`, hypothese: "Comment passer de la courbe à la concentration ?", prediction: { question: "La concentration de l'échantillon vaut :", choix: ["C'·Ve / V", "C'·V / Ve", "Ve / V"], bonne: 0 }, depart: { ...vide(G_FORT), points: mesuresDe(SF), trace: true, pas: I.tangentes }, manipulation: "Construis les tangentes, lis Ve, puis calcule C.", manipulee: (e) => e.graine === G_FORT && valideTg(SF.d, e) && proche(e.lectureVe, SF.VE, 0.3) === true && proche(e.lectureC, SF.c, 0.04 * SF.c) === true, solution: { ...bonneConstruction(SF.d, "assiste"), lectureVe: fr(SF.VE, 2), lectureC: String(SF.c), pas: I.c }, observation: (e) => `Avec Ve = ${e.lectureVe} mL, tu trouves C = ${e.lectureC} mol/L.`, exploitation: { question: "Cette relation traduit :", choix: ["la conservation du volume", "l'égalité des quantités à l'équivalence", "la neutralité de l'eau"], bonne: 1, explication: "La réaction support a une stœchiométrie 1 pour 1." }, conclusion: "Ve lu sur la courbe donne la concentration inconnue." },
    { id: "g18-4", titre: "Indicateur et pKa", situation: `Échantillon n° ${G_ACIDE} : les mesures sont faites.`, hypothese: "Quel indicateur choisirais-tu et que peut-on encore lire sur la courbe ?", prediction: { question: "À la demi-équivalence, on peut estimer :", choix: ["le volume initial", "la concentration du titrant", "le pKa du couple"], bonne: 2 }, depart: { ...vide(G_ACIDE), points: mesuresDe(SA), trace: true, pas: 7 }, manipulation: "Identifie le type de dosage d'après la courbe, choisis l'indicateur, place M à la demi-équivalence puis écris le pKa estimé.", manipulee: (e) => e.graine === G_ACIDE && e.type === TYPE_DE[SA.config] && e.indic === "phenol" && Math.abs(e.vDemi - SA.VE / 2) <= 0.3 && proche(e.lecturePKa, 4.76, 0.2) === true, solution: { type: TYPE_DE[SA.config], indic: "phenol", vDemi: Math.round(SA.VE * 5) / 10, lecturePKa: "4,76", pas: I.pka }, observation: (e) => `Type reconnu : ${TYPES[e.type] ?? "aucun"}. Indicateur choisi : ${e.indic === "" ? "aucun" : indicateur(e.indic).nom}. À V = ${fr(e.vDemi, 1)} mL, le pH vaut ${fr(pH(SA.d, e.vDemi))}.`, exploitation: { question: "Ce pKa est celui du couple :", choix: ["CH₃COOH / CH₃COO⁻", "NH₄⁺ / NH₃", "H₃O⁺ / H₂O"], bonne: 0, explication: "Une valeur proche de 4,8 correspond à l'acide éthanoïque." }, conclusion: "La même courbe donne l'indicateur, la concentration et le pKa." },
  ],
  defis: [
    { id: "d18-1", niveau: "decouverte", tirer: (r) => {
      const g = entier(r, 100, 999);
      const s = scenario(g);
      return { id: "d18-1", niveau: "decouverte", titre: "Choisir le titrant", consigne: `Avec quoi doses-tu cet échantillon ?`, donnees: [`Échantillon n° ${g} : solution ${s.basique ? "basique" : "acide"}`], saisie: "choix", choix: { options: ["Acide chlorhydrique", "Soude", "Eau distillée"], bonne: s.basique ? 0 : 1 }, indices: ["La réaction de dosage est un transfert de proton.", "Le titrant doit jouer le rôle opposé à celui de l'espèce dosée."], correction: s.basique ? "Une base se dose par un acide fort : l'acide chlorhydrique." : "Un acide se dose par une base forte : la soude." };
    } },
    { id: "d18-2", niveau: "decouverte", tirer: (r) => {
      let g = entier(r, 100, 900);
      while (scenario(g).basique) g++;
      const s = scenario(g);
      return { id: "d18-2", niveau: "decouverte", titre: "Mesurer et reconnaître", consigne: "Relève au moins 10 mesures bien réparties, trace la courbe, puis identifie le type de dosage.", donnees: [`Échantillon n° ${g} : solution acide`], saisie: "etat", etat: { depart: { ...vide(g), pas: I.mesures }, cible: (e) => e.graine === g && courbeTracee(e, s) && e.type === TYPE_DE[s.config], solution: { points: mesuresDe(s), trace: true, type: TYPE_DE[s.config] }, consigneCommande: "Les deux étapes suivantes servent à tracer la courbe puis à nommer le dosage." }, indices: ["Commence par des ajouts larges pour trouver le saut.", "Reviens ensuite serrer les mesures près du saut et poursuis au-delà."], correction: `Il faut au moins trois points avant le saut, trois tout près et deux après, puis relier les points. Ici, l'allure est celle d'un dosage ${TYPES[TYPE_DE[s.config]]}.` };
    } },
    { id: "d18-3", niveau: "application", tirer: (r) => {
      const g = entier(r, 100, 999);
      const s = scenario(g);
      return { id: "d18-3", niveau: "application", titre: "Les tangentes sur ta courbe", consigne: "Réalise la construction des tangentes, médiane comprise.", donnees: [`Échantillon n° ${g}`], saisie: "etat", etat: { depart: { ...vide(g), points: mesuresDe(s), trace: true, pas: I.tangentes, niveau: "autonome" }, cible: (e) => e.graine === g && valideTg(s.d, e), solution: bonneConstruction(s.d, "autonome") }, indices: ["Un contact dans chaque coude, de part et d'autre du saut.", "Des pentes égales, puis une médiane à mi-distance."], correction: `Les contacts encadrent ${fr(s.VE, 1)} mL, les tangentes sont parallèles et la médiane est à mi-distance.` };
    } },
    { id: "d18-4", niveau: "application", tirer: (r) => {
      let g = entier(r, 100, 900);
      while (!scenario(g).faible) g++;
      const s = scenario(g);
      return { id: "d18-4", niveau: "application", titre: "Estimer un pKa", consigne: "Détermine le pKa du couple présent dans cet échantillon.", donnees: [`Échantillon n° ${g}`, `Volume équivalent déjà déterminé : ${fr(s.VE)} mL`], saisie: "nombre", nombre: { attendu: s.pKa as number, tolAbs: 0.2 }, etat: { depart: { ...vide(g), points: mesuresDe(s), trace: true, type: TYPE_DE[s.config], pas: I.demi }, cible: () => false }, indices: ["Quel volume correspond à des quantités égales des deux formes ?", "Place M à la moitié de Ve et lis le pH."], correction: `À $V_e/2=${fr(s.VE / 2)}$ mL, $\\mathrm{pH}\\approx\\mathrm{p}K_a\\approx ${fr(s.pKa as number, 1)}$.` };
    } },
    { id: "d18-5", niveau: "raisonnement", tirer: (r) => {
      const g = entier(r, 100, 999);
      const s = scenario(g);
      return { id: "d18-5", niveau: "raisonnement", titre: "La concentration inconnue", consigne: "À partir de la construction, détermine la concentration de l'échantillon, en mol/L.", donnees: [`Échantillon n° ${g} : prise d'essai ${s.v0} mL`, `Titrant : ${sciT(s.ct)} mol/L`], saisie: "nombre", nombre: { attendu: s.c, tolRel: 0.04, unite: "mol/L" }, etat: { depart: { ...vide(g), ...bonneConstruction(s.d, "autonome"), points: mesuresDe(s), trace: true, pas: I.tangentes }, cible: () => false }, indices: ["Lis d'abord Ve au point E.", "À l'équivalence, les quantités de titrant et d'espèce dosée sont égales."], correction: `$V_e\\approx ${fr(s.VE, 1)}$ mL et $C=\\dfrac{C' V_e}{V}$, soit ${sciT(s.c)} mol/L.` };
    } },
    { id: "d18-6", niveau: "raisonnement", tirer: (r) => {
      const g = entier(r, 100, 999);
      const s = scenario(g);
      const bons = convenables(s.d);
      return { id: "d18-6", niveau: "raisonnement", titre: "L'indicateur de cet échantillon", consigne: "Choisis un indicateur qui convient à ce dosage, d'après la courbe.", donnees: [`Échantillon n° ${g}`], saisie: "etat", etat: { depart: { ...vide(g), points: mesuresDe(s), trace: true, pas: I.indic }, cible: (e) => e.graine === g && e.indic !== "" && bons.includes(e.indic), solution: { indic: bons[0] } }, indices: ["Repère l'intervalle de pH parcouru pendant le saut.", "La zone de virage doit se trouver dans cet intervalle."], correction: `Conviennent : ${bons.map((x) => indicateur(x).nom).join(", ")}.` };
    } },
  ],
};
export default def;
