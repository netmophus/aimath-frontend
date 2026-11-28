"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconPlayerPause, IconPlayerPlay, IconRefresh } from "@tabler/icons-react";

import { ecartA2, terme, testCroissance, testMajoration, texDecimal, texFraction, texteFraction, valeur, lireNombre, memeNombre, type Fraction } from "@/lib/recurrence";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionTexte, Tex, Zone, type Resultat } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";

const RANG_AFFICHE = 12;
const H = 300;
const X_MIN = 50;
const Y_BAS = 262;
const Y_HAUT = 24;
const U_MAX = 2.3;
const py = (u: number) => Y_BAS - ((Y_BAS - Y_HAUT) * u) / U_MAX;

type Mode = "majoration" | "croissance";

function Prevision({ titre, valeur: v, onChoix, termine }: { titre: ReactNode; valeur: boolean | null; onChoix: (b: boolean) => void; termine: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group">
      <span className="text-sm font-semibold text-fh-bleu">{titre}</span>
      <Pastille actif={v === true} onClick={() => onChoix(true)} desactive={termine}>Oui</Pastille>
      <Pastille actif={v === false} onClick={() => onChoix(false)} desactive={termine}>Non</Pastille>
    </div>
  );
}

/** Corrige une réponse texte « fraction ou décimal » contre une valeur exacte. */
function verifNombre(attendu: Fraction, aide: string): (texte: string) => Resultat {
  const v = valeur(attendu);
  return (texte) => {
    const x = lireNombre(texte);
    if (x === null) return { ok: false, message: "Réponse illisible : écris une fraction (15/8) ou un nombre décimal (1,875)." };
    return memeNombre(x, v)
      ? { ok: true, message: <>Exact : <Tex expr={texFraction(attendu)} /> = {texDecimal(v).replace("{,}", ",")}.</> }
      : { ok: false, message: aide };
  };
}

