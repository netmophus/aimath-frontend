"use client";

/** Expérience 15 — La méthode des tangentes. */
import { CONFIGS, SYSTEMES, dosage, fr, sciT, volumeEquivalent, type Configuration, type Dosage } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Carte, ChampNombre, Selecteur } from "../commun";
import { TG0, Tangentes, bonneConstruction, melanger, resultat, valideTg, type EtatTg } from "./aide13-18";

interface E extends EtatTg { config: Configuration; c: number; v0: number; ct: number; lectureVe: string; lecturePH: string }
const OPTIONS = CONFIGS.map((c) => ({ id: c, libelle: SYSTEMES[c].nom }));
const BASE: E = { ...TG0, config: "fort-fort", c: 0.01, v0: 20, ct: 0.01, lectureVe: "", lecturePH: "" };
const dos = (e: Pick<E, "config" | "c" | "v0" | "ct">): Dosage => dosage(e.config, e.c, e.v0, e.ct);
const lu = (t: string) => { const l = lireNombre(t); return l.ok ? l.valeur : null; };

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const d = dos(e);
  const r = resultat(d, e);
  const inter = e.mediane ? r.intersection : null;
  const ve = lu(e.lectureVe);
  const ph = lu(e.lecturePH);
  const verdictLecture = mode !== "defis" && e.controle >= r.controles.length && inter;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {mode !== "defis" && (
        <Selecteur etiquette="Courbe à étudier" valeur={e.config} options={OPTIONS} onChange={(config) => set({ ...TG0, niveau: e.niveau, config, lectureVe: "", lecturePH: "" })} disabled={!interactif} />
      )}
      <Tangentes d={d} e={e} set={set} interactif={interactif} mode={mode} />
      {interactif && mode !== "defis" && (
        <Carte titre="Ta lecture graphique">
          <p className="m-0">Avec les loupes, lis les coordonnées du point E.</p>
          <ChampNombre etiquette="Volume équivalent Ve lu" unite="mL" valeur={e.lectureVe} onChange={(lectureVe) => set({ lectureVe })} />
          <ChampNombre etiquette="pH à l'équivalence lu" valeur={e.lecturePH} onChange={(lecturePH) => set({ lecturePH })} />
          {verdictLecture && (ve !== null || ph !== null) && (
            <p className="m-0 font-semibold text-[#102A66]" aria-live="polite">
              {ve !== null && (Math.abs(ve - inter.v) <= 0.3 ? "Ta lecture de Ve correspond à ton point E. " : "Relis la graduation : ta valeur de Ve ne correspond pas au point E. ")}
              {ph !== null && (Math.abs(ph - inter.pH) <= 0.3 ? "Ta lecture du pH correspond à ton point E." : "Relis le pH du point E.")}
            </p>
          )}
        </Carte>
      )}
    </div>
  );
}

const situation = (e: E, config: Configuration) => e.config === config && e.c === 0.01 && e.v0 === 20 && e.ct === 0.01;
const construite = (e: E, config: Configuration, niveau: E["niveau"]) => situation(e, config) && e.niveau === niveau && e.controle > 0 && valideTg(dos(e), e);
const solutionDe = (config: Configuration, niveau: E["niveau"]): Partial<E> => ({ ...bonneConstruction(dosage(config, 0.01, 20, 0.01), niveau), controle: 1 });
const obs = (e: E) => {
  const r = resultat(dos(e), e);
  return r.intersection ? `Ta droite médiane coupe la courbe au point E : V = ${fr(r.intersection.v)} mL, pH = ${fr(r.intersection.pH)}.` : "Ta droite médiane ne donne pas d'intersection.";
};

/** Courbe tirée pour un défi. */
function tirage(r: () => number) {
  const config = choisir(r, CONFIGS);
  const c = choisir(r, [0.01, 0.012, 0.014, 0.016]);
  const v0 = choisir(r, [10, 20]);
  const ct = choisir(r, [0.01, 0.0125]);
  const d = dosage(config, c, v0, ct);
  const depart: Partial<E> = { ...TG0, niveau: "autonome", config, c, v0, ct, lectureVe: "", lecturePH: "" };
  const meme = (e: E) => e.config === config && e.c === c && e.v0 === v0 && e.ct === ct;
  return { config, c, v0, ct, d, VE: volumeEquivalent(d), depart, meme, donnees: [`Dosage : ${SYSTEMES[config].nom}`, `Essai n° ${100 + Math.floor(r() * 900)}`] };
}
const solDefi = (d: Dosage): Partial<E> => ({ ...bonneConstruction(d, "autonome") });

