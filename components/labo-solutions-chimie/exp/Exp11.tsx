"use client";

import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { C_MAX, TEMPERATURES, type Temperature } from "@/lib/solutionsChimie/donnees";
import { Ke, fr, h3oDepuisOH, ohDepuisH3O, pKe, produitIonique, sci, texSci, verifieKe } from "@/lib/solutionsChimie/chimie";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Avertissement, Btn, ChampNombre, CurseurNombre, ResultatsTable, Riche } from "../commun";
import { Scene11 } from "./11/Scene";
import { DEFAUT_11, bornesCurseur, etat11, moins, nomNature, type E11 } from "./11/donnees";

function Controles11({ e, set, interactif }: { e: E11; set: (p: Partial<E11>) => void; interactif: boolean; mode: string }) {
  const s = etat11(e);
  const bc = bornesCurseur(e.T);
  const nom = e.cible === "H" ? "H₃O⁺" : "OH⁻";
  const lecture = lireNombre(e.brut, { min: Ke(e.T) / C_MAX, max: C_MAX, strictementPositif: true, nom: "Ta valeur" });
  const appliquer = () => {
    if (lecture.ok) set({ x: Math.log10(lecture.valeur), brut: "" });
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Température (valeurs du programme)" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Température :</span>
        {TEMPERATURES.map((t) => (
          <Btn key={t} pressed={e.T === t} plein={e.T === t} disabled={!interactif} onClick={() => set({ T: t as Temperature })}>{t} °C</Btn>
        ))}
      </div>
      <div role="group" aria-label="Ion dont tu règles la concentration" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Je règle :</span>
        <Btn pressed={e.cible === "H"} plein={e.cible === "H"} disabled={!interactif} onClick={() => set({ cible: "H", x: Math.log10(s.h) })}>[H₃O⁺]</Btn>
        <Btn pressed={e.cible === "OH"} plein={e.cible === "OH"} disabled={!interactif} onClick={() => set({ cible: "OH", x: Math.log10(s.oh) })}>[OH⁻]</Btn>
      </div>
      <CurseurNombre
        etiquette={`Concentration de ${nom} (échelle log)`}
        valeur={s.x}
        onChange={(v) => set({ x: v })}
        min={bc.min}
        max={bc.max}
        pas={0.05}
        format={(v) => `${sci(10 ** v, 2)} mol·L⁻¹`}
        disabled={!interactif}
      />
      <div className="flex min-w-0 flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 basis-48">
          <ChampNombre
            etiquette={`Ou saisis [${nom}]`}
            valeur={e.brut}
            onChange={(b) => set({ brut: b })}
            onEntree={appliquer}
            unite="mol·L⁻¹"
            invite="Ex. 1e-3 ou 2,5×10^-9"
            min={Ke(e.T) / C_MAX}
            max={C_MAX}
            strictementPositif
            disabled={!interactif}
          />
        </div>
        <Btn onClick={appliquer} disabled={!interactif || !lecture.ok}>Appliquer</Btn>
      </div>
      <ResultatsTable
        titre={`Résultats à ${e.T} °C`}
        lignes={[
          { grandeur: "$[\\mathrm{H_3O^+}]$", valeur: `$${texSci(s.h, 2)}$`, unite: "mol·L⁻¹" },
          { grandeur: "$[\\mathrm{OH^-}]$", valeur: `$${texSci(s.oh, 2)}$`, unite: "mol·L⁻¹" },
          { grandeur: "$[\\mathrm{H_3O^+}]\\times[\\mathrm{OH^-}]$", valeur: `$${texSci(s.produit, 2)}$` },
          { grandeur: "$K_e$", valeur: `$${texSci(Ke(e.T), 1)}$` },
          { grandeur: "$\\mathrm{p}K_e$", valeur: String(pKe(e.T)) },
          { grandeur: "pH", valeur: moins(fr(s.ph, 2)) },
          { grandeur: "Caractère", valeur: nomNature(s.nature) },
        ]}
      />
      <p className="m-0 text-sm text-fh-ardoise" aria-live="polite">
        Quand l&apos;une des concentrations est multipliée par 10, l&apos;autre est divisée par 10 : le produit reste égal à <Riche texte="$K_e$" />.
      </p>
      <Avertissement texte="Tu explores des états possibles à l'équilibre, à $K_e$ fixé. Ce n'est pas l'ajout physique d'ions $\mathrm{H_3O^+}$ ou $\mathrm{OH^-}$ seuls : une solution réelle contient toujours aussi des ions de charge opposée." />
    </div>
  );
}

