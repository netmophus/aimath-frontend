"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IconPlayerPause, IconPlayerPlay, IconPlayerSkipForward, IconRefresh } from "@tabler/icons-react";

import { SUITES, SUITES_EXPLORER, fr, palier, texNb, type IdSuite } from "@/lib/convergence";
import { Bouton, Conclusion, DefiBloc, Intro, Message, Pastille, QuestionChoix, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { COUL, Nuage, type Serie } from "./Nuage";

const K_MAX = 40;
const K_DEPART = 4;
const VITESSES = [
  { v: 0.5, libelle: "Lent" },
  { v: 1, libelle: "Normal" },
  { v: 3, libelle: "Rapide" },
];
const PALIERS_X = [10, 15, 20, 30, K_MAX];

interface Resume {
  variation: string;
  preuveVariation: string;
  comportement: string;
  limiteTex: string;
}
const RESUMES: Record<Exclude<IdSuite, "entree-precoce">, Resume> = {
  inverse: {
    variation: "strictement décroissante",
    preuveVariation: "u_{n+1}-u_n=\\dfrac1{n+1}-\\dfrac1n=-\\dfrac1{n(n+1)}<0",
    comportement: "Les termes sont positifs, décroissent et se rapprochent de 0 : la suite converge vers 0.",
    limiteTex: "\\lim_{n\\to+\\infty}\\dfrac1n=0",
  },
  geometrique: {
    variation: "strictement croissante",
    preuveVariation: "u_{n+1}-u_n=\\dfrac1{2^n}-\\dfrac1{2^{n+1}}=\\dfrac1{2^{n+1}}>0",
    comportement: "Les termes croissent mais restent strictement inférieurs à 1 et se rapprochent de 1 : la suite converge vers 1.",
    limiteTex: "\\lim_{n\\to+\\infty}\\left(1-\\dfrac1{2^n}\\right)=1",
  },
  "alternee-inverse": {
    variation: "non monotone",
    preuveVariation: "u_1=-1<0<u_2=\\tfrac12\\quad\\text{et}\\quad u_2>0>u_3=-\\tfrac13",
    comportement: "Le signe alterne, mais |u_n| = 1/n tend vers 0 : les termes s'accumulent autour de 0 et la suite converge vers 0.",
    limiteTex: "\\left|\\dfrac{(-1)^n}{n}\\right|=\\dfrac1n\\to0\\ \\Rightarrow\\ u_n\\to0",
  },
  alternee: {
    variation: "non monotone",
    preuveVariation: "u_1=-1<u_2=1\\quad\\text{et}\\quad u_2=1>u_3=-1",
    comportement: "La suite prend alternativement les valeurs −1 et 1 : elle est bornée mais ne se rapproche d'aucun réel, donc elle ne converge pas (et n'a pas de limite).",
    limiteTex: "u_{2k}=1\\ \\text{et}\\ u_{2k+1}=-1\\ \\Rightarrow\\ \\text{pas de limite}",
  },
  identite: {
    variation: "strictement croissante",
    preuveVariation: "u_{n+1}-u_n=1>0",
    comportement: "Les termes croissent sans borne : la suite n'est pas majorée et diverge vers +∞ (pas de limite finie).",
    limiteTex: "\\lim_{n\\to+\\infty}n=+\\infty",
  },
};

function observation(id: IdSuite, k: number): string {
  const s = SUITES[id];
  if (k < 2) return "Affiche au moins deux termes pour comparer.";
  let plus = 0;
  let moins = 0;
  for (let n = 1; n < k; n++) {
    const d = s.valeur(n + 1) - s.valeur(n);
    if (d > 0) plus++;
    else if (d < 0) moins++;
  }
  if (moins === 0) return `Sur les ${k} termes affichés, chaque terme est plus grand que le précédent.`;
  if (plus === 0) return `Sur les ${k} termes affichés, chaque terme est plus petit que le précédent.`;
  return `Sur les ${k} termes affichés, la suite monte et descend tour à tour.`;
}

const DEFIS: Array<Array<{ enonce: ReactNode; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string }>> = [
  [
    {
      enonce: <>La suite <Tex expr="u_n=\dfrac1n" /> converge-t-elle, et vers quoi ?</>,
      options: [
        { id: "0", libelle: "Vers 0", expl: "Oui : 1/n devient aussi petit qu'on veut." },
        { id: "1", libelle: "Vers 1", expl: "Non : u₁ = 1 mais les termes suivants décroissent vers 0." },
        { id: "non", libelle: "Elle ne converge pas", expl: "Si : elle est décroissante, minorée par 0, et se rapproche de 0." },
      ],
      bonne: "0",
      indice: "Regarde u₁₀, u₁₀₀, u₁₀₀₀ : 0,1 ; 0,01 ; 0,001…",
      correction: "1/n tend vers 0 quand n tend vers +∞.",
    },
    {
      enonce: <>La suite <Tex expr="u_n=\dfrac1n" /> est-elle monotone ?</>,
      options: [
        { id: "dec", libelle: "Oui, strictement décroissante", expl: "Oui : u_{n+1} − u_n = −1/(n(n+1)) < 0." },
        { id: "cr", libelle: "Oui, strictement croissante", expl: "Non : u₂ = 0,5 < u₁ = 1." },
        { id: "non", libelle: "Non", expl: "Si : tous les termes sont rangés dans l'ordre décroissant." },
      ],
      bonne: "dec",
      indice: "Calcule u_{n+1} − u_n.",
      correction: "u_{n+1} − u_n = −1/(n(n+1)) < 0 : strictement décroissante.",
    },
  ],
  [
    {
      enonce: <>La suite <Tex expr="u_n=(-1)^n" /> converge-t-elle ?</>,
      options: [
        { id: "oui", libelle: "Oui, vers 0 (la moyenne de −1 et 1)", expl: "Non : aucun terme n'est proche de 0, tous valent −1 ou 1." },
        { id: "non", libelle: "Non, elle oscille entre −1 et 1", expl: "Oui : deux valeurs d'accumulation distinctes, donc pas de limite." },
        { id: "un", libelle: "Oui, vers 1", expl: "Non : un terme sur deux vaut −1, loin de 1." },
      ],
      bonne: "non",
      indice: "Pour converger vers ℓ, presque tous les termes doivent être proches de ℓ.",
      correction: "Les termes pairs valent 1 et les impairs −1 : il n'y a pas de limite.",
    },
    {
      enonce: <>La suite <Tex expr="u_n=\dfrac{(-1)^n}{n}" /> converge-t-elle ?</>,
      options: [
        { id: "0", libelle: "Oui, vers 0", expl: "Oui : |uₙ| = 1/n tend vers 0, même si le signe alterne." },
        { id: "non", libelle: "Non, car le signe alterne", expl: "Un signe qui alterne n'empêche pas la convergence : ce qui compte est |uₙ|." },
      ],
      bonne: "0",
      indice: "Que vaut |u_n| ?",
      correction: "|uₙ| = 1/n → 0, donc uₙ → 0.",
    },
  ],
  [
    {
      enonce: <>La suite <Tex expr="u_n=n" /> admet-elle une limite finie ?</>,
      options: [
        { id: "non", libelle: "Non : elle tend vers +∞", expl: "Oui : elle n'est pas majorée, donc elle ne converge pas." },
        { id: "oui", libelle: "Oui, car elle est croissante", expl: "Croissante ne suffit pas : il faut aussi qu'elle soit majorée." },
      ],
      bonne: "non",
      indice: "Existe-t-il un réel M avec n ≤ M pour tout n ?",
      correction: "n n'est pas majorée : la suite diverge vers +∞.",
    },
    {
      enonce: <>Que valent la limite de <Tex expr="u_n=1-\dfrac1{2^n}" /> ?</>,
      options: [
        { id: "1", libelle: "1", expl: "Oui : 1/2ⁿ tend vers 0, donc uₙ tend vers 1." },
        { id: "0", libelle: "0", expl: "Non : u₁ = 0,5 et les termes augmentent." },
        { id: "inf", libelle: "+∞", expl: "Non : tous les termes sont strictement inférieurs à 1." },
      ],
      bonne: "1",
      indice: "Que devient 1/2ⁿ quand n est grand ?",
      correction: "1/2ⁿ → 0, donc uₙ → 1.",
    },
  ],
];

export default function SimExplorer({ exemple }: { exemple?: string } = {}) {
  const depart = (exemple !== undefined && (SUITES_EXPLORER as string[]).includes(exemple) ? exemple : "inverse") as IdSuite;
  const [id, setId] = useState<IdSuite>(depart);
  const [k, setK] = useState(K_DEPART);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const s = SUITES[id];
  const r = RESUMES[id as Exclude<IdSuite, "entree-precoce">];
  const fini = k >= K_MAX;

  useEffect(() => {
    if (!lecture) return;
    const t = window.setInterval(() => {
      setK((v) => {
        if (v + 1 >= K_MAX) setLecture(false);
        return Math.min(K_MAX, v + 1);
      });
    }, 900 / vitesse);
    return () => window.clearInterval(t);
  }, [lecture, vitesse]);

  function choisir(n: IdSuite) {
    setLecture(false);
    setId(n);
    setK(K_DEPART);
  }
  function reinitialiser() {
    setLecture(false);
    setId(depart);
    setK(K_DEPART);
  }

  const pts = Array.from({ length: k }, (_, i) => ({ n: i + 1, y: s.valeur(i + 1) }));
  let ymin = Math.min(...pts.map((p) => p.y), s.limite ?? Infinity);
  let ymax = Math.max(...pts.map((p) => p.y), s.limite ?? -Infinity);
  if (id === "inverse" || id === "geometrique" || id === "identite") {
    ymin = Math.min(ymin, 0);
  }
  const marge = Math.max(0.12 * (ymax - ymin), 0.05);
  ymin -= marge;
  ymax += marge;
  const xmax = palier(k + 1, PALIERS_X);
  const series: Serie[] = [{ pts, couleur: COUL.suite, dernier: true }];

  const etapes = [
    <p key="1">On calcule les premiers termes et on les place : ce sont des <strong>points isolés</strong> (une suite n&apos;est définie que pour les entiers n, on ne les relie pas).</p>,
    <p key="2"><strong>Observation</strong> : sur les termes affichés, on lit une tendance (croissante, qui se rapproche d&apos;une droite…). Un nombre fini de termes ne prouve rien.</p>,
    <p key="3"><strong>Conjecture</strong> : on formule ce qu&apos;on croit vrai pour tout n (ex. « la suite converge vers 0 »).</p>,
    <p key="4"><strong>Démonstration</strong> : on prouve la conjecture pour tous les rangs, par un calcul (signe de u_(n+1) − u_n, encadrement, limite de référence…). Compare les trois cases du panneau « Ce qui est démontré ».</p>,
    <p key="5"><strong>Convergence</strong> : une suite converge vers ℓ si ses termes se rapprochent de ℓ aussi près qu&apos;on veut à partir d&apos;un certain rang. Les suites (−1)ⁿ et n n&apos;ont pas de limite finie, pour des raisons différentes (oscillation, croissance sans borne).</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-sky-500 bg-sky-50">
        Choisis une suite, ajoute ses termes un à un et regarde où ils vont. Observe, formule une conjecture, puis lis ce qui est réellement démontré.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la suite">
          {SUITES_EXPLORER.map((sid) => (
            <Pastille key={sid} actif={id === sid} onClick={() => choisir(sid)}>
              <Tex expr={`u_n=${SUITES[sid].tex}`} />
            </Pastille>
          ))}
        </div>

        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <div className="max-h-80 min-w-0 overflow-auto rounded-xl border border-fh-sable bg-white">
            <table className="w-full border-collapse text-center text-sm">
              <caption className="sr-only">Valeurs des termes affichés</caption>
              <thead className="sticky top-0 bg-fh-accent text-xs text-fh-bleu">
                <tr>
                  <th scope="col" className="px-2 py-2"><Tex expr="n" /></th>
                  <th scope="col" className="px-2 py-2"><Tex expr="u_n" /></th>
                </tr>
              </thead>
              <tbody>
                {pts.map((p) => (
                  <tr key={p.n} className={p.n === k ? "bg-amber-50 font-semibold" : "border-t border-fh-sable/60"}>
                    <th scope="row" className="px-2 py-1">{p.n}</th>
                    <td className="px-2 py-1">{fr(p.y)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Nuage
            series={series}
            xmin={0}
            xmax={xmax}
            ymin={ymin}
            ymax={ymax}
            lignes={s.limite !== null ? [{ y: s.limite, couleur: COUL.limite, libelle: `y = ${fr(s.limite)}` }] : []}
            etiquette={`Points (n ; uₙ) pour n de 1 à ${k}${s.limite !== null ? `, droite y = ${fr(s.limite)}` : ""}`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Commandes de progression">
          <Bouton variante="plein" onClick={() => (fini ? undefined : setLecture((v) => !v))} disabled={fini}>
            {lecture ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
            {lecture ? "Pause" : "Lecture"}
          </Bouton>
          <Bouton onClick={() => { setLecture(false); setK((v) => Math.min(K_MAX, v + 1)); }} disabled={fini}>
            <IconPlayerSkipForward size={18} aria-hidden="true" />
            Étape suivante
          </Bouton>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-fh-bleu">
            Vitesse
            <select value={vitesse} onChange={(e) => setVitesse(Number(e.target.value))} className="min-h-11 rounded-lg border border-fh-sable bg-white px-2 text-base text-fh-bleu">
              {VITESSES.map((v) => (
                <option key={v.v} value={v.v}>{v.libelle}</option>
              ))}
            </select>
          </label>
          <Bouton onClick={reinitialiser}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
          <span className="text-sm text-fh-ardoise" aria-live="polite">{k} terme{k > 1 ? "s" : ""} affiché{k > 1 ? "s" : ""}</span>
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-2" aria-label="Ce qui est observé et ce qui est démontré">
          <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-amber-300 bg-amber-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-900">Ce qu&apos;on observe</p>
            <p className="text-sm text-fh-ardoise">{observation(id, k)}</p>
            <p className="text-xs text-fh-ardoise/80">C&apos;est une observation sur {k} termes seulement.</p>
          </div>
          <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-emerald-300 bg-emerald-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-900">Ce qui est démontré</p>
            <p className="text-sm text-fh-ardoise"><strong>Variation :</strong> {r.variation}.</p>
            <Tex bloc expr={r.preuveVariation} />
            <p className="text-sm text-fh-ardoise">{r.comportement}</p>
            <Tex bloc expr={r.limiteTex} />
          </div>
        </div>
        {s.limite === null && <Message type="info">Pas de droite à tracer : cette suite n&apos;a pas de limite finie.</Message>}
        {s.limite !== null && <p className="text-xs text-fh-ardoise">La droite rouge est la limite <Tex expr={`\\ell=${texNb(s.limite)}`} /> : les points s&apos;en rapprochent, mais le tracé de 40 termes ne démontre pas la convergence.</p>}
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => (
            <>
              {DEFIS[i].map((q, j) => (
                <QuestionChoix
                  key={j}
                  numero={j + 1}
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
        Une suite <strong>converge</strong> vers ℓ si ses termes se rapprochent de ℓ aussi près qu&apos;on veut à partir d&apos;un certain rang. Une suite peut ne pas converger parce qu&apos;elle <strong>oscille</strong> ((−1)ⁿ) ou parce qu&apos;elle <strong>tend vers l&apos;infini</strong> (n). Observer quelques termes suggère ; démontrer établit.
      </Conclusion>
    </div>
  );
}
