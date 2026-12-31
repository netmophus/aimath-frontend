"use client";

/** Expérience 8 — Convertir Ka et pKa (échelle logarithmique). */
import { COUPLES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { dec, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier, surGrille } from "@/lib/solutionsChimie/rng";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Alerte, Btn, Carte, ChampNombre, CurseurNombre, Grille, Riche, Selecteur } from "../commun";
import { fx, melanger } from "./aide07-12";

type Ref = CoupleId | "fictif";
interface E {
  sens: "ka" | "pka";
  txt: string;
  pas: number;
  a: Ref;
  b: Ref;
  xa: number;
  xb: number;
}
const OPTIONS: Array<{ id: Ref; libelle: string }> = [
  { id: "fictif", libelle: "Constante fictive (curseur)" },
  ...COUPLES.map((c) => ({ id: c.id as Ref, libelle: `Réel : ${c.acideTxt} / ${c.baseTxt}` })),
];
const pkaDe = (r: Ref, x: number) => (r === "fictif" ? x : couple(r).pKa);

/** Lecture de la saisie du convertisseur : renvoie Ka et pKa, ou null si la saisie est invalide. */
function convertir(e: Pick<E, "sens" | "txt">): { ka: number; pKa: number } | null {
  const l = lireNombre(e.txt);
  if (!l.ok) return null;
  if (e.sens === "ka") return l.valeur >= 1e-14 && l.valeur <= 1 ? { ka: l.valeur, pKa: -Math.log10(l.valeur) } : null;
  return l.valeur >= 0 && l.valeur <= 14 ? { ka: 10 ** -l.valeur, pKa: l.valeur } : null;
}

