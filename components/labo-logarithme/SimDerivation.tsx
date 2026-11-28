"use client";

import { useState } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { FONCTIONS, IDS_FONCTION, fmtNb, tangente, texN, texTangente, type FonctionEtude, type IdFonction } from "@/lib/logarithme";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone } from "@/components/labo-complexes/ui";
import { COUL, Carte, Courbe, Defile, TableauVariations, verifNb } from "./commun";

const EXEMPLES: Record<string, IdFonction> = {
  "deriv-ln": "ln",
  "deriv-ln-2x-plus-1": "ln-2x-plus-1",
  "deriv-ln-x2-plus-1": "ln-x2-plus-1",
  "deriv-x-ln-x": "x-ln-x",
  "deriv-ln-sur-x": "ln-sur-x",
};

const LIBELLES: Record<IdFonction, string> = {
  ln: "ln x",
  "ln-2x-plus-1": "ln(2x+1)",
  "ln-x2-plus-1": "ln(x²+1)",
  "x-ln-x": "x ln x",
  "ln-sur-x": "(ln x)/x",
};

const DEFIS: Array<{
  q1: { enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string };
  q2: { enonce: string; placeholder: string; attendu: number; indice: string; correction: string };
}> = [
  {
    q1: {
      enonce: "La dérivée de f(x) = ln(2x + 1) est…",
      options: [
        { id: "a", libelle: "2/(2x+1)", expl: "Exact : (ln u)′ = u′/u avec u = 2x+1 et u′ = 2." },
        { id: "b", libelle: "1/(2x+1)", expl: "Non : on oublie de multiplier par u′ = 2." },
        { id: "c", libelle: "2/x", expl: "Non : le dénominateur est u(x) = 2x+1, pas x." },
      ],
      bonne: "a",
      indice: "(ln u)′ = u′ / u.",
      correction: "u(x) = 2x+1, u′(x) = 2 donc f′(x) = 2/(2x+1).",
    },
    q2: { enonce: "Pour f(x) = x ln x, que vaut f′(1) ?", placeholder: "ex. 1", attendu: 1, indice: "f′(x) = ln x + 1.", correction: "f′(x) = ln x + 1 donc f′(1) = ln 1 + 1 = 1." },
  },
  {
    q1: {
      enonce: "La fonction f(x) = (ln x)/x admet…",
      options: [
        { id: "a", libelle: "un maximum 1/e atteint en x = e", expl: "Exact : f′ = (1 − ln x)/x² passe de + à − en e, et f(e) = 1/e." },
        { id: "b", libelle: "un minimum en x = e", expl: "Non : f′ est positive avant e et négative après : c'est un maximum." },
        { id: "c", libelle: "aucun extremum", expl: "Non : f′ s'annule en changeant de signe en x = e." },
      ],
      bonne: "a",
      indice: "Étudie le signe de 1 − ln x.",
      correction: "1 − ln x > 0 ⇔ x < e : f croît puis décroît ; maximum f(e) = 1/e.",
    },
    q2: { enonce: "Pour f(x) = ln(x² + 1), que vaut f′(2) ? (Donne une valeur décimale ou une fraction.)", placeholder: "ex. 0,8", attendu: 0.8, indice: "f′(x) = 2x/(x²+1).", correction: "f′(2) = 4/5 = 0,8." },
  },
  {
    q1: {
      enonce: "Quel est le domaine de définition de f(x) = ln(2x + 1) ?",
      options: [
        { id: "a", libelle: "]−1/2 ; +∞[", expl: "Exact : 2x + 1 > 0 ⇔ x > −1/2." },
        { id: "b", libelle: "]1/2 ; +∞[", expl: "Non : 2x + 1 > 0 donne x > −1/2." },
        { id: "c", libelle: "ℝ", expl: "Non : pour x ≤ −1/2, 2x + 1 ≤ 0." },
      ],
      bonne: "a",
      indice: "L'argument du logarithme doit être > 0.",
      correction: "2x + 1 > 0 ⇔ x > −1/2 : D = ]−1/2 ; +∞[.",
    },
    q2: { enonce: "Pour f(x) = x ln x, que vaut f′(e) ?", placeholder: "ex. 2", attendu: 2, indice: "f′(x) = ln x + 1 et ln e = 1.", correction: "f′(e) = ln e + 1 = 2." },
  },
];

const aTex = (s: string) => s.includes("\\");

