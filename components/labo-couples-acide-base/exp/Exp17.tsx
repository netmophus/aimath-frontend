"use client";

/** Expérience 17 — Équilibre d'un indicateur coloré : couleur observée, zone de virage et modèle à deux formes. */
import { INDICATEURS, indicateur, type IndicateurId } from "@/lib/couplesAcideBase/donnees";
import { fractions, teinte } from "@/lib/couplesAcideBase/moteur";
import { pourcent, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { Alerte, Becher, Carte, CurseurNombre, DiagrammePredominance, Grille, Populations, ResultatsTable, Riche, Selecteur } from "../commun";
import { fr, melange, tx } from "./aide13-18";

interface E {
  ind: IndicateurId;
  pH: number;
}

function Echelle({ ind, pH }: E) {
  const i = indicateur(ind);
  const X = (v: number) => 20 + (v / 14) * 320;
  const [a, b] = i.virage;
  return (
    <svg viewBox="0 0 360 84" role="img" aria-label={`Échelle des teintes : ${i.couleurAcide} sous ${fr(a, 1)}, ${i.couleurVirage} de ${fr(a, 1)} à ${fr(b, 1)}, ${i.couleurBase} au-dessus`} className="h-auto w-full max-w-[520px] rounded-lg border border-[#dbe7ff] bg-white">
      {[[0, a, i.hexAcide], [a, b, i.hexVirage], [b, 14, i.hexBase]].map(([x1, x2, hex]) => <rect key={x1} x={X(x1 as number)} y="24" width={X(x2 as number) - X(x1 as number)} height="22" fill={hex as string} stroke="#94A3B8" />)}
      {ind === "phenolphtaleine" && <g><rect x={X(11)} y="24" width={X(14) - X(11)} height="22" fill="#CBD5E1" stroke="#94A3B8" /><text x={X(12.5)} y="39" textAnchor="middle" fontSize="9" fill="#102A66">hors modèle</text></g>}
      {[0, a, b, 14].map((v) => <text key={v} x={X(v)} y="60" textAnchor="middle" fontSize="11" fill="#102A66">{String(v).replace(".", ",")}</text>)}
      <text x={X((a + b) / 2)} y="76" textAnchor="middle" fontSize="11" fontWeight="700" fill="#102A66">zone de virage</text>
      <path d={`M${X(pH)} 22 l-6 -10 h12 Z`} fill="#0F766E" />
      <text x={Math.min(325, Math.max(35, X(pH)))} y="10" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E">pH {fr(pH)}</text>
    </svg>
  );
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const i = indicateur(e.ind);
  const t = teinte(e.pH, i);
  const modele = !(i.id === "phenolphtaleine" && e.pH > 11);
  const f = fractions(e.pH, i.pKaModele);
  return (
    <Grille>
      <Carte titre="Expérience">
        <Selecteur etiquette="Indicateur" valeur={e.ind} options={INDICATEURS.map((x) => ({ id: x.id, libelle: x.nom }))} onChange={(ind) => set({ ind })} disabled={!interactif} />
        <CurseurNombre etiquette="pH du milieu" valeur={e.pH} min={0} max={14} pas={0.1} decimales={1} onChange={(pH) => set({ pH })} disabled={!interactif} />
        <Becher titre={i.nom} couleur={modele ? t.hex : "#F1F5F9"} legende={modele ? `couleur : ${t.couleur}` : "hors modèle"} />
        <Echelle ind={e.ind} pH={e.pH} />
        <p className="m-0 text-xs">Les couleurs sont pédagogiques : elles ne sont pas colorimétriques.</p>
      </Carte>
      <Carte titre="L'équilibre de l'indicateur">
        <div className="min-w-0 overflow-x-auto text-center"><Riche texte={"$\\mathrm{HIn}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{In^-}+\\mathrm{H_3O^+}$"} /></div>
        <p className="m-0">Forme acide HIn : {i.couleurAcide}. Forme basique In⁻ : {i.couleurBase}.</p>
        {modele ? (
          <>
            <DiagrammePredominance acide="HIn" base="In⁻" pKa={i.pKaModele} pH={e.pH} />
            <ResultatsTable titre="Proportions calculées (modèle)" lignes={[
              { grandeur: "forme prédominante", valeur: Math.abs(e.pH - i.pKaModele) < 0.005 ? "égalité" : e.pH < i.pKaModele ? "HIn" : "$\\mathrm{In^-}$" },
              { grandeur: "HIn", valeur: pourcent(f.acide, 3) },
              { grandeur: "$\\mathrm{In^-}$", valeur: pourcent(f.base, 3) },
            ]} />
            <Populations titre="Les deux formes" especes={[
              { nom: "HIn", valeur: f.acide, couleur: "#C2410C", forme: "rond" },
              { nom: "In⁻", valeur: f.base, couleur: "#1D4ED8", forme: "carre" },
            ]} />
          </>
        ) : (
          <Alerte>Au-dessus de pH 11 environ, la phénolphtaléine se décolore réellement : le modèle HIn/In⁻ ne s&apos;applique plus.</Alerte>
        )}
        <p className="m-0"><strong>Limite du modèle.</strong> {i.limite}</p>
        <p className="m-0">La zone de virage ({fr(i.virage[0], 1)} à {fr(i.virage[1], 1)}) est observée expérimentalement : ce n&apos;est pas l&apos;intervalle pKa − 1 à pKa + 1.</p>
      </Carte>
    </Grille>
  );
}

const obs = (e: E) => {
  const i = indicateur(e.ind);
  const f = fractions(e.pH, i.pKaModele);
  return `${i.nom} à pH ${fr(e.pH, 1)} : teinte ${teinte(e.pH, i).couleur} ; modèle : HIn ${pourcent(f.acide)}, In⁻ ${pourcent(f.base)}.`;
};
const dans = (e: E, ind: IndicateurId, min: number, max: number) => e.ind === ind && e.pH >= min - 1e-9 && e.pH <= max + 1e-9;

const def: ExperienceCab<E> = {
  num: 17,
  titre: "Équilibre d'un indicateur",
  resume: "Fais varier le pH et relie la couleur aux deux formes d'un indicateur coloré.",
  objectifs: [11, 13],
  hypotheses: [
    "Indicateur modélisé par un couple HIn/In⁻ à 25 °C ; les pKa du modèle sont indicatifs.",
    "La couleur affichée suit la zone de virage expérimentale. Couleurs pédagogiques, non colorimétriques.",
  ],
  defaut: { ind: "bbt", pH: 4 },
  Atelier,
  etapes: [
    { question: "Qu'est-ce qu'un indicateur coloré ?", equation: "$\\mathrm{HIn}+\\mathrm{H_2O}\\rightleftharpoons\\mathrm{In^-}+\\mathrm{H_3O^+}$", explication: "C'est un couple acide-base dont les deux formes n'ont pas la même couleur.", conclusion: "La couleur renseigne sur la forme qui domine.", etat: { pH: 4 } },
    { question: "Que se passe-t-il en milieu acide ?", explication: "Les ions hydronium sont nombreux : l'équilibre favorise HIn.", relation: "$\\mathrm{pH}<\\mathrm{p}K_{a}$", conclusion: "Le bleu de bromothymol est jaune.", etat: { pH: 3 } },
    { question: "Et en milieu basique ?", explication: "La forme In⁻ l'emporte.", relation: "$\\mathrm{pH}>\\mathrm{p}K_{a}$", conclusion: "Le bleu de bromothymol est bleu.", etat: { pH: 10 } },
    { question: "Qu'est-ce que la zone de virage ?", explication: "Entre les deux, les deux formes colorées sont présentes en quantités visibles : on perçoit une teinte intermédiaire.", conclusion: "Pour le bleu de bromothymol : de 6,0 à 7,6, teinte verte.", etat: { pH: 6.8 } },
    { question: "Le modèle est-il toujours valable ?", explication: "La phénolphtaléine a un comportement plus complexe : elle se décolore en milieu très basique.", conclusion: "Un modèle a un domaine de validité.", etat: { ind: "phenolphtaleine", pH: 12.5 } },
  ],
  guidees: [
    { id: "g17-1", titre: "La teinte intermédiaire", situation: "Du bleu de bromothymol est placé dans un milieu à pH 3.", hypothese: "Quelle couleur verra-t-on en augmentant le pH jusqu'à 7 ?", prediction: { question: "À pH 7, la solution sera :", choix: ["jaune", "verte", "bleue"], bonne: 1 }, depart: { ind: "bbt", pH: 3 }, manipulation: "Règle le pH entre 6,8 et 7,2.", manipulee: (e) => dans(e, "bbt", 6.8, 7.2), observation: obs, exploitation: { question: "Cette teinte s'explique par :", choix: ["la présence visible des deux formes", "la disparition de l'indicateur", "une troisième forme"], bonne: 0, explication: "Jaune (HIn) et bleu (In⁻) mélangés donnent du vert." }, conclusion: "Dans la zone de virage, les deux formes colorent ensemble la solution." },
    { id: "g17-2", titre: "Hélianthine et pH neutre", situation: "De l'hélianthine est d'abord en milieu très acide.", hypothese: "Quelle sera sa couleur en milieu neutre ?", prediction: { question: "À pH 7, l'hélianthine est :", choix: ["rouge", "orange", "jaune"], bonne: 2 }, depart: { ind: "helianthine", pH: 2 }, manipulation: "Règle le pH sur 7.", manipulee: (e) => dans(e, "helianthine", 6.95, 7.05), observation: obs, exploitation: { question: "Que dire d'un milieu où l'hélianthine est jaune ?", choix: ["il est basique", "son pH dépasse 4,4", "son pH vaut 7"], bonne: 1, explication: "Jaune indique seulement pH supérieur à 4,4 : le milieu peut être acide, neutre ou basique." }, conclusion: "Une couleur donne un intervalle de pH." },
    { id: "g17-3", titre: "Phénolphtaléine", situation: "La phénolphtaléine est incolore à pH 4.", hypothese: "À partir de quand se colore-t-elle ?", prediction: { question: "À pH 9,0, la phénolphtaléine est :", choix: ["rose pâle", "incolore", "rouge vif"], bonne: 0 }, depart: { ind: "phenolphtaleine", pH: 4 }, manipulation: "Règle le pH entre 8,8 et 9,2.", manipulee: (e) => dans(e, "phenolphtaleine", 8.8, 9.2), observation: obs, exploitation: { question: "La forme incolore est :", choix: ["In⁻", "absente", "HIn"], bonne: 2, explication: "La forme acide HIn est incolore ; la forme In⁻ est rose." }, conclusion: "Une forme incolore reste une forme présente." },
    { id: "g17-4", titre: "Même pH, autre indicateur", situation: "Un milieu à pH 5 contient de l'hélianthine.", hypothese: "Le rouge de méthyle donnera-t-il la même couleur dans ce milieu ?", prediction: { question: "Dans ce même milieu, le rouge de méthyle sera :", choix: ["jaune", "orange", "rouge"], bonne: 1 }, depart: { ind: "helianthine", pH: 5 }, manipulation: "Choisis le rouge de méthyle sans changer le pH.", manipulee: (e) => dans(e, "rouge", 4.95, 5.05), observation: obs, exploitation: { question: "La couleur d'un indicateur dépend :", choix: ["du pH et de la zone de virage de l'indicateur", "du pH seulement", "du nom de l'acide dissous"], bonne: 0, explication: "Chaque indicateur a sa propre zone de virage." }, conclusion: "Plusieurs indicateurs apportent des informations complémentaires." },
  ],
  defis: [
    { id: "d17-1", niveau: "decouverte", tirer: (r) => { const i = choisir(r, INDICATEURS); const bas = i.id === "phenolphtaleine" || r() < 0.5; const pH = bas ? surGrille(r, i.virage[0] - 2, i.virage[0] - 0.3, 0.1) : surGrille(r, i.virage[1] + 0.3, i.virage[1] + 2, 0.1); const juste = bas ? i.couleurAcide : i.couleurBase; return { id: "d17-1", niveau: "decouverte", titre: "Prévoir une couleur", consigne: "Quelle couleur observe-t-on ?", donnees: [`Indicateur : ${i.nom}, zone de virage de ${fr(i.virage[0], 1)} à ${fr(i.virage[1], 1)}`, `Couleurs : ${i.couleurAcide} (acide), ${i.couleurVirage} (virage), ${i.couleurBase} (basique)`, `$\\mathrm{pH}=${tx(pH, 1)}$`], saisie: "choix", choix: melange(r, juste, [i.couleurAcide, i.couleurVirage, i.couleurBase].filter((x) => x !== juste)), indices: ["Situe le pH par rapport à la zone de virage.", "Hors de la zone, une seule des deux teintes extrêmes apparaît."], correction: `Le pH est ${bas ? "au-dessous" : "au-dessus"} de la zone : teinte ${juste}.` }; } },
    { id: "d17-2", niveau: "decouverte", tirer: (r) => { const i = choisir(r, INDICATEURS.slice(0, 3)); const d = choisir(r, [-2, -1.5, 1.5, 2]); return { id: "d17-2", niveau: "decouverte", titre: "Forme prédominante", consigne: "Quelle forme de l'indicateur prédomine ?", donnees: [`${i.nom} : $\\mathrm{p}K_a$ du modèle $=${tx(i.pKaModele, 1)}$`, `$\\mathrm{pH}=${tx(i.pKaModele + d, 1)}$`], saisie: "choix", choix: melange(r, d < 0 ? "HIn" : "$\\mathrm{In^-}$", [d < 0 ? "$\\mathrm{In^-}$" : "HIn", "les deux à égalité"]), indices: ["Un indicateur est un couple acide-base comme les autres.", "Compare le pH au pKa."], correction: `$\\mathrm{pH}${d < 0 ? "<" : ">"}\\mathrm{p}K_a$ : ${d < 0 ? "HIn" : "$\\mathrm{In^-}$"} prédomine.` }; } },
    { id: "d17-3", niveau: "application", tirer: (r) => { const i = choisir(r, INDICATEURS.slice(0, 3)); const d = choisir(r, [-0.8, -0.5, -0.3, 0.3, 0.5, 0.8]); const res = 10 ** d; return { id: "d17-3", niveau: "application", titre: "Rapport des formes", consigne: "Calcule [In⁻]/[HIn] avec deux chiffres significatifs (modèle à deux formes).", donnees: [`${i.nom} : $\\mathrm{p}K_a=${tx(i.pKaModele, 1)}$`, `$\\mathrm{pH}=${tx(i.pKaModele + d, 1)}$`], saisie: "nombre", nombre: { attendu: res, tolRel: 0.04 }, indices: ["Utilise la relation entre pH et pKa.", "Le rapport est 10 à la puissance (pH − pKa)."], correction: `$10^{${tx(d, 1)}}\\approx${texNb(res)}$.` }; } },
    { id: "d17-4", niveau: "application", tirer: (r) => { const i = choisir(r, INDICATEURS); return { id: "d17-4", niveau: "application", titre: "Obtenir la teinte intermédiaire", consigne: `Obtiens la teinte ${i.couleurVirage} avec ${{ helianthine: "l'hélianthine", rouge: "le rouge de méthyle", bbt: "le bleu de bromothymol", phenolphtaleine: "la phénolphtaléine" }[i.id]}.`, donnees: [`Zone de virage : de ${fr(i.virage[0], 1)} à ${fr(i.virage[1], 1)}`], saisie: "etat", etat: { depart: { ind: i.id, pH: 1 }, cible: (e) => e.ind === i.id && teinte(e.pH, i).zone === "virage", consigneCommande: "Agis sur le curseur de pH." }, indices: ["La teinte intermédiaire apparaît dans un intervalle de pH précis.", "Choisis un pH compris entre les deux bornes de la zone de virage."], correction: `Tout pH de $${tx(i.virage[0], 1)}$ à $${tx(i.virage[1], 1)}$ convient.` }; } },
    { id: "d17-5", niveau: "raisonnement", tirer: (r) => { const cas = choisir(r, [{ a: "hélianthine jaune", b: "bleu de bromothymol jaune", j: "$4{,}4<\\mathrm{pH}<6{,}0$" }, { a: "rouge de méthyle jaune", b: "phénolphtaléine incolore", j: "$6{,}2<\\mathrm{pH}<8{,}2$" }, { a: "bleu de bromothymol bleu", b: "phénolphtaléine incolore", j: "$7{,}6<\\mathrm{pH}<8{,}2$" }]); return { id: "d17-5", niveau: "raisonnement", titre: "Croiser deux couleurs", consigne: "Deux échantillons d'une même solution donnent ces couleurs. Quel intervalle de pH est compatible ?", donnees: [cas.a, cas.b, "Zones de virage : hélianthine 3,1–4,4 ; rouge de méthyle 4,4–6,2 ; bleu de bromothymol 6,0–7,6 ; phénolphtaléine 8,2–10,0"], saisie: "choix", choix: melange(r, cas.j, ["$\\mathrm{pH}<3{,}1$", "$\\mathrm{pH}>10{,}0$", "$\\mathrm{pH}=7{,}0$ exactement"]), indices: ["Écris l'information donnée par chaque couleur séparément.", "Garde seulement les pH qui respectent les deux informations à la fois."], correction: `L'intersection des deux informations donne ${cas.j}.` }; } },
    { id: "d17-6", niveau: "raisonnement", tirer: (r) => { const cas = choisir(r, [{ i: indicateur("bbt"), pH: 7.8 }, { i: indicateur("helianthine"), pH: 4.45 }, { i: indicateur("rouge"), pH: 4.2 }]); const t = teinte(cas.pH, cas.i).couleur; return { id: "d17-6", niveau: "raisonnement", titre: "Virage ou pKa ± 1 ?", consigne: "Quelle couleur observe-t-on réellement ?", donnees: [`${cas.i.nom} : $\\mathrm{p}K_a$ du modèle $=${tx(cas.i.pKaModele, 1)}$`, `Zone de virage expérimentale : ${fr(cas.i.virage[0], 1)} à ${fr(cas.i.virage[1], 1)}`, `$\\mathrm{pH}=${tx(cas.pH)}$`], saisie: "choix", choix: melange(r, t, [cas.i.couleurAcide, cas.i.couleurVirage, cas.i.couleurBase].filter((x) => x !== t)), indices: ["Deux intervalles sont proposés : lequel vient de l'observation ?", "La couleur se lit avec la zone de virage expérimentale."], correction: `Le pH est hors de la zone de virage, même s'il est à moins d'une unité du pKa : teinte ${t}.` }; } },
  ],
};
export default def;
