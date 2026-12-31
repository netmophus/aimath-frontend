"use client";

/** Expérience 15 — Diagramme de prédominance et courbes de distribution (outil complémentaire). */
import { COUPLES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { fractions } from "@/lib/couplesAcideBase/moteur";
import { pourcent, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, CurseurNombre, DiagrammePredominance, Grille, ResultatsTable, Selecteur } from "../commun";
import { Courbes, fr, melange, points, tx } from "./aide13-18";

interface E {
  id: CoupleId;
  id2: CoupleId | "aucun";
  pH: number;
}
const OPTIONS = COUPLES.map((c) => ({ id: c.id, libelle: `${c.acideTxt} / ${c.baseTxt}` }));
const courbes = (id: CoupleId, tirets: boolean) => {
  const c = couple(id);
  return [
    { nom: c.acideTxt, points: points(0, 14, (p) => 100 * fractions(p, c.pKa).acide), couleur: tirets ? "#7C3AED" : "#C2410C", tirets },
    { nom: c.baseTxt, points: points(0, 14, (p) => 100 * fractions(p, c.pKa).base), couleur: tirets ? "#0F766E" : "#1D4ED8", tirets },
  ];
};

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const c = couple(e.id);
  const c2 = e.id2 === "aucun" || e.id2 === e.id ? null : couple(e.id2);
  const f = fractions(e.pH, c.pKa);
  return (
    <Grille>
      <Carte titre="Réglages">
        <Selecteur etiquette="Couple étudié" valeur={e.id} options={OPTIONS} onChange={(id) => set({ id })} disabled={!interactif} />
        <Selecteur<CoupleId | "aucun"> etiquette="Second couple (en tirets)" valeur={e.id2} options={[{ id: "aucun", libelle: "Aucun" }, ...OPTIONS.filter((o) => o.id !== e.id)]} onChange={(id2) => set({ id2 })} disabled={!interactif} />
        <CurseurNombre etiquette="pH" valeur={e.pH} min={0} max={14} pas={0.05} decimales={2} onChange={(pH) => set({ pH })} disabled={!interactif} />
        <div role="group" aria-label="pH repérés par rapport au pKa du couple étudié" className="flex flex-wrap gap-1">
          {[-3, -2, -1, 0, 1, 2, 3].map((k) => {
            const v = Number((c.pKa + k).toFixed(2));
            return <Btn key={k} disabled={!interactif || v < 0 || v > 14} pressed={Math.abs(e.pH - v) < 0.03} plein={Math.abs(e.pH - v) < 0.03} onClick={() => set({ pH: v })}>{k === 0 ? "pKa" : `pKa${k > 0 ? "+" : "−"}${Math.abs(k)}`}</Btn>;
          })}
        </div>
        <DiagrammePredominance acide={c.acideTxt} base={c.baseTxt} pKa={c.pKa} pH={e.pH} />
        {c2 && <DiagrammePredominance acide={c2.acideTxt} base={c2.baseTxt} pKa={c2.pKa} pH={e.pH} />}
      </Carte>
      <Carte titre="Courbes de distribution (outil complémentaire)">
        <Courbes titre="Proportion de chaque forme (%) selon le pH" series={[...courbes(e.id, false), ...(c2 ? courbes(c2.id, true) : [])]} x={[0, 14]} y={[0, 100]} xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[0, 25, 50, 75, 100]} formatX={String} formatY={String} xNom="pH" repere={e.pH} marques={[{ x: c.pKa, y: 50, couleur: "#102A66" }, { x: e.pH, y: 100 * f.acide, couleur: "#C2410C" }, { x: e.pH, y: 100 * f.base, couleur: "#1D4ED8" }]} />
        <p className="m-0">Les deux courbes du couple étudié se croisent à pH = pKa = {fr(c.pKa)}, où chacune vaut 50 %.</p>
        <ResultatsTable titre={`Proportions à pH ${fr(e.pH)}`} lignes={[c, ...(c2 ? [c2] : [])].flatMap((x) => {
          const g = fractions(e.pH, x.pKa);
          return [{ grandeur: `$${x.acide}$`, valeur: pourcent(g.acide, 3) }, { grandeur: `$${x.base}$`, valeur: pourcent(g.base, 3) }];
        })} />
      </Carte>
    </Grille>
  );
}