export default function SimSuites({ exemple }: { exemple?: string } = {}) {
  const [n, setN] = useState(0);
  const [mode, setMode] = useState<Mode>(exemple === "croissance" ? "croissance" : "majoration");
  const [auto, setAuto] = useState(false);
  const [predGrand, setPredGrand] = useState<boolean | null>(null);
  const [predDepasse, setPredDepasse] = useState<boolean | null>(null);
  const [bilan, setBilan] = useState<{ grand: boolean | null; depasse: boolean | null; rang: number } | null>(null);
  const [t, setT] = useState(1.5);
  const [p, setP] = useState(1);
  const [q, setQ] = useState(1.5);

  const fini = n >= RANG_AFFICHE;
  // Largeur réelle du repère : 1 unité SVG = 1 px, donc texte lisible aussi sur smartphone.
  const boite = useRef<HTMLDivElement>(null);
  const [L, setL] = useState(700);
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const mesure = () => setL(Math.max(280, Math.min(900, Math.round(el.getBoundingClientRect().width))));
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const X_MAX = L - 30;
  const px = (k: number) => X_MIN + ((X_MAX - X_MIN) * k) / RANG_AFFICHE;

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      setN((v) => {
        if (v + 1 >= RANG_AFFICHE) setAuto(false);
        return Math.min(RANG_AFFICHE, v + 1);
      });
      setBilan(null);
      setPredGrand(null);
      setPredDepasse(null);
    }, 1100);
    return () => window.clearInterval(id);
  }, [auto]);

  function calculer() {
    if (fini) return;
    setBilan({ grand: predGrand, depasse: predDepasse, rang: n + 1 });
    setPredGrand(null);
    setPredDepasse(null);
    setN(n + 1);
  }
  function reinitialiser() {
    setAuto(false);
    setN(0);
    setBilan(null);
    setPredGrand(null);
    setPredDepasse(null);
  }

  const termes = Array.from({ length: n + 1 }, (_, k) => terme(k));
  const courant = termes[n];
  const precedent = n > 0 ? termes[n - 1] : null;

  const tm = testMajoration(t);
  const tc = testCroissance(p, q);

  const etapes = [
    <p key="1">On calcule les termes un à un : u₀ = 1, puis u₁ = ½×1 + 1 = 3/2, u₂ = 7/4… Ils semblent <strong>augmenter</strong> et rester <strong>sous 2</strong>. C&apos;est une <em>observation</em>.</p>,
    <p key="2">Pour être sûr que c&apos;est vrai <strong>pour tout n</strong>, on ne peut pas calculer une infinité de termes. On démontre par récurrence que P(n) : « u_n ≤ 2 » est héréditaire : si u_n ≤ 2, alors ½u_n ≤ 1 et u<sub>n+1</sub> = ½u_n + 1 ≤ 2.</p>,
    <p key="3">Pour la croissance : u<sub>n+2</sub> − u<sub>n+1</sub> = ½(u<sub>n+1</sub> − u_n). La différence de deux termes consécutifs est divisée par 2 à chaque rang : si u<sub>n+1</sub> ≥ u_n, alors u<sub>n+2</sub> ≥ u<sub>n+1</sub>.</p>,
    <p key="4">L&apos;hérédité seule ne suffit pas : il faut aussi l&apos;initialisation (u₀ = 1 ≤ 2 ; u₁ = 3/2 ≥ u₀ = 1). Ensemble, elles donnent la propriété pour tout entier n.</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-sky-500 bg-sky-50">
        La suite <Tex expr="u_0=1,\ u_{n+1}=\tfrac12u_n+1" /> semble croître en restant sous 2. Prévois chaque terme avant de le calculer, puis explore les deux propriétés qu&apos;une récurrence permet de démontrer.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="min-w-0 overflow-x-auto rounded-xl border border-fh-sable bg-white">
            <table className="w-full min-w-[17rem] border-collapse text-center text-sm">
              <caption className="sr-only">Termes successifs de la suite et écart à 2</caption>
              <thead className="bg-fh-accent/60 text-xs tracking-wide text-fh-bleu">
                <tr>
                  <th scope="col" className="px-2 py-2"><Tex expr="n" /></th>
                  <th scope="col" className="px-2 py-2"><Tex expr="u_n" /></th>
                  <th scope="col" className="px-2 py-2">valeur</th>
                  <th scope="col" className="px-2 py-2"><Tex expr="2-u_n" /></th>
                </tr>
              </thead>
              <tbody>
                {termes.map((u, k) => (
                  <tr key={k} className={k === n ? "bg-amber-50 font-semibold" : "border-t border-fh-sable/60"}>
                    <th scope="row" className="px-2 py-1">{k}</th>
                    <td className="px-2 py-1"><Tex expr={texFraction(u)} /></td>
                    <td className="px-2 py-1">{texDecimal(valeur(u)).replace("{,}", ",")}</td>
                    <td className="px-2 py-1"><Tex expr={texFraction(ecartA2(k))} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div ref={boite} className="min-w-0"><svg viewBox={`0 0 ${L} ${H}`} width={L} height={H} role="img" aria-label={`Points (n ; u_n) pour n de 0 à ${n}, sous la droite y = 2`} className="block max-w-full rounded-xl border border-fh-sable bg-white">
            <line x1={X_MIN} y1={Y_BAS} x2={X_MAX + 10} y2={Y_BAS} stroke="#475569" strokeWidth="1.5" />
            <line x1={X_MIN} y1={Y_HAUT - 6} x2={X_MIN} y2={Y_BAS} stroke="#475569" strokeWidth="1.5" />
            {Array.from({ length: RANG_AFFICHE + 1 }, (_, k) => (
              <g key={k}>
                <line x1={px(k)} y1={Y_BAS} x2={px(k)} y2={Y_BAS + 5} stroke="#475569" />
                <text x={px(k)} y={Y_BAS + 20} textAnchor="middle" fontSize="13" fill="#334155">{k}</text>
              </g>
            ))}
            {[0, 0.5, 1, 1.5, 2].map((u) => (
              <g key={u}>
                <line x1={X_MIN - 5} y1={py(u)} x2={X_MIN} y2={py(u)} stroke="#475569" />
                <text x={X_MIN - 9} y={py(u) + 4} textAnchor="end" fontSize="13" fill="#334155">{String(u).replace(".", ",")}</text>
              </g>
            ))}
            <line x1={X_MIN} y1={py(2)} x2={X_MAX + 10} y2={py(2)} stroke="#e11d48" strokeWidth="2.5" strokeDasharray="8 5" />
            <text x={X_MAX + 8} y={py(2) - 8} textAnchor="end" fontSize="14" fontWeight="700" fill="#be123c">y = 2</text>
            <text x={X_MAX + 6} y={Y_BAS - 6} textAnchor="end" fontSize="13" fill="#334155">n</text>
            <text x={X_MIN + 8} y={Y_HAUT + 4} fontSize="13" fill="#334155">uₙ</text>
            {termes.map((u, k) => (
              <line key={`e${k}`} x1={px(k)} y1={py(valeur(u))} x2={px(k)} y2={py(2)} stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.7" />
            ))}
            {termes.map((u, k) => (
              <circle key={k} cx={px(k)} cy={py(valeur(u))} r={k === n ? 8 : 5.5} fill={k === n ? "#d14205" : "#1f2ca2"} stroke="#fff" strokeWidth="1.5" />
            ))}
            {n > 0 && (
              <text x={px(n) + 12} y={py(valeur(courant)) + 22} fontSize="13" fontWeight="700" fill="#b45309">
                écart {texteFraction(ecartA2(n))}
              </text>
            )}
          </svg></div>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3" role="group" aria-label="Prévisions avant le calcul">
          <p className="text-sm font-bold text-amber-900">
            Avant de calculer <Tex expr={`u_{${n + 1}}`} /> : à toi de prévoir
          </p>
          <Prevision titre={<><Tex expr={`u_{${n + 1}}`} /> sera-t-il plus grand que <Tex expr={`u_{${n}}`} /> ?</>} valeur={predGrand} onChoix={setPredGrand} termine={fini} />
          <Prevision titre={<><Tex expr={`u_{${n + 1}}`} /> dépassera-t-il 2 ?</>} valeur={predDepasse} onChoix={setPredDepasse} termine={fini} />
          <div className="flex flex-wrap items-center gap-2">
            <Bouton variante="plein" onClick={calculer} disabled={fini || auto}>
              Calculer u{n + 1 < 10 ? ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"][n + 1] : `_${n + 1}`}
            </Bouton>
            <Bouton onClick={() => setAuto((a) => !a)} disabled={fini}>
              {auto ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
              {auto ? "Pause" : "Progression automatique"}
            </Bouton>
            <Bouton onClick={reinitialiser}>
              <IconRefresh size={18} aria-hidden="true" />
              Réinitialiser
            </Bouton>
            <span className="text-sm text-fh-ardoise">{fini ? `Rang ${RANG_AFFICHE} atteint : la suite continue pourtant à l'infini.` : `${n + 1} terme${n > 0 ? "s" : ""} calculé${n > 0 ? "s" : ""}.`}</span>
          </div>
          {bilan && (bilan.grand !== null || bilan.depasse !== null) && (
            <Message type={(bilan.grand === null || bilan.grand === true) && (bilan.depasse === null || bilan.depasse === false) ? "ok" : "erreur"}>
              {bilan.grand !== null && <>Plus grand que u<sub>{bilan.rang - 1}</sub> ? {bilan.grand ? "Tu avais raison (oui)." : "Non, c'est oui : le terme augmente."} </>}
              {bilan.depasse !== null && <>Dépasse 2 ? {!bilan.depasse ? "Tu avais raison (non)." : "Non : le terme reste inférieur ou égal à 2."}</>}
            </Message>
          )}
        </div>

        <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3" aria-live="polite">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-fh-bleu">Calcul détaillé du dernier terme</p>
          {precedent ? (
            <Tex bloc expr={`u_{${n}}=\\tfrac12\\,u_{${n - 1}}+1=\\tfrac12\\times${texFraction(precedent)}+1=${texFraction(courant)}`} />
          ) : (
            <Tex bloc expr="u_0=1" />
          )}
          <Tex bloc expr={`\\text{Écart : }2-u_{${n}}=2-${texFraction(courant)}=${texFraction(ecartA2(n))}>0`} />
          {!fini && <p className="text-xs text-fh-ardoise">Prochain calcul : <Tex expr={`u_{${n + 1}}=\\tfrac12\\times${texFraction(courant)}+1`} />.</p>}
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-violet-300 bg-violet-50 p-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Propriété explorée">
            <span className="text-sm font-bold text-violet-900">Explorer l&apos;hérédité :</span>
            <Pastille actif={mode === "majoration"} onClick={() => setMode("majoration")}>Majoration</Pastille>
            <Pastille actif={mode === "croissance"} onClick={() => setMode("croissance")}>Croissance</Pastille>
          </div>
          {mode === "majoration" ? (
            <>
              <Tex bloc expr="u_n\leq2\implies u_{n+1}\leq2" />
              <Curseur etiquette={<>Valeur supposée de u<sub>n</sub></>} valeur={t} min={-2} max={4} pas={0.1} onChange={setT} decimales={1} />
              <Tex bloc expr={`u_{n+1}=\\tfrac12\\times${texDecimal(t)}+1=${texDecimal(tm.image)}`} />
              <Message type={tm.implication ? "ok" : "erreur"}>
                {tm.hypothese
                  ? <>Hypothèse vérifiée (u<sub>n</sub> ≤ 2) : u<sub>n+1</sub> = {texDecimal(tm.image).replace("{,}", ",")} ≤ 2. L&apos;implication est vraie.</>
                  : <>Ici u<sub>n</sub> &gt; 2 : l&apos;hypothèse n&apos;est pas vérifiée, et u<sub>n+1</sub> = {texDecimal(tm.image).replace("{,}", ",")} {tm.conclusion ? "est encore ≤ 2 (par chance)" : "dépasse 2"}. Sans l&apos;hypothèse, on ne peut rien affirmer.</>}
              </Message>
            </>
          ) : (
            <>
              <Tex bloc expr="u_{n+1}\geq u_n\implies u_{n+2}\geq u_{n+1}" />
              <div className="flex flex-wrap gap-3">
                <Curseur etiquette={<>Valeur supposée de u<sub>n</sub></>} valeur={p} min={-2} max={4} pas={0.1} onChange={setP} decimales={1} />
                <Curseur etiquette={<>Valeur supposée de u<sub>n+1</sub></>} valeur={q} min={-2} max={4} pas={0.1} onChange={setQ} decimales={1} />
              </div>
              <Tex bloc expr={`u_{n+2}-u_{n+1}=\\tfrac12\\,(u_{n+1}-u_n)=\\tfrac12\\times(${texDecimal(q - p)})=${texDecimal(tc.difference)}`} />
              <Message type={tc.implication ? "ok" : "erreur"}>
                {tc.hypothese
                  ? <>Hypothèse vérifiée (u<sub>n+1</sub> ≥ u<sub>n</sub>) : u<sub>n+2</sub> − u<sub>n+1</sub> = {texDecimal(tc.difference).replace("{,}", ",")} ≥ 0. L&apos;implication est vraie : la différence est divisée par 2, elle garde son signe.</>
                  : <>Ici u<sub>n+1</sub> &lt; u<sub>n</sub> : l&apos;hypothèse n&apos;est pas vérifiée, la différence suivante ({texDecimal(tc.difference).replace("{,}", ",")}) reste négative. L&apos;implication ne dit rien dans ce cas.</>}
              </Message>
            </>
          )}
          <p className="text-xs text-fh-ardoise">
            Remarque : <Tex expr="f(t)=\tfrac t2+1" /> est croissante, d&apos;où l&apos;hérédité. Le curseur teste une valeur : cela illustre l&apos;implication sans remplacer la démonstration sur tous les réels.
          </p>
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={3}
          rendu={(i) => {
            const k = [2, 3, 4][i];
            const u = terme(k);
            const e = ecartA2(k);
            return (
              <>
                <Message type="info">
                  Suite : <Tex expr="u_0=1,\ u_{n+1}=\tfrac12u_n+1" />.
                </Message>
                <QuestionTexte
                  numero={1}
                  enonce={<>Calcule <Tex expr={`u_{${k}}`} /> (fraction ou décimal).</>}
                  placeholder="ex. 7/4"
                  verifier={verifNombre(u, "Calcule les termes un à un : u₁ = ½×1 + 1, puis u₂…")}
                  indices={[<>Pars de u₀ = 1 et applique <Tex expr="u_{n+1}=\tfrac12u_n+1" /> {k} fois.</>, <>u₁ = 3/2, u₂ = 7/4.</>]}
                  correction={<Tex bloc expr={`u_{${k}}=${texFraction(u)}`} />}
                />
                <QuestionTexte
                  numero={2}
                  enonce={<>Calcule l&apos;écart <Tex expr={`2-u_{${k}}`} />.</>}
                  placeholder="ex. 1/4"
                  verifier={verifNombre(e, "L'écart est 2 − u_n : il est divisé par 2 à chaque rang.")}
                  indices={[<>Calcule 2 − <Tex expr={texFraction(u)} />.</>, <>L&apos;écart vaut 1/2ⁿ.</>]}
                  correction={<Tex bloc expr={`2-${texFraction(u)}=${texFraction(e)}`} />}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        Calculer les premiers termes, c&apos;est <strong>observer</strong> : u<sub>n</sub> ≤ 2 et u<sub>n+1</sub> ≥ u<sub>n</sub> pour les rangs testés. La récurrence <strong>démontre</strong> ces propriétés pour tous les entiers, à condition de vérifier l&apos;initialisation <em>et</em> l&apos;hérédité.
      </Conclusion>
    </div>
  );
}