const e0 = { T: 25 as Temperature, cible: "H" as const, brut: "" };
const etapes: EtapeComprendre<E11>[] = [
  {
    titre: "Le produit ionique",
    quoi: "À 25 °C, le produit des deux concentrations vaut $10^{-14}$, quelle que soit la solution aqueuse.",
    pourquoi: "L'autoprotolyse de l'eau lie les deux ions : les deux concentrations ne sont pas indépendantes.",
    propriete: "$K_e=[\\mathrm{H_3O^+}]\\times[\\mathrm{OH^-}]$ ; à 25 °C, $K_e=10^{-14}$ (sans unité).",
    resultat: "Si tu connais une concentration, tu en déduis l'autre : $[\\mathrm{OH^-}]=K_e/[\\mathrm{H_3O^+}]$.",
    etat: { ...e0, x: -5 },
  },
  {
    titre: "Le cas de l'eau pure",
    quoi: "Dans l'eau pure à 25 °C, les deux concentrations sont égales : $10^{-7}$ mol·L⁻¹.",
    pourquoi: "Chaque autoprotolyse forme un ion $\\mathrm{H_3O^+}$ et un ion $\\mathrm{OH^-}$ : leurs concentrations sont égales.",
    propriete: "$10^{-7}\\times10^{-7}=10^{-14}$ : le produit vérifie $K_e$.",
    resultat: "La solution est neutre : $[\\mathrm{H_3O^+}]=[\\mathrm{OH^-}]$ (les deux barres ont la même longueur).",
    etat: { ...e0, x: -7 },
  },
  {
    titre: "Augmenter $[\\mathrm{H_3O^+}]$",
    quoi: "Avec $[\\mathrm{H_3O^+}]=10^{-4}$ mol·L⁻¹, la concentration $[\\mathrm{OH^-}]$ devient $10^{-10}$ mol·L⁻¹.",
    pourquoi: "Le produit doit rester égal à $10^{-14}$ : si l'un des facteurs grandit, l'autre diminue.",
    propriete: "$[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}=\\dfrac{10^{-14}}{10^{-4}}=10^{-10}$.",
    resultat: "La barre de $\\mathrm{H_3O^+}$ s'allonge, celle de $\\mathrm{OH^-}$ se raccourcit : solution acide.",
    etat: { ...e0, x: -4 },
  },
  {
    titre: "Diminuer $[\\mathrm{H_3O^+}]$",
    quoi: "Avec $[\\mathrm{H_3O^+}]=10^{-10}$ mol·L⁻¹, on obtient $[\\mathrm{OH^-}]=10^{-4}$ mol·L⁻¹.",
    pourquoi: "Même relation, dans l'autre sens : les concentrations évoluent en sens inverse.",
    propriete: "$[\\mathrm{OH^-}]=\\dfrac{10^{-14}}{10^{-10}}=10^{-4}$.",
    resultat: "Les rôles sont échangés : solution basique, avec $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$.",
    etat: { ...e0, x: -10 },
  },
  {
    titre: "Le produit reste constant",
    quoi: "Dans les trois situations précédentes, les deux exposants s'ajoutent toujours pour donner $-14$.",
    pourquoi: "Écrire $10^a\\times10^b=10^{a+b}$ : le produit vaut $10^{-14}$ si $a+b=-14$.",
    propriete: "$\\mathrm{p}K_e=-\\log K_e=14$ à 25 °C : $\\log[\\mathrm{H_3O^+}]+\\log[\\mathrm{OH^-}]=-\\mathrm{p}K_e$.",
    resultat: "Les deux concentrations ne sont jamais nulles : un logarithme n'existe pas pour zéro.",
    etat: { ...e0, x: -2 },
  },
  {
    titre: "Autre température, autre $K_e$",
    quoi: "À 60 °C, avec le même $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹, on trouve $[\\mathrm{OH^-}]=10^{-6}$ mol·L⁻¹.",
    pourquoi: "$K_e$ dépend de la température : $10^{-13}$ à 60 °C (valeur arrondie du programme).",
    propriete: "$[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}=\\dfrac{10^{-13}}{10^{-7}}=10^{-6}$.",
    resultat: "À 60 °C, ce même $[\\mathrm{H_3O^+}]$ ne correspond plus à l'eau pure : la solution est basique.",
    etat: { T: 60, cible: "H", x: -7, brut: "" },
  },
  {
    titre: "Ce que l'exploration représente",
    quoi: "Le curseur parcourt des états possibles à l'équilibre, pour une température fixée.",
    pourquoi: "Dans une solution réelle, les ions $\\mathrm{H_3O^+}$ ou $\\mathrm{OH^-}$ en excès viennent d'un soluté dissous, avec des ions de charge opposée.",
    propriete: "Électroneutralité : on ne peut pas ajouter des ions d'un seul signe à une solution.",
    resultat: "Le produit ionique s'applique à toute solution aqueuse à l'équilibre, pas seulement à l'eau pure.",
    etat: { ...e0, x: -7 },
  },
];

