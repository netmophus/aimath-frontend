"use client";

/** Expérience 18 — Enquête : encadrer le pH d'une solution inconnue avec des indicateurs (aucun dosage). */
import { INDICATEURS, indicateur, type IndicateurId } from "@/lib/couplesAcideBase/donnees";
import { teinte, type ZoneIndicateur } from "@/lib/couplesAcideBase/moteur";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir, creerRng, entier, graineAleatoire, surGrille } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Becher, Btn, Carte, ChampNombre, Grille, Selecteur } from "../commun";
import { fr, melange } from "./aide13-18";

interface E {
  graine: number;
  obs: IndicateurId[];
  doute: IndicateurId | "aucune";
  bas: string;
  haut: string;
  verif: boolean;
}
type Obs = { ind: IndicateurId; zone: ZoneIndicateur };

/** Dossier reconstruit à partir de la graine : le pH n'est jamais stocké dans l'état ni affiché avant vérification. */
function dossier(graine: number) {
  const r = creerRng(graine);
  const type = graine % 5; // 0 acide, 1 basique, 2 voisin de la neutralité, 3 observation erronée, 4 trousse réduite
  const variante = Math.floor(graine / 5) % 2;
  const [min, max] = type === 0 ? [0.5, 3] : type === 1 ? [10.1, 10.9] : type === 2 ? [6.3, 7.5] : type === 4 ? [4.6, 8] : variante === 0 ? [8.3, 9.9] : [0.5, 2.6];
  const pH = Number((surGrille(r, min, max, 0.1) + 0.05).toFixed(2));
  const trousse: IndicateurId[] = type === 4 ? ["helianthine", "phenolphtaleine"] : INDICATEURS.map((i) => i.id);
  const faux: IndicateurId | "aucune" = type !== 3 ? "aucune" : variante === 0 ? "helianthine" : "phenolphtaleine";
  const zone = (ind: IndicateurId): ZoneIndicateur => (ind === faux ? (variante === 0 ? "acide" : "basique") : teinte(pH, indicateur(ind)).zone);
  return { pH, trousse, faux, zone };
}
function intervalle(obs: Obs[]): [number, number] {
  let a = 0;
  let b = 14;
  for (const o of obs) {
    const [v0, v1] = indicateur(o.ind).virage;
    a = Math.max(a, o.zone === "acide" ? 0 : o.zone === "virage" ? v0 : v1);
    b = Math.min(b, o.zone === "basique" ? 14 : o.zone === "virage" ? v1 : v0);
  }
  return [a, b];
}
const couleurDe = (ind: IndicateurId, z: ZoneIndicateur) => {
  const i = indicateur(ind);
  return z === "acide" ? { nom: i.couleurAcide, hex: i.hexAcide } : z === "virage" ? { nom: i.couleurVirage, hex: i.hexVirage } : { nom: i.couleurBase, hex: i.hexBase };
};

