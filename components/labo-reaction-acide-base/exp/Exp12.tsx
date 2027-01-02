"use client";

/** Expérience 12 — Déterminer une concentration inconnue. */
import { useMemo } from "react";

import { CONFIGS, SYSTEMES, dosage, fr, pH, volumeEquivalent, type Configuration } from "@/lib/reactionAcideBase/labo";
import { courbe } from "@/lib/reactionAcideBase/moteur";
import type { AtelierProps, DefiRabGen, ExperienceRab, Niveau } from "@/lib/reactionAcideBase/types";
import { choisir, creerRng, entier, surGrille } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Btn, Burette, Carte, ChampNombre, Graphe, Grille, Selecteur } from "../commun";
import { CAPACITE, PhMetre, TableReleves, ajouterReleve, conc, melanger, mesure, mL, type Releve } from "./aide07-12";

type Type = "" | Configuration;
type Milieu = "" | "acide" | "neutre" | "basique";
interface E {
  /** Numéro de l'échantillon fictif : il fixe la nature et la concentration (cachées). */
  graine: number;
  prise: number;
  dil: number;
  v: number;
  releves: Releve[];
  type: Type;
  ve: string;
  conc: string;
  milieu: Milieu;
  verif: boolean;
}

function echantillon(graine: number) {
  const r = creerRng(graine);
  const config = choisir(r, CONFIGS);
  const concentre = r() < 0.35;
  const cd = surGrille(r, 0.0064, 0.01, 0.0002);
  const ct = choisir(r, [0.01, 0.0125]);
  return { config, concentre, flacon: concentre ? 10 * cd : cd, ct };
}
/** Premier échantillon (à partir de `depuis`) ayant la nature voulue. */
function graineDe(config: Configuration, concentre = false, depuis = 1): number {
  let g = depuis;
  while (echantillon(g).config !== config || echantillon(g).concentre !== concentre) g++;
  return g;
}
const dosageDe = (graine: number, dil: number, prise: number) => {
  const s = echantillon(graine);
  return dosage(s.config, s.flacon / dil, prise, s.ct);
};
const veDe = (graine: number, dil: number, prise: number) => volumeEquivalent(dosageDe(graine, dil, prise));
const milieuDe = (config: Configuration): Milieu => (config === "fort-fort" ? "neutre" : config === "faible-forte" ? "basique" : "acide");
const proche = (texte: string, attendu: number, tol: number) => {
  const l = lireNombre(texte);
  return l.ok && Math.abs(l.valeur - attendu) <= tol;
};
/** Tolérance sur Ve : 3 % de Ve, 0,3 mL au plus (même précision relative que sur C). */
const tolVe = (ve: number) => Math.min(0.3, 0.03 * ve);
const typeJuste = (e: E) => e.type === echantillon(e.graine).config;
const concJuste = (e: E) => proche(e.conc, echantillon(e.graine).flacon, 0.03 * echantillon(e.graine).flacon);
const veJuste = (e: E) => veDe(e.graine, e.dil, e.prise) <= CAPACITE && proche(e.ve, veDe(e.graine, e.dil, e.prise), tolVe(veDe(e.graine, e.dil, e.prise)));
const analyse = (e: E) => typeJuste(e) && veJuste(e) && concJuste(e) && e.milieu === milieuDe(echantillon(e.graine).config);
const RAZ = { v: 0, releves: [] as Releve[], type: "" as Type, ve: "", conc: "", milieu: "" as Milieu, verif: false };
const vide = (graine: number, dil = 1, prise = 10): E => ({ graine, dil, prise, ...RAZ });

