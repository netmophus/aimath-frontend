"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { PALIERS_RANG, SUITES, fr, palier } from "@/lib/convergence";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { COUL, Nuage, type Serie } from "./Nuage";

const K_DEPART = 12;
const K_MAX = 60;
const U = SUITES.alternee;
const V = SUITES["alternee-inverse"];

const DEFIS: Array<Array<{ enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string }>> = [
  [
    {
      enonce: "La suite uₙ = (−1)ⁿ est-elle monotone ?",
      options: [
        { id: "non", libelle: "Non", expl: "Exact : u₁ = −1 < u₂ = 1 mais u₂ = 1 > u₃ = −1, elle monte puis descend." },
        { id: "cr", libelle: "Oui, croissante", expl: "Non : u₂ = 1 > u₃ = −1." },
        { id: "dec", libelle: "Oui, décroissante", expl: "Non : u₁ = −1 < u₂ = 1." },
      ],
      bonne: "non",
      indice: "Compare u₁, u₂ et u₃.",
      correction: "−1 < 1 > −1 : ni croissante ni décroissante.",
    },
    {
      enonce: "La suite vₙ = (−1)ⁿ/n est-elle monotone ?",
      options: [
        { id: "non", libelle: "Non", expl: "Exact : v₁ = −1 < v₂ = 0,5 mais v₂ = 0,5 > v₃ ≈ −0,33." },
        { id: "dec", libelle: "Oui, décroissante, car 1/n décroît", expl: "Non : c'est |vₙ| qui décroît, pas vₙ ; le signe alterne." },
      ],
      bonne: "non",
      indice: "Calcule v₁, v₂, v₃.",
      correction: "Le signe alterne : la suite monte puis descend. Seul |vₙ| = 1/n est décroissant.",
    },
  ],
  [
    {
      enonce: "La suite uₙ = (−1)ⁿ converge-t-elle ?",
      options: [
        { id: "non", libelle: "Non, elle oscille entre −1 et 1", expl: "Exact : deux valeurs distinctes sont prises une infinité de fois." },
        { id: "0", libelle: "Oui, vers 0", expl: "Non : aucun terme n'est proche de 0." },
      ],
      bonne: "non",
      indice: "Un terme sur deux vaut 1, l'autre −1.",
      correction: "Pas de limite : les termes pairs valent 1, les impairs −1.",
    },
    {
      enonce: "La suite vₙ = (−1)ⁿ/n converge-t-elle, et vers quoi ?",
      options: [
        { id: "0", libelle: "Oui, vers 0", expl: "Exact : −1/n ≤ vₙ ≤ 1/n, et 1/n tend vers 0 (théorème d'encadrement)." },
        { id: "non", libelle: "Non, car elle oscille", expl: "Elle oscille mais l'amplitude tend vers 0 : osciller n'empêche pas de converger." },
      ],
      bonne: "0",
      indice: "Encadre vₙ entre −1/n et 1/n.",
      correction: "−1/n ≤ vₙ ≤ 1/n et ±1/n → 0, donc vₙ → 0.",
    },
  ],
  [
    {
      enonce: "Que vaut l'amplitude |vₙ| au rang n = 100 ?",
      options: [
        { id: "a", libelle: "0,01", expl: "Exact : |v₁₀₀| = 1/100." },
        { id: "b", libelle: "1", expl: "Non : c'est |uₙ| qui vaut 1, pas |vₙ|." },
        { id: "c", libelle: "0,1", expl: "Non : 1/100 = 0,01." },
      ],
      bonne: "a",
      indice: "|vₙ| = 1/n.",
      correction: "|v₁₀₀| = 1/100 = 0,01.",
    },
    {
      enonce: "Qu'est-ce qui distingue les deux suites ?",
      options: [
        { id: "a", libelle: "L'amplitude des oscillations : constante pour uₙ, tendant vers 0 pour vₙ", expl: "Exact : c'est elle qui décide de la convergence." },
        { id: "b", libelle: "Le signe : uₙ alterne, vₙ non", expl: "Non : les deux alternent." },
      ],
      bonne: "a",
      indice: "Regarde les enveloppes ±1 et ±1/n.",
      correction: "Les deux oscillent ; seule vₙ a une amplitude qui tend vers 0, donc seule vₙ converge.",
    },
  ],
];