const guidees: ActiviteGuidee<E11>[] = [
  {
    id: "e11-g1",
    titre: "Des concentrations en sens inverse",
    situation: "À 25 °C, tu pars de l'eau pure : $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹. Tu règles la concentration $[\\mathrm{H_3O^+}]$.",
    depart: { T: 25, cible: "H", x: -7, brut: "" },
    manipulation: "Avec le curseur, augmente $[\\mathrm{H_3O^+}]$ jusqu'à $10^{-4}$ mol·L⁻¹ ou plus.",
    manipulee: (e) => etat11(e).h >= 1e-4 * (1 - 1e-6),
    prediction: {
      question: "Quand $[\\mathrm{H_3O^+}]$ augmente, que devient $[\\mathrm{OH^-}]$ ?",
      choix: ["Elle augmente aussi", "Elle diminue", "Elle ne change pas"],
      bonne: 1,
    },
    observation: (e) => {
      const s = etat11(e);
      return `À ${e.T} °C : [H₃O⁺] = ${sci(s.h, 2)} mol·L⁻¹ et [OH⁻] = ${sci(s.oh, 2)} mol·L⁻¹. Produit = ${sci(s.produit, 2)}, soit Ke = ${sci(Ke(e.T), 1)}. Caractère : ${nomNature(s.nature)}.`;
    },
    verification: "Compare ta prédiction aux valeurs du tableau, puis relève le produit des deux concentrations.",
    explication: "Le produit $[\\mathrm{H_3O^+}]\\times[\\mathrm{OH^-}]$ est égal à $K_e$, constant à température fixée. Si $[\\mathrm{H_3O^+}]$ est multipliée par $1\\,000$ (de $10^{-7}$ à $10^{-4}$), $[\\mathrm{OH^-}]$ est divisée par $1\\,000$ (de $10^{-7}$ à $10^{-10}$).",
    conclusion: "Les deux concentrations évoluent en sens inverse ; leur produit reste égal à $K_e$.",
  },
  {
    id: "e11-g2",
    titre: "Le même $[\\mathrm{H_3O^+}]$ à 60 °C",
    situation: "À 25 °C, une solution a $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹ : elle est neutre. Tu portes maintenant le réglage à 60 °C.",
    depart: { T: 25, cible: "H", x: -7, brut: "" },
    manipulation: "Choisis 60 °C en gardant $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹.",
    manipulee: (e) => e.T === 60 && Math.abs(etat11(e).x + 7) < 1e-6 && e.cible === "H",
    prediction: {
      question: "À 60 °C, avec $[\\mathrm{H_3O^+}]=10^{-7}$ mol·L⁻¹, que vaut $[\\mathrm{OH^-}]$ ?",
      choix: ["$10^{-7}$ mol·L⁻¹", "$10^{-6}$ mol·L⁻¹", "$10^{-8}$ mol·L⁻¹"],
      bonne: 1,
    },
    observation: (e) => {
      const s = etat11(e);
      return `À ${e.T} °C, Ke = ${sci(Ke(e.T), 1)}. Pour [H₃O⁺] = ${sci(s.h, 2)} mol·L⁻¹, on trouve [OH⁻] = ${sci(s.oh, 2)} mol·L⁻¹ : la solution est ${nomNature(s.nature)}.`;
    },
    verification: "Compare ta prédiction à la valeur de $[\\mathrm{OH^-}]$ du tableau.",
    explication: "À 60 °C, $K_e=10^{-13}$ : $[\\mathrm{OH^-}]=K_e/[\\mathrm{H_3O^+}]=10^{-13}/10^{-7}=10^{-6}$ mol·L⁻¹, soit plus que $[\\mathrm{H_3O^+}]$.",
    conclusion: "$K_e$ dépend de la température : une même $[\\mathrm{H_3O^+}]$ ne donne pas le même $[\\mathrm{OH^-}]$ à 25 °C et à 60 °C.",
  },
  {
    id: "e11-g3",
    titre: "Régler $[\\mathrm{OH^-}]$ et reconnaître la solution",
    situation: "À 25 °C, tu fixes cette fois la concentration des ions hydroxyde et tu laisses le produit ionique calculer l'autre.",
    depart: { T: 25, cible: "OH", x: -7, brut: "" },
    manipulation: "Règle $[\\mathrm{OH^-}]$ à $10^{-3}$ mol·L⁻¹ ou plus (le bouton « Je règle [OH⁻] » est actif).",
    manipulee: (e) => e.cible === "OH" && etat11(e).oh >= 1e-3 * (1 - 1e-6),
    prediction: {
      question: "Avec $[\\mathrm{OH^-}]\\geqslant10^{-3}$ mol·L⁻¹ à 25 °C, la solution est :",
      choix: ["acide", "neutre", "basique"],
      bonne: 2,
    },
    observation: (e) => {
      const s = etat11(e);
      return `[OH⁻] = ${sci(s.oh, 2)} mol·L⁻¹ ; [H₃O⁺] = ${sci(s.h, 2)} mol·L⁻¹ ; pH = ${moins(fr(s.ph, 2))}. La solution est ${nomNature(s.nature)}.`;
    },
    verification: "Compare ta prédiction au caractère affiché dans le tableau.",
    explication: "Une solution est basique quand $[\\mathrm{OH^-}]>[\\mathrm{H_3O^+}]$. Ici $[\\mathrm{H_3O^+}]=K_e/[\\mathrm{OH^-}]\\leqslant10^{-14}/10^{-3}=10^{-11}$ mol·L⁻¹, très inférieure à $[\\mathrm{OH^-}]$.",
    conclusion: "Connaître une seule des deux concentrations suffit à décrire la solution : l'autre se déduit de $K_e$.",
  },
];

