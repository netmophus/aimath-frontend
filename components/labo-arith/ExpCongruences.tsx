"use client";

import { useState } from "react";

import {
  AB_MAX,
  AB_MIN,
  EXEMPLES_CONG,
  N_MAX,
  N_MIN,
  analyseCongruence,
  fenetreCong,
  genererDefiCong,
  membresClasse,
  par,
  planGlissement,
  presetCong,
  txt,
  verifierDefiCong,
  type AnalyseCong,
  type PresetCong,
} from "@/lib/laboArith/congruences";
import {
  BarreOutils,
  CercleClasses,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  VerdictCongruence,
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { DroiteClasses, ParametreEntier, type ArcDroite, type PointDroite } from "./briquesCongruences";

function defiCong(graine: number): DefiGenere {
  const d = genererDefiCong(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiCong(d, rep) };
}

/** Une division euclidienne (a ou b par n) : formule, quotient, reste et classe. */
function CarteDivision({ lettre, x, q, r, n, couleur, forme }: { lettre: "a" | "b"; x: number; q: number; r: number; n: number; couleur: string; forme: string }) {
  return (
    <div className="min-w-0 rounded-xl border-2 bg-white p-3" style={{ borderColor: couleur }}>
      <h5 className="m-0 mb-1 flex items-center gap-2 text-sm font-extrabold" style={{ color: couleur }}>
        <span aria-hidden="true">{forme}</span>
        Division de {lettre} = {txt(x)} par n = {n}
      </h5>
      <Tex expr={`${x}=${n}\\times ${par(q)}+${r}\\qquad 0\\leqslant ${r}<${n}`} bloc />
      <div className="mt-1 flex flex-wrap gap-2 text-sm font-bold">
        <span className="rounded-lg bg-slate-100 px-2 py-1 text-fh-ardoise">quotient q = {txt(q)}</span>
        <span className="rounded-lg px-2 py-1 text-white" style={{ background: couleur }}>
          reste r = {r}
        </span>
      </div>
      <p className="m-0 mt-1 text-sm text-fh-ardoise">
        Classe : <Tex expr={`\\overline{${x}}=\\overline{${r}}`} />
      </p>
    </div>
  );
}

function BandeClasse({ r, n, couleur, nom, forme }: { r: number; n: number; couleur: string; nom: string; forme: string }) {
  const vals = membresClasse(r, n, r - 2 * n, r + 3 * n);
  return (
    <div className="flex min-w-0 items-center gap-2 overflow-x-auto rounded-lg border-2 bg-white px-2 py-1.5" style={{ borderColor: couleur }}>
      <span className="shrink-0 text-sm font-extrabold" style={{ color: couleur }}>
        <span aria-hidden="true">{forme} </span>
        {nom}
      </span>
      <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-fh-ardoise">
        …, {vals.map(txt).join(", ")}, …
      </span>
    </div>
  );
}

export default function ExpCongruences({ exemple }: { exemple?: string }) {
  const initial = presetCong(exemple);
  const [a, setA] = useState(initial.a);
  const [b, setB] = useState(initial.b);
  const [n, setN] = useState(initial.n);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_CONG.some((e) => e.id === exemple) ? exemple : null);

  const an: AnalyseCong = analyseCongruence(a, b, n);
  const plan = planGlissement(a, b, n);
  const etapes = plan.etapes;
  const nbEtapes = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEtapes - 1, 0), nbEtapes - 1);
  const e = etapes[courante];
  const lecture = useLecture(nbEtapes, courante, (k) => setEtape(k), vitesse);
  const { lo, hi } = fenetreCong(a, b, n);

  const appliquer = (p: Pick<PresetCong, "a" | "b" | "n">, id: string | null) => {
    lecture.arreter();
    setA(p.a);
    setB(p.b);
    setN(p.n);
    setEtape(null);
    setExempleActif(id);
  };
  const changer = (fn: () => void) => {
    lecture.arreter();
    fn();
    setEtape(null);
    setExempleActif(null);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetCong(exempleActif) : initial, exempleActif);

  const point = (v: number): PointDroite => {
    const r = ((v % n) + n) % n;
    if (an.congrus && r === an.ra) return { couleur: Palette.vert, forme: "losange", etiquette: true, grand: v === a || v === b };
    if (r === an.ra) return { couleur: Palette.bleu, forme: "rond", etiquette: true, grand: v === a };
    if (r === an.rb) return { couleur: Palette.violet, forme: "carre", etiquette: true, grand: v === b };
    return { couleur: "#cbd5e1", forme: "rond" };
  };

  const arcs: ArcDroite[] = [];
  for (let i = 1; i <= courante; i++) {
    const p = etapes[i - 1];
    const s = etapes[i];
    if (s.phase !== "glisse") continue;
    const da = s.posA - p.posA;
    const db = s.posB - p.posB;
    if (da !== 0) arcs.push({ de: p.posA, vers: s.posA, couleur: Palette.bleu, etiquette: da > 0 ? `+${da}` : `−${-da}`, rang: 0 });
    if (db !== 0) arcs.push({ de: p.posB, vers: s.posB, couleur: Palette.violet, etiquette: db > 0 ? `+${db}` : `−${-db}`, rang: 1 });
  }

  const guides: GuideDef[] = [
    {
      id: "ajouter-n",
      titre: "Ajouter n ne change pas la classe",
      consigne: <>Règle n = 5, a = 3 et b = 8, puis déplace b de 5 en 5 avec le curseur (13, 18…).</>,
      essayer: () => appliquer({ a: 3, b: 8, n: 5 }, null),
      question: <>Que devient le reste de b quand on lui ajoute 5 ? Où se trouve son marqueur sur le cercle ?</>,
      reponse: <>Le reste ne change pas : 3, 8, 13, 18 ont tous pour reste 3. Sur le cercle, ajouter n revient à faire un tour complet : on retombe sur la même classe.</>,
    },
    {
      id: "negatif",
      titre: "Le reste d'un nombre négatif",
      consigne: <>Règle n = 5, a = −7 et b = 3, puis lance l&apos;animation.</>,
      essayer: () => appliquer({ a: -7, b: 3, n: 5 }, null),
      question: <>Dans quel sens glisse a ? Quel est son reste ? Est-il congru à 3 ?</>,
      reponse: <>a glisse vers la droite en ajoutant 5 deux fois : −7 + 10 = 3. Son reste est 3 (jamais négatif), donc −7 ≡ 3 (mod 5), et 5 divise −7 − 3 = −10.</>,
    },
    {
      id: "changer-n",
      titre: "Changer le module change tout",
      consigne: <>Règle a = 20, b = 8 et n = 4, puis passe n à 8, à 6 et à 12.</>,
      essayer: () => appliquer({ a: 20, b: 8, n: 4 }, null),
      question: <>Pour quelles valeurs de n a-t-on 20 ≡ 8 ? Quel lien avec la différence 20 − 8 = 12 ?</>,
      reponse: <>20 ≡ 8 pour n = 2, 3, 4, 6 et 12 : ce sont les diviseurs de 12 = 20 − 8 (n ≥ 2). Pour n = 8 : restes 4 et 0, non congrus.</>,
    },
    {
      id: "reste-nul",
      titre: "Reste nul et multiples de n",
      consigne: <>Règle n = 5, a = 20 et b = 35.</>,
      essayer: () => appliquer({ a: 20, b: 35, n: 5 }, null),
      question: <>Où se trouvent les marqueurs sur le cercle ? Que peut-on dire de a, de b et de a − b ?</>,
      reponse: <>Les deux sont sur la classe 0 : ce sont des multiples de 5, donc congrus entre eux (a − b = −15 = 5 × (−3)). Les entiers de reste nul sont exactement les multiples de n.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Congruences : a, b et n"
      observe="Tu règles a, b et n. Chaque nombre a sa division euclidienne par n (quotient et reste) ; sa classe est dessinée sur le cercle et sur la droite. Deux nombres sont congrus quand ils tombent sur la même classe : fais-les glisser par pas de n jusqu'à leurs restes."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_CONG} actif={exempleActif} onChoisir={(id) => appliquer(presetCong(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <VerdictCongruence a={a} b={b} n={n} />
            <div className="grid min-w-0 gap-3 min-[1400px]:grid-cols-2">
              <CarteDivision lettre="a" x={a} q={an.qa} r={an.ra} n={n} couleur={Palette.bleu} forme="●" />
              <CarteDivision lettre="b" x={b} q={an.qb} r={an.rb} n={n} couleur={Palette.violet} forme="■" />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5" aria-label="Comparaison des deux classes">
              <BandeClasse r={an.ra} n={n} couleur={an.congrus ? Palette.vert : Palette.bleu} nom="Classe de a" forme="●" />
              <BandeClasse r={an.rb} n={n} couleur={an.congrus ? Palette.vert : Palette.violet} nom="Classe de b" forme="■" />
              <p className="m-0 text-sm font-bold" style={{ color: an.congrus ? Palette.vert : Palette.rose }}>
                {an.congrus ? "Les deux listes sont identiques : une seule et même classe." : "Les deux listes sont différentes : deux classes distinctes (aucun entier en commun)."}
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
              <h5 className="m-0 mb-1 text-sm font-extrabold text-fh-bleu">
                Vérification : <Tex expr={`${n}\\mid(a-b)`} /> ?
              </h5>
              <Tex expr={`a-b=${a}-${par(b)}=${an.diff}`} bloc />
              {an.k !== null ? (
                <Tex expr={`${an.diff}=${n}\\times ${par(an.k)}\\;\\Rightarrow\\; ${n}\\mid(${a}-${par(b)})`} bloc />
              ) : (
                <Tex expr={`${an.diff}=${n}\\times ${par(an.qd)}+${an.rd},\\ ${an.rd}\\neq 0\\;\\Rightarrow\\; ${n}\\nmid(${a}-${par(b)})`} bloc />
              )}
              <p className="m-0 text-sm text-fh-ardoise">
                {an.k !== null ? "a − b est un multiple de n : cohérent avec des restes égaux." : "a − b n'est pas un multiple de n : cohérent avec des restes différents."}
              </p>
            </div>
          </Resultats>
          <ZoneEtapes titre="Étapes de l'animation" etapes={etapes.map((s) => ({ tex: s.tex, texte: s.explication }))} courante={courante} onChoisir={(i) => { lecture.arreter(); setEtape(i); }} />
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-fh-ardoise">
            <strong>Compteur du quotient : </strong>
            a : {e.faitsA} fois n {an.qa >= 0 ? "retiré" : "ajouté"} sur {Math.abs(an.qa)} (q = {txt(an.qa)}) ; b : {e.faitsB} fois n {an.qb >= 0 ? "retiré" : "ajouté"} sur {Math.abs(an.qb)} (q = {txt(an.qb)}).
            {plan.groupe > 1 && ` Les pas sont regroupés par ${plan.groupe} pour que l'animation reste courte.`}
          </div>
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiCong} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ParametreEntier etiquette="Nombre a" valeur={a} min={AB_MIN} max={AB_MAX} couleur={Palette.bleu} onChange={(v) => changer(() => setA(v))} />
        <ParametreEntier etiquette="Nombre b" valeur={b} min={AB_MIN} max={AB_MAX} couleur={Palette.violet} onChange={(v) => changer(() => setB(v))} />
        <ParametreEntier etiquette="Module n" valeur={n} min={N_MIN} max={N_MAX} couleur={Palette.cyan} onChange={(v) => changer(() => setN(v))} />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h5 className="m-0 text-sm font-extrabold text-fh-bleu">Droite graduée</h5>
          <DroiteClasses
            lo={lo}
            hi={hi}
            n={n}
            point={point}
            focus={Math.round((e.posA + e.posB) / 2)}
            uMin={15}
            titre={`Droite graduée de ${lo} à ${hi} : a = ${a} en bleu, b = ${b} en violet, entiers de même reste que a ou b colorés, zone des restes de 0 à ${n - 1}.`}
            marques={[
              { valeur: a, couleur: Palette.bleu, forme: "rond", etiquette: `a = ${txt(a)}`, rang: 0 },
              { valeur: b, couleur: Palette.violet, forme: "carre", etiquette: `b = ${txt(b)}`, rang: a === b ? 0 : 1 },
            ]}
            jetons={[
              { id: "a", pos: e.posA, couleur: Palette.bleu, forme: "rond", etiquette: "a", rang: 0 },
              { id: "b", pos: e.posB, couleur: Palette.violet, forme: "carre", etiquette: "b", rang: 1 },
            ]}
            arcs={arcs}
          />
          <p className="m-0 text-xs text-fh-ardoise/70">Les points colorés sont les entiers de même reste que a (bleu) ou que b (violet) ; s&apos;ils sont congrus, la classe commune est verte.</p>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <h5 className="m-0 text-sm font-extrabold text-fh-bleu">Cercle des {n} classes</h5>
          <CercleClasses
            n={n}
            surligne={an.ra}
            titre={`Cercle des ${n} classes modulo ${n} : a est sur la classe ${an.ra}, b sur la classe ${an.rb}.`}
            marqueurs={[
              { id: "a", reste: e.posA, couleur: Palette.bleu, etiquette: "a", forme: "rond" },
              { id: "b", reste: e.posB, couleur: Palette.violet, etiquette: "b", forme: "carre" },
            ]}
          />
        </div>
      </div>
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "a et sa classe (rond)", forme: "rond" },
          { couleur: Palette.violet, libelle: "b et sa classe (carré)", forme: "carre" },
          { couleur: Palette.vert, libelle: "classe commune (losange)", forme: "losange" },
          { couleur: Palette.vert, libelle: "zone des restes [0, n−1]", forme: "carre" },
        ]}
      />
    </PanneauExperience>
  );
}