function Atelier({ e, set, interactif, mode, reduit }: AtelierProps<E>) {
  const s = echantillon(e.graine);
  const d = dosageDe(e.graine, e.dil, e.prise);
  const complete = useMemo(() => courbe(dosageDe(e.graine, e.dil, e.prise), CAPACITE, 0.1), [e.graine, e.dil, e.prise]);
  const y = pH(d, e.v);
  const changer = (p: Partial<E>) => set({ ...p, v: 0, releves: [], verif: false });
  const lettre = s.config === "faible-fort" ? "acide chlorhydrique" : "soude";
  return (
    <Grille>
      <Carte titre={`Échantillon n° ${e.graine % 1000}`}>
        <p className="m-0">Solution du flacon : {s.config === "faible-fort" ? "une base" : "un acide"} de concentration inconnue{s.concentre ? ", annoncée « concentrée »" : ""}. Titrant : {lettre} à {conc(s.ct)}.</p>
        <Selecteur etiquette="Dilution préalable du flacon" valeur={String(e.dil)} disabled={!interactif} options={[{ id: "1", libelle: "sans dilution" }, { id: "10", libelle: "diluer 10 fois (fiole jaugée)" }]} onChange={(x) => changer({ dil: Number(x) })} />
        <Selecteur etiquette="Pipette jaugée (prise d'essai)" valeur={String(e.prise)} disabled={!interactif} options={[{ id: "10", libelle: "10,0 mL" }, { id: "20", libelle: "20,0 mL" }]} onChange={(x) => changer({ prise: Number(x) })} />
        <Burette v={e.v} capacite={CAPACITE} onChange={(v) => set({ v })} disabled={!interactif} reduit={reduit} titrant={s.config === "faible-fort" ? "solution d'acide chlorhydrique" : "soude"} libelleBecher="échantillon" />
        <PhMetre valeur={y} />
        {interactif && <div><Btn plein onClick={() => set({ releves: ajouterReleve(e.releves, mesure(d, e.v)) })}>Relever la mesure</Btn></div>}
        <TableReleves releves={e.releves} />
      </Carte>
      <Carte titre="Courbe et analyse">
        <Graphe vMax={CAPACITE} description={`Courbe du pH de l'échantillon, tracée de 0 à ${mL(e.v, 2)}`} courbes={[{ pts: [...complete.filter((p) => p.v < e.v), { v: e.v, pH: y }] }]} points={e.releves} />
        <Selecteur<Type> etiquette="Type de dosage" valeur={e.type} disabled={!interactif} options={[{ id: "", libelle: "— à choisir —" }, ...CONFIGS.map((id) => ({ id: id as Type, libelle: SYSTEMES[id].nom }))]} onChange={(type) => set({ type, verif: false })} />
        <ChampNombre etiquette="Volume équivalent lu (mL, à 3 % près, 0,3 mL au plus)" valeur={e.ve} onChange={(ve) => set({ ve, verif: false })} unite="mL" disabled={!interactif} />
        <ChampNombre etiquette="Concentration de la solution du flacon (mol/L, à 3 % près)" valeur={e.conc} onChange={(c) => set({ conc: c, verif: false })} unite="mol/L" invite="Ex. 8,4e-3" disabled={!interactif} />
        <Selecteur<Milieu> etiquette="Milieu à l'équivalence" valeur={e.milieu} disabled={!interactif} options={[{ id: "", libelle: "— à choisir —" }, { id: "acide", libelle: "acide" }, { id: "neutre", libelle: "neutre" }, { id: "basique", libelle: "basique" }]} onChange={(milieu) => set({ milieu, verif: false })} />
        {interactif && mode !== "defis" && <div><Btn plein onClick={() => set({ verif: true })}>Vérifier mon analyse</Btn></div>}
        {e.verif && mode !== "defis" && (
          <ul role="status" aria-label="Bilan de l'analyse" className="!m-0 !list-none !p-0">
            <li className="!mb-0">Type de dosage : {typeJuste(e) ? "correct" : "pas encore"}</li>
            <li className="!mb-0">Volume équivalent : {veJuste(e) ? "correct" : "pas encore"}</li>
            <li className="!mb-0">Concentration : {concJuste(e) ? "correcte" : "pas encore"}</li>
            <li className="!mb-0">Milieu à l&apos;équivalence : {e.milieu === milieuDe(s.config) ? "correct" : "pas encore"}</li>
          </ul>
        )}
      </Carte>
    </Grille>
  );
}

const G1 = graineDe("fort-fort");
const G2 = graineDe("faible-forte");
const G3 = graineDe("faible-fort");
const G4 = graineDe("faible-forte", true);
/** Échantillons du mode Comprendre : distincts de ceux des activités guidées. */
const C2 = graineDe("faible-forte", false, 500);
const C3 = graineDe("faible-fort", false, 500);
const C4 = graineDe("fort-fort", true, 500);
const arr = (x: number) => Math.round(x * 100) / 100;
/** Réponses exactes d'un échantillon, telles que l'élève les écrirait. */
const reponses = (graine: number, dil: number, prise: number) => ({
  type: echantillon(graine).config as Type, ve: fr(veDe(graine, dil, prise)), conc: echantillon(graine).flacon.toFixed(5).replace(".", ","), milieu: milieuDe(echantillon(graine).config),
});
const LECTURE = ["Repère le volume où le pH varie le plus vite.", "Avance goutte à goutte dans le saut : le volume équivalent est au milieu de la partie la plus raide."];