// --- Défis ---------------------------------------------------------------------------------------------------------------

const MANTISSES = [{ t: "2", v: 2 }, { t: "2{,}5", v: 2.5 }, { t: "4", v: 4 }, { t: "5", v: 5 }, { t: "8", v: 8 }] as const;
const DEPART_D1: Partial<E11> = { T: 25, cible: "H", x: -7, brut: "" };

const defi1: DefiGen<E11> = {
  id: "e11-d1",
  niveau: "decouverte",
  tirer: (r) => {
    const T = choisir(r, TEMPERATURES);
    let b = entier(r, 2, 11);
    // Évite un énoncé déjà satisfait par l'état de départ (25 °C, [H₃O⁺] = 10⁻⁷).
    if (T === 25 && b === 7) b = 5;
    const cible = (e: E11) => {
      const s = etat11(e);
      return e.T === T && Math.abs(Math.log10(s.oh) + b) < 0.03;
    };
    const h = 10 ** -(pKe(T) - b);
    const d: Defi<E11> = {
      id: "e11-d1",
      niveau: "decouverte",
      titre: "Défi 1 — Régler le produit ionique",
      consigne: `Règle la température sur ${T} °C et la concentration pour obtenir $[\\mathrm{OH^-}]=10^{-${b}}$ mol·L⁻¹.`,
      donnees: [`Température visée : ${T} °C`, `$[\\mathrm{OH^-}]$ visée : $10^{-${b}}$ mol·L⁻¹`],
      saisie: "etat",
      etat: { cible, depart: DEPART_D1, consigneCommande: "Utilise les boutons de température et le curseur (ou la saisie) ; lis la valeur de $[\\mathrm{OH^-}]$ dans le tableau." },
      indices: [
        "Choisis d'abord la température : $K_e$ en dépend.",
        "Tu peux aussi régler $[\\mathrm{OH^-}]$ avec le bouton « Je règle [OH⁻] ».",
        "Tu peux aussi déduire $[\\mathrm{H_3O^+}]$ de $[\\mathrm{OH^-}]$ avec $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$, en utilisant la valeur de $K_e$ à cette température.",
      ],
      correction: `À ${T} °C, $K_e=10^{-${pKe(T)}}$.\nPour $[\\mathrm{OH^-}]=10^{-${b}}$ mol·L⁻¹, il faut $[\\mathrm{H_3O^+}]=K_e/[\\mathrm{OH^-}]=10^{-${pKe(T)}}/10^{-${b}}=10^{-${pKe(T) - b}}$ mol·L⁻¹ (soit ${sci(h, 1)}).\nTu peux régler soit $[\\mathrm{H_3O^+}]$ à cette valeur, soit $[\\mathrm{OH^-}]$ à $10^{-${b}}$ mol·L⁻¹ : le tableau doit afficher les deux.`,
    };
    return d;
  },
};