/** Jugement de la conclusion de l'élève. */
function juger(e: E): { juste: boolean; message: string } {
  const d = dossier(e.graine);
  const a = lireNombre(e.bas);
  const b = lireNombre(e.haut);
  if (!a.ok || !b.ok) return { juste: false, message: "Écris les deux bornes sous forme de nombres." };
  if (a.valeur >= b.valeur) return { juste: false, message: "La borne inférieure doit être plus petite que la borne supérieure." };
  if (d.faux !== "aucune" && e.obs.length === 1 && e.obs[0] === d.faux) return { juste: false, message: "Une seule observation ne permet pas de contrôler la cohérence : ajoute un autre indicateur." };
  if (e.doute !== (d.faux !== "aucune" && e.obs.includes(d.faux) ? d.faux : "aucune")) return { juste: false, message: "Revois ton choix sur l'observation douteuse : les observations sont-elles toutes compatibles ?" };
  const retenues = e.obs.filter((i) => i !== d.faux).map((ind) => ({ ind, zone: d.zone(ind) }));
  if (retenues.length === 0) return { juste: false, message: "Ajoute au moins un indicateur." };
  const [x, y] = intervalle(retenues);
  const [xx, yy] = intervalle(d.trousse.filter((i) => i !== d.faux).map((ind) => ({ ind, zone: d.zone(ind) })));
  if (Math.abs(a.valeur - x) > 0.05 || Math.abs(b.valeur - y) > 0.05) return { juste: false, message: "Ces bornes ne correspondent pas à tes observations : reprends les zones de virage une à une." };
  if (x !== xx || y !== yy) return { juste: false, message: "Encadrement compatible, mais un autre indicateur permet de l'affiner." };
  return { juste: true, message: "Conclusion correcte et aussi précise que possible avec cette trousse." };
}

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const d = dossier(e.graine);
  const changer = (p: Partial<E>) => set({ ...p, verif: false });
  const jugement = e.verif ? juger(e) : null;
  return (
    <Grille>
      <Carte titre="Solution inconnue">
        <p className="m-0">Encadre son pH. Attention : dans certains dossiers, une observation a pu être mal notée.</p>
        <p className="m-0 font-semibold">Trousse disponible : {d.trousse.map((i) => indicateur(i).nom).join(", ")}.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ajouter un indicateur">
          {d.trousse.map((id) => <Btn key={id} disabled={!interactif || e.obs.includes(id)} onClick={() => changer({ obs: [...e.obs, id] })}>+ {indicateur(id).nom}</Btn>)}
        </div>
        {e.obs.length === 0 ? <p className="m-0">Aucune observation pour le moment.</p> : (
          <ul aria-label="Cahier d'observations" className="!m-0 grid !list-none grid-cols-2 gap-2 !p-0">
            {e.obs.map((id) => {
              const c = couleurDe(id, d.zone(id));
              const [v0, v1] = indicateur(id).virage;
              return (
                <li key={id} className="!mb-0 flex min-w-0 flex-col rounded-lg border border-[#dbe7ff] p-1 text-center">
                  <Becher titre="Échantillon" couleur={c.hex} legende={c.nom} />
                  <span className="font-semibold">{indicateur(id).nom}</span>
                  <span>virage {fr(v0, 1)} à {fr(v1, 1)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Carte>
      <Carte titre="Ta conclusion">
        <Selecteur<IndicateurId | "aucune"> etiquette="Observation douteuse" valeur={e.doute} options={[{ id: "aucune", libelle: "Aucune : tout est compatible" }, ...e.obs.map((i) => ({ id: i, libelle: indicateur(i).nom }))]} onChange={(doute) => changer({ doute })} disabled={!interactif} />
        <ChampNombre etiquette="pH supérieur à (0 si aucune limite)" valeur={e.bas} onChange={(bas) => changer({ bas })} disabled={!interactif} invite="borne inférieure" />
        <ChampNombre etiquette="pH inférieur à (14 si aucune limite)" valeur={e.haut} onChange={(haut) => changer({ haut })} disabled={!interactif} invite="borne supérieure" />
        <div className="flex flex-wrap gap-2">
          <Btn plein disabled={!interactif || e.obs.length === 0} onClick={() => set({ verif: true })}>Vérifier mon encadrement</Btn>
          {mode === "explorer" && <Btn disabled={!interactif} onClick={() => set({ graine: graineAleatoire(), obs: [], doute: "aucune", bas: "", haut: "", verif: false })}>Nouvelle solution</Btn>}
        </div>
        <div role="status" aria-live="polite">
          {jugement && <p className={`m-0 rounded-lg border px-3 py-2 font-semibold ${jugement.juste ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>{jugement.message}{jugement.juste ? ` Le pH de la solution simulée valait ${fr(d.pH)}.` : ""}</p>}
        </div>
      </Carte>
    </Grille>
  );
}

const vide = (graine: number): E => ({ graine, obs: [], doute: "aucune", bas: "", haut: "", verif: false });
const a = (e: E, ...ids: IndicateurId[]) => ids.every((i) => e.obs.includes(i));
const obs = (e: E) => {
  const d = dossier(e.graine);
  return `Au cahier : ${e.obs.map((i) => `${indicateur(i).nom} ${couleurDe(i, d.zone(i)).nom}`).join(" ; ")}.`;
};
const ZONES = "Zones de virage : hélianthine 3,1–4,4 (rouge, orange, jaune) ; rouge de méthyle 4,4–6,2 (rouge, orange, jaune) ; bleu de bromothymol 6,0–7,6 (jaune, vert, bleu) ; phénolphtaléine 8,2–10,0 (incolore, rose pâle, rose).";
const donnee = (o: Obs) => `${indicateur(o.ind).nom} : ${couleurDe(o.ind, o.zone).nom}`;
const borne = (x: number) => String(x).replace(".", "{,}");
const texte = (x: number, y: number) => (x === 0 ? `$\\mathrm{pH}<${borne(y)}$` : y === 14 ? `$\\mathrm{pH}>${borne(x)}$` : `$${borne(x)}<\\mathrm{pH}<${borne(y)}$`);

const def: ExperienceCab<E> = {
  num: 18,
  titre: "Solution inconnue",
  resume: "Mène l'enquête : encadre le pH d'une solution avec des indicateurs colorés.",
  objectifs: [10, 11, 13],
  hypotheses: [
    "Solutions simulées à 25 °C ; les couleurs sont pédagogiques.",
    "Les indicateurs donnent un encadrement du pH, pas une valeur exacte.",
  ],
  defaut: vide(11),
  Atelier,
  etapes: [
    { question: "Que dit une couleur ?", explication: "Chaque couleur situe le pH par rapport à une zone de virage.", conclusion: "Une observation donne un intervalle.", etat: { graine: 5, obs: ["helianthine"] } },
    { question: "Comment affiner ?", explication: "On ajoute un autre indicateur à un nouvel échantillon.", relation: "intervalle compatible = partie commune aux intervalles", conclusion: "Chaque nouvelle observation peut resserrer l'encadrement.", etat: { graine: 7, obs: ["rouge", "bbt"] } },
    { question: "Peut-on toujours être précis ?", explication: "Avec peu d'indicateurs, l'intervalle peut rester large.", conclusion: "On annonce l'intervalle, sans inventer une valeur.", etat: { graine: 9, obs: ["helianthine", "phenolphtaleine"] } },
    { question: "Et si les observations se contredisent ?", explication: "Aucun pH ne peut vérifier deux informations incompatibles.", conclusion: "On repère l'observation isolée et on refait l'essai.", etat: { graine: 8, obs: ["helianthine", "rouge", "bbt", "phenolphtaleine"] } },
  ],
  guidees: [
    { id: "g18-1", titre: "Premier indice", situation: "Un flacon contient une solution inconnue.", hypothese: "Qu'apprend-on avec un seul indicateur ?", prediction: { question: "Si l'hélianthine est rouge, on peut affirmer que :", choix: ["pH = 3,1", "pH < 3,1", "pH < 7 sans autre précision possible"], bonne: 1 }, depart: vide(5), manipulation: "Ajoute l'hélianthine.", manipulee: (e) => a(e, "helianthine"), observation: obs, exploitation: { question: "Le pH exact est-il connu ?", choix: ["oui, 3,1", "oui, 0", "non, seulement un intervalle"], bonne: 2, explication: "Tout pH inférieur à 3,1 donne la même couleur." }, conclusion: "Une couleur encadre le pH." },
    { id: "g18-2", titre: "Près de la neutralité", situation: "Une autre solution est soumise à deux indicateurs.", hypothese: "Comment combiner deux observations ?", prediction: { question: "Avec deux indicateurs, l'intervalle compatible est :", choix: ["la partie commune aux deux intervalles", "la réunion des deux intervalles", "la moyenne des bornes"], bonne: 0 }, depart: vide(7), manipulation: "Ajoute le rouge de méthyle puis le bleu de bromothymol.", manipulee: (e) => a(e, "rouge", "bbt"), observation: obs, exploitation: { question: "L'encadrement obtenu est :", choix: ["4,4 < pH < 6,0", "6,2 < pH < 7,6", "pH = 7"], bonne: 1, explication: "Jaune avec le rouge de méthyle : pH > 6,2. Vert avec le bleu de bromothymol : 6,0 à 7,6." }, conclusion: "Deux indicateurs resserrent l'encadrement." },
    { id: "g18-3", titre: "Trousse réduite", situation: "Il ne reste que l'hélianthine et la phénolphtaléine.", hypothese: "Pourra-t-on connaître le pH avec précision ?", prediction: { question: "Avec ces deux seuls indicateurs, on obtiendra :", choix: ["toujours la valeur exacte", "aucune information", "un intervalle, parfois large"], bonne: 2 }, depart: vide(9), manipulation: "Utilise les deux indicateurs disponibles.", manipulee: (e) => a(e, "helianthine", "phenolphtaleine"), observation: obs, exploitation: { question: "La conclusion honnête est :", choix: ["4,4 < pH < 8,2", "pH = 6,3", "la solution est neutre"], bonne: 0, explication: "Jaune (pH > 4,4) et incolore (pH < 8,2) : on ne sait pas si la solution est acide, neutre ou basique." }, conclusion: "Un intervalle large est un résultat correct quand les observations ne permettent pas mieux." },
    { id: "g18-4", titre: "Observations incompatibles", situation: "Un élève a noté quatre couleurs pour la même solution.", hypothese: "Que faire si deux couleurs se contredisent ?", prediction: { question: "Dans ce cas, il faut :", choix: ["prendre la moyenne", "chercher l'observation incompatible avec les autres et la refaire", "conclure que le pH a deux valeurs"], bonne: 1 }, depart: vide(8), manipulation: "Ajoute les quatre indicateurs et compare les informations.", manipulee: (e) => a(e, "helianthine", "rouge", "bbt", "phenolphtaleine"), observation: obs, exploitation: { question: "L'observation suspecte est celle qui :", choix: ["est la dernière notée", "donne une couleur vive", "contredit les trois autres"], bonne: 2, explication: "Les trois autres sont compatibles entre elles." }, conclusion: "On vérifie la cohérence avant de conclure." },
  ],
  defis: [
    { id: "d18-1", niveau: "decouverte", tirer: (r) => { const ind = choisir(r, INDICATEURS).id; const zone = choisir(r, ["acide", "virage", "basique"] as const); const [x, y] = intervalle([{ ind, zone }]); const [v0, v1] = indicateur(ind).virage; const autres = [texte(0, v0), texte(v0, v1), texte(v1, 14)].filter((t) => t !== texte(x, y)); return { id: "d18-1", niveau: "decouverte", titre: "Traduire une couleur", consigne: "Quel intervalle de pH est compatible avec cette observation ?", donnees: [donnee({ ind, zone }), ZONES], saisie: "choix", choix: melange(r, texte(x, y), autres), indices: ["Repère la zone de virage de cet indicateur.", "La couleur dit si le pH est avant, dans ou après cette zone."], correction: `Cette couleur correspond à ${texte(x, y)}.` }; } },
    { id: "d18-2", niveau: "decouverte", tirer: (r) => { const pH = choisir(r, [5.25, 6.85, 7.95, 9.15]); const list: Obs[] = (["rouge", "bbt", "phenolphtaleine"] as const).map((ind) => ({ ind, zone: teinte(pH, indicateur(ind)).zone })); const [x] = intervalle(list); return { id: "d18-2", niveau: "decouverte", titre: "La borne inférieure", consigne: "Donne la borne inférieure de l'intervalle de pH compatible (une décimale ; 0 s'il n'y en a pas).", donnees: [...list.map(donnee), ZONES], saisie: "nombre", nombre: { attendu: x, tolAbs: 0.05 }, indices: ["Écris l'intervalle donné par chaque indicateur.", "La borne inférieure commune est la plus grande des bornes inférieures."], correction: `Intervalle commun : ${texte(...intervalle(list))}.` }; } },
    { id: "d18-3", niveau: "application", tirer: (r) => { const graine = 5 * entier(r, 10, 100000) + entier(r, 0, 2); return { id: "d18-3", niveau: "application", titre: "Mener l'enquête", consigne: "Ajoute les indicateurs utiles, puis donne l'encadrement le plus précis possible (bornes à 0,05 près).", donnees: ["Une nouvelle solution inconnue est tirée pour ce défi."], saisie: "etat", etat: { depart: vide(graine), cible: (e) => e.graine === graine && juger(e).juste, consigneCommande: "Remplis ta conclusion, puis appuie sur « Vérifier »." }, indices: ["Une couleur donne un intervalle ; plusieurs couleurs donnent leur partie commune.", "Essaie tous les indicateurs avant de conclure : certains resserrent l'encadrement."], correction: "On ajoute les quatre indicateurs, on traduit chaque couleur en intervalle, puis on garde la partie commune." }; } },
    { id: "d18-4", niveau: "application", tirer: (r) => { const pH = choisir(r, [2.25, 3.65, 5.25, 6.85, 7.95]); const list: Obs[] = INDICATEURS.map((i) => ({ ind: i.id, zone: teinte(pH, i).zone })); const [x, y] = intervalle(list); return { id: "d18-4", niveau: "application", titre: "La borne supérieure", consigne: "Donne la borne supérieure de l'intervalle de pH compatible (une décimale).", donnees: [...list.map(donnee), ZONES], saisie: "nombre", nombre: { attendu: y, tolAbs: 0.05 }, indices: ["Traduis chaque couleur en intervalle.", "La borne supérieure commune est la plus petite des bornes supérieures."], correction: `Intervalle commun : ${texte(x, y)}.` }; } },
    { id: "d18-5", niveau: "raisonnement", tirer: (r) => { const faux = choisir(r, INDICATEURS).id; const pH = faux === "helianthine" || faux === "rouge" ? 9.15 : 2.25; const list: Obs[] = INDICATEURS.map((i) => ({ ind: i.id, zone: i.id === faux ? (pH > 7 ? "acide" : "basique") : teinte(pH, i).zone })); const bon = intervalle(list.filter((o) => o.ind !== faux)); return { id: "d18-5", niveau: "raisonnement", titre: "Traquer l'erreur", consigne: "Une seule observation a été mal notée. Laquelle ?", donnees: [...list.map(donnee), ZONES], saisie: "choix", choix: melange(r, indicateur(faux).nom, INDICATEURS.filter((i) => i.id !== faux).map((i) => i.nom)), indices: ["Traduis chaque couleur en intervalle et cherche ceux qui ne se recoupent pas.", "L'observation fausse est celle qu'il suffit d'écarter pour que les trois autres soient compatibles."], correction: `Les trois autres sont compatibles (${texte(...bon)}) : l'observation de l'indicateur « ${indicateur(faux).nom} » est fausse.` }; } },
    { id: "d18-6", niveau: "raisonnement", tirer: (r) => { const pH = choisir(r, [5.25, 6.85, 7.95]); const list: Obs[] = (["helianthine", "phenolphtaleine"] as const).map((ind) => ({ ind, zone: teinte(pH, indicateur(ind)).zone })); return { id: "d18-6", niveau: "raisonnement", titre: "Que peut-on conclure ?", consigne: "Choisis la conclusion justifiée par ces seules observations.", donnees: [...list.map(donnee), ZONES], saisie: "choix", choix: melange(r, "$4{,}4<\\mathrm{pH}<8{,}2$ : il faut un autre indicateur pour préciser", ["$\\mathrm{pH}=7$ : la solution est neutre", "La solution est acide", "Les observations sont incompatibles"]), indices: ["Que permettent d'affirmer ces deux couleurs, et rien de plus ?", "Cet intervalle contient-il des pH acides et des pH basiques ?"], correction: "Jaune avec l'hélianthine : $\\mathrm{pH}>4{,}4$. Incolore avec la phénolphtaléine : $\\mathrm{pH}<8{,}2$. L'intervalle contient des pH acides, neutre et basiques." }; } },
  ],
};
export default def;
