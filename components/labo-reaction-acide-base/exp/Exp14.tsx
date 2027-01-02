"use client";

/** Expérience 14 — Choisir l'indicateur coloré d'un dosage. */
import { useMemo } from "react";

import { courbe } from "@/lib/reactionAcideBase/moteur";
import { CONFIGS, INDICATEURS, SYSTEMES, dosage, fr, indicateur, indicateursConvenables, pH, sciT, virage as virageMoteur, volumeEquivalent, type Configuration, type IndicateurId } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, Graphe, Grille, Selecteur } from "../commun";
import { Reglage, arrondi, melanger, memo } from "./aide13-18";

const virage = memo(virageMoteur);
const convenables = memo(indicateursConvenables);

interface E { config: Configuration; c: number; v0: number; ct: number; choisis: IndicateurId[]; precision: number; v: number; controle: boolean }
const NOMS: Record<Configuration, string> = { "fort-fort": "acide fort par base forte", "faible-forte": "acide faible par base forte", "faible-fort": "base faible par acide fort" };
const OPTIONS = CONFIGS.map((c) => ({ id: c, libelle: `${NOMS[c]} (${SYSTEMES[c].nom})` }));
const dos = (e: Pick<E, "config" | "c" | "v0" | "ct">) => dosage(e.config, e.c, e.v0, e.ct);
const trie = (l: string[]) => [...l].sort().join(",");

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const d = dos(e);
  const VE = volumeEquivalent(d);
  const vMax = Math.ceil((1.8 * VE) / 5) * 5;
  const pts = useMemo(() => courbe(dosage(e.config, e.c, e.v0, e.ct), vMax), [e.config, e.c, e.v0, e.ct, vMax]);
  const libre = mode === "explorer" || mode === "comprendre";
  const verdicts = libre || (mode === "guidee" && e.controle);
  const basculer = (id: IndicateurId) => set({ choisis: e.choisis.includes(id) ? e.choisis.filter((x) => x !== id) : [...e.choisis, id], controle: false });
  return (
    <Grille>
      <Carte titre="La courbe et les zones de virage">
        <Graphe vMax={vMax} description="Courbe pH en fonction du volume versé, avec les zones de virage des indicateurs cochés."
          courbes={[{ pts }]}
          bandes={e.choisis.map((id) => { const i = indicateur(id); return { bas: i.bas, haut: i.haut, couleur: i.couleurZone, nom: i.nom }; })}
          verticales={libre ? [{ v: VE, nom: "Ve" }] : [{ v: e.v, couleur: "#BE123C" }]}
          points={[{ v: e.v, pH: pH(d, e.v), couleur: "#BE123C" }]} />
        <Reglage etiquette="Repère de lecture" valeur={e.v} min={0} max={vMax} pas={0.1} unite="mL" onChange={(v) => set({ v })} disabled={!interactif} />
        <p className="m-0 text-center font-bold text-[#102A66]" aria-live="polite">Au repère : V = {fr(e.v, 1)} mL ; pH = {fr(pH(d, e.v))}</p>
      </Carte>
      <Carte titre="Ton choix">
        <Selecteur etiquette="Type de dosage" valeur={e.config} options={OPTIONS} onChange={(config) => set({ config, controle: false })} disabled={!interactif} />
        {mode !== "defis" && (
          <>
            <CurseurNombre etiquette="Concentration de la solution titrée" valeur={arrondi(e.c * 1000, 1)} min={1} max={50} pas={1} unite="mmol/L" onChange={(x) => set({ c: x / 1000, controle: false })} disabled={!interactif} />
            <CurseurNombre etiquette="Concentration du titrant" valeur={arrondi(e.ct * 1000, 1)} min={1} max={50} pas={1} unite="mmol/L" onChange={(x) => set({ ct: x / 1000, controle: false })} disabled={!interactif} />
            <p className="m-0">Volume initial : {e.v0} mL.</p>
          </>
        )}
        <div role="group" aria-label="Indicateurs à superposer" className="flex flex-col gap-2">
          {INDICATEURS.map((i) => (
            <Btn key={i.id} pressed={e.choisis.includes(i.id)} plein={e.choisis.includes(i.id)} disabled={!interactif} onClick={() => basculer(i.id)}>
              {e.choisis.includes(i.id) ? "Coché : " : ""}{i.nom} ({fr(i.bas, 1)} – {fr(i.haut, 1)})
            </Btn>
          ))}
        </div>
        <div role="group" aria-label="Précision demandée sur le volume" className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Précision demandée :</span>
          {[0.1, 0.2].map((p) => (
            <Btn key={p} pressed={e.precision === p} plein={e.precision === p} disabled={!interactif || mode === "defis"} onClick={() => set({ precision: p, controle: false })}>{fr(p, 1)} mL</Btn>
          ))}
        </div>
        {mode === "guidee" && <Btn plein onClick={() => set({ controle: true })} disabled={e.choisis.length === 0}>Contrôler mon choix</Btn>}
        {verdicts && (
          <ul className="!m-0 flex !list-none flex-col gap-1 !p-0" aria-live="polite">
            {e.choisis.map((id) => {
              const z = virage(d, id, e.precision);
              return (
                <li key={id} className={`!mb-0 rounded-lg border px-2 py-1 ${z.convient ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>
                  <strong>{indicateur(id).nom} : {z.convient ? "convient." : "ne convient pas."}</strong>{" "}
                  {decrireVirage(z)}
                  {!z.convient && z.milieu !== null && (Math.abs(z.milieu - VE) < 0.005 * VE ? " L'écart est supérieur à la précision demandée." : ` En t'arrêtant au milieu du virage, tu trouverais une concentration fausse de ${fr((100 * (z.milieu - VE)) / VE, 1)} %.`)}
                </li>
              );
            })}
          </ul>
        )}
        {libre && <p className="m-0">Ve = {fr(VE)} mL. Règle utilisée : l&apos;entrée et le milieu de la zone de virage doivent être à moins de {fr(e.precision, 1)} mL de Ve.</p>}
      </Carte>
    </Grille>
  );
}