/** Mode guidé : étude de fonction de type baccalauréat, étape par étape, chaque étape devant être réussie. */
function EtudeGuidee({ F, rang }: { F: FonctionEtude; rang: number }) {
  const [etape, setEtape] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; texte: string } | null>(null);
  const [essais, setEssais] = useState(0);
  const TOTAL = F.guide.length + 2;
  const q = F.guide[etape];
  const ordre = q ? [0, 1, 2].map((j) => (j + ((etape + rang) % 3)) % 3) : [];
  const [mini, maxi] = [F.lo, F.hi];

  function repondre(j: number) {
    if (!q) return;
    if (j === q.bonne) {
      setMsg({ ok: true, texte: `Bravo ! ${q.explication}` });
    } else {
      setEssais((n) => n + 1);
      setMsg({ ok: false, texte: essais >= 1 ? `Pas tout à fait. Indice : ${q.explication}` : "Pas tout à fait : relis la question et réessaie." });
    }
  }
  const avancer = () => {
    setEtape((e) => e + 1);
    setMsg(null);
    setEssais(0);
  };
  const reponseOk = msg?.ok === true;

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-violet-300 bg-violet-50 p-3" aria-label="Mode guidé">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-violet-800"><span className="uppercase tracking-wide">Mode guidé : étude de</span> <Tex expr={`f(x)=${F.tex}`} /></p>
        <span className="text-xs text-fh-ardoise/70">Étape {Math.min(etape + 1, TOTAL)} sur {TOTAL}</span>
      </div>

      {F.guide.slice(0, etape).map((g, i) => (
        <div key={i} className="rounded-lg border border-emerald-300 bg-white p-2 text-sm text-fh-ardoise">
          <span className="font-semibold text-emerald-800">✓ {g.titre} : </span>
          {aTex(g.options[g.bonne]) ? <Tex expr={g.options[g.bonne]} /> : g.options[g.bonne]}. <span className="text-xs">{g.explication}</span>
        </div>
      ))}

      {q && (
        <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-violet-200 bg-white p-3">
          <p className="text-sm font-semibold text-fh-bleu">{etape + 1}. {q.titre} — {q.question}</p>
          <div role="radiogroup" aria-label={`Réponses de l'étape ${etape + 1}`} className="flex flex-wrap gap-2">
            {ordre.map((j) => (
              <button
                key={j}
                type="button"
                role="radio"
                aria-checked={reponseOk && j === q.bonne}
                disabled={reponseOk}
                onClick={() => repondre(j)}
                className={`inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                  reponseOk && j === q.bonne ? "border-emerald-600 bg-emerald-600 text-white" : "border-violet-300 bg-white text-violet-800 hover:bg-violet-50"
                } disabled:cursor-default`}
              >
                {aTex(q.options[j]) ? <Tex expr={q.options[j]} /> : q.options[j]}
              </button>
            ))}
          </div>
          {msg && <Message type={msg.ok ? "ok" : "erreur"}>{msg.texte}</Message>}
          {reponseOk && (
            <div>
              <Bouton variante="plein" onClick={avancer}>Étape suivante</Bouton>
            </div>
          )}
        </div>
      )}

      {etape === F.guide.length && (
        <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-violet-200 bg-white p-3">
          <p className="text-sm font-semibold text-fh-bleu">{etape + 1}. Limites et tableau de variations</p>
          <ul className="flex flex-col gap-1 text-sm text-fh-ardoise">
            {F.limites.map((l, i) => <li key={i}><Tex expr={l} /></li>)}
          </ul>
          <TableauVariations points={F.points} signes={F.signes} valeurs={F.valeurs} legende={`Tableau de variations de f(x) = ${LIBELLES[F.id]}`} />
          {F.extremum && <p className="text-sm text-fh-ardoise"><Tex expr={F.extremum.tex} /></p>}
          <div><Bouton variante="plein" onClick={avancer}>Étape suivante</Bouton></div>
        </div>
      )}

      {etape === F.guide.length + 1 && (
        <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-violet-200 bg-white p-3">
          <p className="text-sm font-semibold text-fh-bleu">{etape + 1}. Courbe représentative</p>
          <Courbe
            xmin={F.fenetre.xmin}
            xmax={F.fenetre.xmax}
            ymin={F.fenetre.ymin}
            ymax={F.fenetre.ymax}
            courbes={[{ f: F.f, lo: mini, hi: maxi, couleur: COUL.courbe }]}
            droites={[
              ...(Number.isFinite(mini) && F.asymptotes.some((a) => a.startsWith("x=")) ? [{ type: "v" as const, v: mini, couleur: COUL.asymptote, libelle: `x = ${fmtNb(mini)}` }] : []),
              ...(F.asymptotes.some((a) => a.startsWith("y=0")) ? [{ type: "h" as const, v: 0, couleur: COUL.asymptote, libelle: "y = 0" }] : []),
            ]}
            points={F.extremum ? [{ x: F.extremum.x, y: F.extremum.y, couleur: COUL.remarquable, forme: "carre", libelle: F.extremum.type === "min" ? "minimum" : "maximum", dx: 8, dy: F.extremum.type === "min" ? 20 : -10 }] : []}
            etiquette={`Courbe de f(x) = ${LIBELLES[F.id]} construite à partir de l'étude`}
            hauteur={320}
          />
          <p className="text-sm text-fh-ardoise">Étude terminée : domaine, dérivée, signe, variations, extremum et asymptotes sont cohérents avec la courbe.</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => { setEtape(0); setMsg(null); setEssais(0); }} disabled={etape === 0}>
          <IconRefresh size={18} aria-hidden="true" />
          Recommencer l&apos;étude
        </Bouton>
      </div>
    </div>
  );
}

