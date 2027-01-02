"use client";

/** Expérience 13 — Couleurs des indicateurs colorés. */
import { INDICATEURS, fr, indicateur, teinteA, type IndicateurId } from "@/lib/reactionAcideBase/labo";
import type { AtelierProps, ExperienceRab } from "@/lib/reactionAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Becher, Btn, Carte, Grille, Selecteur } from "../commun";
import { Reglage, melanger } from "./aide13-18";

interface E { ind: IndicateurId; ph: number; tous: boolean }
const IDS = INDICATEURS.map((i) => i.id);
const OPTIONS = INDICATEURS.map((i) => ({ id: i.id, libelle: i.nom }));
const zone = (i: { bas: number; haut: number }) => `${fr(i.bas, 1)} – ${fr(i.haut, 1)}`;
const FORMES = { acide: "la forme acide HIn prédomine", virage: "HIn et In⁻ sont toutes deux bien visibles (teinte sensible)", base: "la forme basique In⁻ prédomine" };

function Echelle({ ph, ids }: { ph: number; ids: IndicateurId[] }) {
  const X = (v: number) => 16 + (v / 14) * 328;
  const H = ids.length * 44 + 30;
  return (
    <svg viewBox={`0 0 360 ${H}`} role="img" aria-label={`Échelle de pH de 0 à 14, repère à ${fr(ph, 1)}. ${ids.map((id) => { const i = indicateur(id); return `${i.nom} : ${i.teinteAcide} sous ${fr(i.bas, 1)}, ${i.teinteZone} de ${zone(i)}, ${i.teinteBase} au-dessus`; }).join(" ; ")}`} className="h-auto w-full rounded-lg border border-[#dbe7ff] bg-white">
      {ids.map((id, k) => {
        const i = indicateur(id);
        const y = k * 44 + 16;
        return (
          <g key={id}>
            <text x="16" y={y - 4} fontSize="11" fontWeight="700" fill="#102A66">{i.nom} (virage {zone(i)})</text>
            <rect x="16" y={y} width={X(i.bas) - 16} height="20" fill={i.couleurAcide} stroke="#64748B" />
            <rect x={X(i.bas)} y={y} width={X(i.haut) - X(i.bas)} height="20" fill={i.couleurZone} stroke="#102A66" strokeDasharray="3 2" />
            <rect x={X(i.haut)} y={y} width={344 - X(i.haut)} height="20" fill={i.couleurBase} stroke="#64748B" />
            <text x="20" y={y + 32} fontSize="10" fill="#334155">{i.teinteAcide}</text>
            <text x={(X(i.bas) + X(i.haut)) / 2} y={y + 32} textAnchor="middle" fontSize="10" fill="#334155">{i.teinteZone}</text>
            <text x="344" y={y + 32} textAnchor="end" fontSize="10" fill="#334155">{i.teinteBase}</text>
          </g>
        );
      })}
      {Array.from({ length: 8 }, (_, k) => <text key={k} x={X(2 * k)} y={H - 2} textAnchor="middle" fontSize="10" fill="#334155">{2 * k}</text>)}
      <line x1={X(ph)} x2={X(ph)} y1="12" y2={H - 14} stroke="#0F172A" strokeWidth="2.5" />
    </svg>
  );
}