const BASE: E = { config: "fort-fort", c: 0.01, v0: 20, ct: 0.01, choisis: [], precision: 0.2, v: 0, controle: false };
const situation = (e: E, config: Configuration, choisis: IndicateurId[], precision = 0.2) =>
  e.config === config && e.c === 0.01 && e.ct === 0.01 && e.v0 === 20 && e.precision === precision && e.controle && trie(e.choisis) === trie(choisis);
const bilan = (e: E) => e.choisis.map((id) => { const z = virage(dos(e), id, e.precision); return `${indicateur(id).nom} (${z.convient ? "convient" : "ne convient pas"}) : ${decrireVirage(z).replace(/\.$/, "")}`; }).join(" ; ");
function decrireVirage(z: ReturnType<typeof virageMoteur>): string {
  if (z.milieu === null) return "Le milieu de la zone de virage n'est pas atteint après le début du dosage : on ne peut pas repérer l'équivalence.";
  if (z.debut === null) return `La solution de départ est déjà dans la zone de virage ; son milieu est atteint dès ${fr(z.milieu)} mL.`;
  return `Le virage commence à ${fr(z.debut)} mL, son milieu est à ${fr(z.milieu)} mL${z.fin === null ? "" : `, il finit à ${fr(z.fin)} mL`}. Écart de repérage : ${fr(z.ecart ?? 0)} mL.`;
}

