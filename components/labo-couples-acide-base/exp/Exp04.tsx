"use client";

/** Expérience 4 — Acide fort, acide faible : deux béchers à la même concentration. */
import { ACIDES_FAIBLES, ACIDES_FORTS, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { acideFaible, acideFort, type Solution } from "@/lib/couplesAcideBase/moteur";
import { dec, pourcent, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { BarresLog, Becher, Carte, CurseurNombre, Grille, Populations, ResultatsTable, Selecteur } from "../commun";
import { defiChoix, defiEtat, defiNombre } from "./aide01-06";

interface E { x: number; fort: (typeof ACIDES_FORTS)[number]["id"]; id: CoupleId }
const fr = (x: number) => String(x).replace(".", "{,}");
const fort = (id: E["fort"]) => ACIDES_FORTS.find((a) => a.id === id) ?? ACIDES_FORTS[0];

function Bac({ titre, s, ah, a }: { titre: string; s: Solution; ah: string; a: string }) {
  const estFort = s.type === "acideFort";
  const reste = estFort ? 0 : s.acide;
  const forme = estFort ? s.spectateur : s.base;
  return (
    <Carte titre={titre}>
      <Becher titre={ah} legende={`pH ${dec(s.pH)}`} />
      <ResultatsTable lignes={[
        { grandeur: "pH", valeur: dec(s.pH) },
        { grandeur: "$[\\mathrm{H_3O^+}]$ (mol/L)", valeur: sci(s.h) },
        { grandeur: "$[\\mathrm{OH^-}]$ (mol/L)", valeur: sci(s.oh) },
        { grandeur: "forme acide restante (mol/L)", valeur: estFort ? "pratiquement aucune" : sci(reste) },
        { grandeur: "base conjuguée (mol/L)", valeur: sci(forme) },
        { grandeur: "coefficient d'ionisation $\\alpha$", valeur: estFort ? "$1$" : pourcent(s.alpha, 3) },
      ]} />
      <Populations titre="Devenir de l'acide apporté" especes={[
        { nom: ah, valeur: reste, couleur: "#C2410C", forme: "rond" },
        { nom: a, valeur: forme, couleur: "#1D4ED8", forme: "carre" },
      ]} />
      <BarresLog titre="Concentrations" items={[
        { nom: "H₃O⁺", valeur: s.h, texte: sciTxt(s.h), couleur: "#DC2626" },
        { nom: "OH⁻", valeur: s.oh, texte: sciTxt(s.oh), couleur: "#0F766E" },
        { nom: ah, valeur: reste, texte: estFort ? "transformation totale" : sciTxt(reste), couleur: "#C2410C" },
        { nom: a, valeur: forme, texte: sciTxt(forme), couleur: "#1D4ED8" },
      ]} />
    </Carte>
  );
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const C = 10 ** e.x;
  const c = couple(e.id);
  const F = fort(e.fort);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Carte titre="Réglages communs aux deux béchers">
        <CurseurNombre etiquette="Concentration apportée C (mol/L)" valeur={e.x} min={-6} max={-1} pas={0.25} format={(x) => sciTxt(10 ** x)} onChange={(x) => set({ x })} disabled={!interactif} />
        <Selecteur etiquette="Acide fort" valeur={e.fort} options={ACIDES_FORTS.map((a) => ({ id: a.id, libelle: a.nom }))} onChange={(v) => set({ fort: v })} disabled={!interactif} />
        <Selecteur etiquette="Acide faible" valeur={e.id} options={ACIDES_FAIBLES.map((a) => ({ id: a.id, libelle: a.nomAcide }))} onChange={(id) => set({ id })} disabled={!interactif} />
        <p className="m-0">La concentration se règle au curseur ; la force, elle, dépend de l&apos;acide choisi.</p>
      </Carte>
      <Grille>
        <Bac titre="Acide fort" s={acideFort(C)} ah={F.id === "HNO3" ? "HNO₃" : F.id} a={F.ionTxt} />
        <Bac titre="Acide faible" s={acideFaible(C, c.pKa)} ah={c.acideTxt} a={c.baseTxt} />
      </Grille>
    </div>
  );
}

const PKA = couple("ethanoique").pKa;
const faible = (x: number) => acideFaible(10 ** x, PKA);
const BASE: E = { x: -2, fort: "HCl", id: "ethanoique" };
const vers = (x: number) => (e: E) => Math.abs(e.x - x) < 0.01 && e.id === "ethanoique";
const obs = (e: E) => `À $C=${texNb(10 ** e.x)}$ mol/L : pH ${dec(acideFort(10 ** e.x).pH)} pour l'acide fort, pH ${dec(faible(e.x).pH)} pour l'acide éthanoïque, dont $\\alpha=$ ${pourcent(faible(e.x).alpha, 3)}.`;

const def: ExperienceCab<E> = {
  num: 4,
  titre: "Acide fort, acide faible",
  resume: "Deux béchers à concentration égale.",
  objectifs: [1, 7, 9, 12],
  hypotheses: ["25 °C, solutions diluées ; l'autoprotolyse de l'eau est prise en compte.", "L'acide fort réagit totalement avec l'eau ; l'acide faible seulement en partie."],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Que devient un acide fort dans l'eau ?", explication: "Toutes les molécules cèdent leur proton à l'eau.", equation: "$\\mathrm{HCl + H_2O}$ $\\rightarrow$ $\\mathrm{H_3O^+ + Cl^-}$", conclusion: "Il ne reste pratiquement que la base conjuguée.", etat: BASE },
    { question: "Et un acide faible ?", explication: "La transformation est limitée : des molécules d'acide restent.", equation: "$\\mathrm{CH_3COOH + H_2O}$ $\\rightleftharpoons$ $\\mathrm{CH_3COO^- + H_3O^+}$", conclusion: "Acide et base conjuguée coexistent.", etat: BASE },
    { question: "Comment mesurer l'avancement ?", explication: "Le coefficient d'ionisation est la fraction d'acide transformée.", relation: "$\\alpha=\\dfrac{[\\mathrm{A^-}]}{C}$", conclusion: "$\\alpha=1$ pour un acide fort ; $\\alpha<1$ pour un acide faible.", etat: BASE },
    { question: "La dilution change-t-elle la force ?", explication: "En diluant, $\\alpha$ de l'acide faible augmente, mais sa constante d'acidité ne change pas.", conclusion: "Force et concentration sont deux notions différentes.", etat: { x: -4 } },
    { question: "Que se passe-t-il en solution très diluée ?", explication: "Les ions venant de l'eau ne sont plus négligeables : le pH reste inférieur à 7.", conclusion: "Un acide très dilué ne devient jamais basique.", etat: { x: -6 } },
  ],
  guidees: [
    { id: "g04-1", titre: "Même concentration, même pH ?", situation: "Deux béchers contiennent de l'acide chlorhydrique et de l'acide éthanoïque de même concentration.", hypothese: "Les deux solutions ont-elles le même pH ?", prediction: { question: "À concentration égale, le pH de l'acide éthanoïque sera :", choix: ["plus petit", "égal", "plus grand"], bonne: 2 }, depart: { ...BASE, x: -4 }, manipulation: "Règle C sur 0,010 mol/L (10⁻²).", manipulee: vers(-2), observation: obs, exploitation: { question: "L'acide éthanoïque produit moins de $\\mathrm{H_3O^+}$ parce que :", choix: ["sa transformation est limitée", "il est moins concentré", "il ne contient pas d'hydrogène"], bonne: 0, explication: "Les concentrations apportées sont égales ; seule une partie des molécules réagit." }, conclusion: "À concentration égale, l'acide faible donne un pH plus élevé." },
    { id: "g04-2", titre: "Diluer un acide faible", situation: "On dilue la solution d'acide éthanoïque.", hypothese: "La proportion de molécules ionisées change-t-elle ?", prediction: { question: "Quand C diminue, $\\alpha$ :", choix: ["diminue", "augmente", "reste égal à 1"], bonne: 1 }, depart: BASE, manipulation: "Règle C sur 10⁻⁴ mol/L.", manipulee: vers(-4), observation: obs, exploitation: { question: "Après dilution, l'acide éthanoïque est :", choix: ["devenu un acide fort", "toujours un acide faible", "devenu une base"], bonne: 1, explication: "$K_a$ n'a pas changé ; il reste des molécules d'acide." }, conclusion: "La dilution favorise l'ionisation sans changer la force." },
    { id: "g04-3", titre: "Concentré mais faible", situation: "On prépare une solution concentrée d\'acide éthanoïque et on la compare à l\'acide chlorhydrique de même concentration.", hypothese: "Un acide concentré est-il forcément fort ?", prediction: { question: "À 0,10 mol/L, la fraction d'acide éthanoïque ionisée est :", choix: ["environ 1 %", "environ 50 %", "100 %"], bonne: 0 }, depart: { ...BASE, x: -3 }, manipulation: "Règle C sur 0,10 mol/L (10⁻¹).", manipulee: vers(-1), observation: obs, exploitation: { question: "Le mot « fort » désigne :", choix: ["une grande concentration", "une couleur intense", "une réaction totale avec l'eau"], bonne: 2, explication: "La force est une propriété de l'acide, pas de la solution." }, conclusion: "Concentré ne veut pas dire fort." },
    { id: "g04-4", titre: "Choisir un acide faible plus fort", situation: "Parmi les acides faibles, les pKa sont différents.", hypothese: "Deux acides faibles de même concentration donnent-ils le même pH ?", prediction: { question: "L'acide méthanoïque (pKa 3,75), comparé à l'éthanoïque (pKa 4,76), donnera un pH :", choix: ["plus petit", "plus grand", "identique"], bonne: 0 }, depart: BASE, manipulation: "Sans changer C, choisis l'acide méthanoïque.", manipulee: (e) => e.id === "methanoique" && Math.abs(e.x + 2) < 0.01, observation: (e) => `pH ${dec(acideFaible(10 ** e.x, couple(e.id).pKa).pH)} contre ${dec(faible(e.x).pH)} pour l'acide éthanoïque.`, exploitation: { question: "Plus le pKa est petit :", choix: ["plus l'acide est faible", "plus l'acide est fort", "plus la solution est diluée"], bonne: 1, explication: "Un petit pKa correspond à un grand $K_a$." }, conclusion: "On compare les acides faibles grâce au pKa." },
  ],
  defis: [
    defiNombre("d04-1", "decouverte", (r) => {
      const x = choisir(r, [-1, -2, -3, -4]);
      return { titre: "pH d'un acide fort", consigne: "Calcule le pH (une décimale).", donnees: [`Acide chlorhydrique, $C=${texNb(10 ** x)}$ mol/L, à 25 °C.`], attendu: acideFort(10 ** x).pH, tolAbs: 0.05, indices: ["L'acide fort réagit totalement.", "$[\\mathrm{H_3O^+}]=C$ ici."], correction: `$[\\mathrm{H_3O^+}]=C$, donc $\\mathrm{pH}=-\\log C=${fr(-x)}$.` };
    }),
    defiChoix("d04-2", "decouverte", (r) => {
      const c = choisir(r, ACIDES_FAIBLES);
      return { titre: "Espèces d'une solution forte", consigne: "Quelle espèce n'est pratiquement pas présente dans une solution d'acide nitrique ?", donnees: ["Acide nitrique : acide fort.", `(À distinguer d'un acide faible comme l'acide ${c.nomAcide.replace("acide ", "")}.)`], options: ["$\\mathrm{HNO_3}$", "$\\mathrm{NO_3^-}$", "$\\mathrm{H_3O^+}$"], indices: ["Que veut dire « transformation totale » ?", "Cherche le réactif introduit."], correction: "La transformation est totale : il ne reste pratiquement pas de molécules $\\mathrm{HNO_3}$." };
    }),
    defiNombre("d04-3", "application", (r) => {
      const c = choisir(r, ACIDES_FAIBLES.slice(1));
      const C = surGrille(r, 1, 10, 1) * 1e-3;
      const s = acideFaible(C, c.pKa);
      return { titre: "Coefficient d'ionisation", consigne: "Calcule α en pourcentage, avec deux chiffres significatifs.", donnees: [`Solution d'${c.nomAcide}, $C=${texNb(C)}$ mol/L.`, `pH mesuré : $${fr(Number(s.pH.toFixed(3)))}$.`, "On admet que $[\\mathrm{A^-}]=[\\mathrm{H_3O^+}]$."], attendu: 100 * s.alpha, tolRel: 0.05, unite: "%", indices: ["Calcule d'abord la concentration en ions hydronium.", "$\\alpha$ est le rapport de $[\\mathrm{A^-}]$ à $C$."], correction: `$[\\mathrm{H_3O^+}]=10^{-\\mathrm{pH}}\\approx${texNb(s.h)}$ mol/L, puis $\\alpha=[\\mathrm{H_3O^+}]/C\\approx$ ${pourcent(s.alpha)}.` };
    }),
    defiEtat<E>("d04-4", "application", (r) => {
      const x = choisir(r, [-5, -4.5, -4, -3.5]);
      const p = acideFort(10 ** x).pH;
      return { titre: "Obtenir un pH", consigne: `Règle la concentration pour que l'acide fort ait un pH de $${fr(Number(p.toFixed(1)))}$ (à 0,1 près).`, donnees: ["Acide fort, à 25 °C."], depart: { ...BASE, x: -2 }, cible: (e) => Math.abs(e.x - x) < 0.01, commande: "Agis sur le curseur de concentration.", indices: ["Pour un acide fort pas trop dilué, C est liée simplement au pH.", "$C=10^{-\\mathrm{pH}}$."], correction: `$C=10^{-\\mathrm{pH}}\\approx${texNb(10 ** x)}$ mol/L.` };
    }),
    defiChoix("d04-5", "raisonnement", (r) => {
      const [pH, k] = choisir(r, [[2.9, 1], [3.4, 2], [3.9, 3]] as const);
      return { titre: "Fort ou faible ?", consigne: "Que peux-tu conclure sur cet acide ?", donnees: [`Solution de concentration $C=10^{-${k}}$ mol/L.`, `pH mesuré : $${fr(pH)}$.`], options: ["Il est faible : [H₃O⁺] est inférieure à C", "Il est fort : le pH est inférieur à 7", "On ne peut rien dire sans sa couleur"], indices: ["Calcule le pH qu'aurait un acide fort de même concentration.", "Compare $10^{-\\mathrm{pH}}$ à $C$."], correction: `Un acide fort donnerait $\\mathrm{pH}=${k}$. Ici $[\\mathrm{H_3O^+}]<C$ : la transformation est limitée.` };
    }),
    defiNombre("d04-6", "raisonnement", (r) => {
      const x = choisir(r, [-1, -2, -3]);
      const s = faible(x);
      return { titre: "Comparer les ions hydronium", consigne: "Combien de fois la solution d'acide fort contient-elle plus d'ions hydronium que l'autre (deux chiffres significatifs) ?", donnees: [`Deux solutions de concentration $C=${texNb(10 ** x)}$ mol/L.`, "Acide chlorhydrique et acide éthanoïque.", `pH de la solution d'acide éthanoïque : $${fr(Number(s.pH.toFixed(3)))}$.`], attendu: acideFort(10 ** x).h / s.h, tolRel: 0.05, indices: ["Trouve $[\\mathrm{H_3O^+}]$ dans chaque bécher.", "Fais le quotient."], correction: `$${texNb(acideFort(10 ** x).h)}/${texNb(s.h)}\\approx${texNb(acideFort(10 ** x).h / s.h)}$.` };
    }),
  ],
};
export default def;