const defi2: DefiGen<E11> = {
  id: "e11-d2",
  niveau: "application",
  tirer: (r) => {
    const T = choisir(r, TEMPERATURES);
    const m = choisir(r, MANTISSES);
    const p = entier(r, 2, pKe(T) - 2);
    const valeur = m.v * 10 ** -p;
    const versOH = r() < 0.5;
    const attendu = versOH ? ohDepuisH3O(valeur, T) : h3oDepuisOH(valeur, T);
    const ion = versOH ? "H_3O^+" : "OH^-";
    const autre = versOH ? "OH^-" : "H_3O^+";
    const fausseT = Ke(25) / valeur;
    const erreurs = [{ valeur: Ke(T) * valeur, message: `Tu as multiplié par $K_e$. La relation $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$ conduit à une division : $[\\mathrm{${autre}}]=K_e/[\\mathrm{${ion}}]$.` }];
    if (T !== 25) erreurs.push({ valeur: fausseT, message: `Tu as utilisé $K_e=10^{-14}$ (25 °C). À ${T} °C, $K_e=10^{-${pKe(T)}}$.` });
    return {
      id: "e11-d2",
      niveau: "application",
      titre: "Défi 2 — Déduire l'autre concentration",
      consigne: `Calcule $[\\mathrm{${autre}}]$ en mol·L⁻¹ à ${T} °C.`,
      donnees: [`À ${T} °C, $K_e = 10^{-${pKe(T)}}$`, `$[\\mathrm{${ion}}] = ${m.t}\\times10^{-${p}}$ mol·L⁻¹`],
      saisie: "nombre",
      nombre: { attendu, unite: "mol·L⁻¹", invite: "Ex. 2,5e-9" },
      erreursTypiques: erreurs,
      indices: [
        "La relation à utiliser est le produit ionique : $K_e=[\\mathrm{H_3O^+}]\\times[\\mathrm{OH^-}]$.",
        `Isole l'inconnue : $[\\mathrm{${autre}}]=K_e/[\\mathrm{${ion}}]$.`,
        "Sépare mantisse et puissance de dix : $10^a/10^b=10^{a-b}$.",
      ],
      correction: `$K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$ donc $[\\mathrm{${autre}}]=\\dfrac{K_e}{[\\mathrm{${ion}}]}=\\dfrac{10^{-${pKe(T)}}}{${m.t}\\times10^{-${p}}}=${texSci(attendu, 2)}$ mol·L⁻¹.\nVérification : $${m.t}\\times10^{-${p}}\\times${texSci(attendu, 2)}\\approx10^{-${pKe(T)}}$.`,
    };
  },
};