/** Tirage dont le verdict est net : aucun écart proche de la précision demandée. */
function tirage(r: () => number, configs: Configuration[]) {
  for (let essai = 0; ; essai++) {
    const config = choisir(r, configs);
    const c = surGrille(r, 0.008, 0.026, 0.003);
    const v0 = choisir(r, [10, 15, 20]);
    const ct = choisir(r, [0.01, 0.0125, 0.02]);
    const d = dosage(config, c, v0, ct);
    const VE = volumeEquivalent(d);
    const net = INDICATEURS.every((i) => { const x = virage(d, i.id, 0.2).ecart; return x === null || x <= 0.16 || x >= 0.32; });
    if ((net && VE >= 8 && VE <= 30) || essai > 40) {
      return { d, config, c, v0, ct, VE, e: { config, c, v0, ct, choisis: [] as IndicateurId[], precision: 0.2, v: 0, controle: false }, donnees: [`Dosage : ${SYSTEMES[config].nom} (${NOMS[config]})`, `Solution titrée : ${v0} mL à ${sciT(c)} mol/L`, `Titrant : ${sciT(ct)} mol/L`] };
    }
  }
}
const FAIBLES: Configuration[] = ["faible-forte", "faible-fort"];
/** Indicateurs dont le virage est loin de l'équivalence, par type de dosage faible. */
const MAUVAIS: Record<string, IndicateurId[]> = { "faible-forte": ["helianthine", "rouge"], "faible-fort": ["phenol"] };

