"use client";

import { useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import { IDS_LIMITE, LIMITES, fenetreLimite, fmtNb, texN, xDe, type IdLimite, type VueLimite } from "@/lib/logarithme";
import { Bouton, Conclusion, Curseur, DefiBloc, Intro, Message, Pastille, QuestionChoix, QuestionTexte, Tex, Zone } from "@/components/labo-complexes/ui";
import { EtapesComprendre } from "@/components/labo-similitudes/commun";
import { COUL, Courbe, Defile, ObsDemo, verifNb, type CourbeDef } from "./commun";

const EXEMPLES: Record<string, IdLimite> = {
  "ln-zero": "ln-zero",
  "ln-infini": "ln-infini",
  asymptote: "asymptote",
  "ln-sur-x": "ln-sur-x",
  "x-ln-x": "x-ln-x",
  "croissances-comparees": "croissances-comparees",
};

/** Texte « observation » et « démontré » de chaque limite. */
function textes(id: IdLimite): { observation: ReactNode; demontre: ReactNode } {
  switch (id) {
    case "ln-zero":
      return {
        observation: <>Quand x se rapproche de 0 par valeurs positives, le point M descend de plus en plus bas : les valeurs de ln x deviennent de plus en plus négatives.</>,
        demontre: (
          <>
            <Tex expr="\lim_{x\to0^{+}}\ln x=-\infty" />. Preuve : <Tex expr="\ln x=-\ln\dfrac1x" /> et <Tex expr="\dfrac1x\to+\infty" /> quand <Tex expr="x\to0^{+}" />, or <Tex expr="\ln X\to+\infty" /> quand <Tex expr="X\to+\infty" />.
          </>
        ),
      };
    case "ln-infini":
      return {
        observation: <>Pour x de plus en plus grand, ln x continue de monter, mais très lentement : il faut multiplier x par 10 pour gagner environ 2,3.</>,
        demontre: (
          <>
            <Tex expr="\lim_{x\to+\infty}\ln x=+\infty" />. Preuve : ln est croissante et <Tex expr="\ln(2^{n})=n\ln2" /> avec <Tex expr="\ln2>0" /> : ln dépasse tout nombre donné, et reste au-dessus ensuite.
          </>
        ),
      };
    case "asymptote":
      return {
        observation: <>La courbe se rapproche de l&apos;axe des ordonnées sans jamais le toucher : sa distance horizontale à la droite x = 0 est égale à x.</>,
        demontre: (
          <>
            <Tex expr="\lim_{x\to0^{+}}\ln x=-\infty" /> : la droite d&apos;équation <Tex expr="x=0" /> est <strong>asymptote verticale</strong>. La courbe ne la coupe jamais car <Tex expr="0\notin]0\,;+\infty[" />.
          </>
        ),
      };
    case "ln-sur-x":
      return {
        observation: <>Le quotient ln x / x devient très proche de 0 pour de grandes valeurs de x : le dénominateur « gagne » sur le numérateur.</>,
        demontre: (
          <>
            <Tex expr="\lim_{x\to+\infty}\dfrac{\ln x}{x}=0" />. Preuve (pour x &gt; 1) : <Tex expr="\ln x=2\ln\sqrt x\leq2(\sqrt x-1)<2\sqrt x" /> (car <Tex expr="\ln t\leq t-1" />), donc <Tex expr="0<\dfrac{\ln x}{x}<\dfrac{2}{\sqrt x}\to0" /> : théorème des gendarmes.
          </>
        ),
      };
    case "x-ln-x":
      return {
        observation: <>Quand x tend vers 0, ln x devient très négatif, mais le produit x ln x se rapproche de 0 : le facteur x qui s&apos;annule « gagne ».</>,
        demontre: (
          <>
            <Tex expr="\lim_{x\to0^{+}}x\ln x=0" />. Preuve : avec <Tex expr="X=\dfrac1x" />, <Tex expr="x\ln x=-\dfrac{\ln X}{X}" /> et <Tex expr="\dfrac{\ln X}{X}\to0" /> quand <Tex expr="X\to+\infty" />.
          </>
        ),
      };
    default:
      return {
        observation: <>Le quotient ln x / √x est positif, devient grand puis redescend vers 0 : la racine finit par dominer le logarithme.</>,
        demontre: (
          <>
            <Tex expr="\lim_{x\to+\infty}\dfrac{\ln x}{\sqrt x}=0" />. Preuve : avec <Tex expr="t=\sqrt x" />, <Tex expr="\dfrac{\ln x}{\sqrt x}=\dfrac{2\ln t}{t}\to0" />. De même <Tex expr="\dfrac{\ln x}{x^{\alpha}}\to0" /> pour tout <Tex expr="\alpha>0" /> : <strong>le logarithme croît moins vite que toute puissance</strong>.
          </>
        ),
      };
  }
}

const DEFIS: Array<{
  q1: { enonce: string; options: Array<{ id: string; libelle: string; expl: string }>; bonne: string; indice: string; correction: string };
  q2: { enonce: string; placeholder: string; attendu: number; indice: string; correction: string };
}> = [
  {
    q1: {
      enonce: "Quelle est la limite de ln x quand x tend vers 0 par valeurs positives ?",
      options: [
        { id: "a", libelle: "−∞", expl: "Exact : ln x = −ln(1/x) et 1/x → +∞." },
        { id: "b", libelle: "0", expl: "Non : c'est ln x en 1 qui vaut 0." },
        { id: "c", libelle: "+∞", expl: "Non : pour x < 1, ln x est négatif." },
      ],
      bonne: "a",
      indice: "Que vaut ln(0,001) ?",
      correction: "ln x → −∞ en 0⁺ : la droite x = 0 est asymptote verticale.",
    },
    q2: { enonce: "Quelle est la limite de (ln x)/x quand x tend vers +∞ ?", placeholder: "ex. 0", attendu: 0, indice: "Croissances comparées : x l'emporte sur ln x.", correction: "0 < (ln x)/x < 2/√x → 0 : la limite est 0." },
  },
  {
    q1: {
      enonce: "La courbe de ln admet-elle une asymptote verticale ? Laquelle ?",
      options: [
        { id: "a", libelle: "Oui : x = 0", expl: "Exact : ln x → −∞ quand x → 0⁺." },
        { id: "b", libelle: "Oui : y = 0", expl: "Non : ln x ne tend pas vers 0 en +∞ (il tend vers +∞)." },
        { id: "c", libelle: "Non", expl: "Si : la limite infinie en 0⁺ donne une asymptote verticale." },
      ],
      bonne: "a",
      indice: "Regarde le comportement de la courbe près de l'axe des ordonnées.",
      correction: "lim ln x = −∞ en 0⁺ ⇒ x = 0 est asymptote verticale.",
    },
    q2: { enonce: "Quelle est la limite de x ln x quand x tend vers 0⁺ ?", placeholder: "ex. 0", attendu: 0, indice: "Pose X = 1/x.", correction: "x ln x = −(ln X)/X avec X = 1/x → +∞ : la limite est 0." },
  },
  {
    q1: {
      enonce: "ln x tend vers +∞ quand x tend vers +∞. Alors (ln x)/x tend vers…",
      options: [
        { id: "a", libelle: "0", expl: "Exact : x croît beaucoup plus vite que ln x." },
        { id: "b", libelle: "+∞", expl: "Non : « ∞/∞ » est une forme indéterminée, ici le résultat est 0." },
        { id: "c", libelle: "1", expl: "Non : le numérateur reste très inférieur au dénominateur." },
      ],
      bonne: "a",
      indice: "∞/∞ est une forme indéterminée ; compare ln 1000000 et 1000000.",
      correction: "Croissances comparées : ln x / x → 0.",
    },
    q2: { enonce: "Que vaut la limite de (ln x)/√x en +∞ ?", placeholder: "ex. 0", attendu: 0, indice: "Pose t = √x.", correction: "(ln x)/√x = 2 ln t / t → 0." },
  },
];

export default function SimLimites({ exemple }: { exemple?: string } = {}) {
  const depart = (exemple !== undefined ? EXEMPLES[exemple] : undefined) ?? "ln-zero";
  const [id, setId] = useState<IdLimite>(depart);
  const [t, setT] = useState(LIMITES[depart].tDefaut);
  const [vue, setVue] = useState<VueLimite>("auto");
  const [comparer, setComparer] = useState(false);
  const l = LIMITES[id];
  const x = xDe(l, t);
  const y = l.f(x);
  const w = fenetreLimite(id, x, vue);
  const tx = textes(id);
  const cote0 = l.cote === "zero";

  const choisir = (nid: IdLimite) => {
    setId(nid);
    setT(LIMITES[nid].tDefaut);
  };
  const lignes: number[] = [];
  for (let k = Math.ceil(l.tMin); k <= l.tMax; k++) lignes.push(k);

  const courbes: CourbeDef[] = [{ f: l.f, lo: 0, couleur: COUL.courbe, libelle: `y = ${id === "ln-sur-x" ? "(ln x)/x" : id === "x-ln-x" ? "x ln x" : id === "croissances-comparees" ? "(ln x)/√x" : "ln x"}` }];
  if (id === "croissances-comparees" && comparer) courbes.push({ f: (v: number) => Math.log(v) / v, lo: 0, couleur: COUL.courbe2, libelle: "y = (ln x)/x" });
  const droites = [] as Array<{ type: "h" | "v"; v: number; couleur: string; libelle?: string }>;
  if (id === "ln-zero" || id === "asymptote") droites.push({ type: "v", v: 0, couleur: COUL.asymptote, libelle: "x = 0" });
  if (l.limite === 0 && l.cote === "infini") droites.push({ type: "h", v: 0, couleur: COUL.asymptote, libelle: "y = 0" });
  if (id === "x-ln-x") droites.push({ type: "h", v: 0, couleur: COUL.asymptote, libelle: "limite 0" });

  const etapes = [
    <p key="1"><strong>Point de départ.</strong> ln est strictement croissante et définie sur <Tex expr="]0\,;+\infty[" />. Les bornes de ce domaine sont <Tex expr="0^{+}" /> et <Tex expr="+\infty" /> : on étudie le comportement de ln en ces deux bornes.</p>,
    <p key="2"><strong>En +∞.</strong> <Tex expr="\ln(2^{n})=n\ln2" /> devient aussi grand qu&apos;on veut, et ln est croissante : <Tex expr="\lim_{x\to+\infty}\ln x=+\infty" />.</p>,
    <p key="3"><strong>En 0⁺.</strong> <Tex expr="\ln x=-\ln\dfrac1x" /> : quand <Tex expr="x\to0^{+}" />, <Tex expr="\dfrac1x\to+\infty" /> donc <Tex expr="\ln x\to-\infty" />. D&apos;où l&apos;asymptote verticale <Tex expr="x=0" />.</p>,
    <p key="4"><strong>Croissances comparées.</strong> Le logarithme tend vers +∞, mais <em>moins vite</em> que x ou que √x. L&apos;inégalité utile : <Tex expr="\ln t\leq t-1" /> (étude de <Tex expr="t-1-\ln t" />, minimum nul en 1).</p>,
    <p key="5"><strong>Observer ≠ démontrer.</strong> Le tableau de valeurs et le graphique <em>suggèrent</em> la limite ; seules les preuves ci-dessus la <em>démontrent</em>. Un tableau fini ne peut jamais prouver une limite.</p>,
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Intro couleur="border-emerald-500 bg-emerald-50">
        Fais tendre x vers 0⁺ ou vers +∞ avec le curseur : le graphique zoome automatiquement et le tableau se remplit. Distingue toujours ce que tu <strong>observes</strong> de ce qui est <strong>démontré</strong>.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choix de la limite étudiée">
          {IDS_LIMITE.map((lid) => (
            <Pastille key={lid} actif={id === lid} onClick={() => choisir(lid)}>
              {LIMITES[lid].libelle}
            </Pastille>
          ))}
        </div>
        <Defile className="rounded-xl border border-emerald-200 bg-white p-3 text-center">
          <Tex bloc expr={l.texLimite} />
        </Defile>
        <div className="flex flex-wrap items-end gap-3">
          <Curseur
            etiquette={cote0 ? <>x = 10<sup>−t</sup> (x → 0⁺)</> : <>x = 10<sup>t</sup> (x → +∞)</>}
            valeur={t}
            min={l.tMin}
            max={l.tMax}
            pas={0.1}
            onChange={setT}
            decimales={1}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Vue du graphique">
          <span className="text-sm font-semibold text-fh-bleu">Vue :</span>
          <Pastille actif={vue === "auto"} onClick={() => setVue("auto")}>Zoom automatique</Pastille>
          <Pastille actif={vue === "ensemble"} onClick={() => setVue("ensemble")}>Vue d&apos;ensemble</Pastille>
          {id === "croissances-comparees" && <Pastille actif={comparer} onClick={() => setComparer((v) => !v)}>Comparer avec (ln x)/x</Pastille>}
          <Bouton onClick={() => { setT(l.tDefaut); setVue("auto"); setComparer(false); }}>
            <IconRefresh size={18} aria-hidden="true" />
            Réinitialiser
          </Bouton>
        </div>

        <Courbe
          xmin={w.xmin}
          xmax={w.xmax}
          ymin={w.ymin}
          ymax={w.ymax}
          courbes={courbes}
          droites={droites}
          segments={id === "asymptote" ? [{ x1: 0, y1: y, x2: x, y2: y, couleur: COUL.asymptote, pointille: false, libelle: `d = ${fmtNb(Number(x.toPrecision(3)))}` }] : []}
          points={[{ x, y, couleur: COUL.point, libelle: `x = ${fmtNb(Number(x.toPrecision(3)))}`, dx: 10, dy: -12, taille: 6.5 }]}
          etiquette={`Courbe de ${l.texF.replace(/\\[a-z]+/g, "")} près de ${cote0 ? "0 par valeurs positives" : "plus l'infini"} ; point d'abscisse ${fmtNb(Number(x.toPrecision(3)))} et d'ordonnée ${fmtNb(Number(y.toPrecision(3)))}`}
          hauteur={360}
        />
        <p className="text-xs text-fh-ardoise">
          Fenêtre actuelle : x de {fmtNb(Number(w.xmin.toPrecision(3)))} à {fmtNb(Number(w.xmax.toPrecision(3)))}, y de {fmtNb(Number(w.ymin.toPrecision(3)))} à {fmtNb(Number(w.ymax.toPrecision(3)))}.
          {vue === "auto" ? " L'échelle s'adapte au point pour garder la courbe visible." : " Vue fixe : le point peut sortir du cadre, ce qui illustre la limite infinie."}
        </p>

        <div className="grid min-w-0 gap-3 sm:grid-cols-3">
          <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Abscisse</p>
            <Tex expr={`x=${texN(Number(x.toPrecision(4)))}`} />
          </div>
          <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">Valeur de <Tex expr={l.texF} /></p>
            <Tex expr={`${texN(Number(y.toPrecision(5)))}`} />
          </div>
          <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3 text-sm">
            <p className="text-xs font-bold uppercase tracking-wide text-fh-bleu">{id === "asymptote" ? "Distance à x = 0" : "Limite annoncée"}</p>
            {id === "asymptote" ? <Tex expr={`d=${texN(Number(x.toPrecision(3)))}`} /> : <Tex expr={Number.isFinite(l.limite) ? texN(l.limite) : l.limite > 0 ? "+\\infty" : "-\\infty"} />}
          </div>
        </div>

        <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white">
          <table className="w-full min-w-[22rem] border-collapse text-center text-sm">
            <caption className="sr-only">Valeurs de la fonction pour des abscisses successives</caption>
            <thead className="bg-fh-accent text-xs text-fh-bleu">
              <tr>
                <th scope="col" className="px-2 py-2"><Tex expr="x" /></th>
                <th scope="col" className="px-2 py-2"><Tex expr={l.texF} /></th>
                {id === "croissances-comparees" && <th scope="col" className="px-2 py-2"><Tex expr="\dfrac{\ln x}{x}" /></th>}
              </tr>
            </thead>
            <tbody>
              {lignes.map((k) => {
                const xv = cote0 ? 10 ** -k : 10 ** k;
                const atteint = k <= t + 1e-9;
                return (
                  <tr key={k} className={`border-t border-fh-sable/60 ${atteint ? "" : "opacity-40"}`}>
                    <th scope="row" className="px-2 py-1">{fmtNb(xv)}</th>
                    <td className="px-2 py-1">{fmtNb(Number(l.f(xv).toPrecision(5)))}</td>
                    {id === "croissances-comparees" && <td className="px-2 py-1">{fmtNb(Number((Math.log(xv) / xv).toPrecision(5)))}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <ObsDemo observation={tx.observation} demontre={tx.demontre} />
        <Message type="info">
          Le tableau s&apos;arrête à x = {fmtNb(cote0 ? 10 ** -l.tMax : 10 ** l.tMax)} : même avec des millions de lignes, il ne démontrerait pas la limite. Seule la démonstration le fait.
        </Message>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <EtapesComprendre etapes={etapes} />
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
                  verifier={verifNb(d.q2.attendu, <>Exact : {fmtNb(d.q2.attendu)}.</>, "Pas tout à fait : pense aux croissances comparées (le logarithme est dominé par toute puissance de x).")}
                  indices={[d.q2.indice]}
                  correction={<p>{d.q2.correction}</p>}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        <Tex expr="\lim_{0^{+}}\ln x=-\infty" /> (asymptote verticale <Tex expr="x=0" />), <Tex expr="\lim_{+\infty}\ln x=+\infty" />, et par croissances comparées <Tex expr="\dfrac{\ln x}{x}\to0" /> en <Tex expr="+\infty" /> et <Tex expr="x\ln x\to0" /> en <Tex expr="0^{+}" />. Un tableau ou un graphique suggère ; une démonstration conclut.
      </Conclusion>
    </div>
  );
}