function Echelle({ a, b }: { a: number; b: number }) {
  const X = (p: number) => 20 + (p / 14) * 300;
  const marque = (p: number, nom: string, y: number, couleur: string) => (
    <g>
      <line x1={X(p)} y1={y + 4} x2={X(p)} y2="62" stroke={couleur} strokeWidth="2" strokeDasharray="3 2" />
      <text x={Math.min(300, Math.max(40, X(p)))} y={y} textAnchor="middle" fontSize="11" fontWeight="700" fill={couleur}>{nom} : pKa {dec(p)}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 340 112" role="img" aria-label={`Échelle logarithmique : A au pKa ${dec(a)}, B au pKa ${dec(b)}`} className="h-auto w-full max-w-[520px] rounded-lg border border-[#dbe7ff] bg-white">
      {marque(a, "A", 14, "#C2410C")}
      {marque(b, "B", 30, "#1D4ED8")}
      <line x1="20" y1="62" x2="320" y2="62" stroke="#102A66" strokeWidth="2" />
      {Array.from({ length: 15 }, (_, k) => (
        <g key={k}>
          <line x1={X(k)} y1="58" x2={X(k)} y2="66" stroke="#102A66" />
          {k % 2 === 0 && <text x={X(k)} y="79" textAnchor="middle" fontSize="11" fill="#475569">{k}</text>}
          {k % 2 === 0 && <text x={X(k)} y="93" textAnchor="middle" fontSize="9" fill="#475569">{sciTxt(10 ** -k, 1)}</text>}
        </g>
      ))}
      <text x="170" y="108" textAnchor="middle" fontSize="10" fill="#102A66">pKa (haut) et Ka (bas) : un pas de 1 = un facteur 10</text>
    </svg>
  );
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const v = convertir(e);
  const pa = pkaDe(e.a, e.xa);
  const pb = pkaDe(e.b, e.xb);
  const rapport = 10 ** (pb - pa);
  const grand = rapport >= 1 ? rapport : 1 / rapport;
  const facteur = [10, 100, 1000].find((f) => Math.abs(grand / f - 1) < 0.03);
  const etapes = v
    ? e.sens === "ka"
      ? [`$K_a=${texNb(v.ka, 3)}$`, `$\\log K_a\\approx ${fx(-v.pKa)}$`, `$\\mathrm{p}K_a=-\\log K_a\\approx ${fx(v.pKa)}$`]
      : [`$\\mathrm{p}K_a=${fx(v.pKa)}$`, `$\\log K_a=-\\mathrm{p}K_a=${fx(-v.pKa)}$`, `$K_a=10^{${fx(-v.pKa)}}\\approx ${texNb(v.ka)}$`]
    : [];
  const constante = (lettre: "A" | "B", r: Ref, x: number) => (
    <div className="flex min-w-0 flex-col gap-1">
      <Selecteur etiquette={`Constante ${lettre}`} valeur={r} options={OPTIONS} onChange={(n) => set(lettre === "A" ? { a: n } : { b: n })} disabled={!interactif} />
      {r === "fictif" && <CurseurNombre etiquette={`pKa ${lettre} (valeur fictive)`} valeur={x} min={0} max={14} pas={0.01} decimales={2} onChange={(n) => set(lettre === "A" ? { xa: n } : { xb: n })} disabled={!interactif} />}
      <p className="m-0"><Riche texte={`${r === "fictif" ? "Fictive" : "Couple réel"} : $K_a\\approx ${texNb(10 ** -pkaDe(r, x))}$`} /></p>
    </div>
  );
  return (
    <Grille>
      <Carte titre="Convertisseur">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sens de la conversion">
          <Btn pressed={e.sens === "ka"} plein={e.sens === "ka"} disabled={!interactif} onClick={() => set({ sens: "ka", txt: "", pas: 1 })}>Ka vers pKa</Btn>
          <Btn pressed={e.sens === "pka"} plein={e.sens === "pka"} disabled={!interactif} onClick={() => set({ sens: "pka", txt: "", pas: 1 })}>pKa vers Ka</Btn>
        </div>
        <ChampNombre etiquette={e.sens === "ka" ? "Valeur de Ka (de 1·10⁻¹⁴ à 1)" : "Valeur du pKa (de 0 à 14)"} valeur={e.txt} onChange={(txt) => set({ txt, pas: 1 })} disabled={!interactif} invite={e.sens === "ka" ? "Ex. 1,7e-5" : "Ex. 4,76"} />
        {!v && <Alerte>{e.txt.trim() === "" ? "Saisis une valeur pour lancer la conversion." : e.sens === "ka" ? "Saisie refusée : Ka doit être un nombre positif entre 1·10⁻¹⁴ et 1." : "Saisie refusée : le pKa doit être un nombre entre 0 et 14."}</Alerte>}
        {v && (
          <>
            <ol className="!m-0 !list-decimal !pl-5" aria-live="polite">
              {etapes.slice(0, e.pas).map((t) => <li key={t} className="!mb-1 min-w-0 overflow-x-auto"><Riche texte={t} /></li>)}
            </ol>
            <div><Btn disabled={!interactif || e.pas >= etapes.length} onClick={() => set({ pas: e.pas + 1 })}>Transformation suivante</Btn></div>
          </>
        )}
      </Carte>
      <Carte titre="Comparer deux constantes">
        {constante("A", e.a, e.xa)}
        {constante("B", e.b, e.xb)}
        <Echelle a={pa} b={pb} />
        <p className="m-0 font-semibold" role="status">
          <Riche texte={Math.abs(pa - pb) < 0.005 ? "Les deux constantes sont pratiquement égales." : `La constante ${rapport > 1 ? "A" : "B"} est ${sci(grand)} fois plus grande (écart de $\\mathrm{p}K_a$ : $${fx(Math.abs(pa - pb))}$).`} />
        </p>
        {facteur && <p className="m-0 rounded-lg bg-emerald-50 px-3 py-2 font-bold text-emerald-800">Facteur {facteur} : écart de pKa de {Math.round(Math.log10(facteur))}.</p>}
      </Carte>
    </Grille>
  );
}

const lu = (e: E, sens: E["sens"], val: number) => {
  const v = convertir(e);
  return e.sens === sens && !!v && Math.abs((sens === "ka" ? v.ka : v.pKa) / val - 1) < 0.02;
};
const ratio = (e: E) => 10 ** (pkaDe(e.b, e.xb) - pkaDe(e.a, e.xa));
const BASE: E = { sens: "ka", txt: "1,7e-5", pas: 1, a: "methanoique", b: "ethanoique", xa: 3, xb: 4 };

const def: ExperienceCab<E> = {
  num: 8,
  titre: "Convertir Ka et pKa",
  resume: "Passe de $K_a$ à $\\mathrm{p}K_a$ et inversement, puis compare deux constantes sur une échelle logarithmique.",
  objectifs: [2, 3],
  hypotheses: ["Constantes à 25 °C.", "Les valeurs réglées au curseur sont fictives : elles servent à raisonner, elles ne désignent aucun acide réel."],
  defaut: BASE,
  Atelier,
  etapes: [
    { question: "Pourquoi changer de notation ?", explication: "Les constantes d'acidité sont souvent de très petits nombres, écrits avec des puissances de dix.", relation: "$K_a=1{,}7\\cdot10^{-5}$", conclusion: "Un logarithme donne un nombre plus commode.", etat: { pas: 1 } },
    { question: "Comment calculer le pKa ?", explication: "On prend le logarithme décimal de $K_a$, puis on change son signe.", relation: "$\\mathrm{p}K_a=-\\log K_a$", conclusion: "Pour $1{,}7\\cdot10^{-5}$, on trouve environ $4{,}77$.", etat: { pas: 3 } },
    { question: "Comment revenir à Ka ?", explication: "On utilise la puissance de dix.", relation: "$K_a=10^{-\\mathrm{p}K_a}$", conclusion: "Les deux écritures contiennent la même information.", etat: { sens: "pka", txt: "4,76", pas: 3 } },
    { question: "Que signifie un écart de 1 entre deux pKa ?", explication: "Ici deux constantes fictives ont des $\\mathrm{p}K_a$ de 3 et 4.", relation: "$\\dfrac{10^{-3}}{10^{-4}}=10$", conclusion: "Un écart de 1 correspond à un facteur 10.", etat: { a: "fictif", b: "fictif" } },
    { question: "Et un écart de 3 ?", explication: "Les facteurs se multiplient : $10\\times10\\times10$.", relation: "$10^{3}=1000$", conclusion: "Le plus petit $\\mathrm{p}K_a$ correspond à la plus grande $K_a$.", etat: { a: "fictif", b: "fictif", xb: 6 } },
  ],
  guidees: [
    { id: "g8-1", titre: "De Ka au pKa", situation: "La constante de l'acide éthanoïque vaut environ $1{,}7\\cdot10^{-5}$.", hypothese: "Selon toi, le pKa sera-t-il un grand nombre ou un petit nombre négatif ?", prediction: { question: "Le pKa sera compris entre :", choix: ["−5 et −4", "4 et 5", "16 et 17"], bonne: 1 }, depart: { sens: "ka", txt: "", pas: 1 }, manipulation: "Saisis Ka = 1,7e-5 dans le convertisseur.", manipulee: (e) => lu(e, "ka", 1.7e-5), observation: (e) => `On obtient $\\mathrm{p}K_a\\approx ${fx(convertir(e)?.pKa ?? 0)}$.`, exploitation: { question: "Le signe moins dans $-\\log K_a$ sert à :", choix: ["obtenir un nombre positif", "changer l'unité", "diluer la solution"], bonne: 0, explication: "$K_a<1$ a un logarithme négatif." }, conclusion: "$\\mathrm{p}K_a=-\\log K_a$." },
    { id: "g8-2", titre: "Du pKa à Ka", situation: "Le couple NH₄⁺ / NH₃ a un pKa de 9,25.", hypothese: "Sa constante est-elle grande ou petite ?", prediction: { question: "Ka est de l'ordre de :", choix: ["$10^{9}$", "$10^{-5}$", "$10^{-10}$"], bonne: 2 }, depart: { sens: "ka", txt: "", pas: 1 }, manipulation: "Choisis « pKa vers Ka » et saisis 9,25.", manipulee: (e) => lu(e, "pka", 9.25), observation: (e) => `$K_a\\approx ${texNb(convertir(e)?.ka ?? 0)}$.`, exploitation: { question: "Quand le pKa augmente, la constante Ka :", choix: ["augmente", "diminue", "reste la même"], bonne: 1, explication: "$K_a=10^{-\\mathrm{p}K_a}$ décroît." }, conclusion: "$K_a=10^{-\\mathrm{p}K_a}$." },
    { id: "g8-3", titre: "Un facteur 10", situation: "Deux constantes fictives ont le même pKa, égal à 4.", hypothese: "Comment faire pour que A soit dix fois plus grande que B ?", prediction: { question: "Il faut donner à B un pKa égal à :", choix: ["5", "3", "40"], bonne: 0 }, depart: { a: "fictif", b: "fictif", xa: 4, xb: 4 }, manipulation: "Règle le pKa de B pour que A soit 10 fois plus grande que B.", manipulee: (e) => e.a === "fictif" && e.b === "fictif" && Math.abs(ratio(e) / 10 - 1) < 0.03, observation: (e) => `pKa A = ${dec(e.xa)} et pKa B = ${dec(e.xb)} : $K_a(A)/K_a(B)\\approx ${texNb(ratio(e))}$.`, exploitation: { question: "La plus grande constante correspond au pKa :", choix: ["le plus grand", "le plus petit", "égal à 7"], bonne: 1, explication: "Le signe moins inverse l'ordre." }, conclusion: "Un écart de 1 en pKa est un facteur 10 en Ka." },
    { id: "g8-4", titre: "Deux couples réels", situation: "On compare l'acide éthanoïque et l'ion ammonium.", hypothese: "Combien de fois leurs constantes diffèrent-elles, à ton avis ?", prediction: { question: "Le rapport des constantes est de l'ordre de :", choix: ["2", "$3\\cdot10^{4}$", "5"], bonne: 1 }, depart: { a: "methanoique", b: "benzoique" }, manipulation: "Choisis en A le couple éthanoïque et en B le couple de l'ammonium.", manipulee: (e) => e.a === "ethanoique" && e.b === "ammonium", observation: (e) => `La constante A est environ $${texNb(ratio(e))}$ fois la constante B (écart de pKa : $4{,}49$).`, exploitation: { question: "L'acide le plus fort des deux est :", choix: ["NH₄⁺", "ils sont égaux", "CH₃COOH"], bonne: 2, explication: "Sa constante est la plus grande (pKa le plus petit)." }, conclusion: "Un écart de quelques unités de pKa représente un très grand facteur." },
  ],
  defis: [
    { id: "d8-1", niveau: "decouverte", tirer: (r) => { const n = entier(r, 2, 11); return { id: "d8-1", niveau: "decouverte", titre: "Une puissance de dix", consigne: "Donne le pKa (valeur exacte).", donnees: [`Constante fictive $K_a=10^{-${n}}$`], saisie: "nombre", nombre: { attendu: n, tolAbs: 0.01 }, indices: ["Quel est le logarithme décimal d'une puissance de dix ?", "N'oublie pas le changement de signe."], correction: `$\\mathrm{p}K_a=-\\log 10^{-${n}}=${n}$.` }; } },
    { id: "d8-2", niveau: "decouverte", tirer: (r) => { const a = surGrille(r, 2, 6, 0.1); const d = surGrille(r, 0.5, 3, 0.1); const q = melanger(r, `X, de pKa ${dec(a, 1)}`, [`Y, de pKa ${dec(a + d, 1)}`, "Les deux sont égales"]); return { id: "d8-2", niveau: "decouverte", titre: "La plus grande constante", consigne: "Quel acide fictif a la plus grande Ka ?", donnees: [`Acide fictif X : $\\mathrm{p}K_a=${fx(a, 1)}$`, `Acide fictif Y : $\\mathrm{p}K_a=${fx(a + d, 1)}$`], saisie: "choix", choix: q, indices: ["Écris Ka en fonction du pKa.", "Attention au signe moins dans l'exposant."], correction: "$K_a=10^{-\\mathrm{p}K_a}$ : la plus grande constante correspond au plus petit $\\mathrm{p}K_a$, ici X." }; } },
    { id: "d8-3", niveau: "application", tirer: (r) => { const m = surGrille(r, 1.2, 9.8, 0.1); const n = entier(r, 3, 10); const v = n - Math.log10(m); return { id: "d8-3", niveau: "application", titre: "Calculer un pKa", consigne: "Calcule le pKa (deux décimales).", donnees: [`Constante fictive $K_a=${fx(m, 1)}\\cdot10^{-${n}}$`], saisie: "nombre", nombre: { attendu: v, tolAbs: 0.03 }, indices: [`Le résultat est compris entre ${n - 1} et ${n}.`, "Le logarithme d'un produit est la somme des logarithmes."], correction: `$\\mathrm{p}K_a=${n}-\\log ${fx(m, 1)}\\approx ${fx(v)}$.` }; } },
    { id: "d8-4", niveau: "application", tirer: (r) => { const p = surGrille(r, 2.5, 10.5, 0.01); return { id: "d8-4", niveau: "application", titre: "Calculer Ka", consigne: "Calcule Ka (deux chiffres significatifs, écriture du type 2,5e-5).", donnees: [`Constante fictive de $\\mathrm{p}K_a=${fx(p)}$`], saisie: "nombre", nombre: { attendu: 10 ** -p, tolRel: 0.05 }, indices: ["Utilise une puissance de dix d'exposant négatif.", "Tape 10 à la puissance moins le pKa sur ta calculatrice."], correction: `$K_a=10^{-${fx(p)}}\\approx ${texNb(10 ** -p)}$.` }; } },
    { id: "d8-5", niveau: "raisonnement", tirer: (r) => { const a = surGrille(r, 2, 5, 0.1); const d = surGrille(r, 1.2, 2.8, 0.1); const f = 10 ** d; return { id: "d8-5", niveau: "raisonnement", titre: "Combien de fois plus grande ?", consigne: "Calcule Ka(X)/Ka(Y) (deux chiffres significatifs).", donnees: [`X fictif : $\\mathrm{p}K_a=${fx(a, 1)}$`, `Y fictif : $\\mathrm{p}K_a=${fx(a + d, 1)}$`], saisie: "nombre", nombre: { attendu: f, tolRel: 0.05 }, indices: ["Seul l'écart des deux pKa intervient.", "Le quotient de deux puissances de dix se calcule avec la différence des exposants."], correction: `$K_a(X)/K_a(Y)=10^{${fx(d, 1)}}\\approx ${texNb(f)}$.` }; } },
    { id: "d8-6", niveau: "raisonnement", tirer: () => ({ id: "d8-6", niveau: "raisonnement", titre: "Cent fois plus grande", consigne: "Garde en A le couple éthanoïque et règle la constante fictive B pour qu'elle soit 100 fois plus grande que celle de A (pKa à 0,02 près).", donnees: ["$\\mathrm{p}K_a(\\mathrm{CH_3COOH/CH_3COO^-})=4{,}76$"], saisie: "etat", etat: { depart: { a: "ethanoique", b: "fictif", xb: 7 }, cible: (e) => e.a === "ethanoique" && e.b === "fictif" && Math.abs(e.xb - 2.76) <= 0.021, consigneCommande: "Agis sur le curseur du pKa de B." }, indices: ["Une constante plus grande a un pKa plus petit.", "Un facteur 100 correspond à un écart de deux unités."], correction: "$\\mathrm{p}K_a(B)=4{,}76-2=2{,}76$." }) },
  ],
};
export default def;