export default function SimOscillations() {
  const [k, setK] = useState(K_DEPART);
  const [env, setEnv] = useState(true);

  const ptsU = Array.from({ length: k }, (_, i) => ({ n: i + 1, y: U.valeur(i + 1) }));
  const ptsV = Array.from({ length: k }, (_, i) => ({ n: i + 1, y: V.valeur(i + 1) }));
  const series: Serie[] = [
    { pts: ptsU, couleur: COUL.suite, forme: "carre" },
    { pts: ptsV, couleur: COUL.suite2, forme: "cercle" },
  ];
  const xmax = palier(k + 1, PALIERS_RANG.filter((p) => p <= 60 || p === 100));

  const etapes = [
    <p key="1">Les deux suites changent de signe à chaque rang : elles ne sont <strong>ni croissantes ni décroissantes</strong>. Pour le prouver il suffit de deux exemples : u₁ &lt; u₂ et u₂ &gt; u₃ (idem pour v).</p>,
    <p key="2"><Tex expr="u_n=(-1)^n" /> reste dans l&apos;enveloppe <Tex expr="-1\leq u_n\leq1" /> et prend toujours les valeurs −1 ou 1 : pas de limite.</p>,
    <p key="3"><Tex expr="v_n=\dfrac{(-1)^n}{n}" /> : <Tex expr="-\dfrac1n\leq v_n\leq\dfrac1n" />, et ces deux enveloppes tendent vers 0 : par encadrement, <Tex expr="v_n\to0" />.</p>,
    <p key="4"><strong>Osciller n&apos;empêche donc pas de converger</strong> : tout dépend de l&apos;amplitude des oscillations, constante pour u, tendant vers 0 pour v.</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-rose-500 bg-rose-50">
        Deux suites qui oscillent, mais pas de la même façon. Compare-les sur le même repère, avec leurs enveloppes, et décide laquelle converge.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap items-end gap-3">
          <Curseur etiquette="Nombre de termes affichés" valeur={k} min={4} max={K_MAX} pas={1} onChange={(v) => setK(Math.round(v))} decimales={0} />
          <Pastille actif={env} onClick={() => setEnv((e) => !e)}>{env ? "Enveloppes affichées" : "Enveloppes masquées"}</Pastille>
          <Bouton onClick={() => { setK(K_DEPART); setEnv(true); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>
        <Nuage
          series={series}
          xmin={0}
          xmax={xmax}
          ymin={-1.3}
          ymax={1.3}
          enveloppes={env ? [
            { f: () => 1, couleur: COUL.suite },
            { f: () => -1, couleur: COUL.suite },
            { f: (x) => 1 / x, couleur: COUL.suite2 },
            { f: (x) => -1 / x, couleur: COUL.suite2 },
          ] : []}
          etiquette={`Termes de uₙ = (−1)ⁿ (carrés bleus) et vₙ = (−1)ⁿ/n (cercles orange) pour n de 1 à ${k}, avec leurs enveloppes ±1 et ±1/n`}
          hauteur={340}
        />
        <p className="text-xs text-fh-ardoise">
          <span className="font-bold text-fh-bleu">■ uₙ = (−1)ⁿ</span> (enveloppe ±1, bleue) · <span className="font-bold text-orange-700">● vₙ = (−1)ⁿ/n</span> (enveloppe ±1/n, orange).
        </p>
        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Suite <Tex expr="u_n=(-1)^n" /></p>
            <ul className="mt-1 list-disc pl-5 text-sm text-fh-ardoise">
              <li>Non monotone.</li>
              <li>Oscille entre −1 et 1, sans converger.</li>
              <li>Amplitude constante : 1.</li>
            </ul>
          </div>
          <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Suite <Tex expr="v_n=\dfrac{(-1)^n}{n}" /></p>
            <ul className="mt-1 list-disc pl-5 text-sm text-fh-ardoise">
              <li>Non monotone.</li>
              <li>Oscille avec une amplitude 1/n qui décroît.</li>
              <li>Converge vers 0.</li>
            </ul>
          </div>
        </div>
        <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white">
          <table className="w-full min-w-[18rem] border-collapse text-center text-sm">
            <caption className="sr-only">Valeurs de uₙ et vₙ</caption>
            <thead className="bg-fh-accent text-xs text-fh-bleu">
              <tr>
                <th scope="col" className="px-2 py-2"><Tex expr="n" /></th>
                <th scope="col" className="px-2 py-2"><Tex expr="u_n" /></th>
                <th scope="col" className="px-2 py-2"><Tex expr="v_n" /></th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: Math.min(k, 8) }, (_, i) => k - Math.min(k, 8) + i + 1).map((n) => (
                <tr key={n} className="border-t border-fh-sable/60">
                  <th scope="row" className="px-2 py-1">{n}</th>
                  <td className="px-2 py-1">{fr(U.valeur(n))}</td>
                  <td className="px-2 py-1">{fr(V.valeur(n))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Message type="info">Les enveloppes pointillées guident l&apos;œil : seuls les points sont les termes de la suite. L&apos;observation de {k} termes suggère ; l&apos;encadrement −1/n ≤ vₙ ≤ 1/n démontre.</Message>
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
        Une suite qui oscille peut converger (vₙ → 0) ou non (uₙ = (−1)ⁿ) : tout dépend de l&apos;<strong>amplitude</strong> des oscillations. Pour conclure on encadre : <Tex expr="-\dfrac1n\leq v_n\leq\dfrac1n" />.
      </Conclusion>
    </div>
  );
}