const defi3: DefiGen<E11> = {
  id: "e11-d3",
  niveau: "raisonnement",
  tirer: (r) => {
    const T = choisir(r, TEMPERATURES);
    if (r() < 0.5) {
      const k = choisir(r, [2, 3, 4, 5, 10, 20, 50, 100, 1000] as const);
      const options = ["multipliée par $k$", "divisée par $k$", "inchangée", "multipliée par $k^2$"].map((o) => o.replace("$k^2$", `$${k}^2$`).replace("$k$", `$${k}$`));
      // Avec Ke fixé : [OH⁻]' = Ke / (k·[H₃O⁺]) = [OH⁻] / k.
      const bonne = 1;
      const ordre = [0, 1, 2, 3];
      for (let i = ordre.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
      }
      return {
        id: "e11-d3",
        niveau: "raisonnement" as const,
        titre: "Défi 3 — Effet d'un changement de $[\\mathrm{H_3O^+}]$",
        consigne: `À ${T} °C, on multiplie $[\\mathrm{H_3O^+}]$ par $${k}$. Que devient $[\\mathrm{OH^-}]$ ?`,
        donnees: [`Température constante : ${T} °C`, `$[\\mathrm{H_3O^+}]$ multipliée par $${k}$`],
        saisie: "choix" as const,
        choix: { options: ordre.map((i) => options[i]), bonne: ordre.indexOf(bonne) },
        indices: ["Le produit $[\\mathrm{H_3O^+}]\\times[\\mathrm{OH^-}]=K_e$ est constant à température fixée.", "Si un facteur est multiplié, l'autre doit être modifié dans l'autre sens.", `Écris $[\\mathrm{OH^-}]'=\\dfrac{K_e}{${k}\\times[\\mathrm{H_3O^+}]}$ et compare à $[\\mathrm{OH^-}]=\\dfrac{K_e}{[\\mathrm{H_3O^+}]}$.`],
        correction: `$K_e$ ne change pas (la température est fixée). Après changement, $[\\mathrm{OH^-}]'=\\dfrac{K_e}{${k}\\,[\\mathrm{H_3O^+}]}=\\dfrac{[\\mathrm{OH^-}]}{${k}}$.\nLa concentration $[\\mathrm{OH^-}]$ est donc divisée par $${k}$.`,
      };
    }
    const m = choisir(r, [{ t: "1{,}25", v: 1.25 }, { t: "2", v: 2 }, { t: "2{,}5", v: 2.5 }, { t: "4", v: 4 }, { t: "5", v: 5 }, { t: "6{,}25", v: 6.25 }, { t: "8", v: 8 }] as const);
    const mo = { t: String(10 / m.v).replace(".", "{,}"), v: 10 / m.v };
    const p = entier(r, 2, pKe(T) - 3);
    const q0 = pKe(T) + 1 - p;
    const f = choisir(r, [1, 10, 0.1] as const);
    const q = f === 1 ? q0 : f === 10 ? q0 - 1 : q0 + 1;
    const h = m.v * 10 ** -p;
    const oh = mo.v * 10 ** -q;
    const juste = verifieKe(h, oh, T, 1e-6);
    const plusGrand = produitIonique(h, oh) > Ke(T);
    const options = ["Oui : le produit vaut $K_e$", "Non : le produit est supérieur à $K_e$", "Non : le produit est inférieur à $K_e$"];
    const bonne = juste ? 0 : plusGrand ? 1 : 2;
    const ordre = [0, 1, 2];
    for (let i = ordre.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
    }
    return {
      id: "e11-d3",
      niveau: "raisonnement" as const,
      titre: "Défi 3 — Ce couple de valeurs est-il possible ?",
      consigne: `Un élève annonce les deux concentrations suivantes pour une solution à ${T} °C. Peuvent-elles décrire une solution à l'équilibre ?`,
      donnees: [`À ${T} °C, $K_e = 10^{-${pKe(T)}}$`, `$[\\mathrm{H_3O^+}] = ${m.t}\\times10^{-${p}}$ mol·L⁻¹`, `$[\\mathrm{OH^-}] = ${mo.t}\\times10^{-${q}}$ mol·L⁻¹`],
      saisie: "choix" as const,
      choix: { options: ordre.map((i) => options[i]), bonne: ordre.indexOf(bonne) },
      indices: ["Calcule le produit des deux concentrations.", "Multiplie les mantisses, puis additionne les exposants.", `Compare ce produit à $K_e=10^{-${pKe(T)}}$.`],
      correction: `Produit : $(${m.t}\\times10^{-${p}})\\times(${mo.t}\\times10^{-${q}})=${texSci(h * oh, 2)}$.\nOn compare à $K_e=10^{-${pKe(T)}}$ : ${juste ? "les deux sont égaux, la paire est possible." : plusGrand ? "le produit est supérieur à $K_e$, la paire est impossible." : "le produit est inférieur à $K_e$, la paire est impossible."}`,
    };
  },
};

const def: ExperienceDef<E11> = {
  num: 11,
  famille: "autoprotolyse",
  titre: "Produit ionique de l'eau",
  objectifs: [4, 5, 7],
  resume: "Règle une concentration ionique et vois l'autre se déduire de $K_e=[\\mathrm{H_3O^+}][\\mathrm{OH^-}]$, à 0, 25 ou 60 °C.",
  hypotheses: [
    "Solution aqueuse à l'équilibre, à température fixée (0, 25 ou 60 °C).",
    "Valeurs conventionnelles du programme : $K_e=10^{-15}$, $10^{-14}$, $10^{-13}$.",
    "États possibles explorés : ce n'est pas l'ajout physique d'ions d'un seul signe.",
  ],
  avertissement: "Exploration d'états possibles à l'équilibre ; les concentrations restent comprises entre $K_e/5$ et 5 mol·L⁻¹ ($K_e$ pris à la température choisie).",
  defaut: DEFAUT_11,
  Scene: Scene11,
  Controles: Controles11,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
};
export default def;