const defiAnalyse = (id: string, niveau: Niveau, concentre: boolean): DefiRabGen<E> => ({
  id, niveau, tirer: (r) => {
    const graine = graineDe(choisir(r, CONFIGS), concentre, entier(r, 100, 900));
    const dil = concentre ? 10 : 1;
    const ve = veDe(graine, dil, 10);
    return {
      id, niveau, titre: concentre ? "Flacon concentré" : "Analyse complète", consigne: "Détermine le type de dosage, le volume équivalent (à 3 % près, 0,3 mL au plus), la concentration du flacon (à 3 % près) et le milieu à l'équivalence.",
      donnees: [concentre ? "La solution du flacon est trop concentrée pour être dosée directement avec cette burette." : "La solution du flacon se dose directement.", "Remplis les quatre réponses dans l'atelier."], saisie: "etat",
      etat: { depart: vide(graine), solution: { dil, prise: 10, ...reponses(graine, dil, 10) }, cible: (e) => e.graine === graine && analyse(e) },
      indices: [concentre ? "Dilue d'abord, sinon l'équivalence n'est pas atteinte." : "Le sens de la courbe et le pH initial donnent le type.", "$C_{dosée}V_0=C_TV_{e}$ ; si tu as dilué, multiplie par le facteur de dilution."],
      correction: `${SYSTEMES[echantillon(graine).config].nom}. Avec 10,0 mL${concentre ? " de solution diluée 10 fois" : ""}, $V_{e}$ vaut environ ${mL(ve, 2)}. La concentration du flacon est ${conc(echantillon(graine).flacon)}. Milieu ${milieuDe(echantillon(graine).config)} à l'équivalence.`,
    };
  },
});

