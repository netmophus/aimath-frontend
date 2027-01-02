"use client";

/** Expérience 11 — Construire sa courbe pH = f(V) point par point. */
import { CONFIGS, SYSTEMES, dosage, fr, jugerPoint, jugerPoints, pH, volumeEquivalent, type Configuration } from "@/lib/reactionAcideBase/labo";
import { courbe } from "@/lib/reactionAcideBase/moteur";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Btn, Carte, ChampNombre, CurseurNombre, Graphe, Grille, Selecteur } from "../commun";
import { CAPACITE, PhMetre, TableReleves, ajouterReleve, arrondi, conc, donnees, dos, melanger, memes, mesure, mL, pres, tirage, type Reglage, type Releve } from "./aide07-12";

interface E extends Reglage {
  config: Configuration;
  v: number;
  mesures: Releve[];
  points: Releve[];
  vMax: number;
  sv: string;
  sp: string;
  /** Rang du point en cours de modification (−1 : aucun). */
  sel: number;
  trait: boolean;
  termine: boolean;
}
const BASE = { c: 0.008, v0: 20, ct: 0.01 };
const DEFAUT: E = { ...BASE, config: "fort-fort", v: 0, mesures: [], points: [], vMax: 50, sv: "", sp: "", sel: -1, trait: false, termine: false };
const VMAX = CAPACITE;
const dosE = (e: E) => dos(e.config, e);
const FRACTIONS = [0, 0.2, 0.4, 0.6, 0.8, 0.95, 0.98, 1, 1.02, 1.05, 1.2, 1.35];
/** Points exacts couvrant les trois zones (pH au dixième, comme sur le graphe). */
const pointsJustes = (config: Configuration, r: Reglage): Releve[] => {
  const d = dos(config, r);
  return FRACTIONS.map((f) => {
    const v = arrondi(Math.min(CAPACITE, f * volumeEquivalent(d)));
    return { v, pH: arrondi(pH(d, v), 1) };
  });
};
const complet = (e: E) => e.termine && jugerPoints(dosE(e), e.points).valide;

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const d = dosE(e);
  const montrerRef = e.termine && mode !== "defis" && (mode === "explorer" || mode === "comprendre" || jugerPoints(d, e.points).valide);
  const reference = montrerRef ? courbe(dosage(e.config, e.c, e.v0, e.ct), e.vMax, e.vMax / 300) : null;
  const tries = [...e.points].sort((a, b) => a.v - b.v);
  const lv = lireNombre(e.sv, { min: 0, max: 50, nom: "Le volume" });
  const lp = lireNombre(e.sp, { min: 0, max: 14, nom: "Le pH" });
  const poser = (p: Releve) => {
    const points = e.sel >= 0 ? e.points.map((q, k) => (k === e.sel ? p : q)) : [...e.points, p];
    set({ points, sel: -1, sv: "", sp: "", termine: false });
  };
  const bouger = (delta: number) => set({ v: Math.min(VMAX, Math.max(0, arrondi(e.v + delta))) });
  const bilan = e.termine && mode !== "defis" ? jugerPoints(d, e.points) : null;
  return (
    <Grille>
      <Carte titre="1. Mesurer">
        <Selecteur etiquette="Dosage" valeur={e.config} disabled={!interactif || mode === "defis"} options={CONFIGS.map((id) => ({ id, libelle: SYSTEMES[id].nom }))} onChange={(config) => set({ config, v: 0, mesures: [], points: [], sel: -1, termine: false })} />
        <p className="m-0">Titré : {mL(e.v0, 0)} à {conc(e.c)} ; titrant : {conc(e.ct)}.</p>
        <CurseurNombre etiquette="Volume versé" valeur={e.v} min={0} max={VMAX} pas={0.1} decimales={2} unite="mL" onChange={(v) => set({ v })} disabled={!interactif} />
        {interactif && (
          <div className="flex flex-wrap gap-2">
            {[-1, -0.1, 0.1, 1].map((x) => <Btn key={x} onClick={() => bouger(x)}>{`${x > 0 ? "+" : "−"} ${fr(Math.abs(x), 1)} mL`}</Btn>)}
          </div>
        )}
        <PhMetre valeur={pH(d, e.v)} />
        {interactif && <div><Btn plein onClick={() => set({ mesures: ajouterReleve(e.mesures, mesure(d, e.v)) })}>Relever la mesure</Btn></div>}
        <TableReleves releves={e.mesures} />
      </Carte>
      <Carte titre="2. Placer les points et tracer">
        <Selecteur etiquette="Volume maximal de l'axe (échelle)" valeur={String(e.vMax)} disabled={!interactif} options={[15, 20, 25, 30, 40, 50].map((v) => ({ id: String(v), libelle: `${v} mL` }))} onChange={(v) => set({ vMax: Number(v) })} />
        <Graphe vMax={e.vMax} description={`Ton graphe : ${e.points.length} points placés${e.trait ? ", reliés" : ""}${reference ? ", courbe de référence en tirets" : ""}`}
          courbes={[...(e.trait && tries.length > 1 ? [{ pts: tries }] : []), ...(reference ? [{ pts: reference, couleur: "#0F766E", tirets: "5 4", nom: "référence" }] : [])]}
          points={e.points.map((p, k) => ({ ...p, couleur: k === e.sel ? "#B45309" : "#2563EB", vide: k === e.sel }))}
          onPointer={interactif ? (p) => poser(p) : undefined} />
        {e.points.some((p) => p.v > e.vMax) && <p className="m-0 font-semibold">Des points sortent du graphe : agrandis l&apos;échelle.</p>}
        {interactif && (
          <>
            <p className="m-0">Touche le graphe, ou écris les coordonnées d&apos;une de tes mesures.</p>
            <ChampNombre etiquette="Volume du point (mL)" valeur={e.sv} onChange={(sv) => set({ sv })} unite="mL" invite="Ex. 7,5" />
            <ChampNombre etiquette="pH du point" valeur={e.sp} onChange={(sp) => set({ sp })} invite="Ex. 3,4" />
            <div className="flex flex-wrap gap-2">
              <Btn plein disabled={!lv.ok || !lp.ok} onClick={() => { if (lv.ok && lp.ok) poser({ v: lv.valeur, pH: lp.valeur }); }}>{e.sel >= 0 ? "Remplacer le point" : "Placer le point"}</Btn>
              <Btn pressed={e.trait} onClick={() => set({ trait: !e.trait })} disabled={e.points.length < 2}>{e.trait ? "Effacer le tracé" : "Tracer ma courbe"}</Btn>
              <Btn onClick={() => set({ termine: true, trait: true })} disabled={e.points.length < 2 || e.termine}>Terminer ma construction</Btn>
            </div>
          </>
        )}
        {e.points.length > 0 && (
          <ul aria-label="Points placés" className="!m-0 max-h-60 !list-none overflow-y-auto !p-0">
            {e.points.map((p, k) => (
              <li key={k} className="!mb-1 flex flex-wrap items-center gap-2">
                <span className="min-w-0 flex-1">({fr(p.v)} mL ; {fr(p.pH, 1)}){bilan ? (jugerPoint(d, p) ? " : juste" : " : à revoir") : ""}</span>
                {interactif && <Btn onClick={() => set({ sel: k, sv: fr(p.v), sp: fr(p.pH) })} label={`Modifier le point ${k + 1}`}>Modifier</Btn>}
                {interactif && <Btn onClick={() => set({ points: e.points.filter((_, i) => i !== k), sel: -1, termine: false })} label={`Supprimer le point ${k + 1}`}>Supprimer</Btn>}
              </li>
            ))}
          </ul>
        )}
        {e.termine && mode === "defis" && <p role="status" className="m-0 font-semibold">Construction terminée : utilise le bouton Vérifier.</p>}
        {bilan && (
          <p role="status" className="m-0 font-semibold">
            {bilan.valide ? "Construction réussie : compare avec la référence en tirets." : `Pas encore. Points justes et distincts : avant le saut ${bilan.zones[0]} (il en faut 3), autour du saut ${bilan.zones[1]} (3), après ${bilan.zones[2]} (2). Au moins 10 points au total, tous justes.`}
          </p>
        )}
      </Carte>
    </Grille>
  );
}