export default function SimDerivation({ exemple }: { exemple?: string } = {}) {
  const depart = (exemple !== undefined ? EXEMPLES[exemple] : undefined) ?? "ln";
  const [id, setId] = useState<IdFonction>(depart);
  const F = FONCTIONS[id];
  const [x0, setX0] = useState(FONCTIONS[depart].x0);
  const [avecTangente, setAvecTangente] = useState(true);
  const rang = IDS_FONCTION.indexOf(id);

  const x = Math.min(F.plage[1], Math.max(F.plage[0], x0));
  const y = F.f(x);
  const m = F.fp(x);
  const t = tangente(x, y, m);
  let actif = 0;
  for (let j = 1; j < F.abscisses.length - 1; j++) if (x > F.abscisses[j]) actif = j;

  const choisir = (nid: IdFonction) => {
    setId(nid);
    setX0(FONCTIONS[nid].x0);
  };

  const droites = [
    ...(Number.isFinite(F.lo) && F.asymptotes.some((a) => a.startsWith("x=")) ? [{ type: "v" as const, v: F.lo, couleur: COUL.asymptote, libelle: `x = ${fmtNb(F.lo)}` }] : []),
    ...(F.asymptotes.some((a) => a.startsWith("y=0")) ? [{ type: "h" as const, v: 0, couleur: COUL.asymptote, libelle: "y = 0" }] : []),
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-amber-500 bg-amber-50">
        Choisis une fonction, déplace la tangente le long de la courbe, puis passe au <strong>mode guidé</strong> pour construire toute l&apos;étude, comme à l&apos;examen.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la fonction">
          {IDS_FONCTION.map((fid) => (
            <Pastille key={fid} actif={id === fid} onClick={() => choisir(fid)}>{LIBELLES[fid]}</Pastille>
          ))}
        </div>
        <Defile className="rounded-xl border border-amber-200 bg-white p-3 text-center">
          <Tex bloc expr={`f(x)=${F.tex}`} />
        </Defile>

        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          <Carte titre="Domaine de définition">
            <Tex expr={`\\text{Condition : }${F.texCondition}`} />
            <div className="mt-1"><Tex expr={`D_f=${F.texDomaine}`} /></div>
          </Carte>
          <Carte titre="Dérivée (étapes du calcul)">
            {F.etapesDerivee.map((e, i) => <Tex key={i} bloc expr={e} />)}
          </Carte>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <Curseur etiquette={<>Abscisse <Tex expr="x_0" /> de la tangente</>} valeur={x} min={F.plage[0]} max={F.plage[1]} pas={0.05} onChange={setX0} decimales={2} />
          <Pastille actif={avecTangente} onClick={() => setAvecTangente((v) => !v)}>Tangente</Pastille>
          <Bouton onClick={() => { setX0(F.x0); setAvecTangente(true); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>

        <Courbe
          xmin={F.fenetre.xmin}
          xmax={F.fenetre.xmax}
          ymin={F.fenetre.ymin}
          ymax={F.fenetre.ymax}
          courbes={[{ f: F.f, lo: F.lo, hi: F.hi, couleur: COUL.courbe, libelle: `y = ${LIBELLES[id]}` }]}
          droites={droites}
          tangente={avecTangente ? { x0: x, y0: y, pente: m, couleur: COUL.tangente } : undefined}
          points={[
            ...(F.extremum ? [{ x: F.extremum.x, y: F.extremum.y, couleur: COUL.remarquable, forme: "carre" as const, libelle: F.extremum.type === "min" ? "minimum" : "maximum", dx: 8, dy: F.extremum.type === "min" ? 20 : -10, taille: 5 }] : []),
            { x, y, couleur: COUL.point, libelle: `x₀ = ${fmtNb(Number(x.toFixed(2)))}`, dx: 10, dy: -12, taille: 6.5 },
          ]}
          etiquette={`Courbe de f(x) = ${LIBELLES[id]} avec la tangente au point d'abscisse ${fmtNb(Number(x.toFixed(2)))}, de coefficient directeur ${fmtNb(Number(m.toFixed(3)))}`}
          hauteur={380}
          onDeplacer={(v) => setX0(Math.min(F.plage[1], Math.max(F.plage[0], v)))}
        />
        <p className="text-xs text-fh-ardoise">
          <span className="font-bold text-rose-700">● point mobile</span> · <span className="font-bold text-violet-700">— tangente</span> · <span className="font-bold text-amber-700">■ extremum</span> · <span className="font-bold text-rose-800">- - asymptote</span>
        </p>

        <div className="grid min-w-0 gap-3 md:grid-cols-2">
          <Carte titre="Tangente au point d'abscisse x₀" ton="border-violet-300 bg-violet-50">
            <Tex bloc expr={`f(x_0)=${texN(Number(y.toFixed(4)))},\\quad f'(x_0)=${texN(Number(m.toFixed(4)))}`} />
            <Tex bloc expr={`y=f'(x_0)(x-x_0)+f(x_0)\\ :\\ ${texTangente(t)}`} />
            <p className="text-xs">{Math.abs(m) < 1e-9 ? "Tangente horizontale : candidat à un extremum." : m > 0 ? "f′(x₀) > 0 : la fonction croît autour de x₀." : "f′(x₀) < 0 : la fonction décroît autour de x₀."}</p>
          </Carte>
          <Carte titre="Signe de la dérivée">
            <Tex bloc expr={F.texSigne} />
          </Carte>
        </div>

        <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Tableau de variations</p>
        <TableauVariations points={F.points} signes={F.signes} valeurs={F.valeurs} legende={`Tableau de variations de f(x) = ${LIBELLES[id]}`} actif={actif} />

        <div className="grid min-w-0 gap-3 md:grid-cols-3">
          <Carte titre="Limites aux bornes">
            {F.limites.map((l, i) => <Tex key={i} bloc expr={l} />)}
          </Carte>
          <Carte titre="Extremum">
            {F.extremum ? <Tex expr={F.extremum.tex} /> : <>Aucun : f′ garde un signe constant sur le domaine.</>}
          </Carte>
          <Carte titre="Asymptotes">
            {F.asymptotes.length > 0 ? F.asymptotes.map((a, i) => <div key={i}><Tex expr={a} /></div>) : <>Aucune asymptote.</>}
            {id === "x-ln-x" && <p className="mt-1 text-xs">La courbe tend vers (0 ; 0) sans l&apos;atteindre : f n&apos;est pas définie en 0.</p>}
          </Carte>
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtudeGuidee key={id} F={F} rang={rang} />
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={DEFIS.length}
          rendu={(i) => {
            const d = DEFIS[i];
            return (
              <>
                <QuestionChoix
                  numero={1}
                  enonce={d.q1.enonce}
                  options={d.q1.options.map((o) => ({ id: o.id, libelle: o.libelle }))}
                  bonne={d.q1.bonne}
                  explications={Object.fromEntries(d.q1.options.map((o) => [o.id, o.expl]))}
                  indices={[d.q1.indice]}
                  correction={<p>{d.q1.correction}</p>}
                />
                <QuestionTexte
                  numero={2}
                  enonce={d.q2.enonce}
                  placeholder={d.q2.placeholder}
                  verifier={verifNb(d.q2.attendu, <>Exact : {fmtNb(d.q2.attendu)}.</>, "Pas tout à fait : écris d'abord f′(x), puis remplace x.")}
                  indices={[d.q2.indice]}
                  correction={<p>{d.q2.correction}</p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        Une étude de fonction suit toujours le même fil : <strong>domaine → limites → dérivée → signe → tableau de variations → extremums et asymptotes → courbe</strong>. Pour <Tex expr="\ln u" />, on utilise <Tex expr="(\ln u)'=\dfrac{u'}{u}" />.
      </Conclusion>
    </div>
  );
}
