"use client";

import { useEffect, useRef, useState } from "react";
import { IconPlayerPause, IconPlayerPlay, IconPlayerSkipForward, IconRefresh } from "@tabler/icons-react";

import { EXEMPLES_DOMINOS, NB_DOMINOS, chuteDomino, nbTombesPossibles, scenarioDominos, type ConfigDominos, type ScenarioDominos } from "@/lib/recurrence";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import { Bouton, Conclusion, DefiBloc, Intro, Message, QuestionChoix, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";

const LARGEUR = 800;
const HAUTEUR = 270;
const SOL = 215;
const DW = 38;
const DH = 112;
const PAS = 92;
const X0 = 36;
const ANGLE_CHUTE = 74;

const VITESSES = [
  { v: 0.5, libelle: "Lent" },
  { v: 1, libelle: "Normal" },
  { v: 2, libelle: "Rapide" },
];

const EXPLICATIONS: Record<ScenarioDominos, { titre: string; texte: string; ton: "ok" | "info" | "erreur" }> = {
  complet: {
    titre: "Initialisation + hérédité : tous les dominos tombent",
    texte: "P(0) est vraie (on a poussé le premier domino) et, pour tout n, P(n) vraie entraîne P(n+1) (un domino qui tombe fait tomber le suivant). De proche en proche, P(n) est vraie pour tout entier n : c'est le principe de récurrence.",
    ton: "ok",
  },
  "initialisation-seule": {
    titre: "Initialisation seule : seul le premier domino tombe",
    texte: "On sait que P(0) est vraie, mais rien ne transmet la propriété au rang suivant : on ne peut rien affirmer sur P(1), P(2)… Une propriété vraie pour n = 0 (et même pour quelques valeurs de n) n'est pas forcément vraie pour tout n.",
    ton: "info",
  },
  "heredite-seule": {
    titre: "Hérédité seule : aucun domino ne tombe",
    texte: "Chaque domino ferait tomber le suivant, mais personne ne pousse le premier : on ne sait pas si un seul P(n) est vrai. Exemple : P(n) « n = n + 1 » est héréditaire (si n = n + 1 alors n + 1 = n + 2) mais fausse pour tout n, car P(0) « 0 = 1 » est fausse.",
    ton: "erreur",
  },
  aucun: {
    titre: "Ni initialisation ni hérédité : rien ne tombe",
    texte: "Aucune information : on ne sait pas si P(0) est vraie et rien ne transmet la propriété d'un rang au suivant. Il faut établir les deux conditions pour conclure.",
    ton: "erreur",
  },
};

function Interrupteur({ actif, onClick, titre, detail }: { actif: boolean; onClick: () => void; titre: string; detail: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      onClick={onClick}
      className={`flex min-h-11 flex-1 basis-60 items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
        actif ? "border-emerald-500 bg-emerald-50" : "border-fh-sable bg-white hover:bg-fh-accent/40"
      }`}
    >
      <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${actif ? "bg-emerald-500" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${actif ? "left-[1.4rem]" : "left-0.5"}`} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-bold text-fh-bleu">
          {titre} : {actif ? "activée" : "désactivée"}
        </span>
        <span className="text-xs text-fh-ardoise">{detail}</span>
      </span>
    </button>
  );
}

const DEFIS: Array<Array<{ enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string }>> = [
  [
    {
      enonce: "Le premier domino tombe, mais la chute d'un domino n'entraîne pas celle du suivant (hérédité absente). Que peut-on conclure ?",
      options: [
        { id: "tous", libelle: "P(n) est vraie pour tout n", expl: "Sans hérédité, la propriété ne se transmet pas : rien n'est assuré au-delà de P(0)." },
        { id: "zero", libelle: "Seule P(0) est assurée", expl: "Oui : on a l'initialisation, mais rien ne la propage." },
        { id: "aucun", libelle: "Aucun P(n) n'est vrai", expl: "Faux : P(0) est vraie, puisque le premier domino est tombé." },
      ],
      bonne: "zero",
      indice: "Regarde l'animation avec l'initialisation seule.",
      correction: "Seul le premier domino tombe : P(0) est établie, mais rien ne permet de conclure pour n ≥ 1.",
    },
    {
      enonce: "La propriété P(n) : « n = n + 1 ». Quelle condition est vérifiée ?",
      options: [
        { id: "init", libelle: "Initialisation seule", expl: "P(0) : 0 = 1 est fausse, donc il n'y a pas d'initialisation." },
        { id: "heredite", libelle: "Hérédité seule", expl: "Oui : si n = n + 1, en ajoutant 1 aux deux membres, n + 1 = n + 2. Mais P(0) est fausse." },
        { id: "aucune", libelle: "Aucune des deux", expl: "L'hérédité est bien vérifiée : on obtient P(n+1) en ajoutant 1 aux deux membres." },
      ],
      bonne: "heredite",
      indice: "Suppose n = n + 1 et ajoute 1 aux deux membres. Puis teste n = 0.",
      correction: "Hérédité vraie (n = n + 1 ⟹ n + 1 = n + 2), initialisation fausse (0 ≠ 1) : la propriété est fausse pour tout n.",
    },
  ],
  [
    {
      enonce: "Un ordinateur vérifie P(n) pour tous les n de 0 à 1000. Est-ce une démonstration que P(n) est vraie pour tout entier n ?",
      options: [
        { id: "oui", libelle: "Oui, 1000 valeurs suffisent", expl: "Non : une infinité d'entiers restent à examiner, et un contre-exemple peut apparaître plus loin." },
        { id: "non", libelle: "Non, c'est une observation", expl: "Oui : vérifier un nombre fini de cas n'est pas une démonstration. Il faut établir l'initialisation et l'hérédité." },
      ],
      bonne: "non",
      indice: "Combien d'entiers naturels existe-t-il ?",
      correction: "Un nombre fini de vérifications ne couvre pas tous les entiers. La récurrence, elle, traite l'infinité d'un coup.",
    },
    {
      enonce: "Les dominos sont bien rapprochés mais personne ne pousse le premier. Que manque-t-il ?",
      options: [
        { id: "init", libelle: "L'initialisation", expl: "Oui : il faut établir que P(0) est vraie." },
        { id: "heredite", libelle: "L'hérédité", expl: "L'hérédité est là : les dominos sont rapprochés, chacun fait tomber le suivant." },
      ],
      bonne: "init",
      indice: "Qu'est-ce qui fait tomber le tout premier domino ?",
      correction: "L'hérédité est présente, mais sans initialisation la chaîne ne démarre jamais.",
    },
  ],
  [
    {
      enonce: "Dans l'animation, que représente l'hérédité ?",
      options: [
        { id: "a", libelle: "Le premier domino tombe", expl: "C'est l'initialisation, pas l'hérédité." },
        { id: "b", libelle: "La chute d'un domino fait tomber le suivant", expl: "Oui : P(n) vraie ⟹ P(n+1) vraie, pour tout n." },
        { id: "c", libelle: "Le nombre de dominos", expl: "Il n'y a pas de rapport : il y a une infinité de dominos (un par entier)." },
      ],
      bonne: "b",
      indice: "L'hérédité est une implication entre deux rangs consécutifs.",
      correction: "Hérédité : pour tout n, P(n) ⟹ P(n+1).",
    },
    {
      enonce: "On étudie P(n) : « 2ⁿ > n ». Que faut-il établir dans l'hérédité ?",
      options: [
        { id: "a", libelle: "2⁰ > 0", expl: "C'est l'initialisation." },
        { id: "b", libelle: "En supposant 2ⁿ > n, montrer que 2ⁿ⁺¹ > n + 1", expl: "Oui : on suppose P(n) pour démontrer P(n+1)." },
        { id: "c", libelle: "2ⁿ > n pour tout n", expl: "C'est la conclusion qu'on cherche, on ne peut pas la supposer." },
      ],
      bonne: "b",
      indice: "L'hérédité passe du rang n au rang n + 1.",
      correction: "On suppose P(n) pour un entier n fixé, et on en déduit P(n+1).",
    },
  ],
];

export default function SimDominos({ exemple }: { exemple?: string } = {}) {
  const depart: ConfigDominos = (exemple !== undefined ? EXEMPLES_DOMINOS[exemple] : undefined) ?? EXEMPLES_DOMINOS["initialisation-et-heredite"];
  const reduit = useMouvementReduit();
  const [config, setConfig] = useState<ConfigDominos>(depart);
  const [phase, setPhase] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const phaseRef = useRef(0);
  const cible = useRef(0);

  const max = nbTombesPossibles(config);
  const scenario = scenarioDominos(config);
  const expl = EXPLICATIONS[scenario];

  useEffect(() => {
    if (!lecture) return;
    let raf = 0;
    let prec = performance.now();
    const pas = (t: number) => {
      const dt = Math.min(0.1, (t - prec) / 1000);
      prec = t;
      const p = Math.min(cible.current, phaseRef.current + vitesse * dt);
      phaseRef.current = p;
      setPhase(p);
      if (p >= cible.current) setLecture(false);
      else raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [lecture, vitesse]);

  function fixer(p: number) {
    phaseRef.current = p;
    setPhase(p);
  }
  function reinitialiser(c: ConfigDominos = config) {
    setLecture(false);
    fixer(0);
    setConfig(c);
  }
  function avancer(jusqua: number) {
    if (max === 0) return;
    cible.current = Math.min(max, jusqua);
    if (reduit) {
      fixer(cible.current);
      return;
    }
    setLecture(true);
  }
  function lire() {
    if (lecture) {
      setLecture(false);
      return;
    }
    if (phaseRef.current >= max) fixer(0);
    avancer(max);
  }
  function etapeSuivante() {
    setLecture(false);
    const base = Math.floor(phaseRef.current + 1e-9);
    avancer(base + 1);
  }

  const tombes = Array.from({ length: NB_DOMINOS }, (_, i) => chuteDomino(i, phase, config));
  const nbTombes = tombes.filter((x) => x >= 1).length;

  const etapes = [
    <p key="1">On numérote les dominos par les entiers : le domino n représente la propriété P(n). Un domino tombé, c&apos;est une propriété <strong>démontrée vraie</strong>.</p>,
    <p key="2"><strong>Initialisation</strong> : on pousse le domino 0, c&apos;est-à-dire qu&apos;on démontre P(0) pour le premier entier n₀ = 0.</p>,
    <p key="3"><strong>Hérédité</strong> : on montre que, pour <em>tout</em> entier n, si P(n) est vraie alors P(n+1) l&apos;est : le domino n, en tombant, fait tomber le domino n + 1.</p>,
    <p key="4"><strong>Conclusion</strong> : avec les deux conditions, tous les dominos tombent, donc P(n) est vraie pour tout entier n. Avec une seule des deux, la conclusion est impossible : essaie les quatre configurations.</p>,
    <p key="5"><strong>Attention</strong> : l&apos;animation montre {NB_DOMINOS} dominos seulement. Elle illustre le raisonnement mais ne le démontre pas : la démonstration porte sur une infinité d&apos;entiers et repose sur l&apos;initialisation et l&apos;hérédité, pas sur ce qu&apos;on observe.</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-amber-500 bg-amber-50">
        Une infinité de dominos, un par entier. Pour qu&apos;ils tombent tous, il faut <strong>pousser le premier</strong> (initialisation) <strong>et</strong> qu&apos;<strong>un domino fasse tomber le suivant</strong> (hérédité). Active ou non chaque condition et regarde.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-3">
          <Interrupteur actif={config.initialisation} onClick={() => reinitialiser({ ...config, initialisation: !config.initialisation })} titre="Initialisation" detail="Faire tomber le premier domino, P(0)." />
          <Interrupteur actif={config.heredite} onClick={() => reinitialiser({ ...config, heredite: !config.heredite })} titre="Hérédité" detail="La chute de P(n) provoque celle de P(n+1)." />
        </div>

        <div className="min-w-0 overflow-x-auto rounded-xl">
        <svg
          viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
          role="img"
          aria-label={`Dominos P(0) à P(${NB_DOMINOS - 1}) : ${nbTombes} tombé${nbTombes > 1 ? "s" : ""} sur ${NB_DOMINOS} dessinés`}
          className="h-auto w-full min-w-[34rem] rounded-xl border border-fh-sable bg-gradient-to-b from-sky-50 to-white"
        >
          <line x1="8" y1={SOL} x2={LARGEUR - 8} y2={SOL} stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
          {tombes.map((f, i) => {
            const x = X0 + i * PAS;
            const tombe = f >= 1;
            const couleur = tombe ? "#059669" : f > 0 ? "#f59e0b" : "#1f2ca2";
            return (
              <g key={i}>
                {config.heredite && i < NB_DOMINOS - 1 && (
                  <g aria-hidden="true">
                    <path d={`M ${x + DW / 2} ${SOL - DH - 16} Q ${x + PAS / 2 + DW / 2} ${SOL - DH - 46} ${x + PAS + DW / 2} ${SOL - DH - 16}`} fill="none" stroke="#7c3aed" strokeWidth="2" strokeDasharray="5 4" />
                    <polygon points={`${x + PAS + DW / 2},${SOL - DH - 12} ${x + PAS + DW / 2 - 7},${SOL - DH - 24} ${x + PAS + DW / 2 + 3},${SOL - DH - 25}`} fill="#7c3aed" />
                  </g>
                )}
                <g transform={`rotate(${f * ANGLE_CHUTE} ${x + DW} ${SOL})`}>
                  <rect x={x} y={SOL - DH} width={DW} height={DH} rx="5" fill={couleur} fillOpacity={tombe ? 0.92 : 0.88} stroke="#0f172a" strokeOpacity="0.55" strokeWidth="1.5" />
                  <line x1={x + 5} y1={SOL - DH / 2} x2={x + DW - 5} y2={SOL - DH / 2} stroke="#fff" strokeOpacity="0.6" strokeWidth="2" />
                  <text x={x + DW / 2} y={SOL - DH / 2 - 14} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">P</text>
                  <text x={x + DW / 2} y={SOL - DH / 2 + 28} textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">{i}</text>
                </g>
                {tombe && (
                  <text x={x + DW / 2 + 24} y={SOL + 30} textAnchor="middle" fontSize="15" fontWeight="700" fill="#047857">
                    ✓ P({i})
                  </text>
                )}
              </g>
            );
          })}
          {config.initialisation && nbTombes === 0 && phase === 0 && (
            <g aria-hidden="true">
              <text x={X0 - 8} y={SOL - DH - 30} fontSize="13" fontWeight="700" fill="#b45309">poussée</text>
              <path d={`M ${X0 - 6} ${SOL - DH - 22} L ${X0 + 12} ${SOL - DH + 8}`} stroke="#b45309" strokeWidth="3" markerEnd="none" />
            </g>
          )}
          <text x={X0 + NB_DOMINOS * PAS - 10} y={SOL - DH / 2} fontSize="34" fontWeight="700" fill="#64748b" aria-hidden="true">…</text>
          <text x={LARGEUR - 12} y={26} textAnchor="end" fontSize="13" fill="#475569">{NB_DOMINOS} dominos dessinés sur une infinité (un par entier n)</text>
        </svg>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Commandes de l'animation">
          <Bouton variante="plein" onClick={lire} disabled={max === 0}>
            {lecture ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
            {lecture ? "Pause" : "Lecture"}
          </Bouton>
          <Bouton onClick={etapeSuivante} disabled={max === 0 || phase >= max}>
            <IconPlayerSkipForward size={18} aria-hidden="true" />
            Étape suivante
          </Bouton>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-fh-bleu">
            Vitesse
            <select value={vitesse} onChange={(e) => setVitesse(Number(e.target.value))} className="min-h-11 rounded-lg border border-fh-sable bg-white px-2 text-base text-fh-bleu">
              {VITESSES.map((v) => (
                <option key={v.v} value={v.v}>
                  {v.libelle}
                </option>
              ))}
            </select>
          </label>
          <Bouton onClick={() => reinitialiser(depart)}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
          <span className="text-sm text-fh-ardoise" aria-live="polite">
            {nbTombes} domino{nbTombes > 1 ? "s" : ""} tombé{nbTombes > 1 ? "s" : ""}
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Les quatre configurations">
          {(
            [
              ["initialisation-et-heredite", "Initialisation + hérédité"],
              ["initialisation-seule", "Initialisation seule"],
              ["heredite-seule", "Hérédité seule"],
              ["aucune-condition", "Aucune des deux"],
            ] as const
          ).map(([id, libelle]) => {
            const c = EXEMPLES_DOMINOS[id];
            const actif = c.initialisation === config.initialisation && c.heredite === config.heredite;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={actif}
                onClick={() => reinitialiser(c)}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                  actif ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"
                }`}
              >
                {libelle}
              </button>
            );
          })}
        </div>

        <Message type={expl.ton}>
          <strong>{expl.titre}.</strong> {expl.texte}
        </Message>
        {max === 0 && <Message type="info">Avec cette configuration, aucun domino ne peut tomber : les boutons Lecture et Étape suivante n&apos;ont rien à animer.</Message>}
        <p className="text-xs leading-relaxed text-fh-ardoise">
          Cette animation finie ({NB_DOMINOS} dominos) <strong>illustre</strong> le raisonnement par récurrence, mais elle ne le <strong>démontre pas</strong> : une démonstration porte sur une infinité d&apos;entiers.
        </p>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => (
            <>
              {DEFIS[i].map((q, k) => (
                <QuestionChoix
                  key={k}
                  numero={k + 1}
                  enonce={q.enonce}
                  options={q.options.map((o) => ({ id: o.id, libelle: o.libelle }))}
                  bonne={q.bonne}
                  explications={Object.fromEntries(q.options.map((o) => [o.id, o.expl]))}
                  indices={[q.indice]}
                  correction={<p>{q.correction}</p>}
                />
              ))}
            </>
          )}
        />
      </Zone>

      <Conclusion>
        Pour démontrer qu&apos;une propriété P(n) est vraie pour tout entier n ≥ n₀ : <strong>initialisation</strong> (P(n₀) est vraie) et <strong>hérédité</strong> (pour tout n ≥ n₀, P(n) ⟹ P(n+1)). Il faut les deux. Vérifier quelques valeurs ne suffit jamais : <Tex expr="P(0)\text{ et }P(1)\text{ vraies}\not\Rightarrow\forall n,\ P(n)" />.
      </Conclusion>
    </div>
  );
}