const FF = pointsJustes("fort-fort", BASE);
const FA = pointsJustes("faible-forte", BASE);
const ici = (e: E, config: Configuration) => e.config === config && memes(e, BASE);

const def: ExperienceRab<E> = {
  num: 11,
  titre: "Construire sa courbe",
  resume: "Mesure le pH, choisis l'échelle, place tes points et trace la courbe.",
  objectifs: [3],
  hypotheses: ["Température de 25 °C, solutions diluées.", "Les mesures sont simulées par le modèle : le pH-mètre ne dérive pas.", "Un point est accepté à 0,3 unité de pH près (ou 0,2 mL près dans le saut)."],
  defaut: DEFAUT,
  Atelier,
  etapes: [
    { question: "Que faut-il mesurer ?", explication: "Pour chaque volume versé V, on lit le pH au pH-mètre. On note les deux valeurs dans un tableau.", conclusion: "Une mesure est un couple (V ; pH).", etat: { mesures: [0, 5, 10].map((v) => mesure(dos("fort-fort", BASE), v)), v: 10 } },
    { question: "Quelle échelle choisir ?", explication: "Le pH va de 0 à 14. L'axe des volumes doit contenir toutes les mesures, sans laisser la moitié du graphe vide.", conclusion: "Une bonne échelle rend le saut lisible.", etat: { vMax: 25, points: FF.slice(0, 5) } },
    { question: "Où rapprocher les mesures ?", explication: "Quand le pH change vite, on ajoute de petits volumes, jusqu'à la goutte. Ailleurs, des ajouts plus grands suffisent.", conclusion: "Les mesures sont serrées dans le saut.", etat: { vMax: 25, points: FF.slice(0, 10) } },
    { question: "Comment tracer la courbe ?", explication: "On place chaque point avec soin, puis on trace une courbe régulière. Ici l'outil relie les points par des segments : sur papier, dessine une courbe lisse.", conclusion: "La courbe passe par les points sans zigzag.", etat: { vMax: 25, points: FF, trait: true } },
    { question: "Comment savoir si la courbe est bonne ?", explication: "Il faut des points avant le saut, autour du saut et après. Un point isolé qui s'écarte est à mesurer de nouveau.", conclusion: "Mesurer, choisir l'échelle, placer, tracer, contrôler.", etat: { vMax: 25, points: FF, trait: true, termine: true } },
  ],
  guidees: [
    { id: "g11-1", titre: "Faire un tableau de mesures", situation: `Dosage de HCl (${mL(20, 0)}, ${conc(0.008)}) par NaOH à ${conc(0.01)}.`, hypothese: "À quels volumes vas-tu mesurer en priorité ?", prediction: { question: "Entre 0 et 5 mL, le pH :", choix: ["varie peu", "fait le saut", "diminue fortement"], bonne: 0 }, depart: { ...DEFAUT }, manipulation: "Relève au moins les mesures à 0, 5, 10, 16 et 20 mL.", manipulee: (e) => ici(e, "fort-fort") && [0, 5, 10, 16, 20].every((v) => e.mesures.some((p) => pres(p.v, v))), solution: { v: 20, mesures: [0, 5, 10, 16, 20].map((v) => mesure(dos("fort-fort", BASE), v)) }, observation: (e) => `Tableau : ${e.mesures.map((p) => `(${fr(p.v, 1)} ; ${fr(p.pH)})`).join(" ")}.`, exploitation: { question: "Le saut de pH se trouve :", choix: ["avant 5 mL", "autour de 16 mL", "après 20 mL"], bonne: 1, explication: "C'est là que le pH passe d'un milieu acide à un milieu basique." }, conclusion: "Un tableau bien choisi montre déjà où est le saut." },
    { id: "g11-2", titre: "Choisir l'échelle et placer", situation: "Tu as trois mesures à reporter : à 0, 8 et 20 mL.", hypothese: "Quelle valeur maximale choisis-tu pour l'axe des volumes ?", prediction: { question: "Avec un axe jusqu'à 50 mL pour des mesures jusqu'à 22 mL :", choix: ["le saut est mieux lu", "plus de la moitié de l'axe est inutile", "le pH change"], bonne: 1 }, depart: { ...DEFAUT }, manipulation: "Choisis l'axe jusqu'à 25 mL, mesure puis place les points à 0, 8 et 20 mL.", manipulee: (e) => ici(e, "fort-fort") && e.vMax === 25 && [0, 8, 20].every((v) => e.points.some((p) => pres(p.v, v, 0.2) && jugerPoint(dosE(e), p))), solution: { vMax: 25, points: [0, 8, 20].map((v) => mesure(dos("fort-fort", BASE), v)) }, observation: (e) => `Points placés : ${e.points.map((p) => `(${fr(p.v, 1)} ; ${fr(p.pH, 1)})`).join(" ")}. Ils occupent bien la largeur du graphe.`, exploitation: { question: "En abscisse, on porte :", choix: ["le volume versé V", "le pH", "le temps"], bonne: 0, explication: "On trace pH = f(V) : V en abscisse, pH en ordonnée." }, conclusion: "Les axes et l'échelle se choisissent avant de placer les points." },
    { id: "g11-3", titre: "La courbe de l'acide fort", situation: "Construis la courbe complète du dosage de HCl par NaOH.", hypothese: "Comment répartiras-tu tes points ?", prediction: { question: "Où faut-il le plus de points rapprochés ?", choix: ["au début", "autour du saut", "à la fin"], bonne: 1 }, depart: { ...DEFAUT }, manipulation: "Mesure, place au moins 10 points justes (3 avant le saut, 3 autour, 2 après), puis termine.", manipulee: (e) => ici(e, "fort-fort") && complet(e), solution: { vMax: 25, points: FF, trait: true, termine: true }, observation: (e) => `Ta courbe compte ${e.points.length} points. Le premier pH est ${fr(e.points.reduce((a, b) => (b.v < a.v ? b : a)).pH, 1)} et le dernier ${fr(e.points.reduce((a, b) => (b.v > a.v ? b : a)).pH, 1)}.`, exploitation: { question: "La courbe obtenue :", choix: ["descend avec un saut", "est une droite", "monte avec un saut"], bonne: 2, explication: "Le pH augmente car on verse une base dans un acide." }, conclusion: "Tu sais construire une courbe de dosage." },
    { id: "g11-4", titre: "La courbe de l'acide faible", situation: "Mêmes concentrations, mais l'acide est maintenant l'acide éthanoïque.", hypothese: "Qu'est-ce qui va changer sur la courbe ?", prediction: { question: "Le début de la courbe sera :", choix: ["plus haut en pH", "plus bas en pH", "identique"], bonne: 0 }, depart: { ...DEFAUT, config: "faible-forte" }, manipulation: "Construis la courbe complète et termine.", manipulee: (e) => ici(e, "faible-forte") && complet(e), solution: { vMax: 25, points: FA, trait: true, termine: true }, observation: (e) => `Ton premier point a un pH de ${fr(e.points.reduce((a, b) => (b.v < a.v ? b : a)).pH, 1)}, contre ${fr(pH(dos("fort-fort", BASE), 0), 1)} pour l'acide chlorhydrique.`, exploitation: { question: "Le saut de cette courbe est :", choix: ["plus petit et en milieu basique", "plus grand et en milieu acide", "absent"], bonne: 0, explication: "La base conjuguée formée rend le milieu basique, et le palier de départ est plus haut." }, conclusion: "La méthode de construction reste la même pour tous les dosages." },
  ],
  defis: [
    { id: "d11-1", niveau: "decouverte", tirer: (r) => {
      const x = tirage(r);
      const config = choisir(r, CONFIGS);
      const d = dos(config, x);
      const v = Math.max(1, Math.round(volumeEquivalent(d) * choisir(r, [0.25, 0.4, 0.5, 0.65])));
      return { id: "d11-1", niveau: "decouverte", titre: "Placer un point", consigne: `Mesure le pH à ${mL(v, 0)} et place ce point sur le graphe.`, donnees: [...donnees(x), `Dosage : ${SYSTEMES[config].nom}.`], saisie: "etat", etat: { depart: { ...x, config, vMax: 25 }, solution: { points: [mesure(d, v)] }, cible: (e) => e.config === config && memes(e, x) && e.points.length === 1 && pres(e.points[0].v, v, 0.2) && jugerPoint(d, e.points[0]) }, indices: ["Règle d'abord le volume versé et lis le pH-mètre.", "Écris le volume et le pH dans les deux champs, puis place le point. Garde un seul point."], correction: `Le point a pour coordonnées (${fr(v, 0)} mL ; ${fr(pH(d, v), 1)}).` };
    } },
    { id: "d11-2", niveau: "decouverte", tirer: (r) => {
      const x = tirage(r);
      const dernier = choisir(r, [12, 14, 17, 19, 22, 24]);
      const bon = [15, 20, 25].find((a) => a >= dernier) ?? 25;
      return { id: "d11-2", niveau: "decouverte", titre: "Choisir l'échelle", consigne: "Choisis l'axe des volumes le mieux adapté : il contient toutes les mesures en perdant le moins de place.", donnees: [`Dernière mesure : ${dernier} mL.`], saisie: "etat", etat: { depart: { ...x, vMax: 50 }, solution: { vMax: bon }, cible: (e) => e.vMax === bon }, indices: ["Aucune mesure ne doit sortir du graphe.", "Parmi les axes assez grands, prends le plus petit."], correction: `Le plus petit axe proposé qui contient ${dernier} mL s'arrête à ${bon} mL.` };
    } },
    { id: "d11-3", niveau: "application", tirer: (r) => {
      const x = tirage(r);
      const config = choisir(r, CONFIGS);
      return { id: "d11-3", niveau: "application", titre: "Construire toute la courbe", consigne: "Construis la courbe de ce dosage : au moins 10 points justes, bien répartis, puis termine.", donnees: [...donnees(x), `Dosage : ${SYSTEMES[config].nom}.`], saisie: "etat", etat: { depart: { ...x, config }, solution: { vMax: 30, points: pointsJustes(config, x), trait: true, termine: true }, cible: (e) => e.config === config && memes(e, x) && complet(e) }, indices: ["Fais d'abord des mesures espacées pour trouver le saut.", "Puis resserre : il faut 3 points avant le saut, 3 autour et 2 après."], correction: `Le saut est autour de ${mL(volumeEquivalent(dos(config, x)), 1)}. Il faut des points justes avant, près de ce volume et après.` };
    } },
    { id: "d11-4", niveau: "application", tirer: (r) => {
      const x = tirage(r);
      const config = choisir(r, CONFIGS);
      const d = dos(config, x);
      const v = Math.min(CAPACITE, Math.round(volumeEquivalent(d) * choisir(r, [1.3, 1.4, 1.5]) * 2) / 2);
      return { id: "d11-4", niveau: "application", titre: "Une mesure après le saut", consigne: `Quel pH notes-tu dans ton tableau pour V = ${mL(v)} (à 0,1 près) ?`, donnees: [...donnees(x), `Dosage : ${SYSTEMES[config].nom}.`], saisie: "nombre", nombre: { attendu: arrondi(pH(d, v)), tolAbs: 0.1 }, etat: { cible: () => false, depart: { ...x, config } }, indices: ["Amène le volume versé à la valeur demandée.", "Lis ensuite le pH-mètre."], correction: `Le pH-mètre affiche ${fr(pH(d, v))}.` };
    } },
    { id: "d11-5", niveau: "raisonnement", tirer: (r) => {
      const x = tirage(r);
      const config = choisir(r, CONFIGS);
      const d = dos(config, x);
      const ve = volumeEquivalent(d);
      const vs = [0.2, 0.4, 0.6, 1.2].map((f) => arrondi(f * ve, 1));
      const faux = choisir(r, [0, 1, 2, 3]);
      const ecrire = (v: number, k: number) => `(${fr(v, 1)} mL ; ${fr(pH(d, v) + (k === faux ? (config === "faible-fort" ? -2.5 : 2.5) * (k === 3 ? -1 : 1) : 0), 1)})`;
      return { id: "d11-5", niveau: "raisonnement", titre: "Trouver le point aberrant", consigne: "Un de ces points a été mal noté. Lequel ? Tu peux le vérifier au pH-mètre.", donnees: [...donnees(x), `Dosage : ${SYSTEMES[config].nom}.`], saisie: "choix", choix: { options: vs.map(ecrire), bonne: faux }, etat: { cible: () => false, depart: { ...x, config } }, indices: ["Vérifie chaque point au pH-mètre.", "Amène le volume versé à la valeur de chaque point et compare les deux pH."], correction: `Le point noté à ${mL(vs[faux])} est faux : le pH-mètre y affiche ${fr(pH(d, vs[faux]), 1)}.` };
    } },
    { id: "d11-6", niveau: "raisonnement", tirer: (r) => {
      const x = tirage(r);
      const config = choisir(r, CONFIGS);
      const ve = volumeEquivalent(dos(config, x));
      const a = Math.round(ve);
      const juste = `${a - 2} ; ${a - 1} ; ${a - 0.5} ; ${a} ; ${a + 0.5} ; ${a + 1}`.replaceAll(".", ",");
      return { id: "d11-6", niveau: "raisonnement", titre: "Organiser ses mesures", consigne: "Le saut est annoncé près du volume indiqué. Quelle série (en mL) permet de bien le tracer ?", donnees: [`Saut attendu vers ${mL(a, 0)}.`, `Dosage : ${SYSTEMES[config].nom}.`], saisie: "choix", choix: melanger(r, juste, ["0 ; 0,5 ; 1 ; 1,5 ; 2 ; 2,5", `${a - 4} ; ${a + 2} ; ${a + 5}`, `${a + 2} ; ${a + 3} ; ${a + 4} ; ${a + 5}`]), indices: ["Dans le saut, le pH change très vite.", "Il faut des mesures serrées des deux côtés du volume annoncé."], correction: `La série ${juste} encadre le saut avec des pas de 0,5 mL autour de ${a} mL.` };
    } },
  ],
};
export default def;
