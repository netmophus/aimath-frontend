"use client";

import { useEffect, useState } from "react";
import { IconPlayerPause, IconPlayerPlay, IconPlayerSkipForward, IconRefresh } from "@tabler/icons-react";

import { RANG_MONOTONE_MAX, fr } from "@/lib/convergence";
import { ecartA2, lireNombre, memeNombre, suivant, terme, texDecimal, texFraction, valeur } from "@/lib/recurrence";
import { Bouton, Conclusion, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone, type Resultat } from "@/components/labo-complexes/ui";
import { COUL, Nuage, type Serie } from "./Nuage";

const VITESSES = [
  { v: 0.5, libelle: "Lent" },
  { v: 1, libelle: "Normal" },
  { v: 3, libelle: "Rapide" },
];

function verifNombre(attendu: number, aide: string): (t: string) => Resultat {
  return (t) => {
    const x = lireNombre(t);
    if (x === null) return { ok: false, message: "Réponse illisible : écris une fraction (15/8) ou un décimal (1,875)." };
    return memeNombre(x, attendu) ? { ok: true, message: <>Exact : {fr(attendu)}.</> } : { ok: false, message: aide };
  };
}

export default function SimMonotone() {
  const [k, setK] = useState(2);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const [M, setM] = useState(2);
  const fini = k >= RANG_MONOTONE_MAX;

  useEffect(() => {
    if (!lecture) return;
    const t = window.setInterval(() => {
      setK((v) => {
        if (v + 1 >= RANG_MONOTONE_MAX) setLecture(false);
        return Math.min(RANG_MONOTONE_MAX, v + 1);
      });
    }, 900 / vitesse);
    return () => window.clearInterval(t);
  }, [lecture, vitesse]);

  const termes = Array.from({ length: k + 1 }, (_, n) => terme(n));
  const dernier = termes[k];
  const precedent = k > 0 ? termes[k - 1] : null;
  const pts = termes.map((u, n) => ({ n, y: valeur(u) }));
  const series: Serie[] = [{ pts, couleur: COUL.suite, dernier: true }];

  const lignes = [{ y: 2, couleur: COUL.limite, libelle: "y = 2" }, ...(M !== 2 ? [{ y: M, couleur: "#7c3aed", libelle: `y = ${M}` }] : [])];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-violet-500 bg-violet-50">
        La suite <Tex expr="u_0=1,\ u_{n+1}=\tfrac12u_n+1" /> du laboratoire de récurrence croît, reste sous 2 et s&apos;en rapproche. Le théorème de convergence monotone explique pourquoi elle converge.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <div className="max-h-80 min-w-0 overflow-auto rounded-xl border border-fh-sable bg-white">
            <table className="w-full min-w-[17rem] border-collapse text-center text-sm">
              <caption className="sr-only">Termes successifs de la suite</caption>
              <thead className="sticky top-0 bg-fh-accent text-xs text-fh-bleu">
                <tr>
                  <th scope="col" className="px-2 py-2"><Tex expr="n" /></th>
                  <th scope="col" className="px-2 py-2"><Tex expr="u_n" /></th>
                  <th scope="col" className="px-2 py-2"><Tex expr="u_n-u_{n-1}" /></th>
                  <th scope="col" className="px-2 py-2"><Tex expr="2-u_n" /></th>
                </tr>
              </thead>
              <tbody>
                {termes.map((u, n) => (
                  <tr key={n} className={n === k ? "bg-amber-50 font-semibold" : "border-t border-fh-sable/60"}>
                    <th scope="row" className="px-2 py-1">{n}</th>
                    <td className="px-2 py-1"><Tex expr={texFraction(u)} /></td>
                    <td className="px-2 py-1">{n === 0 ? "—" : fr(valeur(u) - valeur(termes[n - 1]))}</td>
                    <td className="px-2 py-1">{fr(2 - valeur(u))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Nuage
            series={series}
            xmin={0}
            xmax={RANG_MONOTONE_MAX + 1}
            ymin={0}
            ymax={Math.max(2.3, M + 0.3)}
            lignes={lignes}
            etiquette={`Points (n ; uₙ) pour n de 0 à ${k}, droite y = 2${M !== 2 ? ` et majorant y = ${M}` : ""}`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Commandes de progression">
          <Bouton variante="plein" onClick={() => (fini ? undefined : setLecture((v) => !v))} disabled={fini}>
            {lecture ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
            {lecture ? "Pause" : "Lecture"}
          </Bouton>
          <Bouton onClick={() => { setLecture(false); setK((v) => Math.min(RANG_MONOTONE_MAX, v + 1)); }} disabled={fini}>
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
          <Bouton onClick={() => { setLecture(false); setK(2); setM(2); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
          <span className="text-sm text-fh-ardoise" aria-live="polite">Termes u₀ à u<sub>{k}</sub> affichés</span>
        </div>

        <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3" aria-live="polite">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-fh-bleu">Calcul détaillé du dernier terme</p>
          {precedent ? (
            <Tex bloc expr={`u_{${k}}=\\tfrac12u_{${k - 1}}+1=\\tfrac12\\times${texFraction(precedent)}+1=${texFraction(dernier)}`} />
          ) : (
            <Tex bloc expr="u_0=1" />
          )}
          <Tex bloc expr={`2-u_{${k}}=${texFraction(ecartA2(k))}=${texDecimal(valeur(ecartA2(k)))}>0`} />
          {!fini && <p className="text-xs text-fh-ardoise">Prochain terme : <Tex expr={`u_{${k + 1}}=\\tfrac12\\times${texFraction(dernier)}+1=${texFraction(suivant(dernier))}`} />.</p>}
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-fh-ardoise"><strong>Croissance</strong> (observée) : chaque terme est plus grand que le précédent sur les {k + 1} termes affichés.</div>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-fh-ardoise"><strong>Majoration</strong> (observée) : tous les termes affichés restent inférieurs à 2.</div>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-fh-ardoise"><strong>Rapprochement</strong> (observé) : l&apos;écart à 2 est divisé par 2 à chaque rang : {fr(2 - valeur(dernier))} au rang {k}.</div>
        </div>
        <p className="text-xs text-fh-ardoise">Ce sont des observations sur un nombre fini de termes : elles sont démontrées dans la zone « Comprendre ».</p>

        <div className="flex flex-col gap-2 rounded-xl border border-violet-300 bg-violet-50 p-3" role="group" aria-label="Choix d'un majorant">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-violet-900">Un majorant est-il la limite ?</span>
            {[2, 3, 4].map((m) => (
              <Pastille key={m} actif={M === m} onClick={() => setM(m)}>M = {m}</Pastille>
            ))}
          </div>
          <Message type={M === 2 ? "ok" : "info"}>
            {M === 2
              ? <>M = 2 est un majorant (u<sub>n</sub> ≤ 2) et, ici, c&apos;est aussi la limite.</>
              : <>M = {M} est bien un majorant (u<sub>n</sub> ≤ 2 ≤ {M}), mais la suite ne s&apos;en approche pas : sa limite reste 2. <strong>Un majorant n&apos;est pas nécessairement la limite.</strong></>}
          </Message>
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border-l-4 border-violet-600 bg-violet-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-violet-900">Théorème de convergence monotone</p>
            <p className="text-sm text-fh-ardoise">Toute suite <strong>croissante et majorée</strong> converge. (De même, toute suite décroissante et minorée converge.)</p>
          </div>

          <div className="rounded-xl border-l-4 border-sky-600 bg-sky-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-sky-900">Hypothèse 1 · (u<sub>n</sub>) est croissante</p>
            <p className="text-sm text-fh-ardoise">Démonstration par récurrence de P(n) : « u<sub>n+1</sub> ≥ u<sub>n</sub> ».</p>
            <ul className="list-disc pl-5 text-sm text-fh-ardoise">
              <li>Initialisation : u₁ = 3/2 ≥ u₀ = 1.</li>
              <li>Hérédité : u<sub>n+1</sub> ≥ u<sub>n</sub> ⟹ ½u<sub>n+1</sub> + 1 ≥ ½u<sub>n</sub> + 1, soit u<sub>n+2</sub> ≥ u<sub>n+1</sub>.</li>
            </ul>
          </div>

          <div className="rounded-xl border-l-4 border-emerald-600 bg-emerald-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-900">Hypothèse 2 · (u<sub>n</sub>) est majorée par 2</p>
            <p className="text-sm text-fh-ardoise">Démonstration par récurrence de Q(n) : « u<sub>n</sub> ≤ 2 ».</p>
            <ul className="list-disc pl-5 text-sm text-fh-ardoise">
              <li>Initialisation : u₀ = 1 ≤ 2.</li>
              <li>Hérédité : u<sub>n</sub> ≤ 2 ⟹ ½u<sub>n</sub> + 1 ≤ 2, soit u<sub>n+1</sub> ≤ 2.</li>
            </ul>
          </div>

          <div className="rounded-xl border-l-4 border-rose-600 bg-rose-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-rose-900">Conclusion</p>
            <p className="text-sm text-fh-ardoise">La suite est croissante et majorée : elle <strong>converge</strong> vers un réel ℓ, avec ℓ ≤ 2. Le théorème garantit l&apos;<em>existence</em> de la limite, pas sa valeur.</p>
            <p className="text-sm text-fh-ardoise">Valeur : en passant à la limite dans u<sub>n+1</sub> = ½u<sub>n</sub> + 1, on obtient <Tex expr="\ell=\tfrac12\ell+1" />, d&apos;où <Tex expr="\ell=2" />.</p>
          </div>

          <div className="rounded-xl border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-fh-ardoise">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-900">Attention</p>
            <ul className="list-disc pl-5">
              <li>Un <strong>majorant n&apos;est pas la limite</strong> : 3 majore aussi la suite, mais sa limite est 2.</li>
              <li>Les deux hypothèses sont nécessaires : <Tex expr="(-1)^n" /> est majorée mais non croissante (pas de limite) ; <Tex expr="n" /> est croissante mais non majorée (tend vers +∞).</li>
            </ul>
          </div>
        </div>
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={3}
          rendu={(i) => {
            if (i === 0) {
              return (
                <>
                  <QuestionChoix
                    numero={1}
                    enonce="Une suite est croissante et majorée par 5. Que peut-on affirmer ?"
                    options={[
                      { id: "conv", libelle: "Elle converge vers une limite ℓ ≤ 5" },
                      { id: "cinq", libelle: "Elle converge vers 5" },
                      { id: "div", libelle: "On ne peut rien dire" },
                    ]}
                    bonne="conv"
                    explications={{ conv: "Exact : le théorème donne l'existence de la limite, sans dire que c'est 5.", cinq: "Non : un majorant n'est pas nécessairement la limite (ici, 3 majore u mais sa limite est 2).", div: "Si : le théorème de convergence monotone s'applique." }}
                    indices={[<>Rappelle-toi l&apos;énoncé du théorème de convergence monotone.</>]}
                    correction={<p>Croissante et majorée ⟹ convergente, avec ℓ ≤ 5. Rien ne dit que ℓ = 5.</p>}
                  />
                  <QuestionTexte numero={2} enonce={<>Calcule <Tex expr="u_3" /> (fraction ou décimal).</>} placeholder="ex. 15/8" verifier={verifNombre(15 / 8, "Calcule u₁ = ½×1 + 1, puis u₂, puis u₃.")} indices={[<>u₁ = 3/2 et u₂ = 7/4.</>]} correction={<Tex bloc expr="u_3=\tfrac12\times\tfrac74+1=\tfrac{15}8" />} />
                </>
              );
            }
            if (i === 1) {
              return (
                <>
                  <QuestionChoix
                    numero={1}
                    enonce="La suite (−1)ⁿ est majorée par 1. Converge-t-elle par le théorème de convergence monotone ?"
                    options={[
                      { id: "non", libelle: "Non : elle n'est pas croissante" },
                      { id: "oui", libelle: "Oui : elle est majorée" },
                    ]}
                    bonne="non"
                    explications={{ non: "Exact : il faut les deux hypothèses, et (−1)ⁿ n'est pas monotone. Elle ne converge d'ailleurs pas.", oui: "Non : être majorée ne suffit pas ; il faut aussi être croissante." }}
                    indices={[<>Combien d&apos;hypothèses le théorème exige-t-il ?</>]}
                    correction={<p>Le théorème exige croissante <em>et</em> majorée. Ici la première hypothèse échoue.</p>}
                  />
                  <QuestionChoix
                    numero={2}
                    enonce="La suite uₙ = n est croissante. Converge-t-elle ?"
                    options={[
                      { id: "non", libelle: "Non : elle n'est pas majorée" },
                      { id: "oui", libelle: "Oui : elle est croissante" },
                    ]}
                    bonne="non"
                    explications={{ non: "Exact : croissante mais non majorée, elle tend vers +∞.", oui: "Non : croissante ne suffit pas." }}
                    indices={[<>Existe-t-il un réel M avec n ≤ M pour tout n ?</>]}
                    correction={<p>Elle n&apos;est pas majorée : elle diverge vers +∞.</p>}
                  />
                </>
              );
            }
            return (
              <>
                <QuestionTexte numero={1} enonce={<>Calcule l&apos;écart <Tex expr="2-u_4" />.</>} placeholder="ex. 1/16" verifier={verifNombre(1 / 16, "L'écart 2 − uₙ est divisé par 2 à chaque rang : 1, 1/2, 1/4…")} indices={[<>u₄ = 31/16.</>]} correction={<Tex bloc expr="2-u_4=2-\tfrac{31}{16}=\tfrac1{16}" />} />
                <QuestionTexte numero={2} enonce={<>La limite ℓ vérifie <Tex expr="\ell=\tfrac12\ell+1" />. Que vaut ℓ ?</>} placeholder="ex. 2" verifier={verifNombre(2, "Résous ℓ − ℓ/2 = 1.")} indices={[<>ℓ/2 = 1.</>]} correction={<Tex bloc expr="\ell-\tfrac12\ell=1\ \Rightarrow\ \ell=2" />} />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        <strong>Croissante et majorée ⟹ convergente.</strong> Les hypothèses se démontrent (ici par récurrence) ; la conclusion garantit l&apos;existence de la limite, pas sa valeur. Un majorant n&apos;est pas nécessairement la limite.
      </Conclusion>
    </div>
  );
}