function Atelier({ e, set, interactif, mode }: AtelierProps<E>) {
  const i = indicateur(e.ind);
  const t = teinteA(e.ind, e.ph);
  const muet = mode === "defis";
  return (
    <Grille>
      <Carte titre="La solution et son indicateur">
        <Selecteur etiquette="Indicateur" valeur={e.ind} options={OPTIONS} onChange={(ind) => set({ ind })} disabled={!interactif} />
        <Reglage etiquette="pH de la solution" valeur={e.ph} min={0} max={14} pas={0.1} onChange={(ph) => set({ ph })} disabled={!interactif} />
        {muet ? (
          <p className="m-0">Les couleurs sont masquées : à toi de les connaître.</p>
        ) : (
          <>
            <Becher titre={i.nom} couleur={t.couleur} legende={`teinte : ${t.texte}`} />
            <p className="m-0 text-center font-semibold text-[#102A66]" aria-live="polite">À pH {fr(e.ph, 1)} : teinte {t.texte} ; {FORMES[t.domaine]}.</p>
          </>
        )}
      </Carte>
      {!muet && (
        <Carte titre="Sur l'échelle des pH">
          <Echelle ph={e.ph} ids={e.tous ? IDS : [e.ind]} />
          <Btn pressed={e.tous} disabled={!interactif} onClick={() => set({ tous: !e.tous })}>{e.tous ? "Afficher un seul indicateur" : "Afficher les quatre"}</Btn>
          <p className="m-0">Un indicateur est un couple acide-base HIn / In⁻ dont les deux formes n&apos;ont pas la même couleur : HIn + H₂O ⇌ In⁻ + H₃O⁺.</p>
        </Carte>
      )}
    </Grille>
  );
}

const dans = (e: E, id: IndicateurId) => { const i = indicateur(id); return e.ind === id && e.ph >= i.bas - 1e-9 && e.ph <= i.haut + 1e-9; };
const teintes = (ph: number) => INDICATEURS.map((i) => `${i.nom} : ${teinteA(i.id, ph).texte}`).join(" ; ");