const def: ExperienceRab<E> = {
  num: 15,
  titre: "La méthode des tangentes",
  resume: "Trace toi-même les deux tangentes parallèles et la droite médiane, puis lis le point d'équivalence.",
  objectifs: [3, 4, 6],
  hypotheses: [
    "Courbes calculées par le modèle à 25 °C ; la méthode des tangentes est une méthode graphique approchée.",
    "Niveau assisté : les pentes sont celles des tangentes réelles. Niveau autonome : tu règles tout.",
    "Les tolérances de contrôle imitent un tracé soigné à la main.",
  ],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Où se trouve l'équivalence sur la courbe ?", explication: "Dans le saut de pH. Mais à l'œil, on ne voit pas précisément à quel volume.", conclusion: "Il faut une construction géométrique.", etat: { ...BASE } },
    { question: "Où tracer la première tangente ?", explication: "Dans le coude situé avant le saut : la courbe commence à monter vite. La droite touche la courbe au point C1 et suit sa direction.", conclusion: "Une tangente a la même pente que la courbe au point de contact.", etat: { ...solutionDe("fort-fort", "assiste"), v2: 4, mediane: false, controle: 0 } },
    { question: "Et la seconde ?", explication: "Dans le coude situé après le saut, à l'endroit où la courbe a la même pente. Les deux tangentes sont alors parallèles.", conclusion: "Un contact de chaque côté, et deux droites parallèles.", etat: { ...solutionDe("fort-fort", "assiste"), mediane: false, controle: 0 } },
    { question: "Comment placer la troisième droite ?", explication: "On trace des segments qui joignent les deux tangentes, on marque leurs milieux, puis on trace la droite passant par ces milieux : elle est parallèle et équidistante.", conclusion: "La droite médiane coupe la courbe au point d'équivalence E.", etat: { ...solutionDe("fort-fort", "assiste"), controle: 0 } },
    { question: "Que lit-on au point E ?", explication: "On projette E sur les deux axes : l'abscisse donne $V_e$, l'ordonnée le pH à l'équivalence. Ce pH dépend du type de dosage.", relation: "$C\\,V = C'\\,V_e$", conclusion: "Synthèse : deux tangentes parallèles dans les coudes, la parallèle équidistante, son intersection avec la courbe, puis les projections.", etat: { ...solutionDe("faible-forte", "assiste"), config: "faible-forte", controle: 0 } },
  ],
  guidees: [
    { id: "g15-1", titre: "Première construction (assistée)", situation: "Courbe du dosage de 20 mL d'acide chlorhydrique à 1,0·10⁻² mol/L par la soude de même concentration.", hypothese: "Où placerais-tu les deux points de contact ?", prediction: { question: "Les deux points de contact doivent être :", choix: ["tous les deux avant le saut", "de part et d'autre du saut, dans les coudes", "au milieu de la partie verticale"], bonne: 1 }, depart: { ...BASE }, manipulation: "En niveau assisté, place v1 et v2, trace la médiane et contrôle ta construction.", manipulee: (e) => construite(e, "fort-fort", "assiste"), solution: solutionDe("fort-fort", "assiste"), observation: obs, exploitation: { question: "L'abscisse du point E représente :", choix: ["le volume équivalent", "le volume initial d'acide", "la concentration de la soude"], bonne: 0, explication: "E est le point d'équivalence : son abscisse est Ve." }, conclusion: "Les tangentes parallèles et la médiane permettent de lire Ve." },
    { id: "g15-2", titre: "Avec un acide faible", situation: "Courbe du dosage de 20 mL d'acide éthanoïque à 1,0·10⁻² mol/L par la soude de même concentration.", hypothese: "La méthode des tangentes change-t-elle pour un acide faible ?", prediction: { question: "Au point E de ce dosage, le pH sera :", choix: ["inférieur à 7", "égal à 7", "supérieur à 7"], bonne: 2 }, depart: { ...BASE, config: "faible-forte" }, manipulation: "Construis les tangentes en niveau assisté, puis contrôle.", manipulee: (e) => construite(e, "faible-forte", "assiste"), solution: solutionDe("faible-forte", "assiste"), observation: obs, exploitation: { question: "Ce pH à l'équivalence s'explique par :", choix: ["un excès de soude", "la présence de l'ion éthanoate, une base faible", "l'évaporation de l'acide"], bonne: 1, explication: "À l'équivalence, la solution contient l'ion éthanoate, qui est basique." }, conclusion: "La construction est la même ; le pH lu dépend des espèces présentes." },
    { id: "g15-3", titre: "Courbe descendante (autonome)", situation: "Courbe du dosage de 20 mL d'ammoniac à 1,0·10⁻² mol/L par l'acide chlorhydrique de même concentration.", hypothese: "Quel sera le signe de la pente des tangentes ?", prediction: { question: "Les pentes des tangentes sont :", choix: ["négatives", "positives", "nulles"], bonne: 0 }, depart: { ...BASE, config: "faible-fort", niveau: "autonome" }, manipulation: "En niveau autonome, règle contacts et pentes, trace la médiane à mi-distance puis contrôle.", manipulee: (e) => construite(e, "faible-fort", "autonome"), solution: solutionDe("faible-fort", "autonome"), observation: obs, exploitation: { question: "À l'équivalence de ce dosage, le milieu est :", choix: ["basique", "acide", "neutre"], bonne: 1, explication: "La solution contient alors l'ion ammonium, un acide faible." }, conclusion: "La méthode s'applique aussi à une courbe décroissante." },
    { id: "g15-4", titre: "Une médiane mal placée", situation: "Courbe du dosage acide chlorhydrique / soude (20 mL, 1,0·10⁻² mol/L). Tu vas placer volontairement la médiane au mauvais endroit.", hypothese: "Que se passe-t-il si la troisième droite n'est pas à égale distance ?", prediction: { question: "Avec une médiane plus près de la deuxième tangente, la construction :", choix: ["reste correcte", "n'est plus valable : la droite n'est plus équidistante", "devient plus précise"], bonne: 1 }, depart: { ...BASE, niveau: "autonome" }, manipulation: "En niveau autonome, place correctement les deux tangentes, mets la médiane à la position 0,80 puis contrôle.", manipulee: (e) => situation(e, "fort-fort") && e.niveau === "autonome" && e.mediane && e.controle > 0 && Math.abs(e.f - 0.8) < 0.03 && resultat(dos(e), e).controles.every((x) => x.ok || x.id === "mediane" || x.id === "intersection"), solution: { ...solutionDe("fort-fort", "autonome"), f: 0.8 }, observation: (e) => `${obs(e)} Le contrôle de la médiane est signalé « À revoir ».`, exploitation: { question: "La droite médiane correcte :", choix: ["passe par les milieux des segments joignant les deux tangentes", "passe par l'origine", "est perpendiculaire aux tangentes"], bonne: 0, explication: "Parallèle aux deux tangentes et à égale distance de chacune." }, conclusion: "Même si E semble proche, une médiane non équidistante n'est pas une construction valable." },
  ],
  defis: [
    { id: "d15-1", niveau: "decouverte", tirer: (r) => {
      const t = tirage(r);
      return { id: "d15-1", niveau: "decouverte", titre: "Deux tangentes parallèles", consigne: "Place les deux tangentes dans les coudes, de part et d'autre du saut, bien parallèles.", donnees: t.donnees, saisie: "etat", etat: { depart: t.depart, cible: (e) => t.meme(e) && e.m1 !== 0 && e.m2 !== 0 && resultat(t.d, e).controles.filter((x) => x.id !== "mediane" && x.id !== "intersection").every((x) => x.ok), solution: solDefi(t.d) }, indices: ["Commence par repérer la partie presque verticale de la courbe.", "Règle d'abord un contact juste avant le saut, ajuste sa pente, puis cherche après le saut la même direction."], correction: `Contacts de part et d'autre de $V_e\\approx ${fr(t.VE, 1)}$ mL, dans les coudes, avec la même pente.` };
    } },
    { id: "d15-2", niveau: "decouverte", tirer: (r) => {
      const t = tirage(r);
      const etape = choisir(r, [
        { fait: "la première tangente, avant le saut", bon: "La tangente parallèle, après le saut", faux: ["La droite verticale passant par C1", "La droite médiane", "Les projections sur les axes"] },
        { fait: "les deux tangentes parallèles", bon: "La droite parallèle à égale distance des deux", faux: ["La droite qui joint C1 à C2", "La droite horizontale de pH 7", "Les projections sur les axes"] },
        { fait: "la droite médiane et repéré son intersection E avec la courbe", bon: "Les projections de E sur les deux axes", faux: ["Une troisième tangente", "La droite horizontale de pH 7", "La droite qui joint C1 à C2"] },
      ]);
      return { id: "d15-2", niveau: "decouverte", titre: "L'étape suivante", consigne: `Tu viens de tracer ${etape.fait}. Que fais-tu ensuite ?`, donnees: t.donnees, saisie: "choix", choix: melanger(r, etape.bon, etape.faux), indices: ["Récite la construction dans l'ordre.", "Deux tangentes, puis une troisième droite, puis une lecture."], correction: `Après ${etape.fait}, on trace : ${etape.bon.toLowerCase()}.` };
    } },
    { id: "d15-3", niveau: "application", tirer: (r) => {
      const t = tirage(r);
      const bonne = bonneConstruction(t.d, "autonome");
      const v = t.VE;
      return { id: "d15-3", niveau: "application", titre: "Lire le volume équivalent", consigne: "La construction est faite. Lis le volume équivalent, en mL.", donnees: t.donnees, saisie: "nombre", nombre: { attendu: v, tolAbs: 0.3, unite: "mL" }, etat: { depart: { ...t.depart, ...bonne }, cible: () => false }, indices: ["Regarde le point E et sa projection sur l'axe des volumes.", "Lis la loupe de l'axe des volumes, sous le repère."], correction: `E se projette à $V_e\\approx ${fr(v, 1)}$ mL.` };
    } },
    { id: "d15-4", niveau: "application", tirer: (r) => {
      const t = tirage(r);
      return { id: "d15-4", niveau: "application", titre: "La construction complète", consigne: "Réalise toute la construction : deux tangentes parallèles dans les coudes, puis la droite médiane.", donnees: t.donnees, saisie: "etat", etat: { depart: t.depart, cible: (e) => t.meme(e) && valideTg(t.d, e), solution: solDefi(t.d) }, indices: ["Un contact avant le saut, un contact après.", "La troisième droite est à égale distance des deux tangentes : position 0,50."], correction: `Les contacts sont dans les coudes de part et d'autre de ${fr(t.VE, 1)} mL, les pentes sont égales et la médiane est à mi-distance.` };
    } },
    { id: "d15-5", niveau: "raisonnement", tirer: (r) => {
      const t = tirage(r);
      return { id: "d15-5", niveau: "raisonnement", titre: "Du graphe à la concentration", consigne: "Détermine Ve sur la construction, puis calcule la concentration de la solution titrée, en mol/L.", donnees: [`Dosage : ${SYSTEMES[t.config].nom}`, `Volume de solution titrée : ${t.v0} mL`, `Concentration du titrant : ${sciT(t.ct)} mol/L`], saisie: "nombre", nombre: { attendu: t.c, tolRel: 0.04, unite: "mol/L" }, etat: { depart: { ...t.depart, ...bonneConstruction(t.d, "autonome") }, cible: () => false }, indices: ["Lis d'abord Ve au point E.", "À l'équivalence, la quantité de titrant apportée égale la quantité initiale dosée."], correction: `$V_e\\approx ${fr(t.VE, 1)}$ mL, donc $C=\\dfrac{C' V_e}{V}$, soit ${sciT(t.c)} mol/L.` };
    } },
    { id: "d15-6", niveau: "raisonnement", tirer: (r) => {
      const t = tirage(r);
      const bonne = bonneConstruction(t.d, "autonome");
      const k = choisir(r, [0, 1, 2]);
      const defauts = ["Les deux droites partant de C1 et C2 ne sont pas parallèles", "La troisième droite n'est pas à égale distance des deux autres", "Les deux droites sont parallèles, mais elles ne sont pas tangentes à la courbe"];
      const faux = k === 0 ? { m2: bonne.m2 * 0.4 } : k === 1 ? { f: 0.85 } : { m1: bonne.m1 * 0.4, m2: bonne.m1 * 0.4 };
      return { id: "d15-6", niveau: "raisonnement", titre: "Trouver l'erreur", consigne: "Un élève a fait cette construction. Quelle est son erreur ?", donnees: t.donnees, saisie: "choix", choix: melanger(r, defauts[k], [...defauts.filter((_, i) => i !== k), "La construction est correcte"]), etat: { depart: { ...t.depart, ...bonne, ...faux }, cible: () => false }, indices: ["Vérifie la construction point par point : tangence, parallélisme, distance.", "Compare les deux pentes affichées, puis regarde si chaque droite suit la courbe en son point de contact."], correction: `Erreur : ${defauts[k].toLowerCase()}.` };
    } },
  ],
};
export default def;
