"use client";

/** Expérience 5 — Base forte, base faible : soude (ou potasse) et ammoniac ou amine. */
import { BASES_AMINEES, BASES_FORTES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { baseFaible, baseForte, type Solution } from "@/lib/couplesAcideBase/moteur";
import { dec, pourcent, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { choisir, surGrille } from "@/lib/solutionsChimie/rng";
import { BarresLog, Becher, Carte, CurseurNombre, Grille, Populations, ResultatsTable, Selecteur } from "../commun";
import { defiChoix, defiEtat, defiNombre } from "./aide01-06";

interface E { x: number; fort: "NaOH" | "KOH"; id: CoupleId }
const fr = (x: number) => String(x).replace(".", "{,}");
/** « d'ammoniac », « d'éthylamine », « de méthylamine ». */
const de = (nom: string) => (/^[aeiouéè]/i.test(nom) ? `d'${nom}` : `de ${nom}`);

function Bac({ titre, s, b, bh }: { titre: string; s: Solution; b: string; bh: string }) {
  const estForte = s.type === "baseForte";
  const reste = estForte ? 0 : s.base;
  const forme = estForte ? s.spectateur : s.acide;
  return (
    <Carte titre={titre}>
      <Becher titre={b} legende={`pH ${dec(s.pH)}`} />
      <ResultatsTable lignes={[
        { grandeur: "pH", valeur: dec(s.pH) },
        { grandeur: "$[\\mathrm{H_3O^+}]$ (mol/L)", valeur: sci(s.h) },
        { grandeur: "$[\\mathrm{OH^-}]$ (mol/L)", valeur: sci(s.oh) },
        { grandeur: estForte ? "solide dissous restant" : "base restante (mol/L)", valeur: estForte ? "pratiquement aucun" : sci(reste) },
        { grandeur: estForte ? "cation métallique (mol/L)" : "acide conjugué (mol/L)", valeur: sci(forme) },
        { grandeur: "coefficient d'ionisation $\\alpha$", valeur: estForte ? "$1$" : pourcent(s.alpha, 3) },
      ]} />
      <Populations titre="Devenir de la base apportée" especes={[
        { nom: b, valeur: reste, couleur: "#1D4ED8", forme: "carre" },
        { nom: bh, valeur: forme, couleur: "#C2410C", forme: "rond" },
      ]} />
      <BarresLog titre="Concentrations" items={[
        { nom: "OH⁻", valeur: s.oh, texte: sciTxt(s.oh), couleur: "#0F766E" },
        { nom: "H₃O⁺", valeur: s.h, texte: sciTxt(s.h), couleur: "#DC2626" },
        { nom: b, valeur: reste, texte: estForte ? "dissociation totale" : sciTxt(reste), couleur: "#1D4ED8" },
        { nom: bh, valeur: forme, texte: sciTxt(forme), couleur: "#C2410C" },
      ]} />
    </Carte>
  );
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const C = 10 ** e.x;
  const c = couple(e.id);
  const F = BASES_FORTES.find((a) => a.id === e.fort) ?? BASES_FORTES[0];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Carte titre="Réglages communs aux deux béchers">
        <CurseurNombre etiquette="Concentration apportée C (mol/L)" valeur={e.x} min={-6} max={-1} pas={0.25} format={(x) => sciTxt(10 ** x)} onChange={(x) => set({ x })} disabled={!interactif} />
        <Selecteur etiquette="Base forte" valeur={e.fort} options={[{ id: "NaOH", libelle: "hydroxyde de sodium" }, { id: "KOH", libelle: "hydroxyde de potassium" }]} onChange={(v) => set({ fort: v })} disabled={!interactif} />
        <Selecteur etiquette="Base faible" valeur={e.id} options={BASES_AMINEES.map((a) => ({ id: a.id, libelle: a.nomBase }))} onChange={(id) => set({ id })} disabled={!interactif} />
      </Carte>
      <Grille>
        <Bac titre="Base forte" s={baseForte(C)} b={F.id} bh={F.ionTxt} />
        <Bac titre="Base faible" s={baseFaible(C, c.pKa)} b={c.baseTxt} bh={c.acideTxt} />
      </Grille>
    </div>
  );
}

const NH = couple("ammonium").pKa;
const faible = (x: number) => baseFaible(10 ** x, NH);
const BASE: E = { x: -2, fort: "NaOH", id: "ammonium" };
const vers = (x: number) => (e: E) => Math.abs(e.x - x) < 0.01 && e.id === "ammonium";
const obs = (e: E) => `À $C=${texNb(10 ** e.x)}$ mol/L : pH ${dec(baseForte(10 ** e.x).pH)} pour la base forte, pH ${dec(faible(e.x).pH)} pour l'ammoniac, dont $\\alpha=$ ${pourcent(faible(e.x).alpha, 3)}.`;

const def: ExperienceCab<E> = {
  num: 5,
  titre: "Base forte, base faible",
  resume: "Soude et ammoniac ou amine.",
  objectifs: [1, 5, 7, 9, 12],
  hypotheses: ["25 °C, solutions diluées ; l'autoprotolyse de l'eau est prise en compte.", "La base forte est totalement dissociée ; la base faible réagit partiellement avec l'eau."],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Que devient la soude dans l'eau ?", explication: "L'hydroxyde de sodium se sépare totalement en ions.", equation: "$\\mathrm{NaOH}$ $\\rightarrow$ $\\mathrm{Na^+ + OH^-}$", conclusion: "$\\mathrm{Na^+}$ est un ion spectateur.", etat: BASE },
    { question: "Et l'ammoniac ?", explication: "Il reçoit un proton de l'eau, mais en partie seulement.", equation: "$\\mathrm{NH_3 + H_2O}$ $\\rightleftharpoons$ $\\mathrm{NH_4^+ + OH^-}$", conclusion: "$\\mathrm{NH_3}$ et $\\mathrm{NH_4^+}$ coexistent.", etat: BASE },
    { question: "Quel rôle joue l'eau ici ?", explication: "Elle cède un proton à l'ammoniac.", relation: "$\\mathrm{H_2O/OH^-}$", conclusion: "Face à une base, l'eau est un acide.", etat: BASE },
    { question: "Comment mesurer l'avancement ?", explication: "Le coefficient d'ionisation est la fraction de base transformée.", relation: "$\\alpha=\\dfrac{[\\mathrm{BH^+}]}{C}$", conclusion: "Il augmente quand on dilue, sans que la base devienne forte.", etat: { x: -4 } },
  ],
  guidees: [
    { id: "g05-1", titre: "Comparer les pH", situation: "Soude et ammoniac ont la même concentration.", hypothese: "Les deux solutions ont-elles le même pH ?", prediction: { question: "Le pH de l'ammoniac sera :", choix: ["plus grand", "plus petit", "identique"], bonne: 1 }, depart: { ...BASE, x: -4 }, manipulation: "Règle C sur 0,010 mol/L (10⁻²).", manipulee: vers(-2), observation: obs, exploitation: { question: "La solution d'ammoniac contient :", choix: ["moins d'ions $\\mathrm{OH^-}$ que la soude", "plus d'ions $\\mathrm{OH^-}$", "aucun ion $\\mathrm{OH^-}$"], bonne: 0, explication: "Sa réaction avec l'eau est limitée." }, conclusion: "À concentration égale, la base faible donne un pH moins élevé." },
    { id: "g05-2", titre: "Diluer l'ammoniac", situation: "On dilue la solution d'ammoniac.", hypothese: "La proportion transformée change-t-elle ?", prediction: { question: "Quand C diminue, $\\alpha$ :", choix: ["diminue", "ne change pas", "augmente"], bonne: 2 }, depart: BASE, manipulation: "Règle C sur 10⁻⁴ mol/L.", manipulee: vers(-4), observation: obs, exploitation: { question: "Le pH de la solution diluée est :", choix: ["plus petit qu'avant, mais supérieur à 7", "inférieur à 7", "égal à 14"], bonne: 0, explication: "Diluer rapproche de 7 sans le franchir." }, conclusion: "La dilution augmente α sans rendre la base forte." },
    { id: "g05-3", titre: "Choisir une amine", situation: "La méthylamine a un couple de pKa 10,66, plus grand que 9,25.", hypothese: "Quelle base est la plus forte ?", prediction: { question: "À concentration égale, la méthylamine donnera un pH :", choix: ["plus petit que l'ammoniac", "plus grand que l'ammoniac", "égal"], bonne: 1 }, depart: BASE, manipulation: "Sans changer C, choisis la méthylamine.", manipulee: (e) => e.id === "methylammonium" && Math.abs(e.x + 2) < 0.01, observation: (e) => `pH ${dec(baseFaible(10 ** e.x, couple(e.id).pKa).pH)} contre ${dec(faible(e.x).pH)} pour l'ammoniac.`, exploitation: { question: "Plus le pKa du couple est grand :", choix: ["plus la base est faible", "plus la solution est concentrée", "plus la base est forte"], bonne: 2, explication: "La base la plus forte correspond au plus grand pKa." }, conclusion: "La méthylamine est plus forte que l'ammoniac, mais reste faible." },
    { id: "g05-4", titre: "Très grande dilution", situation: "La soude est diluée à l'extrême.", hypothese: "Une base très diluée peut-elle devenir acide ?", prediction: { question: "À C = 10⁻⁶ mol/L, le pH de la soude est proche de :", choix: ["8", "6", "14"], bonne: 0 }, depart: BASE, manipulation: "Règle C sur 10⁻⁶ mol/L.", manipulee: vers(-6), observation: obs, exploitation: { question: "Dans cette solution, les ions $\\mathrm{H_3O^+}$ sont :", choix: ["absents", "minoritaires mais présents", "majoritaires devant $\\mathrm{OH^-}$"], bonne: 1, explication: "$[\\mathrm{H_3O^+}]$ est faible, jamais nulle." }, conclusion: "Une base diluée reste basique ; le pH tend vers 7." },
  ],
  defis: [
    defiNombre("d05-1", "decouverte", (r) => {
      const x = choisir(r, [-1, -2, -3, -4]);
      return { titre: "pH d'une base forte", consigne: "Calcule le pH (une décimale).", donnees: [`Hydroxyde de sodium, $C=${texNb(10 ** x)}$ mol/L.`, "$K_e=10^{-14}$."], attendu: baseForte(10 ** x).pH, tolAbs: 0.05, indices: ["La dissociation est totale : que vaut $[\\mathrm{OH^-}]$ ?", "Utilise $K_e$ pour trouver $[\\mathrm{H_3O^+}]$."], correction: `$[\\mathrm{OH^-}]=C$, $[\\mathrm{H_3O^+}]=K_e/C$, donc $\\mathrm{pH}=${fr(14 + x)}$.` };
    }),
    defiChoix("d05-2", "decouverte", (r) => {
      const c = choisir(r, BASES_AMINEES);
      return { titre: "Espèces présentes", consigne: "Quelle description convient à cette solution ?", donnees: [`Solution aqueuse ${de(c.nomBase)} (base faible).`], options: ["La base et son acide conjugué coexistent", "Il ne reste que l'acide conjugué", "Aucun ion ne se forme"], indices: ["La transformation est-elle totale ?", "Une transformation limitée laisse des réactifs."], correction: `La transformation est limitée : $${c.base}$ et $${c.acide}$ coexistent.` };
    }),
    defiNombre("d05-3", "application", (r) => {
      const c = choisir(r, BASES_AMINEES);
      const C = surGrille(r, 2, 10, 1) * 1e-3;
      const s = baseFaible(C, c.pKa);
      return { titre: "Ionisation d'une base", consigne: "Calcule α en pourcentage, avec deux chiffres significatifs.", donnees: [`Solution ${de(c.nomBase)}, $C=${texNb(C)}$ mol/L.`, `pH mesuré : $${fr(Number(s.pH.toFixed(3)))}$ ; $K_e=10^{-14}$.`, "On admet que $[\\mathrm{BH^+}]=[\\mathrm{OH^-}]$."], attendu: 100 * s.alpha, tolRel: 0.05, unite: "%", indices: ["Calcule d'abord $[\\mathrm{H_3O^+}]$, puis $[\\mathrm{OH^-}]$.", "$\\alpha$ est le rapport de $[\\mathrm{BH^+}]$ à $C$."], correction: `$[\\mathrm{OH^-}]=K_e/10^{-\\mathrm{pH}}\\approx${texNb(s.oh)}$ mol/L, donc $\\alpha\\approx$ ${pourcent(s.alpha)}.` };
    }),
    defiEtat<E>("d05-4", "application", (r) => {
      const x = choisir(r, [-4.5, -4, -3.5, -3, -1]);
      return { titre: "Régler la soude", consigne: `Règle la concentration pour que la base forte ait un pH de $${fr(14 + x)}$ (à 0,1 près).`, donnees: ["$K_e=10^{-14}$, 25 °C."], depart: { ...BASE, x: -2 }, cible: (e) => Math.abs(e.x - x) < 0.01, commande: "Agis sur le curseur de concentration.", indices: ["Passe par la concentration en ions hydroxyde.", "$[\\mathrm{OH^-}]=K_e/10^{-\\mathrm{pH}}$ et $C=[\\mathrm{OH^-}]$."], correction: `$C=10^{\\mathrm{pH}-14}\\approx${texNb(10 ** x)}$ mol/L.` };
    }),
    defiChoix("d05-5", "raisonnement", (r) => {
      const [fortePKa, faiblePKa] = choisir(r, [["methylammonium", "ammonium"], ["ethylammonium", "ammonium"]] as const);
      const a = couple(fortePKa);
      const b = couple(faiblePKa);
      return { titre: "La base la plus forte", consigne: "À concentration égale, quelle solution a le pH le plus élevé ?", donnees: [`${a.nomBase} : $\\mathrm{p}K_a=${texNb(a.pKa, 4)}$.`, `${b.nomBase} : $\\mathrm{p}K_a=${texNb(b.pKa, 3)}$.`], options: [a.nomBase, b.nomBase, "Les deux ont le même pH"], indices: ["Le pKa est celui du couple acide conjugué/base.", "Un grand pKa signifie un acide conjugué très faible."], correction: `Le couple ${de(a.nomBase)} a le plus grand pKa : c'est la base la plus forte, donc le pH le plus élevé.` };
    }),
    defiNombre("d05-6", "raisonnement", (r) => {
      const x = choisir(r, [-1, -2, -3]);
      const s = faible(x);
      return { titre: "Comparer les hydroxydes", consigne: "Combien de fois la soude contient-elle plus d'ions OH⁻ que l'ammoniac (deux chiffres significatifs) ?", donnees: [`Deux solutions de concentration $C=${texNb(10 ** x)}$ mol/L.`, `pH de la solution d'ammoniac : $${fr(Number(s.pH.toFixed(3)))}$ ; $K_e=10^{-14}$.`], attendu: 10 ** x / s.oh, tolRel: 0.05, indices: ["Trouve $[\\mathrm{OH^-}]$ dans chaque bécher.", "Fais le quotient."], correction: `$${texNb(10 ** x)}/${texNb(s.oh)}\\approx${texNb(10 ** x / s.oh)}$.` };
    }),
  ],
};
export default def;