const près = (e: E, v: number) => Math.abs(e.pH - v) <= 0.03;
const obs = (e: E) => {
  const c = couple(e.id);
  const f = fractions(e.pH, c.pKa);
  return `À pH ${fr(e.pH)} : $${c.acide}$ ${pourcent(f.acide, 3)} et $${c.base}$ ${pourcent(f.base, 3)}.`;
};

const def: ExperienceCab<E> = {
  num: 15,
  titre: "Prédominance",
  resume: "Lis le diagramme de prédominance et les courbes de distribution des deux formes d'un couple.",
  objectifs: [10, 11],
  hypotheses: [
    "Température de 25 °C, solutions diluées ; le pH est imposé par le milieu.",
    "Les courbes de distribution sont un outil complémentaire pour visualiser les proportions.",
  ],
  defaut: { id: "ethanoique", id2: "aucun", pH: 3 },
  Atelier,
  etapes: [
    { question: "Qu'est-ce qu'un diagramme de prédominance ?", explication: "L'axe des pH est partagé en deux domaines par le pKa du couple.", relation: "$\\mathrm{pH}<\\mathrm{p}K_a$ : acide ; $\\mathrm{pH}>\\mathrm{p}K_a$ : base", conclusion: "La position du pH par rapport au pKa désigne la forme prédominante.", etat: { pH: 3 } },
    { question: "Que se passe-t-il à la frontière ?", explication: "Les deux courbes se croisent.", relation: "$\\mathrm{pH}=\\mathrm{p}K_a\\Rightarrow[\\mathrm{Acide}]=[\\mathrm{Base}]$", conclusion: "Chaque forme représente 50 % du couple.", etat: { pH: 4.75 } },
    { question: "Comment les proportions évoluent-elles ?", explication: "Le rapport des deux formes est multiplié par 10 à chaque unité de pH.", relation: "$\\dfrac{[\\mathrm{Base}]}{[\\mathrm{Acide}]}=10^{\\mathrm{pH}-\\mathrm{p}K_a}$", conclusion: "À pKa + 1, environ 91 % de base ; à pKa + 2, environ 99 %.", etat: { pH: 5.75 } },
    { question: "Une forme minoritaire disparaît-elle ?", explication: "Trois unités sous le pKa, la base ne représente plus que 0,1 % environ.", relation: "$10^{-3}$", conclusion: "Elle est très minoritaire, mais sa concentration n'est pas nulle.", etat: { pH: 1.75 } },
    { question: "Peut-on suivre deux couples à la fois ?", explication: "Chaque couple a sa propre frontière.", conclusion: "Au même pH, l'un peut être sous forme basique et l'autre sous forme acide.", etat: { id2: "ammonium", pH: 7 } },
  ],
  guidees: [
    { id: "g15-1", titre: "Le point de croisement", situation: "On observe le couple éthanoïque/éthanoate.", hypothese: "Où les deux courbes se croisent-elles ?", prediction: { question: "Au croisement, chaque forme représente :", choix: ["25 %", "50 %", "100 %"], bonne: 1 }, depart: { id: "ethanoique", id2: "aucun", pH: 2 }, manipulation: "Place le pH au croisement des deux courbes.", manipulee: (e) => e.id === "ethanoique" && Math.abs(e.pH - 4.76) <= 0.03, observation: obs, exploitation: { question: "L'abscisse du croisement est :", choix: ["7", "le pKa du couple", "le Ka du couple"], bonne: 1, explication: "Les concentrations sont égales quand pH = pKa." }, conclusion: "Le croisement des courbes donne le pKa." },
    { id: "g15-2", titre: "Deux unités au-dessus", situation: "Couple méthanoïque/méthanoate, pKa = 3,75.", hypothese: "Que reste-t-il de la forme acide deux unités au-dessus du pKa ?", prediction: { question: "À pH = pKa + 2, la forme acide représente environ :", choix: ["1 %", "10 %", "20 %"], bonne: 0 }, depart: { id: "methanoique", id2: "aucun", pH: 3.75 }, manipulation: "Règle le pH sur pKa + 2.", manipulee: (e) => e.id === "methanoique" && près(e, 5.75), observation: obs, exploitation: { question: "La forme méthanoate est alors :", choix: ["minoritaire", "la seule présente", "largement prédominante"], bonne: 2, explication: "Environ 99 % : largement prédominante, mais l'acide reste présent." }, conclusion: "Loin du pKa, une forme l'emporte largement." },
    { id: "g15-3", titre: "Trois unités au-dessous", situation: "Couple ammonium/ammoniac, pKa = 9,25.", hypothese: "L'ammoniac existe-t-il encore à pH 6,25 ?", prediction: { question: "À pH = pKa − 3, la proportion d'ammoniac est d'environ :", choix: ["exactement 0 %", "3 %", "0,1 %"], bonne: 2 }, depart: { id: "ammonium", id2: "aucun", pH: 9.25 }, manipulation: "Règle le pH sur pKa − 3.", manipulee: (e) => e.id === "ammonium" && près(e, 6.25), observation: obs, exploitation: { question: "Sur le graphe, la courbe de NH₃ semble au niveau zéro. On doit dire que :", choix: ["NH₃ est très minoritaire", "NH₃ est absent", "le graphe est faux"], bonne: 0, explication: "0,1 % est trop petit pour être vu, mais n'est pas nul." }, conclusion: "Un graphe ne permet pas d'affirmer qu'une concentration est nulle." },
    { id: "g15-4", titre: "Deux couples au même pH", situation: "On veut comparer les couples éthanoïque et ammonium à pH 7.", hypothese: "Quelles formes prédominent dans un milieu à pH 7 ?", prediction: { question: "À pH 7, les formes prédominantes sont :", choix: ["CH₃COOH et NH₃", "CH₃COO⁻ et NH₄⁺", "CH₃COO⁻ et NH₃"], bonne: 1 }, depart: { id: "ethanoique", id2: "aucun", pH: 7 }, manipulation: "Ajoute le couple NH₄⁺/NH₃ comme second couple, sans changer le pH.", manipulee: (e) => e.id === "ethanoique" && e.id2 === "ammonium" && près(e, 7), observation: (e) => `À pH ${fr(e.pH)} : ion éthanoate ${pourcent(fractions(e.pH, 4.76).base, 3)} ; ion ammonium ${pourcent(fractions(e.pH, 9.25).acide, 3)}.`, exploitation: { question: "Pourquoi les deux résultats diffèrent-ils ?", choix: ["7 est au-dessus d'un pKa et au-dessous de l'autre", "Les deux couples ont le même pKa", "L'un des couples n'existe pas à pH 7"], bonne: 0, explication: "4,76 < 7 < 9,25." }, conclusion: "Chaque couple se compare à son propre pKa." },
  ],
  defis: [
    { id: "d15-1", niveau: "decouverte", tirer: (r) => { const c = choisir(r, COUPLES); const d = choisir(r, [-2, -1.5, 1.5, 2]); const m = melange(r, d < 0 ? `$${c.acide}$` : `$${c.base}$`, [d < 0 ? `$${c.base}$` : `$${c.acide}$`, "aucune des deux"]); return { id: "d15-1", niveau: "decouverte", titre: "Lire le diagramme", consigne: "Quelle forme prédomine ?", donnees: [`Couple $${c.acide}/${c.base}$, $\\mathrm{p}K_a=${tx(c.pKa)}$`, `$\\mathrm{pH}=${tx(c.pKa + d)}$`], saisie: "choix", choix: m, indices: ["Situe le pH par rapport à la frontière.", "Sous le pKa se trouve le domaine de la forme qui possède encore le proton."], correction: `$\\mathrm{pH}${d < 0 ? "<" : ">"}\\mathrm{p}K_a$ : $${d < 0 ? c.acide : c.base}$ prédomine.` }; } },
    { id: "d15-2", niveau: "decouverte", tirer: (r) => { const c = choisir(r, COUPLES); return { id: "d15-2", niveau: "decouverte", titre: "Le croisement", consigne: "À quel pH les deux courbes de distribution se croisent-elles ? (deux décimales)", donnees: [`Couple $${c.acide}/${c.base}$`, `$K_a$ tel que $\\mathrm{p}K_a=${tx(c.pKa)}$`], saisie: "nombre", nombre: { attendu: c.pKa, tolAbs: 0.02 }, indices: ["Que valent les deux proportions au croisement ?", "Cherche le pH pour lequel le rapport base/acide vaut 1."], correction: `Au croisement $[\\mathrm{Base}]=[\\mathrm{Acide}]$, donc $\\mathrm{pH}=\\mathrm{p}K_a=${tx(c.pKa)}$.` }; } },
    { id: "d15-3", niveau: "application", tirer: (r) => { const c = choisir(r, COUPLES); const k = choisir(r, [-2, -1, 1, 2]); const res = 100 * fractions(c.pKa + k, c.pKa).base; return { id: "d15-3", niveau: "application", titre: "Proportion numérique", consigne: "Calcule le pourcentage de forme basique (deux chiffres significatifs).", donnees: [`Couple $${c.acide}/${c.base}$, $\\mathrm{p}K_a=${tx(c.pKa)}$`, `$\\mathrm{pH}=${tx(c.pKa + k)}$`], saisie: "nombre", nombre: { attendu: res, tolRel: 0.04, unite: "%" }, indices: ["Commence par le rapport base/acide.", "Si r = base/acide, la proportion de base est r/(1 + r)."], correction: `$r=10^{${k}}$ et $\\dfrac{r}{1+r}\\approx${texNb(res)}\\,\\%$.` }; } },
    { id: "d15-4", niveau: "application", tirer: (r) => { const c = choisir(r, COUPLES); const s = choisir(r, [-1, 1]); return { id: "d15-4", niveau: "application", titre: "Placer le pH", consigne: `Règle le pH pour que la forme ${s > 0 ? "basique" : "acide"} soit dix fois plus concentrée que l'autre (précision 0,05).`, donnees: [`Couple étudié : $${c.acide}/${c.base}$, $\\mathrm{p}K_a=${tx(c.pKa)}$`], saisie: "etat", etat: { depart: { id: c.id, id2: "aucun", pH: 0 }, cible: (e) => e.id === c.id && Math.abs(e.pH - c.pKa - s) <= 0.051, consigneCommande: "Agis sur le curseur de pH." }, indices: ["De quel côté du pKa se trouve le domaine voulu ?", "Un facteur 10 correspond à une unité de pH."], correction: `$\\mathrm{pH}=\\mathrm{p}K_a${s > 0 ? "+" : "-"}1=${tx(c.pKa + s)}$.` }; } },
    { id: "d15-5", niveau: "raisonnement", tirer: (r) => { const pH = choisir(r, [2.5, 6.5, 7.5, 11.5]); const a = pH < 4.76 ? "$\\mathrm{CH_3COOH}$" : "$\\mathrm{CH_3COO^-}$"; const b = pH < 9.25 ? "$\\mathrm{NH_4^+}$" : "$\\mathrm{NH_3}$"; const juste = `${a} et ${b}`; const tous = ["$\\mathrm{CH_3COOH}$", "$\\mathrm{CH_3COO^-}$"].flatMap((x) => ["$\\mathrm{NH_4^+}$", "$\\mathrm{NH_3}$"].map((y) => `${x} et ${y}`)); return { id: "d15-5", niveau: "raisonnement", titre: "Deux couples", consigne: "Quelles sont les deux formes prédominantes ?", donnees: ["$\\mathrm{p}K_a(\\mathrm{CH_3COOH/CH_3COO^-})=4{,}76$", "$\\mathrm{p}K_a(\\mathrm{NH_4^+/NH_3})=9{,}25$", `$\\mathrm{pH}=${tx(pH, 1)}$`], saisie: "choix", choix: melange(r, juste, tous.filter((x) => x !== juste)), indices: ["Traite les couples un par un.", "Compare le pH à 4,76 puis à 9,25."], correction: `À pH $${tx(pH, 1)}$ : ${juste}.` }; } },
    { id: "d15-6", niveau: "raisonnement", tirer: (r) => { const c = choisir(r, COUPLES); const [p, q] = choisir(r, [[80, 20], [75, 25], [20, 80], [40, 60]]); const pH = Number((c.pKa + Math.log10(q / p)).toFixed(2)); const res = pH - Math.log10(q / p); return { id: "d15-6", niveau: "raisonnement", titre: "Retrouver le pKa", consigne: "À partir des courbes d'un couple inconnu, calcule son pKa (deux décimales).", donnees: [`À $\\mathrm{pH}=${tx(pH)}$ : forme acide ${p} %, forme basique ${q} %`], saisie: "nombre", nombre: { attendu: res, tolAbs: 0.03 }, indices: ["Le pKa est-il au-dessus ou au-dessous de ce pH ? Regarde quelle forme domine.", "Utilise pH = pKa + log(base/acide)."], correction: `$\\mathrm{p}K_a=\\mathrm{pH}-\\log\\dfrac{${q}}{${p}}\\approx${tx(res)}$.` }; } },
  ],
};
export default def;
