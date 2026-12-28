"use client";

import type { ActiviteGuidee, Defi, DefiGen, EtapeComprendre, ExperienceDef } from "@/lib/solutionsChimie/types";
import { bornesH3O, fr, nature, texSci } from "@/lib/solutionsChimie/chimie";
import { choisir, entier } from "@/lib/solutionsChimie/rng";
import { Btn, ResultatsTable } from "./../commun";
import { classe16, DEFAUT16, LIB16, plage16, precision16, SOLUTIONS16, solutionDe, zonePapier, type E16 } from "./16/donnees";
import { Scene16 } from "./16/Scene";

const ZONES = Array.from({ length: 14 }, (_, i) => i + 1);

function Controles16({ e, set, interactif }: { e: E16; set: (p: Partial<E16>) => void; interactif: boolean }) {
  const s = solutionDe(e);
  const prec = precision16(s);
  const lu = e.lu;
  const [pmin, pmax] = lu ? plage16(lu, prec) : [0, 0];
  const lignes = [
    { grandeur: "Zone lue sur l'échelle", valeur: lu ? String(lu) : "pas encore de lecture" },
    ...(lu
      ? [
          { grandeur: "pH estimé", valeur: `${lu} ± ${fr(prec, 1)}` },
          { grandeur: "Plage possible", valeur: `de ${fr(pmin, 1)} à ${fr(pmax, 1)}` },
          { grandeur: "Caractère à 25 °C", valeur: LIB16[classe16(lu, prec)] },
          { grandeur: "Valeur de référence simulée", valeur: `≈ ${fr(s.pH, 1)}` },
          { grandeur: "Écart avec ta lecture", valeur: fr(Math.abs(lu - s.pH), 1) },
        ]
      : []),
  ];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Choix de la solution" className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#102A66]">1. Choisis une solution</span>
        <div className="flex flex-wrap gap-2">
          {SOLUTIONS16.map((x, i) => (
            <Btn key={x.id} pressed={e.sol === i} plein={e.sol === i} disabled={!interactif} onClick={() => set({ sol: i, trempe: false, lu: 0 })}>{x.nom}</Btn>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Manipulation de la bandelette" className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[#102A66]">2. Trempe une bandelette</span>
        <div className="flex flex-wrap gap-2">
          <Btn plein disabled={!interactif || e.trempe} onClick={() => set({ trempe: true, lu: 0 })}>Tremper la bandelette</Btn>
          <Btn disabled={!interactif || !e.trempe} onClick={() => set({ trempe: false, lu: 0 })}>Bandelette neuve</Btn>
        </div>
      </div>
      <div role="group" aria-label="Lecture sur l'échelle" className="flex flex-col gap-1">
        <span id="lib-lecture16" className="text-sm font-semibold text-[#102A66]">3. Compare avec l&apos;échelle : quelle zone a la même couleur ?</span>
        <div className="grid grid-cols-5 gap-2">
          {ZONES.map((z) => (
            <button
              key={z}
              type="button"
              disabled={!interactif || !e.trempe}
              aria-pressed={e.lu === z}
              aria-label={`Zone ${z} de l'échelle`}
              onClick={() => set({ lu: z })}
              className={`min-h-11 rounded-lg border text-sm font-bold focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50 ${e.lu === z ? "border-[#2563EB] bg-[#2563EB] text-white" : "border-[#c9d8f5] bg-white text-[#102A66] hover:bg-sky-50"}`}
            >
              {z}
            </button>
          ))}
        </div>
        {!e.trempe && <p className="m-0 text-sm text-fh-ardoise/80">Trempe d&apos;abord une bandelette pour pouvoir lire une zone.</p>}
      </div>
      <ResultatsTable titre="Ta lecture" lignes={lignes} />
      {s.coloree && e.trempe && <p role="note" className="m-0 text-sm text-fh-ardoise">Échantillon coloré : sa teinte se mélange à celle de la bandelette, la lecture est moins sûre (± 1 au lieu de ± 0,5).</p>}
    </div>
  );
}

const etapes: EtapeComprendre<E16>[] = [
  {
    titre: "Choisir la solution",
    quoi: "Tu choisis une solution : ici l'eau de pluie, dont le pH est environ 5,6 (valeur indicative).",
    pourquoi: "Chaque solution contient des ions hydronium en concentration différente, donc un pH différent.",
    propriete: "$pH = -\\log[\\mathrm{H_3O^+}]$.",
    resultat: "La bandelette est encore sèche : aucune information sur le pH.",
    etat: { sol: 2, trempe: false, lu: 0 },
    dureeMs: 3500,
  },
  {
    titre: "Tremper la bandelette",
    quoi: "On trempe la bandelette dans la solution quelques secondes, puis on la sort sans la rincer.",
    pourquoi: "Les indicateurs colorés du papier réagissent avec les ions hydronium de la solution et changent de couleur.",
    propriete: "La couleur dépend du pH, par paliers d'une unité environ.",
    resultat: "La bandelette prend la couleur de la zone 6 de l'échelle.",
    etat: { sol: 2, trempe: true, lu: 0 },
  },
  {
    titre: "Comparer à l'échelle",
    quoi: "On compare la bandelette aux 14 zones de l'échelle, en lumière normale, sans la laisser sécher trop longtemps.",
    pourquoi: "L'échelle donne le pH associé à chaque couleur. Les zones portent un numéro et un motif en plus de la couleur.",
    propriete: "Le papier pH ne distingue que des zones séparées d'une unité.",
    resultat: "La zone la plus proche est la zone 6.",
    etat: { sol: 2, trempe: true, lu: 6 },
  },
  {
    titre: "Estimer le pH et la plage possible",
    quoi: "Tu lis la zone 6 : le pH est environ 6, à ± 0,5 près.",
    pourquoi: "La couleur change par paliers : deux solutions de pH voisins peuvent donner la même zone.",
    propriete: "Précision du papier pH : de ± 0,5 à ± 1 unité.",
    resultat: "Plage possible : de 5,5 à 6,5. La valeur simulée de la solution (5,6) est bien dedans.",
    etat: { sol: 2, trempe: true, lu: 6 },
  },
  {
    titre: "Limites de la méthode : deux solutions, même zone",
    quoi: "Le lait (pH ≈ 6,6) et l'eau pure (pH 7,0) donnent tous les deux la zone 7.",
    pourquoi: "Deux pH voisins peuvent tomber dans la même zone (ou dans deux zones voisines) : la zone ne garantit qu'une précision de ± 0,5.",
    propriete: "Le papier pH donne un ordre de grandeur, pas une valeur précise au dixième.",
    resultat: "Pour distinguer ces deux solutions, il faut un pH-mètre (expérience 17).",
    etat: { sol: 3, trempe: true, lu: 7 },
  },
  {
    titre: "Échantillon coloré",
    quoi: "Le sirop de grenadine est rouge : sa couleur se mêle à celle de la bandelette.",
    pourquoi: "On ne sait plus si la teinte vient de l'indicateur ou de l'échantillon.",
    propriete: "La précision se dégrade : ± 1 unité.",
    resultat: "Lecture zone 3 : plage de 2 à 4, au lieu de 2,5 à 3,5 pour une solution incolore.",
    etat: { sol: 1, trempe: true, lu: 3 },
  },
];

const guidees: ActiviteGuidee<E16>[] = [
  {
    id: "e16-g1",
    titre: "Lire une solution acide",
    situation: "Tu disposes de jus de citron et d'une bandelette de papier pH.",
    depart: { sol: 0, trempe: false, lu: 0 },
    manipulation: "Trempe la bandelette dans le jus de citron, puis choisis sur l'échelle la zone de même couleur.",
    manipulee: (e) => e.trempe && e.lu > 0,
    prediction: { question: "La bandelette prendra une couleur située dans :", choix: ["la zone des pH inférieurs à 7 (zones 1 à 6)", "la zone 7", "la zone des pH supérieurs à 7 (zones 8 à 14)"], bonne: 0 },
    observation: (e) => {
      if (!(e.trempe && e.lu > 0)) return "Fais d'abord la manipulation demandée.";
      const s = solutionDe(e);
      const z = zonePapier(s.pH);
      return `Tu as lu la zone ${e.lu}. La bandelette de ${s.nom.toLowerCase()} correspond à la zone ${z} (pH simulé ≈ ${fr(s.pH, 1)}) : caractère ${nature(s.pH, 25)}.`;
    },
    verification: "Compare ta prédiction avec la zone lue : est-elle numérotée en dessous de 7 ?",
    explication: "Le jus de citron contient beaucoup d'ions hydronium : sa concentration $[\\mathrm{H_3O^+}]$ est grande, donc son pH est petit. L'indicateur du papier le signale par une couleur des premières zones.",
    conclusion: "Une zone inférieure à 7 indique une solution acide à 25 °C.",
  },
  {
    id: "e16-g2",
    titre: "Deux solutions, une même zone",
    situation: "Le lait (pH ≈ 6,6) et l'eau minérale (pH ≈ 7,3) ont des pH différents.",
    depart: { sol: 3, trempe: false, lu: 0 },
    manipulation: "Trempe une bandelette dans le lait et lis sa zone. Recommence avec l'eau minérale (bouton « Eau minérale » puis « Tremper la bandelette ») et compare les deux zones.",
    manipulee: (e) => e.trempe && e.lu > 0,
    prediction: { question: "Le papier pH sait-il distinguer ces deux solutions ?", choix: ["Oui : les deux zones sont différentes", "Non : les deux donnent la même zone"], bonne: 1 },
    observation: (e) => {
      if (!(e.trempe && e.lu > 0)) return "Fais d'abord la manipulation demandée.";
      const lait = SOLUTIONS16[3];
      const mine = SOLUTIONS16[5];
      return `Lait (pH ≈ ${fr(lait.pH, 1)}) : zone ${zonePapier(lait.pH)}. Eau minérale (pH ≈ ${fr(mine.pH, 1)}) : zone ${zonePapier(mine.pH)}. Ta dernière lecture : zone ${e.lu}.`;
    },
    verification: "Vérifie que ton résultat avec les deux solutions est bien le même.",
    explication: "La couleur de la bandelette change par paliers d'une unité environ. Un écart de 0,7 entre deux pH peut rester dans le même palier.",
    conclusion: "Le papier pH donne une estimation (± 0,5 à ± 1). Pour mesurer à 0,1 près ou mieux, il faut un pH-mètre.",
  },
  {
    id: "e16-g3",
    titre: "Un échantillon coloré",
    situation: "Le sirop de grenadine est rouge : sa couleur est proche de celle de certaines zones de l'échelle.",
    depart: { sol: 1, trempe: false, lu: 0 },
    manipulation: "Trempe la bandelette dans le sirop, lis une zone et note la plage possible dans le tableau.",
    manipulee: (e) => e.trempe && e.lu > 0,
    prediction: { question: "Par rapport à une solution incolore, la plage possible du pH sera :", choix: ["plus étroite", "identique", "plus large"], bonne: 2 },
    observation: (e) => {
      if (!(e.trempe && e.lu > 0)) return "Fais d'abord la manipulation demandée.";
      const [a, b] = plage16(e.lu, precision16(solutionDe(e)));
      return `Pour la zone ${e.lu}, la plage possible va de ${fr(a, 1)} à ${fr(b, 1)} (± ${fr(precision16(solutionDe(e)), 1)}).`;
    },
    verification: "Compare la largeur de la plage affichée à celle de l'activité précédente.",
    explication: "La teinte de l'échantillon s'ajoute à celle de l'indicateur : on hésite entre deux zones voisines, donc on élargit la plage.",
    conclusion: "Pour un échantillon coloré, ne retiens pas une précision meilleure que ± 1 avec le papier pH.",
  },
];

const defi1: DefiGen<E16> = {
  id: "e16-d1",
  niveau: "decouverte",
  tirer: (rng) => {
    const zone = choisir(rng, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]);
    const bonne = zone < 7 ? 0 : 2;
    const defi: Defi<E16> = {
      id: "e16-d1",
      niveau: "decouverte",
      titre: "Lire l'échelle du papier pH",
      consigne: "Une bandelette trempée dans une solution à 25 °C a la couleur de la zone indiquée. Quel est le caractère de la solution ?",
      donnees: [`Zone lue sur l'échelle : ${zone}`, "Le pH de neutralité à 25 °C vaut 7."],
      saisie: "choix",
      choix: { options: ["Acide", "Neutre", "Basique"], bonne },
      indices: ["Compare le numéro de la zone à 7.", "Une zone numérotée sous 7 correspond à un pH inférieur à 7."],
      correction: `La zone ${zone} correspond à un pH proche de ${zone}.\nComme ${zone} ${zone < 7 ? "<" : ">"} 7 (pH de neutralité à 25 °C), la solution est ${zone < 7 ? "acide" : "basique"}.`,
    };
    return defi;
  },
};

const defi2: DefiGen<E16> = {
  id: "e16-d2",
  niveau: "application",
  tirer: (rng) => {
    const zone = entier(rng, 2, 12);
    const prec = choisir(rng, [0.5, 1]);
    const b = bornesH3O(zone, prec);
    const defi: Defi<E16> = {
      id: "e16-d2",
      niveau: "application",
      titre: "Concentration maximale compatible avec la lecture",
      consigne: "Calcule la plus grande valeur de $[\\mathrm{H_3O^+}]$ compatible avec cette lecture, en mol·L⁻¹. Tu peux écrire 3,2e-5 pour $3{,}2\\times10^{-5}$.",
      donnees: [`Zone lue : ${zone} (pH = ${zone} ± ${fr(prec, 1)})`, prec === 1 ? "Échantillon coloré : précision ± 1." : "Échantillon incolore : précision ± 0,5."],
      saisie: "nombre",
      nombre: { attendu: b.max, tolRel: 0.03, unite: "mol·L⁻¹", invite: "Ex. 3,2e-5" },
      indices: ["La concentration est la plus grande pour le pH le plus petit.", `Le pH le plus petit vaut ${fr(zone, 0)} − ${fr(prec, 1)}.`, "Calcule $10^{-pH}$ avec cette valeur."],
      correction: `pH minimal : ${fr(zone, 0)} − ${fr(prec, 1)} = ${fr(zone - prec, 1)}.\n$[\\mathrm{H_3O^+}]_{\\max} = 10^{-${fr(zone - prec, 1).replace(",", "{,}")}} \\approx ${texSci(b.max)}$ mol·L⁻¹.`,
      erreursTypiques: [{ valeur: b.min, message: "Tu as utilisé le plus grand pH : la concentration maximale correspond au plus petit pH." }, { valeur: b.nominal, message: "Tu as ignoré l'incertitude : utilise $pH - \\Delta pH$." }],
    };
    return defi;
  },
};

const defi3: DefiGen<E16> = {
  id: "e16-d3",
  niveau: "raisonnement",
  tirer: (rng) => {
    const zone = entier(rng, 3, 11);
    const prec = choisir(rng, [0.5, 1]);
    const c = classe16(zone, prec);
    const options = ["La solution est acide", "La solution est basique", "On ne peut pas conclure"];
    const bonne = c === "acide" ? 0 : c === "basique" ? 1 : 2;
    const defi: Defi<E16> = {
      id: "e16-d3",
      niveau: "raisonnement",
      titre: "Conclure avec un papier pH ?",
      consigne: "Que peux-tu affirmer avec certitude à 25 °C ?",
      donnees: [`Lecture : zone ${zone}, précision ± ${fr(prec, 1)}`, "Le pH de neutralité à 25 °C vaut 7."],
      saisie: "choix",
      choix: { options, bonne },
      indices: ["Calcule la plage possible : de zone − précision à zone + précision.", "Regarde si 7 appartient à cette plage."],
      correction: `Plage possible : de ${fr(zone - prec, 1)} à ${fr(zone + prec, 1)}.\n${c === "incertaine" ? "Cette plage contient 7 : des pH acides et basiques sont compatibles, on ne peut pas conclure." : c === "acide" ? "Toute la plage est sous 7 : la solution est acide." : "Toute la plage est au-dessus de 7 : la solution est basique."}`,
    };
    return defi;
  },
};

const def: ExperienceDef<E16> = {
  num: 16,
  famille: "mesures",
  titre: "Mesurer un pH avec du papier pH",
  objectifs: [8],
  resume: "Trempe une bandelette, compare sa couleur à l'échelle, estime le pH et sa plage possible.",
  hypotheses: [
    "Les valeurs de pH des solutions sont des ordres de grandeur pédagogiques à 25 °C, pas des valeurs universelles.",
    "Le papier pH donne un pH à ± 0,5 (échantillon incolore) ou ± 1 (échantillon coloré).",
    "La couleur n'est jamais seule : chaque zone porte son numéro et un motif.",
  ],
  avertissement: "Manipulation simulée : tu ne trempes aucune vraie bandelette. Les solutions du quotidien sont des exemples, les valeurs sont indicatives.",
  defaut: DEFAUT16,
  Scene: ({ e }) => <Scene16 e={e} />,
  Controles: Controles16,
  etapes,
  guidees,
  defis: [defi1, defi2, defi3],
};
export default def;