const def: ExperienceRab<E> = {
  num: 14,
  titre: "Choisir l'indicateur",
  resume: "Superpose les zones de virage à la courbe de dosage et choisis les indicateurs qui repèrent l'équivalence.",
  objectifs: [4, 5],
  hypotheses: [
    "Solutions diluées à 25 °C ; courbes calculées par le modèle.",
    "Un indicateur convient si l'entrée et le milieu de sa zone de virage sont à moins de la précision demandée du volume équivalent.",
    "Plusieurs indicateurs peuvent convenir pour un même dosage.",
  ],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Que cherche-t-on à repérer ?", explication: "L'équivalence : le titrant apporté est alors exactement en proportion stœchiométrique avec l'espèce dosée.", relation: "$C\\,V = C'\\,V_e$", conclusion: "L'indicateur doit changer de teinte quand on atteint Ve.", etat: { config: "fort-fort", choisis: [] } },
    { question: "Que fait le pH près de l'équivalence ?", explication: "Il varie très vite : c'est le saut de pH. Une goutte de titrant le fait changer de plusieurs unités.", conclusion: "Un indicateur qui vire dans ce saut change de teinte près de Ve.", etat: { config: "fort-fort", choisis: ["bbt"] } },
    { question: "Acide faible et base forte : quel indicateur ?", explication: "Le milieu est basique à l'équivalence et le saut est situé en milieu basique. La zone de la phénolphtaléine s'y trouve ; celle de l'hélianthine non.", conclusion: "La phénolphtaléine convient ici.", etat: { config: "faible-forte", choisis: ["phenol", "helianthine"] } },
    { question: "Base faible et acide fort : quel indicateur ?", explication: "Le milieu est acide à l'équivalence. Le saut est situé en milieu acide.", conclusion: "Le rouge de méthyle convient ; la phénolphtaléine change de teinte bien trop tôt.", etat: { config: "faible-fort", choisis: ["rouge", "phenol"] } },
    { question: "Comment justifier un choix ?", explication: "On compare la zone de virage au saut de pH : le virage doit avoir lieu dans la zone de variation rapide, tout près de Ve.", conclusion: "Synthèse : la zone de virage doit être dans le saut de pH. Le type de dosage et la précision voulue décident.", etat: { config: "fort-fort", choisis: ["rouge", "bbt", "phenol"] } },
  ],
  guidees: [
    { id: "g14-1", titre: "Fort par fort avec le BBT", situation: "On dose 20 mL d'acide chlorhydrique à 1,0·10⁻² mol/L par de la soude de même concentration. Précision : 0,2 mL.", hypothese: "Le bleu de bromothymol peut-il repérer l'équivalence ?", prediction: { question: "Le virage du BBT se produit :", choix: ["bien avant le saut", "dans le saut", "bien après le saut"], bonne: 1 }, depart: { ...BASE }, manipulation: "Coche le bleu de bromothymol (lui seul), puis contrôle ton choix.", manipulee: (e) => situation(e, "fort-fort", ["bbt"]), solution: { choisis: ["bbt"], controle: true }, observation: (e) => `${bilan(e)}.`, exploitation: { question: "Le BBT convient parce que :", choix: ["sa couleur est la plus belle", "sa zone de virage est traversée dans le saut de pH", "il vire avant tout ajout de soude"], bonne: 1, explication: "Toute sa zone de virage est parcourue avec un volume de titrant minuscule, près de Ve." }, conclusion: "Un indicateur convient quand son virage a lieu dans le saut de pH." },
    { id: "g14-2", titre: "Deux indicateurs pour un acide faible", situation: "On dose 20 mL d'acide éthanoïque à 1,0·10⁻² mol/L par de la soude de même concentration. Précision : 0,2 mL.", hypothese: "L'hélianthine et la phénolphtaléine sont-elles aussi bonnes l'une que l'autre ?", prediction: { question: "Pour ce dosage :", choix: ["les deux conviennent", "seule l'hélianthine convient", "seule la phénolphtaléine convient"], bonne: 2 }, depart: { ...BASE, config: "faible-forte" }, manipulation: "Coche l'hélianthine et la phénolphtaléine, puis contrôle.", manipulee: (e) => situation(e, "faible-forte", ["helianthine", "phenol"]), solution: { choisis: ["helianthine", "phenol"], controle: true }, observation: (e) => `${bilan(e)}.`, exploitation: { question: "Avec l'hélianthine, on s'arrêterait :", choix: ["beaucoup trop tôt", "beaucoup trop tard", "exactement à Ve"], bonne: 0, explication: "Son virage a lieu au début du dosage, bien avant Ve : la concentration trouvée serait trop faible." }, conclusion: "Acide faible et base forte : le saut est en milieu basique, la phénolphtaléine convient." },
    { id: "g14-3", titre: "Trouver celui de l'ammoniac", situation: "On dose 20 mL d'ammoniac à 1,0·10⁻² mol/L par de l'acide chlorhydrique de même concentration. Précision : 0,2 mL.", hypothese: "Quel indicateur choisirais-tu ? Pourquoi ?", prediction: { question: "À l'équivalence de ce dosage, le milieu est :", choix: ["acide", "neutre", "basique"], bonne: 0 }, depart: { ...BASE, config: "faible-fort" }, manipulation: "Essaie les indicateurs. Garde coché seulement celui qui convient, puis contrôle.", manipulee: (e) => situation(e, "faible-fort", ["rouge"]), solution: { choisis: ["rouge"], controle: true }, observation: (e) => `${bilan(e)}.`, exploitation: { question: "La phénolphtaléine ne convient pas ici car :", choix: ["elle est incolore dans l'eau", "elle vire avant le saut, loin de Ve", "elle réagit avec le chlorure"], bonne: 1, explication: "Le pH repasse sous 10 puis sous 8,2 alors que l'équivalence est encore loin." }, conclusion: "Base faible et acide fort : le rouge de méthyle convient." },
    { id: "g14-4", titre: "Être plus exigeant", situation: "Dosage acide chlorhydrique / soude à 1,0·10⁻² mol/L (20 mL). On exige maintenant 0,1 mL de précision.", hypothese: "Le nombre d'indicateurs convenables va-t-il changer ?", prediction: { question: "Quand on exige plus de précision, le nombre d'indicateurs convenables :", choix: ["augmente", "ne peut que rester égal ou diminuer", "devient toujours nul"], bonne: 1 }, depart: { ...BASE, choisis: ["rouge", "bbt", "phenol"] }, manipulation: "Choisis 0,1 mL, garde cochés seulement ceux qui conviennent encore, puis contrôle.", manipulee: (e) => situation(e, "fort-fort", ["bbt", "phenol"], 0.1), solution: { precision: 0.1, choisis: ["bbt", "phenol"], controle: true }, observation: (e) => `Précision ${fr(e.precision, 1)} mL. ${bilan(e)}. Le rouge de méthyle a un écart de ${fr(virage(dos(e), "rouge", e.precision).ecart as number)} mL.`, exploitation: { question: "Le choix d'un indicateur dépend :", choix: ["seulement de sa couleur", "seulement du volume du bécher", "du saut de pH et de la précision voulue"], bonne: 2, explication: "Une exigence plus forte élimine les indicateurs dont le virage commence un peu trop loin de Ve." }, conclusion: "On juge un indicateur par rapport à une précision donnée." },
  ],
  defis: [
    { id: "d14-1", niveau: "decouverte", tirer: (r) => {
      const t = tirage(r, FAIBLES);
      const bon = convenables(t.d, 0.2)[0];
      return { id: "d14-1", niveau: "decouverte", titre: "Le bon indicateur", consigne: "Quel indicateur convient à ce dosage, à 0,2 mL près ?", donnees: t.donnees, saisie: "choix", choix: melanger(r, indicateur(bon).nom, INDICATEURS.filter((i) => i.id !== bon).map((i) => i.nom)), etat: { depart: t.e, cible: () => false }, indices: ["Coche les indicateurs et regarde où chaque bande coupe la courbe.", "La bonne bande coupe la courbe dans la partie presque verticale."], correction: `Seule la zone de virage de l'indicateur « ${indicateur(bon).nom} » (${fr(indicateur(bon).bas, 1)} – ${fr(indicateur(bon).haut, 1)}) est traversée dans le saut.` };
    } },
    { id: "d14-2", niveau: "decouverte", tirer: (r) => {
      const t = tirage(r, CONFIGS);
      const bons = convenables(t.d, 0.2);
      return { id: "d14-2", niveau: "decouverte", titre: "Tous ceux qui conviennent", consigne: "Coche tous les indicateurs qui conviennent à 0,2 mL près, et eux seuls.", donnees: t.donnees, saisie: "etat", etat: { depart: t.e, cible: (e) => e.config === t.config && e.c === t.c && trie(e.choisis) === trie(bons), solution: { choisis: bons } }, indices: ["Examine les quatre zones une par une.", "Utilise le repère : compare le volume à l'entrée et au milieu de la zone avec le volume du saut."], correction: `Conviennent : ${bons.map((x) => indicateur(x).nom).join(", ")}.` };
    } },
    { id: "d14-3", niveau: "application", tirer: (r) => {
      const t = tirage(r, FAIBLES);
      const id = choisir(r, MAUVAIS[t.config]);
      const i = indicateur(id);
      const milieu = (i.bas + i.haut) / 2;
      const v = virage(t.d, id).milieu as number;
      return { id: "d14-3", niveau: "application", titre: "Où vire-t-il ?", consigne: `À quel volume le pH atteint-il le milieu de la zone de virage (pH ${fr(milieu)}) ? Réponds en mL.`, donnees: [...t.donnees, `Indicateur : ${i.nom} (${fr(i.bas, 1)} – ${fr(i.haut, 1)})`], saisie: "nombre", nombre: { attendu: v, tolAbs: 0.3, unite: "mL" }, etat: { depart: { ...t.e, choisis: [id] }, cible: () => false }, indices: ["Déplace le repère et surveille le pH affiché.", "Arrête-toi quand le pH est égal à la valeur demandée."], correction: `Le pH vaut ${fr(milieu)} vers ${fr(v, 1)} mL, alors que Ve = ${fr(t.VE)} mL.` };
    } },
    { id: "d14-4", niveau: "application", tirer: (r) => {
      const t = tirage(r, FAIBLES);
      // Avec NH₃, l'hélianthine vire après Ve : on ne la garde que si l'erreur est nette.
      let id = choisir(r, t.config === "faible-fort" ? (["phenol", "helianthine"] as const) : MAUVAIS[t.config]);
      if (t.config === "faible-fort" && Math.abs((virage(t.d, id).milieu as number) - t.VE) < 0.015 * t.VE) id = "phenol";
      const v = virage(t.d, id).milieu as number;
      const bon = v < t.VE ? "plus petite que la vraie" : "plus grande que la vraie";
      return { id: "d14-4", niveau: "application", titre: "Conséquence d'un mauvais choix", consigne: `Un élève s'arrête au milieu du virage de l'indicateur « ${indicateur(id).nom} » et calcule la concentration de la solution titrée. Son résultat est :`, donnees: t.donnees, saisie: "choix", choix: melanger(r, bon, ["plus petite que la vraie", "plus grande que la vraie", "pratiquement juste"].filter((x) => x !== bon)), etat: { depart: { ...t.e, choisis: [id] }, cible: () => false }, indices: ["Compare le volume où la teinte change au volume du saut.", "La concentration calculée est proportionnelle au volume relevé."], correction: `Le virage a lieu vers ${fr(v, 1)} mL au lieu de ${fr(t.VE)} mL : la concentration calculée est ${bon}.` };
    } },
    { id: "d14-5", niveau: "raisonnement", tirer: (r) => {
      const id = choisir(r, ["rouge", "phenol"] as const);
      const config: Configuration = id === "rouge" ? "faible-fort" : "faible-forte";
      const c = surGrille(r, 0.008, 0.02, 0.001);
      return { id: "d14-5", niveau: "raisonnement", titre: "Remonter au dosage", consigne: `Seul l'indicateur « ${indicateur(id).nom} » convient. Trouve le type de dosage, puis coche cet indicateur seul.`, donnees: [`Solutions à ${sciT(c)} mol/L ; volume titré 20 mL ; précision 0,2 mL.`], saisie: "etat", etat: { depart: { ...BASE, c, ct: c, choisis: [] }, cible: (e) => e.config === config && e.c === c && trie(e.choisis) === id, solution: { config, choisis: [id] }, consigneCommande: "Change de type de dosage avec la liste « Type de dosage »." }, indices: ["Demande-toi si son virage est en milieu acide ou basique.", "Le milieu à l'équivalence dépend de l'espèce formée."], correction: `Cette zone de virage correspond à un milieu ${id === "rouge" ? "acide" : "basique"} à l'équivalence : ${NOMS[config]}.` };
    } },
    { id: "d14-6", niveau: "raisonnement", tirer: (r) => {
      const t = tirage(r, FAIBLES);
      const id = choisir(r, MAUVAIS[t.config]);
      const i = indicateur(id);
      const v = virage(t.d, id).milieu as number;
      const x = Math.abs(v - t.VE);
      return { id: "d14-6", niveau: "raisonnement", titre: "Mesurer l'erreur de repérage", consigne: `De combien de mL le milieu du virage (pH ${fr((i.bas + i.haut) / 2)}) est-il éloigné du volume équivalent ?`, donnees: [...t.donnees, `Indicateur : ${i.nom}`], saisie: "nombre", nombre: { attendu: x, tolAbs: 0.3, unite: "mL" }, etat: { depart: { ...t.e, choisis: [id] }, cible: () => false }, indices: ["Calcule d'abord le volume équivalent avec les données.", "Lis ensuite avec le repère le volume du milieu du virage, puis fais la différence."], correction: `$V_e=${fr(t.VE)}$ mL ; milieu du virage : ${fr(v, 1)} mL ; écart : ${fr(x, 1)} mL.` };
    } },
  ],
};
export default def;