const def: ExperienceRab<E> = {
  num: 12,
  titre: "La concentration inconnue",
  resume: "Dose un échantillon inconnu, exploite la courbe et calcule sa concentration.",
  objectifs: [2, 4],
  hypotheses: ["Échantillons fictifs : un acide chlorhydrique, un acide éthanoïque ou un ammoniac.", "Température de 25 °C, solutions diluées.", "La dilution et le prélèvement sont supposés exacts."],
  defaut: vide(G1),
  Atelier,
  etapes: [
    { question: "Que cherche-t-on ?", explication: "La concentration d'un flacon est inconnue. On en prélève un volume précis à la pipette jaugée et on le dose par un titrant de concentration connue.", conclusion: "Inconnue : C. Connus : la prise d'essai et le titrant.", etat: vide(C2) },
    { question: "De quel dosage s'agit-il ?", explication: "La courbe le dit : son sens, son pH initial et la position du saut.", conclusion: "On identifie le type avant de calculer.", etat: { ...vide(C2), v: arr(1.5 * veDe(C2, 1, 10)) } },
    { question: "Comment repérer l'équivalence ?", explication: "Ici on cherche le milieu de la partie la plus raide du saut. La méthode des tangentes, plus précise, est étudiée à l'expérience 15.", relation: "$C\\,V_0=C_TV_{e}$", conclusion: "On lit Ve sur l'axe des volumes.", etat: { ...vide(C2), v: arr(veDe(C2, 1, 10)) } },
    { question: "Et si le flacon est trop concentré ?", explication: "La burette ne suffit pas. On dilue d'abord, par exemple 10 fois, puis on dose la solution diluée.", relation: "$C_{flacon}=10\\times C_{diluée}$", conclusion: "Ne pas oublier le facteur de dilution à la fin.", etat: { ...vide(C4, 10), v: 10 } },
    { question: "Quelle est la démarche complète ?", explication: "Prélever, doser, tracer, identifier, lire Ve, calculer C, puis interpréter le milieu à l'équivalence avec les espèces formées.", conclusion: "Un résultat se vérifie : Ve doit tenir dans la burette et C rester plausible.", etat: { ...vide(C3), v: CAPACITE } },
  ],
  guidees: [
    { id: "g12-1", titre: "Un premier échantillon", situation: "Le flacon contient un acide. On le dose par la soude.", hypothese: "Comment sauras-tu que tu as passé l'équivalence ?", prediction: { question: "Quand on passe l'équivalence, le pH :", choix: ["fait un saut", "reste constant", "revient à sa valeur initiale"], bonne: 0 }, depart: vide(G1), manipulation: "Dose, lis Ve, calcule C et complète les quatre réponses, puis vérifie.", manipulee: (e) => e.graine === G1 && e.verif && analyse(e), solution: { ...reponses(G1, 1, 10), verif: true }, observation: (e) => `Avec une prise de ${mL(e.prise)}, tu as lu Ve = ${e.ve} mL et calculé C = ${e.conc} mol/L.`, exploitation: { question: "La relation utilisée est :", choix: ["C = C_T × Ve / V₀", "C = C_T × V₀ / Ve", "C = Ve / V₀"], bonne: 0, explication: "À l'équivalence, la quantité de titré initial égale la quantité de titrant apporté." }, conclusion: "Le volume équivalent donne la concentration." },
    { id: "g12-2", titre: "Acide fort ou faible ?", situation: "Un autre acide est dosé par la soude.", hypothese: "Quels indices de la courbe vas-tu regarder ?", prediction: { question: "Un acide faible se reconnaît notamment à :", choix: ["un saut centré en milieu basique", "une courbe qui descend", "un volume équivalent nul"], bonne: 0 }, depart: vide(G2), manipulation: "Réalise le dosage, complète les quatre réponses et vérifie.", manipulee: (e) => e.graine === G2 && e.verif && analyse(e), solution: { ...reponses(G2, 1, 10), verif: true }, observation: (e) => `pH initial ${fr(pH(dosageDe(e.graine, e.dil, e.prise), 0))} ; pH au volume équivalent ${fr(pH(dosageDe(e.graine, e.dil, e.prise), veDe(e.graine, e.dil, e.prise)))}.`, exploitation: { question: "Le milieu est basique à l'équivalence à cause :", choix: ["de l'excès de soude", "de la base conjuguée formée", "des ions Na⁺"], bonne: 1, explication: "L'ion éthanoate réagit un peu avec l'eau en donnant des ions hydroxyde." }, conclusion: "La courbe identifie l'acide faible." },
    { id: "g12-3", titre: "Une base inconnue", situation: "Le flacon contient une base. Le titrant est l'acide chlorhydrique.", hypothese: "Quelle allure attends-tu ?", prediction: { question: "La courbe de ce dosage :", choix: ["monte", "descend", "reste horizontale"], bonne: 1 }, depart: vide(G3), manipulation: "Prélève 20,0 mL cette fois, dose, complète et vérifie.", manipulee: (e) => e.graine === G3 && e.prise === 20 && e.verif && analyse(e), solution: { prise: 20, ...reponses(G3, 1, 20), verif: true }, observation: (e) => `Avec ${mL(e.prise)}, Ve = ${e.ve} mL : la prise d'essai est plus grande, le volume équivalent aussi. La concentration trouvée est ${e.conc} mol/L.`, exploitation: { question: "Si on double la prise d'essai, la concentration calculée :", choix: ["double", "est divisée par 2", "ne change pas"], bonne: 2, explication: "Ve double aussi : le rapport Ve / V₀ reste le même." }, conclusion: "C est une propriété du flacon, pas de la prise d'essai." },
    { id: "g12-4", titre: "Diluer avant de doser", situation: "Ce flacon est annoncé « concentré ».", hypothese: "Que se passe-t-il si tu le doses sans le diluer ?", prediction: { question: "Après dilution 10 fois, le volume équivalent est :", choix: ["10 fois plus petit", "inchangé", "10 fois plus grand"], bonne: 0 }, depart: vide(G4), manipulation: "Dilue 10 fois, dose, puis donne la concentration du flacon (pas celle de la solution diluée) et vérifie.", manipulee: (e) => e.graine === G4 && e.dil === 10 && e.verif && analyse(e), solution: { dil: 10, ...reponses(G4, 10, 10), verif: true }, observation: (e) => `Solution diluée dosée : Ve = ${e.ve} mL. Concentration du flacon : ${e.conc} mol/L.`, exploitation: { question: "Pour passer de la solution diluée au flacon, on :", choix: ["divise par 10", "multiplie par 10", "ajoute 10"], bonne: 1, explication: "La solution diluée est 10 fois moins concentrée que le flacon." }, conclusion: "Le facteur de dilution fait partie du calcul." },
  ],
  defis: [
    { id: "d12-1", niveau: "decouverte", tirer: (r) => {
      const config = choisir<Configuration>(r, ["fort-fort", "faible-forte"]);
      const graine = graineDe(config, false, entier(r, 100, 900));
      return { id: "d12-1", niveau: "decouverte", titre: "Acide fort ou faible ?", consigne: "Dose cet acide jusqu'à dépasser l'équivalence, puis choisis le type de dosage dans l'atelier.", donnees: [`Échantillon n° ${graine % 1000}.`], saisie: "etat", etat: { depart: vide(graine), solution: { type: config, v: arr(veDe(graine, 1, 10) + 2) }, cible: (e) => e.graine === graine && typeJuste(e) && e.v > veDe(e.graine, e.dil, e.prise) }, indices: ["Verse la soude jusqu'à voir tout le saut de pH.", "Observe le pH initial et le pH au milieu du saut."], correction: `C'est le dosage : ${SYSTEMES[config].nom}.` };
    } },
    { id: "d12-2", niveau: "decouverte", tirer: (r) => {
      const graine = graineDe(choisir(r, CONFIGS), false, entier(r, 100, 900));
      const ve = veDe(graine, 1, 20);
      return { id: "d12-2", niveau: "decouverte", titre: "Lire le volume équivalent", consigne: "Dose l'échantillon avec une prise de 20,0 mL et donne le volume équivalent (à 3 % près, 0,3 mL au plus).", donnees: [`Échantillon n° ${graine % 1000}.`], saisie: "nombre", nombre: { attendu: arr(ve), tolAbs: tolVe(ve), unite: "mL" }, etat: { cible: () => false, depart: vide(graine, 1, 20) }, indices: LECTURE, correction: `Le saut est centré vers ${mL(ve, 2)}.` };
    } },
    { id: "d12-3", niveau: "application", tirer: (r) => {
      const ct = choisir(r, [0.01, 0.0125, 0.015]);
      const v0 = choisir(r, [10, 20, 25]);
      const ve = surGrille(r, 7.4, 18.6, 0.2);
      const c = (ct * ve) / v0;
      return { id: "d12-3", niveau: "application", titre: "Calculer la concentration", consigne: "Calcule la concentration de la solution dosée, en mol/L.", donnees: [`Prise d'essai : ${mL(v0)}.`, `Titrant : ${conc(ct)}.`, `Volume équivalent lu : ${mL(ve)}.`], saisie: "nombre", nombre: { attendu: c, tolRel: 0.02, unite: "mol/L", invite: "Ex. 8,4e-3" }, indices: ["Écris l'égalité des quantités à l'équivalence.", "Isole la concentration inconnue."], correction: `$C=\\dfrac{C_TV_{e}}{V_0}$, soit ${conc(c)}.` };
    } },
    { id: "d12-4", niveau: "application", tirer: (r) => {
      const k = choisir(r, [5, 10, 20]);
      const ct = choisir(r, [0.01, 0.0125]);
      const ve = surGrille(r, 8.2, 16.8, 0.2);
      const c = (k * ct * ve) / 10;
      return { id: "d12-4", niveau: "application", titre: "Avec une dilution", consigne: "Calcule la concentration de la solution du flacon, en mol/L.", donnees: [`Le flacon est dilué ${k} fois.`, "On dose 10,0 mL de la solution diluée.", `Titrant : ${conc(ct)}.`, `Volume équivalent : ${mL(ve)}.`], saisie: "nombre", nombre: { attendu: c, tolRel: 0.02, unite: "mol/L", invite: "Ex. 0,084" }, indices: ["Calcule d'abord la concentration de la solution diluée.", "Reviens au flacon avec le facteur de dilution."], correction: `Solution diluée : ${conc(c / k)}. Flacon : ${k} fois plus, soit ${conc(c)}.` };
    } },
    defiAnalyse("d12-5", "raisonnement", false),
    { id: "d12-6", niveau: "raisonnement", tirer: (r) => {
      if (r() < 0.5) return defiAnalyse("d12-6", "raisonnement", true).tirer(r);
      const t = choisir(r, [
        { q: "Un acide inconnu dosé par la soude donne un pH supérieur à 8 à l'équivalence. Que conclure ?", j: "C'est un acide faible : sa base conjuguée rend le milieu basique", f: ["La soude est en excès à l'équivalence", "C'est un acide fort mal dosé"] },
        { q: "Une base inconnue dosée par l'acide chlorhydrique donne un pH inférieur à 6 à l'équivalence. Que conclure ?", j: "C'est une base faible : son acide conjugué rend le milieu acide", f: ["L'acide est en excès à l'équivalence", "C'est une base forte"] },
        { q: "Un acide dosé par la soude a un pH de 7 à l'équivalence à 25 °C. Quel est le plus probable ?", j: "C'est un acide fort : il ne reste que des ions spectateurs", f: ["C'est un acide faible très concentré", "L'équivalence n'est pas atteinte"] },
      ]);
      return { id: "d12-6", niveau: "raisonnement", titre: "Interpréter le milieu", consigne: t.q, donnees: [`Température : 25 °C. Prise d'essai : ${mL(entier(r, 10, 25))}.`], saisie: "choix", choix: melanger(r, t.j, t.f), indices: ["À l'équivalence, il n'y a d'excès d'aucun réactif.", "Cherche quelle espèce formée peut réagir avec l'eau."], correction: `Réponse : ${t.j}.` };
    } },
  ],
};
export default def;
