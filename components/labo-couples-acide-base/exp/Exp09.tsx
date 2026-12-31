"use client";

/** Expérience 9 — Classer les couples sur une échelle des pKa. */
import { COUPLES, couple, type CoupleId } from "@/lib/couplesAcideBase/donnees";
import { dec, sci, sciTxt, texNb } from "@/lib/couplesAcideBase/format";
import type { AtelierProps, ExperienceCab } from "@/lib/couplesAcideBase/types";
import { entier, type Rng } from "@/lib/solutionsChimie/rng";
import { Btn, Carte, Grille, Riche } from "../commun";
import { fx, Jeton, melanger } from "./aide07-12";

interface E { sansEchelle?: boolean;
  /** Ordre choisi par l'élève, de l'acide le plus fort (haut) au plus faible. */
  ordre: CoupleId[];
  echelle: boolean;
}
const trier = (ids: CoupleId[]) => [...ids].sort((a, b) => couple(a).pKa - couple(b).pKa);
const classe = (ids: CoupleId[]) => ids.length > 1 && trier(ids).join() === ids.join();
const exactement = (e: E, ids: CoupleId[]) => classe(e.ordre) && trier(ids).join() === e.ordre.join();
const nom = (id: CoupleId) => `${couple(id).acideTxt} / ${couple(id).baseTxt}`;