const def: ExperienceRab<E> = {
  num: 13,
  titre: "Couleurs des indicateurs",
  resume: "Fais varier le pH et observe la teinte, la forme qui prédomine et la zone de virage des quatre indicateurs.",
  objectifs: [5],
  hypotheses: [
    "Solutions aqueuses à 25 °C, quelques gouttes d'indicateur seulement.",
    "Les couleurs dessinées sont schématiques : la teinte réelle dépend aussi de la concentration en indicateur.",
    "Certains ouvrages donnent 6,2 – 7,8 pour le bleu de bromothymol ; ici on retient 6,0 – 7,6, comme dans le cours.",
  ],
  defaut: { ind: "bbt", ph: 2, tous: false },
  Atelier,
  etapes: [
    { question: "Qu'est-ce qu'un indicateur coloré ?", equation: "$\\mathrm{HIn}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{In^{-}}+\\mathrm{H_3O^{+}}$", explication: "C'est un couple acide-base. La forme acide HIn et la forme basique In⁻ ont des couleurs différentes.", conclusion: "La couleur renseigne sur la forme qui prédomine.", etat: { ind: "bbt", ph: 2 } },
    { question: "Que voit-on en milieu acide ?", explication: "Avec beaucoup d'ions $\\mathrm{H_3O^{+}}$, la forme HIn prédomine. Le bleu de bromothymol est alors jaune.", conclusion: "Sous la zone de virage : teinte acide.", etat: { ind: "bbt", ph: 4 } },
    { question: "Que voit-on dans la zone de virage ?", explication: "Les deux formes sont visibles en même temps. Le mélange de jaune et de bleu donne du vert.", conclusion: "La zone de virage couvre un intervalle de pH, pas une seule valeur.", etat: { ind: "bbt", ph: 6.8 } },
    { question: "Tous les indicateurs virent-ils au même pH ?", explication: "Non. Hélianthine : 3,1 – 4,4. Rouge de méthyle : 4,4 – 6,2. BBT : 6,0 – 7,6. Phénolphtaléine : 8,2 – 10,0.", conclusion: "Chaque indicateur a sa propre zone.", etat: { ind: "phenol", ph: 7, tous: true } },
    { question: "À quoi servira cette zone ?", explication: "Pendant un dosage, le pH change brusquement près de l'équivalence. On veut un indicateur qui change de teinte à ce moment-là.", conclusion: "Synthèse : un indicateur a deux teintes, séparées par une zone de virage qui lui est propre. C'est elle qui guidera le choix.", etat: { ind: "phenol", ph: 9, tous: true } },
  ],
  guidees: [
    { id: "g13-1", titre: "Le bleu de bromothymol au vert", situation: "Une solution acide de pH 2 contient du bleu de bromothymol.", hypothese: "Comment la couleur va-t-elle évoluer si le pH augmente ?", prediction: { question: "En augmentant le pH, on voit successivement :", choix: ["bleu, vert, jaune", "jaune, vert, bleu", "rouge, orange, jaune"], bonne: 1 }, depart: { ind: "bbt", ph: 2, tous: false }, manipulation: "Augmente le pH jusqu'à obtenir la teinte verte.", manipulee: (e) => dans(e, "bbt"), solution: { ph: 6.8 }, observation: (e) => `À pH ${fr(e.ph, 1)}, le bleu de bromothymol est ${teinteA(e.ind, e.ph).texte}.`, exploitation: { question: "La teinte verte signifie que :", choix: ["le pH vaut exactement 7", "il n'y a plus de forme acide", "les deux formes HIn et In⁻ sont présentes et visibles"], bonne: 2, explication: "La teinte verte s'observe dans tout l'intervalle 6,0 – 7,6." }, conclusion: "Le vert du BBT repère un intervalle de pH, pas une valeur unique." },
    { id: "g13-2", titre: "La phénolphtaléine à pH 7", situation: "On ajoute de la phénolphtaléine à une solution, puis on règle son pH à 7.", hypothese: "Quelle couleur attends-tu en milieu neutre ?", prediction: { question: "À pH 7, la phénolphtaléine est :", choix: ["incolore", "rose-violet", "rose pâle"], bonne: 0 }, depart: { ind: "phenol", ph: 12, tous: false }, manipulation: "Règle le pH à 7,0 avec la phénolphtaléine.", manipulee: (e) => e.ind === "phenol" && Math.abs(e.ph - 7) < 0.05, solution: { ph: 7 }, observation: (e) => `À pH ${fr(e.ph, 1)}, la phénolphtaléine est ${teinteA(e.ind, e.ph).texte}.`, exploitation: { question: "La phénolphtaléine change de teinte :", choix: ["à pH 7", "en milieu basique, entre 8,2 et 10,0", "en milieu acide, entre 3,1 et 4,4"], bonne: 1, explication: "Sa zone de virage est entièrement au-dessus de 7." }, conclusion: "Un indicateur ne vire pas forcément à pH 7." },
    { id: "g13-3", titre: "La zone de l'hélianthine", situation: "Une solution très acide contient de l'hélianthine.", hypothese: "À quel pH penses-tu voir la teinte intermédiaire ?", prediction: { question: "La teinte intermédiaire de l'hélianthine est :", choix: ["le vert", "le rose pâle", "l'orange"], bonne: 2 }, depart: { ind: "helianthine", ph: 1, tous: false }, manipulation: "Augmente le pH jusqu'à la zone de virage de l'hélianthine.", manipulee: (e) => dans(e, "helianthine"), solution: { ph: 3.7 }, observation: (e) => `À pH ${fr(e.ph, 1)}, l'hélianthine est ${teinteA(e.ind, e.ph).texte}.`, exploitation: { question: "La zone de virage de l'hélianthine est :", choix: ["3,1 – 4,4", "6,0 – 7,6", "8,2 – 10,0"], bonne: 0, explication: "Elle vire en milieu nettement acide : rouge, puis orange, puis jaune." }, conclusion: "L'hélianthine vire entre 3,1 et 4,4." },
    { id: "g13-4", titre: "Quatre indicateurs, un même pH", situation: "Une même solution de pH 5,0 est répartie dans quatre tubes.", hypothese: "Les quatre tubes auront-ils la même couleur ?", prediction: { question: "Dans ces quatre tubes :", choix: ["les couleurs sont identiques", "les couleurs dépendent de l'indicateur", "tous les tubes sont incolores"], bonne: 1 }, depart: { ind: "bbt", ph: 2, tous: false }, manipulation: "Règle le pH à 5,0 puis affiche les quatre indicateurs.", manipulee: (e) => e.tous && Math.abs(e.ph - 5) < 0.05, solution: { ph: 5, tous: true }, observation: (e) => `À pH ${fr(e.ph, 1)} — ${teintes(e.ph)}.`, exploitation: { question: "À pH 5,0, quel indicateur est dans sa zone de virage ?", choix: ["l'hélianthine", "le bleu de bromothymol", "le rouge de méthyle"], bonne: 2, explication: "5,0 est compris entre 4,4 et 6,2." }, conclusion: "La couleur dépend à la fois du pH et de l'indicateur." },
  ],
  defis: [
    { id: "d13-1", niveau: "decouverte", tirer: (r) => {
      const i = choisir(r, INDICATEURS);
      const dom = choisir(r, ["acide", "virage", "base"] as const);
      const ph = dom === "acide" ? surGrille(r, 1, i.bas - 0.3, 0.1) : dom === "base" ? surGrille(r, i.haut + 0.4, 13, 0.1) : surGrille(r, i.bas + 0.4, i.haut - 0.2, 0.1);
      const t = teinteA(i.id, ph).texte;
      return { id: "d13-1", niveau: "decouverte", titre: "Prévoir la couleur", consigne: `Quelle est la teinte de la solution ?`, donnees: [`Indicateur : ${i.nom}`, `pH de la solution : ${fr(ph, 1)}`], saisie: "choix", choix: melanger(r, t, [i.teinteAcide, i.teinteZone, i.teinteBase].filter((x) => x !== t)), indices: ["Rappelle-toi la zone de virage de cet indicateur.", "Place le pH par rapport à cette zone : en dessous, dedans ou au-dessus."], correction: `Zone de virage : ${zone(i)}. À pH ${fr(ph, 1)}, la teinte est ${t}.` };
    } },
    { id: "d13-2", niveau: "decouverte", tirer: (r) => {
      const i = choisir(r, INDICATEURS);
      const ph = choisir(r, [0.5, 1, 1.5, 12, 12.5, 13]);
      return { id: "d13-2", niveau: "decouverte", titre: "Atteindre la zone de virage", consigne: `Règle le pH dans la zone de virage de l'indicateur suivant : ${i.nom}.`, donnees: [`pH de départ : ${fr(ph, 1)}`], saisie: "etat", etat: { depart: { ind: i.id, ph, tous: false }, cible: (e) => dans(e, i.id), solution: { ph: arrondiMilieu(i.bas, i.haut) } }, indices: ["La zone de virage est un intervalle entre les deux teintes.", `Les deux teintes extrêmes de cet indicateur sont : ${i.teinteAcide} et ${i.teinteBase}.`], correction: `Zone de virage de l'indicateur « ${i.nom} » : ${zone(i)}.` };
    } },
    { id: "d13-3", niveau: "application", tirer: (r) => {
      const [a, b] = choisir(r, [["helianthine", "bbt"], ["helianthine", "phenol"], ["rouge", "phenol"], ["bbt", "phenol"]] as const);
      const A = indicateur(a), B = indicateur(b);
      const ph = choisir(r, [0.5, 1, 12, 13]);
      return { id: "d13-3", niveau: "application", titre: "Encadrer avec deux indicateurs", consigne: `Règle un pH pour lequel la solution est ${A.teinteBase} avec ${A.nom} et ${B.teinteAcide} avec ${B.nom}.`, donnees: [`pH de départ : ${fr(ph, 1)}`], saisie: "etat", etat: { depart: { ind: a, ph, tous: false }, cible: (e) => teinteA(a, e.ph).domaine === "base" && teinteA(b, e.ph).domaine === "acide", solution: { ph: arrondiMilieu(A.haut, B.bas) } }, indices: ["Chaque observation donne une inégalité sur le pH.", "La première impose un pH supérieur à une limite, la seconde un pH inférieur à une autre."], correction: `Il faut pH > ${fr(A.haut, 1)} et pH < ${fr(B.bas, 1)}.` };
    } },
    { id: "d13-4", niveau: "application", tirer: (r) => {
      const [a, b, bon] = choisir(r, [
        ["helianthine", "bbt", "entre 4,4 et 6,0"], ["rouge", "phenol", "entre 6,2 et 8,2"], ["bbt", "phenol", "entre 7,6 et 8,2"], ["helianthine", "rouge", "entre 3,1 et 4,4"],
      ] as const);
      const A = indicateur(a), B = indicateur(b);
      const obsA = bon === "entre 3,1 et 4,4" ? A.teinteZone : A.teinteBase;
      // « entre 6,2 et 8,2 » contient « entre 7,6 et 8,2 » : il serait vrai aussi, on l'écarte dans ce cas.
      const autres = ["entre 4,4 et 6,0", "entre 6,2 et 8,2", "entre 7,6 et 8,2", "entre 3,1 et 4,4", "supérieur à 10,0"].filter((x) => x !== bon && !(bon === "entre 7,6 et 8,2" && x === "entre 6,2 et 8,2"));
      const debut = Math.floor(r() * 2);
      return { id: "d13-4", niveau: "application", titre: "Retrouver le pH", consigne: "Dans quel intervalle se trouve le pH ?", donnees: [`Avec ${A.nom} : ${obsA}`, `Avec ${B.nom} : ${B.teinteAcide}`], saisie: "choix", choix: melanger(r, bon, autres.slice(debut, debut + 3)), indices: ["Traduis chaque couleur en condition sur le pH.", "Garde seulement les valeurs qui respectent les deux conditions."], correction: `Les deux observations imposent un pH ${bon}.` };
    } },
    { id: "d13-5", niveau: "raisonnement", tirer: (r) => {
      const i = choisir(r, INDICATEURS);
      const dom = choisir(r, ["acide", "virage", "base"] as const);
      const sous = `pH inférieur à ${fr(i.bas, 1)}`, sur = `pH supérieur à ${fr(i.haut, 1)}`, dedans = `pH compris entre ${fr(i.bas, 1)} et ${fr(i.haut, 1)}`;
      const bon = dom === "acide" ? sous : dom === "base" ? sur : dedans;
      const t = dom === "acide" ? i.teinteAcide : dom === "base" ? i.teinteBase : i.teinteZone;
      return { id: "d13-5", niveau: "raisonnement", titre: "Ce que dit une couleur", consigne: "Que peux-tu affirmer avec certitude sur le pH ?", donnees: [`La solution est ${t} avec ${i.nom}.`], saisie: "choix", choix: melanger(r, bon, ["pH égal à 7 exactement", ...[sous, sur, dedans].filter((x) => x !== bon)]), indices: ["Une couleur ne donne pas une valeur unique.", "Situe cette teinte par rapport à la zone de virage."], correction: `La teinte ${t} correspond à un ${bon}. Un indicateur donne un encadrement, pas une valeur exacte.` };
    } },
    { id: "d13-6", niveau: "raisonnement", tirer: (r) => {
      const i = choisir(r, INDICATEURS);
      const p0 = surGrille(r, 0.5, 2.9, 0.1);
      return { id: "d13-6", niveau: "raisonnement", titre: "Jusqu'à la teinte basique", consigne: `De combien d'unités le pH doit-il au moins augmenter pour que la teinte devienne franchement ${i.teinteBase} ?`, donnees: [`Indicateur : ${i.nom}`, `pH de départ : ${fr(p0, 1)}`, "On prend la limite haute de la zone de virage."], saisie: "nombre", nombre: { attendu: i.haut - p0, tolAbs: 0.05 }, indices: ["La teinte basique apparaît franchement après la zone de virage.", "Calcule la différence entre la limite haute et le pH de départ."], correction: `Limite haute : ${fr(i.haut, 1)}. Variation minimale : ${fr(i.haut, 1)} − ${fr(p0, 1)} = ${fr(i.haut - p0, 1)} unité.` };
    } },
  ],
};
/** pH au milieu d'un intervalle, sur la grille du curseur. */
function arrondiMilieu(a: number, b: number) {
  return Math.round((a + b) * 5) / 10;
}
export default def;
