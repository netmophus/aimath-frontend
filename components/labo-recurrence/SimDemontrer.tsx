"use client";

import { useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { Bouton, Conclusion, DefiBloc, Intro, Message, Pastille, QuestionChoix, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";

interface Choix {
  id: string;
  tex: string;
  expl: string;
}
interface EtapeDemo {
  titre: string;
  consigne: string;
  choix: Choix[];
  bonne: string;
  indices: string[];
}
interface Demo {
  id: "majoration" | "croissance";
  libelle: string;
  enonce: string;
  etapes: EtapeDemo[];
}

const TITRE_CONCLUSION = "Conclusion";

const DEMOS: Demo[] = [
  {
    id: "majoration",
    libelle: "Majoration : u_n ≤ 2",
    enonce: "u_0=1,\\ u_{n+1}=\\tfrac12u_n+1.\\ \\text{Montrer que pour tout }n\\in\\mathbb N,\\ u_n\\leq2.",
    etapes: [
      {
        titre: "Énoncé de P(n)",
        consigne: "Quelle propriété P(n) faut-il démontrer ?",
        choix: [
          { id: "a", tex: "P(n):\\ u_n\\leq2", expl: "C'est la propriété demandée, écrite pour un entier n quelconque." },
          { id: "b", tex: "P(n):\\ u_n=2", expl: "Non : on veut une majoration (≤ 2), pas une égalité. D'ailleurs u₀ = 1 ≠ 2." },
          { id: "c", tex: "P(n):\\ u_{n+1}\\leq2", expl: "Ce serait P(n+1). L'énoncé P(n) porte sur u_n." },
        ],
        bonne: "a",
        indices: ["P(n) est la phrase à démontrer, avec n comme variable.", "On veut u_n ≤ 2."],
      },
      {
        titre: "Initialisation",
        consigne: "Que vérifie-t-on pour initialiser, au premier rang n = 0 ?",
        choix: [
          { id: "a", tex: "u_0=1\\leq2,\\ \\text{donc }P(0)\\text{ est vraie}", expl: "Oui : on vérifie P(0) au premier rang, n = 0." },
          { id: "b", tex: "u_1=\\tfrac32\\leq2,\\ \\text{donc }P(0)\\text{ est vraie}", expl: "u₁ ≤ 2 est P(1), pas P(0). L'initialisation porte sur le premier entier, ici 0." },
          { id: "c", tex: "u_0=2,\\ \\text{donc }P(0)\\text{ est vraie}", expl: "Faux : u₀ vaut 1, pas 2." },
        ],
        bonne: "a",
        indices: ["Le premier entier est 0 : calcule u₀ et compare à 2."],
      },
      {
        titre: "Hypothèse de récurrence",
        consigne: "Que suppose-t-on pour la partie hérédité ?",
        choix: [
          { id: "a", tex: "\\text{Soit }n\\in\\mathbb N\\text{ fixé tel que }u_n\\leq2", expl: "Oui : on suppose P(n) pour un entier n fixé, sans le choisir." },
          { id: "b", tex: "\\text{Supposons que }u_n\\leq2\\text{ pour tout }n", expl: "C'est ce qu'on veut démontrer : on tournerait en rond (cercle vicieux)." },
          { id: "c", tex: "\\text{Soit }n\\text{ tel que }u_{n+1}\\leq2", expl: "On suppose P(n), pas P(n+1) : P(n+1) est ce qu'on veut en déduire." },
        ],
        bonne: "a",
        indices: ["On suppose P(n) vraie pour un seul entier n fixé."],
      },
      {
        titre: "Hérédité",
        consigne: "Comment passer de u_n ≤ 2 à u_{n+1} ≤ 2 ?",
        choix: [
          { id: "a", tex: "u_n\\leq2\\Rightarrow\\tfrac12u_n\\leq1\\Rightarrow\\tfrac12u_n+1\\leq2,\\ \\text{soit }u_{n+1}\\leq2", expl: "Oui : on multiplie par ½ > 0, puis on ajoute 1, en gardant le sens de l'inégalité." },
          { id: "b", tex: "u_n\\leq2\\Rightarrow\\tfrac12u_n\\leq2\\Rightarrow u_{n+1}\\leq2", expl: "Erreur : ½u_n ≤ 1, et non ≤ 2 ; de plus il faut ajouter 1 avant de conclure." },
          { id: "c", tex: "u_{n+1}=2-\\tfrac1{2^{n+1}}\\leq2", expl: "Cette formule n'est pas démontrée : on l'ignore à ce stade. L'hérédité utilise l'hypothèse de récurrence." },
        ],
        bonne: "a",
        indices: ["Pars de l'hypothèse u_n ≤ 2.", "Multiplie par 1/2 (positif), puis ajoute 1."],
      },
      {
        titre: TITRE_CONCLUSION,
        consigne: "Quelle conclusion est correcte ?",
        choix: [
          { id: "a", tex: "P(0)\\text{ est vraie et }P(n)\\Rightarrow P(n+1),\\ \\text{donc }\\forall n\\in\\mathbb N,\\ u_n\\leq2", expl: "Oui : initialisation + hérédité donnent la propriété pour tout n." },
          { id: "b", tex: "P(0),P(1),\\dots,P(100)\\text{ sont vraies, donc }\\forall n,\\ u_n\\leq2", expl: "Non : 101 vérifications ne couvrent pas tous les entiers. C'est une observation, pas une démonstration." },
          { id: "c", tex: "P(n)\\text{ est vraie, donc }P(n+1)\\text{ l'est}", expl: "C'est seulement l'hérédité : sans initialisation, on ne sait pas si P(n) est vraie pour un seul n." },
        ],
        bonne: "a",
        indices: ["Il faut citer les deux conditions et le « pour tout n »."],
      },
    ],
  },
  {
    id: "croissance",
    libelle: "Croissance : u_{n+1} > u_n",
    enonce: "u_0=1,\\ u_{n+1}=\\tfrac12u_n+1.\\ \\text{Montrer que la suite est strictement croissante : }\\forall n,\\ u_{n+1}>u_n.",
    etapes: [
      {
        titre: "Énoncé de P(n)",
        consigne: "Quelle propriété P(n) faut-il démontrer ?",
        choix: [
          { id: "a", tex: "P(n):\\ u_{n+1}>u_n", expl: "C'est la stricte croissance, écrite pour un entier n quelconque." },
          { id: "b", tex: "P(n):\\ u_{n+1}\\geq u_n", expl: "Ce serait la croissance au sens large : on demande une inégalité stricte." },
          { id: "c", tex: "P(n):\\ u_n>u_{n+1}", expl: "Sens inversé : ce serait la décroissance." },
        ],
        bonne: "a",
        indices: ["Strictement croissante : chaque terme est strictement plus grand que le précédent."],
      },
      {
        titre: "Initialisation",
        consigne: "Que vérifie-t-on pour P(0) ?",
        choix: [
          { id: "a", tex: "u_1=\\tfrac12\\times1+1=\\tfrac32>1=u_0,\\ \\text{donc }P(0)\\text{ est vraie}", expl: "Oui : P(0) est u₁ > u₀." },
          { id: "b", tex: "u_0=1>0,\\ \\text{donc }P(0)\\text{ est vraie}", expl: "Cela ne compare pas deux termes consécutifs : P(0) est u₁ > u₀." },
          { id: "c", tex: "u_1=\\tfrac32\\leq2,\\ \\text{donc }P(0)\\text{ est vraie}", expl: "Cela concerne la majoration par 2, pas la croissance." },
        ],
        bonne: "a",
        indices: ["P(0) est u₁ > u₀ : calcule u₁."],
      },
      {
        titre: "Hypothèse de récurrence",
        consigne: "Que suppose-t-on pour la partie hérédité ?",
        choix: [
          { id: "a", tex: "\\text{Soit }n\\in\\mathbb N\\text{ fixé tel que }u_{n+1}>u_n", expl: "Oui : on suppose P(n) pour un entier n fixé." },
          { id: "b", tex: "\\text{Supposons }u_{n+2}>u_{n+1}", expl: "C'est P(n+1), le but de l'hérédité, pas l'hypothèse." },
          { id: "c", tex: "\\text{Supposons }u_{n+1}>u_n\\text{ pour tout }n", expl: "C'est exactement ce qu'on veut démontrer : cercle vicieux." },
        ],
        bonne: "a",
        indices: ["On suppose P(n) pour un n fixé, on veut en déduire P(n+1)."],
      },
      {
        titre: "Hérédité",
        consigne: "Comment passer de u_{n+1} > u_n à u_{n+2} > u_{n+1} ?",
        choix: [
          { id: "a", tex: "u_{n+1}>u_n\\Rightarrow\\tfrac12u_{n+1}>\\tfrac12u_n\\Rightarrow\\tfrac12u_{n+1}+1>\\tfrac12u_n+1,\\ \\text{soit }u_{n+2}>u_{n+1}", expl: "Oui : multiplier par ½ > 0 conserve le sens, ajouter 1 aussi." },
          { id: "b", tex: "u_{n+1}>u_n\\Rightarrow\\tfrac12u_{n+1}<\\tfrac12u_n\\Rightarrow u_{n+2}<u_{n+1}", expl: "Erreur : multiplier par un nombre positif ne change pas le sens de l'inégalité." },
          { id: "c", tex: "u_0<u_1,\\ \\text{donc }u_2<u_3", expl: "Aucun lien logique : il faut partir de l'hypothèse u_{n+1} > u_n pour un n quelconque." },
        ],
        bonne: "a",
        indices: ["Multiplie l'hypothèse par 1/2 (positif), puis ajoute 1.", "Reconnais ensuite u_{n+2} et u_{n+1}."],
      },
      {
        titre: TITRE_CONCLUSION,
        consigne: "Quelle conclusion est correcte ?",
        choix: [
          { id: "a", tex: "P(0)\\text{ est vraie et }P(n)\\Rightarrow P(n+1),\\ \\text{donc }\\forall n,\\ u_{n+1}>u_n", expl: "Oui : la suite est strictement croissante." },
          { id: "b", tex: "u_1>u_0,\\ u_2>u_1,\\ u_3>u_2,\\ \\text{donc la suite est croissante}", expl: "Quelques cas vérifiés sont une observation, pas une démonstration." },
          { id: "c", tex: "P(n)\\Rightarrow P(n+1),\\ \\text{donc }P(n)\\text{ est vraie pour tout }n", expl: "Sans initialisation (P(0)), la conclusion n'est pas permise." },
        ],
        bonne: "a",
        indices: ["Il faut les deux conditions : initialisation et hérédité."],
      },
    ],
  },
];

const DEFIS: Array<{ enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string }> = [
  {
    enonce: "Un élève écrit : « J'ai calculé u₀, u₁, …, u₂₀ : tous sont ≤ 2, donc u_n ≤ 2 pour tout n. » Que penser de cette démonstration ?",
    options: [
      { id: "a", libelle: "Elle est correcte", expl: "Non : 21 valeurs ne représentent pas tous les entiers naturels." },
      { id: "b", libelle: "C'est une observation, pas une démonstration", expl: "Oui : il manque l'hérédité, qui traite tous les rangs d'un coup." },
    ],
    bonne: "b",
    indice: "Combien d'entiers naturels existe-t-il ?",
    correction: "Une vérification sur un nombre fini de rangs ne démontre rien pour tous les entiers : il faut l'hérédité.",
  },
  {
    enonce: "Un élève démontre l'hérédité de « u_n ≤ 2 » mais oublie l'initialisation. Quelle est la situation ?",
    options: [
      { id: "a", libelle: "La propriété est démontrée pour tout n", expl: "Non : sans P(0), la chaîne ne démarre pas (rappelle-toi « n = n + 1 »)." },
      { id: "b", libelle: "On ne peut pas conclure", expl: "Oui : l'hérédité seule ne suffit pas (domino jamais poussé)." },
    ],
    bonne: "b",
    indice: "Pense aux dominos : hérédité sans initialisation.",
    correction: "Il faut aussi vérifier P(0). Ici P(0) est vraie (u₀ = 1 ≤ 2), mais tant qu'elle n'est pas écrite, la preuve est incomplète.",
  },
  {
    enonce: "Dans l'hérédité, on commence par écrire « Supposons que u_n ≤ 2 pour tout n ». Pourquoi est-ce une faute ?",
    options: [
      { id: "a", libelle: "On suppose ce qu'on veut démontrer", expl: "Oui : on suppose P(n) pour un n fixé, jamais pour tous les n." },
      { id: "b", libelle: "Ce n'est pas une faute", expl: "Si : la phrase suppose la conclusion à démontrer." },
    ],
    bonne: "a",
    indice: "Que veut-on démontrer à la fin ?",
    correction: "Hypothèse correcte : « Soit n fixé tel que u_n ≤ 2 ».",
  },
];

/** Étape à choix unique : se déverrouille quand la précédente est validée ; indices progressifs. */
function EtapeChoix({
  numero,
  etape,
  onValidee,
  validee,
}: {
  numero: number;
  etape: EtapeDemo;
  validee: boolean;
  onValidee: () => void;
}) {
  const [choix, setChoix] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<{ ok: boolean; texte: string } | null>(null);
  const [nbIndices, setNbIndices] = useState(0);
  const bonneOption = etape.choix.find((c) => c.id === etape.bonne) as Choix;

  if (validee) {
    return (
      <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-emerald-300 bg-emerald-50 p-3">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
          {numero}. {etape.titre} ✓
        </p>
        <Tex bloc expr={bonneOption.tex} />
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-violet-200 bg-white p-3">
      <p className="text-sm font-semibold text-fh-bleu">
        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">{numero}</span>
        {etape.titre} — {etape.consigne}
      </p>
      <div role="radiogroup" aria-label={`Choix pour l'étape ${etape.titre}`} className="flex flex-col gap-2">
        {etape.choix.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={choix === c.id}
            onClick={() => {
              setChoix(c.id);
              setVerdict(null);
            }}
            className={`min-h-11 max-w-full overflow-x-auto rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              choix === c.id ? "border-violet-600 bg-violet-50 ring-2 ring-violet-300" : "border-fh-sable bg-white hover:bg-fh-accent/40"
            }`}
          >
            <Tex expr={c.tex} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton
          variante="plein"
          onClick={() => {
            if (choix === null) return setVerdict({ ok: false, texte: "Choisis d'abord une proposition." });
            const c = etape.choix.find((x) => x.id === choix) as Choix;
            if (c.id === etape.bonne) onValidee();
            else setVerdict({ ok: false, texte: c.expl });
          }}
        >
          Vérifier
        </Bouton>
        <Bouton onClick={() => setNbIndices((v) => Math.min(etape.indices.length, v + 1))} disabled={nbIndices >= etape.indices.length}>
          Indice ({nbIndices}/{etape.indices.length})
        </Bouton>
      </div>
      {verdict && <Message type={verdict.ok ? "ok" : "erreur"}>{verdict.texte}</Message>}
      {nbIndices > 0 && (
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm text-fh-ardoise" aria-label="Indices">
          {etape.indices.slice(0, nbIndices).map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Atelier({ demo }: { demo: Demo }) {
  const [validees, setValidees] = useState(0);
  const [correction, setCorrection] = useState(false);
  const [essai, setEssai] = useState(0);
  const fini = validees >= demo.etapes.length;

  return (
    <div key={`${demo.id}-${essai}`} className="flex min-w-0 flex-col gap-3">
      <div className="rounded-xl border border-fh-sable bg-white p-3">
        <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Énoncé</p>
        <Tex bloc expr={demo.enonce} />
        <p className="text-xs text-fh-ardoise">
          Étapes validées : {Math.min(validees, demo.etapes.length)} sur {demo.etapes.length}
        </p>
      </div>
      {demo.etapes.map((e, i) =>
        i < validees ? (
          <EtapeChoix key={i} numero={i + 1} etape={e} validee onValidee={() => {}} />
        ) : i === validees && !correction ? (
          <EtapeChoix key={`${i}-${validees}`} numero={i + 1} etape={e} validee={false} onValidee={() => setValidees(i + 1)} />
        ) : null,
      )}
      {fini && <Message type="ok">Démonstration complète : bravo ! Tu as construit les cinq étapes d&apos;un raisonnement par récurrence.</Message>}
      {correction && (
        <div className="flex flex-col gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3" aria-label="Correction complète">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Correction complète</p>
          {demo.etapes.map((e, i) => (
            <div key={i}>
              <p className="text-sm font-semibold text-fh-bleu">
                {i + 1}. {e.titre}
              </p>
              <Tex bloc expr={(e.choix.find((c) => c.id === e.bonne) as Choix).tex} />
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setCorrection(true)} disabled={correction}>
          Afficher la correction complète
        </Bouton>
        <Bouton
          onClick={() => {
            setValidees(0);
            setCorrection(false);
            setEssai((v) => v + 1);
          }}
        >
          <IconRefresh size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
      </div>
    </div>
  );
}

export default function SimDemontrer({ exemple }: { exemple?: string } = {}) {
  const [id, setId] = useState<Demo["id"]>(exemple === "demonstration-croissance" ? "croissance" : "majoration");
  const demo = DEMOS.find((d) => d.id === id) as Demo;

  const etapes: ReactNode[] = [
    <p key="1"><strong>Observer n&apos;est pas démontrer.</strong> Les premiers termes (1 ; 1,5 ; 1,75 ; 1,875…) restent sous 2 et augmentent. Cela donne une <em>conjecture</em>, jamais une preuve : un contre-exemple pourrait exister plus loin.</p>,
    <p key="2"><strong>Énoncé.</strong> On écrit la propriété P(n) comme une phrase qui dépend de n. Ex. P(n) : « u_n ≤ 2 ».</p>,
    <p key="3"><strong>Initialisation.</strong> On vérifie P(n₀) au premier rang n₀ (ici n₀ = 0) par un calcul explicite.</p>,
    <p key="4"><strong>Hypothèse de récurrence.</strong> On fixe un entier n ≥ n₀ et on suppose P(n) vraie. On ne suppose pas P(n) pour tous les n !</p>,
    <p key="5"><strong>Hérédité.</strong> On démontre P(n+1) en utilisant l&apos;hypothèse P(n), grâce à la relation u_{`n+1`} = ½u_n + 1.</p>,
    <p key="6"><strong>Conclusion.</strong> P(n₀) vraie et P(n) ⟹ P(n+1) pour tout n ≥ n₀ : par le principe de récurrence, P(n) est vraie pour tout entier n ≥ n₀.</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-violet-500 bg-violet-50">
        Construis pas à pas deux démonstrations par récurrence : énoncé, initialisation, hypothèse, hérédité, conclusion. Chaque étape se valide avant la suivante, avec indices et correction complète.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Choix de la démonstration">
          {DEMOS.map((d) => (
            <Pastille key={d.id} actif={id === d.id} onClick={() => setId(d.id)}>
              {d.id === "majoration" ? "Suite majorée par 2" : "Suite strictement croissante"}
            </Pastille>
          ))}
        </div>
        <Atelier key={demo.id} demo={demo} />
        <Message type="info">
          <strong>Observation expérimentale ≠ démonstration.</strong> Calculer des termes ou tester des valeurs suggère un résultat ; seule la démonstration (initialisation + hérédité) l&apos;établit pour tous les entiers.
        </Message>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => {
            const q = DEFIS[i];
            return (
              <QuestionChoix
                numero={1}
                enonce={q.enonce}
                options={q.options.map((o) => ({ id: o.id, libelle: o.libelle }))}
                bonne={q.bonne}
                explications={Object.fromEntries(q.options.map((o) => [o.id, o.expl]))}
                indices={[q.indice]}
                correction={<p>{q.correction}</p>}
              />
            );
          }}
        />
      </Zone>

      <Conclusion>
        Plan type d&apos;une récurrence : <strong>1.</strong> énoncer P(n) ; <strong>2.</strong> initialisation ; <strong>3.</strong> hypothèse de récurrence (n fixé) ; <strong>4.</strong> hérédité (P(n) ⟹ P(n+1)) ; <strong>5.</strong> conclusion pour tout n ≥ n₀.
      </Conclusion>
    </div>
  );
}