function Echelle({ ids }: { ids: CoupleId[] }) {
  const tries = trier(ids);
  const h = 30 + tries.length * 36;
  const Y = (p: number) => 20 + ((p - 2) / 10) * (h - 35);
  return (
    <svg viewBox={`0 0 320 ${h}`} role="img" aria-label={`Échelle des pKa : ${tries.map((i) => `${nom(i)} ${dec(couple(i).pKa)}`).join(" ; ")}`} className="h-auto w-full max-w-[420px] rounded-lg border border-[#dbe7ff] bg-white">
      <line x1="40" y1="12" x2="40" y2={h - 8} stroke="#102A66" strokeWidth="2" />
      <text x="40" y="9" textAnchor="middle" fontSize="10" fill="#102A66">pKa</text>
      {tries.map((id, k) => {
        const yt = 30 + k * 36;
        return (
          <g key={id}>
            <circle cx="40" cy={Y(couple(id).pKa)} r="4" fill="#2563EB" />
            <line x1="44" y1={Y(couple(id).pKa)} x2="70" y2={yt - 4} stroke="#2563EB" />
            <text x="74" y={yt - 6} fontSize="12" fontWeight="700" fill="#102A66">{nom(id)}</text>
            <text x="74" y={yt + 9} fontSize="11" fill="#475569">pKa {dec(couple(id).pKa)} ; Ka {sciTxt(couple(id).ka)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Atelier({ e, set, interactif }: AtelierProps<E>) {
  const basculer = (id: CoupleId) => set({ ordre: e.ordre.includes(id) ? e.ordre.filter((x) => x !== id) : [...e.ordre, id] });
  const deplacer = (k: number, d: -1 | 1) => {
    const o = [...e.ordre];
    [o[k], o[k + d]] = [o[k + d], o[k]];
    set({ ordre: o });
  };
  const ok = classe(e.ordre);
  const fort = ok ? couple(e.ordre[0]) : null;
  const faible = ok ? couple(e.ordre[e.ordre.length - 1]) : null;
  return (
    <Grille>
      <Carte titre="Choisis et classe les couples">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Couples à classer">
          {COUPLES.map((c) => <Jeton key={c.id} actif={e.ordre.includes(c.id)} disabled={!interactif} onClick={() => basculer(c.id)}>{c.acideTxt}</Jeton>)}
        </div>
        <p className="m-0 font-semibold">De l&apos;acide le plus fort (haut) au plus faible (bas) :</p>
        <ol aria-label="Ton classement" className="!m-0 flex !list-none flex-col gap-1 !p-0">
          {e.ordre.map((id, k) => (
            <li key={id} className="!mb-0 flex min-w-0 items-center gap-1 rounded-lg border border-[#dbe7ff] px-2 py-1">
              <span className="min-w-0 flex-1 break-words">{k + 1}. {nom(id)}</span>
              <Btn label={`Monter ${nom(id)}`} disabled={!interactif || k === 0} onClick={() => deplacer(k, -1)}>↑</Btn>
              <Btn label={`Descendre ${nom(id)}`} disabled={!interactif || k === e.ordre.length - 1} onClick={() => deplacer(k, 1)}>↓</Btn>
            </li>
          ))}
        </ol>
        <p role="status" className={`m-0 font-bold ${ok ? "text-emerald-700" : "text-amber-800"}`}>{ok ? "Classement correct." : e.ordre.length < 2 ? "Choisis au moins deux couples." : "Classement à revoir."}</p>
        {!e.sansEchelle && <div><Btn pressed={e.echelle} disabled={!interactif} onClick={() => set({ echelle: !e.echelle })}>{e.echelle ? "Masquer l'échelle des pKa" : "Afficher l'échelle des pKa"}</Btn></div>}
      </Carte>
      <Carte titre="Lecture du classement">
        {e.echelle && e.ordre.length > 0 && (
          <>
            <Echelle ids={e.ordre} />
            <p className="m-0 rounded-lg bg-orange-50 px-2 py-1 font-semibold text-orange-900">↑ Vers le haut (pKa petit) : acide plus fort.</p>
            <p className="m-0 rounded-lg bg-blue-50 px-2 py-1 font-semibold text-blue-900">↓ Vers le bas (pKa grand) : base conjuguée plus forte.</p>
          </>
        )}
        {fort && faible ? (
          <>
            <p className="m-0"><Riche texte={`Acide le plus fort : $${fort.acide}$ ; le plus faible : $${faible.acide}$.`} /></p>
            <p className="m-0"><Riche texte={`Base la plus forte : $${faible.base}$ ; la plus faible : $${fort.base}$.`} /></p>
            <p className="m-0"><Riche texte={`$K_a$ du premier / $K_a$ du dernier $\\approx$ ${sci(10 ** (faible.pKa - fort.pKa))}.`} /></p>
          </>
        ) : (
          <p className="m-0">Les conclusions apparaissent quand ton classement est correct.</p>
        )}
        {e.ordre.includes("ethylammonium") && e.ordre.includes("methylammonium") && <p className="m-0 text-xs">Les ions éthylammonium et méthylammonium ont des forces presque égales : Ka identiques à deux chiffres, pKa 10,65 et 10,66.</p>}
      </Carte>
    </Grille>
  );
}

/** Tire n couples distincts, aux pKa nettement différents (parmi les cinq premiers). */
function tirage(r: Rng, n: number): CoupleId[] {
  const reste = COUPLES.slice(0, 6).map((c) => c.id);
  return Array.from({ length: n }, () => reste.splice(entier(r, 0, reste.length - 1), 1)[0]);
}

const def: ExperienceCab<E> = {
  num: 9,
  titre: "Classer les couples",
  resume: "Construis une échelle des $\\mathrm{p}K_a$ et compare les forces des acides et des bases conjuguées.",
  objectifs: [4, 6],
  hypotheses: ["Valeurs du cours à 25 °C, solutions diluées.", "Seuls des couples d'acides faibles et de bases faibles sont classés : l'eau nivelle les acides forts, qui n'ont pas de $\\mathrm{p}K_a$ dans ce classement."],
  defaut: { ordre: ["ammonium", "methanoique", "ethanoique"], echelle: false },
  Atelier,
  etapes: [
    { question: "Comment comparer deux acides faibles ?", explication: "À la même température, on compare leurs constantes d'acidité.", relation: "$K_a(\\mathrm{HCOOH})>K_a(\\mathrm{CH_3COOH})$", conclusion: "L'acide de plus grande $K_a$ est le plus fort.", etat: { ordre: ["methanoique", "ethanoique"], echelle: false } },
    { question: "Et avec le pKa ?", explication: "Le signe moins du logarithme inverse l'ordre.", relation: "$\\mathrm{p}K_a=-\\log K_a$", conclusion: "Plus le $\\mathrm{p}K_a$ est petit, plus l'acide est fort.", etat: { ordre: ["methanoique", "ethanoique"], echelle: true } },
    { question: "Que peut-on dire des bases conjuguées ?", explication: "Un acide fort « retient » mal son proton : sa base conjuguée le reprend difficilement.", conclusion: "L'ordre de force des bases est l'inverse de celui des acides.", etat: { ordre: ["methanoique", "ethanoique"], echelle: true } },
    { question: "Où placer les couples azotés ?", explication: "Leurs $\\mathrm{p}K_a$ sont plus grands que ceux des acides carboxyliques.", conclusion: "Les ions ammonium sont des acides très faibles ; les amines sont des bases plus fortes que l'ion éthanoate.", etat: { ordre: ["methanoique", "ethanoique", "ammonium", "methylammonium"], echelle: true } },
  ],
  guidees: [
    { id: "g9-1", titre: "Trois acides à classer", situation: "Trois couples sont proposés dans le désordre.", hypothese: "Lequel de ces acides est le plus fort, d'après toi ?", prediction: { question: "L'acide le plus fort est :", choix: ["NH₄⁺", "CH₃COOH", "HCOOH"], bonne: 2 }, depart: { ordre: ["ammonium", "ethanoique", "methanoique"], echelle: false }, manipulation: "Classe les trois couples avec les flèches, du plus fort au plus faible.", manipulee: (e) => exactement(e, ["methanoique", "ethanoique", "ammonium"]), observation: (e) => `Classement obtenu : ${e.ordre.map((i) => couple(i).acideTxt).join(" puis ")}.`, exploitation: { question: "Ce classement correspond à des pKa :", choix: ["croissants", "décroissants", "quelconques"], bonne: 0, explication: "3,75 puis 4,76 puis 9,25." }, conclusion: "La force d'un acide augmente quand son $\\mathrm{p}K_a$ diminue." },
    { id: "g9-2", titre: "La base la plus forte", situation: "On compare les bases éthanoate et méthylamine.", hypothese: "Quelle base capte le plus facilement un proton ?", prediction: { question: "La base la plus forte est :", choix: ["CH₃NH₂", "CH₃COO⁻", "elles sont égales"], bonne: 0 }, depart: { ordre: ["ethanoique", "methylammonium"], echelle: false }, manipulation: "Affiche l'échelle des pKa.", manipulee: (e) => e.echelle, observation: () => "Le couple CH₃NH₃⁺ / CH₃NH₂ a un pKa de 10,66 ; le couple éthanoïque, de 4,76.", exploitation: { question: "La base conjuguée la plus forte appartient au couple de pKa :", choix: ["le plus petit", "le plus grand", "égal à 7"], bonne: 1, explication: "Son acide conjugué est le plus faible." }, conclusion: "La force d'une base augmente avec le $\\mathrm{p}K_a$ de son couple." },
    { id: "g9-3", titre: "Un atome de chlore", situation: "On ajoute l'acide monochloréthanoïque au classement.", hypothese: "Le remplacement d'un H par un Cl change-t-il la force de l'acide ?", prediction: { question: "CH₂ClCOOH sera placé :", choix: ["entre HCOOH et CH₃COOH", "au-dessus de HCOOH", "au-dessous de CH₃COOH"], bonne: 1 }, depart: { ordre: ["methanoique", "ethanoique"], echelle: true }, manipulation: "Ajoute CH₂ClCOOH et place-le correctement.", manipulee: (e) => exactement(e, ["chloroethanoique", "methanoique", "ethanoique"]), observation: () => "pKa de CH₂ClCOOH : 2,87, plus petit que 3,75 et 4,76.", exploitation: { question: "Sa constante Ka comparée à celle de CH₃COOH est :", choix: ["environ 2 fois plus petite", "égale", "environ 80 fois plus grande"], bonne: 2, explication: `$10^{4{,}76-2{,}87}\\approx ${texNb(10 ** 1.89)}$.` }, conclusion: "L'acide monochloréthanoïque est plus fort que l'acide éthanoïque." },
    { id: "g9-4", titre: "Les trois ammoniums", situation: "On classe les couples de l'ammoniac, de l'éthylamine et de la méthylamine.", hypothese: "L'ammoniac est-il la base la plus forte des trois ?", prediction: { question: "La base la plus faible des trois est :", choix: ["C₂H₅NH₂", "CH₃NH₂", "NH₃"], bonne: 2 }, depart: { ordre: ["methylammonium", "ethylammonium", "ammonium"], echelle: false }, manipulation: "Classe les trois couples du plus fort acide au plus faible.", manipulee: (e) => exactement(e, ["ammonium", "ethylammonium", "methylammonium"]), observation: () => "pKa : NH₄⁺ 9,25 ; C₂H₅NH₃⁺ 10,65 ; CH₃NH₃⁺ 10,66.", exploitation: { question: "Les deux amines comparées à l'ammoniac sont :", choix: ["des bases plus fortes", "des bases plus faibles", "des acides forts"], bonne: 0, explication: "Leurs couples ont un pKa plus grand." }, conclusion: "Éthylamine et méthylamine sont des bases plus fortes que l'ammoniac, de forces très voisines." },
  ],
  defis: [
    { id: "d9-1", niveau: "decouverte", tirer: (r) => { const ids = tirage(r, 3); const t = trier(ids); return { id: "d9-1", niveau: "decouverte", titre: "L'acide le plus fort", consigne: "Choisis l'acide le plus fort.", donnees: ids.map((i) => `$${couple(i).acide}$ : $\\mathrm{p}K_a=${fx(couple(i).pKa)}$`), saisie: "choix", choix: melanger(r, `$${couple(t[0]).acide}$`, [`$${couple(t[1]).acide}$`, `$${couple(t[2]).acide}$`]), indices: ["Traduis d'abord le pKa en Ka.", "Le signe moins inverse l'ordre."], correction: `L'acide le plus fort a le plus petit $\\mathrm{p}K_a$ : $${couple(t[0]).acide}$.` }; } },
    { id: "d9-2", niveau: "decouverte", tirer: (r) => { const ids = tirage(r, 3); const t = trier(ids); return { id: "d9-2", niveau: "decouverte", titre: "La base la plus forte", consigne: "Choisis la base la plus forte.", donnees: ids.map((i) => `$${couple(i).acide}/${couple(i).base}$ : $\\mathrm{p}K_a=${fx(couple(i).pKa)}$`), saisie: "choix", choix: melanger(r, `$${couple(t[2]).base}$`, [`$${couple(t[0]).base}$`, `$${couple(t[1]).base}$`]), indices: ["Commence par l'acide le plus faible.", "Les forces des bases conjuguées sont rangées à l'inverse de celles des acides."], correction: `La base la plus forte est celle du couple de plus grand $\\mathrm{p}K_a$ : $${couple(t[2]).base}$.` }; } },
    { id: "d9-3", niveau: "application", tirer: (r) => { const [a, b] = trier(tirage(r, 2)); const f = 10 ** (couple(b).pKa - couple(a).pKa); return { id: "d9-3", niveau: "application", titre: "Comparer les constantes", consigne: "Calcule Ka(1)/Ka(2) (deux chiffres significatifs).", donnees: [`1 : $${couple(a).acide}$, $\\mathrm{p}K_a=${fx(couple(a).pKa)}$`, `2 : $${couple(b).acide}$, $\\mathrm{p}K_a=${fx(couple(b).pKa)}$`], saisie: "nombre", nombre: { attendu: f, tolRel: 0.05 }, indices: ["Écris chaque Ka comme une puissance de dix.", "Seule la différence des deux pKa intervient."], correction: `$10^{${fx(couple(b).pKa - couple(a).pKa)}}\\approx ${texNb(f)}$.` }; } },
    { id: "d9-4", niveau: "application", tirer: (r) => { const t = trier(tirage(r, 4)); const depart = [t[2], t[0], t[3], t[1]]; return { id: "d9-4", niveau: "application", titre: "Ordonner quatre couples", consigne: "Classe ces quatre couples de l'acide le plus fort au plus faible.", donnees: depart.map((i) => `$${couple(i).acide}$ : $\\mathrm{p}K_a=${fx(couple(i).pKa)}$`), saisie: "etat", etat: { depart: { sansEchelle: true, ordre: depart, echelle: false }, cible: (e) => exactement(e, t), consigneCommande: "Utilise les flèches ; ne retire aucun couple." }, indices: ["Cherche d'abord les deux extrémités.", "Les pKa doivent croître de haut en bas."], correction: t.map((i) => `$${couple(i).acide}$`).join(" puis ") + "." }; } },
    { id: "d9-5", niveau: "raisonnement", tirer: (r) => ({ id: "d9-5", niveau: "raisonnement", titre: "Encadrer un pKa", consigne: "Une base B (fictive) est plus forte que l'ion éthanoate mais plus faible que l'ammoniac. Quel pKa est possible pour le couple BH/B ?", donnees: ["$\\mathrm{p}K_a(\\mathrm{CH_3COOH/CH_3COO^-})=4{,}76$", "$\\mathrm{p}K_a(\\mathrm{NH_4^+/NH_3})=9{,}25$"], saisie: "choix", choix: melanger(r, "7,0", ["3,0", "10,5"]), indices: ["Comment la force d'une base varie-t-elle avec le pKa de son couple ?", "Le pKa cherché est encadré par les deux valeurs données."], correction: "La force de la base croît avec le $\\mathrm{p}K_a$ : $4{,}76<\\mathrm{p}K_a<9{,}25$, donc $7{,}0$." }) },
    { id: "d9-6", niveau: "raisonnement", tirer: () => ({ id: "d9-6", niveau: "raisonnement", titre: "Plus forts que l'acide éthanoïque", consigne: "Sélectionne tous les acides plus forts que l'acide éthanoïque, et eux seuls, puis classe-les du plus fort au plus faible.", donnees: ["Tu peux afficher l'échelle après avoir choisi."], saisie: "etat", etat: { depart: { ordre: ["ethanoique"], echelle: false }, cible: (e) => exactement(e, ["chloroethanoique", "methanoique", "benzoique"]), consigneCommande: "Retire ou ajoute des couples, puis classe-les." }, indices: ["Plus fort signifie un pKa situé d'un certain côté de 4,76.", "Trois couples conviennent ; l'acide éthanoïque lui-même doit être retiré."], correction: "$\\mathrm{CH_2ClCOOH}$ (2,87), $\\mathrm{HCOOH}$ (3,75), $\\mathrm{C_6H_5COOH}$ (4,20)." }) },
  ],
};
export default def;
