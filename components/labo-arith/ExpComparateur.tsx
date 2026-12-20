"use client";

import { useMemo, useState } from "react";

import {
  EXEMPLES_COMP,
  NOM_METHODE,
  METHODES,
  analyse,
  borneLame,
  faitA,
  fractionBarre,
  genererDefiComp,
  iterEuclide,
  iterExhaustive,
  iterSoustractions,
  lignesVisibles,
  lireVal,
  nbEtapesCourse,
  pasCourse,
  plusRapides,
  presetComp,
  verifierDefiComp,
  type Methode,
} from "@/lib/laboArith/comparateur";
import { lireReponseEntier } from "@/lib/laboArith/multiples";
import {
  BarreOutils,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/[  ]/g, " ");

const COULEUR: Record<Methode, string> = { exhaustive: Palette.rose, soustractions: Palette.ambre, euclide: Palette.vert };
const FORME: Record<Methode, "carre" | "rond" | "losange"> = { exhaustive: "carre", soustractions: "rond", euclide: "losange" };

function defiComp(graine: number): DefiGenere {
  const d = genererDefiComp(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiComp(d, rep) };
}

function Marqueur({ forme, x, y, couleur }: { forme: "carre" | "rond" | "losange"; x: number; y: number; couleur: string }) {
  if (forme === "rond") return <circle cx={x} cy={y} r={7} fill={couleur} />;
  if (forme === "carre") return <rect x={x - 6.5} y={y - 6.5} width={13} height={13} fill={couleur} />;
  return <polygon points={`${x},${y - 8} ${x + 8},${y} ${x},${y + 8} ${x - 8},${y}`} fill={couleur} />;
}

function Course({ totaux, faits, maxTotal, log }: { totaux: number[]; faits: number[]; maxTotal: number; log: boolean }) {
  const reduit = useMouvementReduit();
  const X0 = 12;
  const L = 316;
  return (
    <svg viewBox="0 0 340 222" className="block h-auto w-full" role="img" aria-label={`Course des trois méthodes, échelle ${log ? "logarithmique" : "linéaire"} : ${METHODES.map((m, i) => `${NOM_METHODE[m]} ${fmt(faits[i])} itérations sur ${fmt(totaux[i])}`).join(" ; ")}`}>
      <rect x={0} y={0} width={340} height={222} rx={10} fill={Palette.fond} />
      {METHODES.map((m, i) => {
        const y = 14 + i * 70;
        const wTot = L * fractionBarre(totaux[i], maxTotal, log);
        const wFait = faits[i] <= 0 ? 0 : Math.min(wTot, L * fractionBarre(faits[i], maxTotal, log));
        const c = COULEUR[m];
        return (
          <g key={m}>
            <text x={X0} y={y + 12} fontSize={13} fontWeight={700} fill={c}>
              {NOM_METHODE[m]}
            </text>
            <text x={328} y={y + 12} fontSize={13} fontWeight={800} fill="#1e293b" textAnchor="end">
              {fmt(faits[i])} / {fmt(totaux[i])}
            </text>
            <rect x={X0} y={y + 22} width={L} height={16} rx={4} fill="#ffffff" stroke="#cbd5e1" />
            <rect x={X0} y={y + 22} width={Math.max(2, wTot)} height={16} rx={4} fill={c} fillOpacity={0.18} stroke={c} strokeDasharray="4 3" />
            {wFait > 0 && <rect x={X0} y={y + 22} width={Math.max(2, wFait)} height={16} rx={4} fill={c} style={reduit ? undefined : { transition: "width .35s" }} />}
            <Marqueur forme={FORME[m]} x={X0 + Math.max(2, wFait)} y={y + 30} couleur={c} />
            <text x={X0} y={y + 56} fontSize={11} fill="#475569">
              {faits[i] >= totaux[i] ? "terminé" : "en cours"} · barre pleine = itérations faites, pointillés = total
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Piste({ m, a, b, total, fait, pgcd }: { m: Methode; a: number; b: number; total: number; fait: number; pgcd: number }) {
  const v = useMemo(() => lignesVisibles(m, a, b, total, fait), [m, a, b, total, fait]);
  const fini = fait >= total;
  const vide = v.tete.length === 0 && v.queue.length === 0;
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl border-2 bg-white p-2.5" style={{ borderColor: COULEUR[m] }}>
      <h4 className="m-0 text-sm font-extrabold" style={{ color: COULEUR[m] }}>
        {NOM_METHODE[m]}
      </h4>
      <p className="m-0 text-sm font-semibold" aria-live="polite">
        Itérations : {fmt(fait)} / {fmt(total)}
        {fini && <span> · PGCD = {pgcd}</span>}
      </p>
      <ol className="m-0 flex max-h-56 list-none flex-col gap-0.5 overflow-y-auto p-0 text-xs" aria-label={`Étapes : ${NOM_METHODE[m]}`}>
        {vide && <li className="text-slate-500">{total === 0 ? "Rien à faire : a = b, le PGCD est déjà là." : "Aucune étape pour l'instant."}</li>}
        {v.tete.map((l) => (
          <li key={l.i} className="break-words rounded bg-sky-50 px-1.5 py-0.5">
            <strong>{l.i}.</strong> {l.texte}
          </li>
        ))}
        {v.tronque && fait > 5 && (
          <li className="rounded border border-dashed border-slate-400 px-1.5 py-0.5 text-center font-semibold text-slate-600">… {fmt(v.masquees)} étapes non détaillées …</li>
        )}
        {v.queue.map((l) => (
          <li key={l.i} className="break-words rounded bg-sky-50 px-1.5 py-0.5">
            <strong>{fmt(l.i)}.</strong> {l.texte}
          </li>
        ))}
      </ol>
    </div>
  );
}

const nombre = (saisie: string): { ok: true; v: number } | { ok: false; message: string } => {
  const l = lireReponseEntier(saisie);
  return l.ok ? { ok: true, v: l.valeur } : { ok: false, message: l.erreur };
};

function verifNb(bonne: number, expl: string) {
  return (saisie: string) => {
    const l = nombre(saisie);
    if (!l.ok) return { ok: false, message: l.message, saisieInvalide: true };
    return l.v === bonne ? { ok: true, message: expl } : { ok: false, message: `Ce n'est pas ${fmt(l.v)}. ${expl}` };
  };
}

export default function ExpComparateur({ exemple }: { exemple?: string }) {
  const initial = presetComp(exemple);
  const [tA, setTA] = useState(String(initial.a));
  const [tB, setTB] = useState(String(initial.b));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [log, setLog] = useState(false);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_COMP.some((e) => e.id === exemple) ? exemple : "c48-18");

  const la = lireVal(tA);
  const lb = lireVal(tB);
  const valide = la.ok && lb.ok;
  const a = la.ok ? la.valeur : 1;
  const b = lb.ok ? lb.valeur : 1;
  const an = analyse(a, b);
  const pas = pasCourse(an.maxTotal);
  const nbEt = nbEtapesCourse(an.maxTotal);
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const faits = an.pistes.map((p) => faitA(courante, pas, p.total));
  const lecture = useLecture(nbEt, courante, (m) => setEtape(m), vitesse);
  const rapides = plusRapides(an);

  const appliquer = (x: number, y: number, id: string | null) => {
    lecture.arreter();
    setTA(String(x));
    setTB(String(y));
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetComp(exempleActif) : initial;
    appliquer(p.a, p.b, exempleActif);
    setEtape(0);
  };
  const aller = (m: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, m)));
  };

  const guides: GuideDef[] = [
    {
      id: "voisins",
      titre: "Deux voisins : le piège des soustractions",
      consigne: <>Choisis l&apos;exemple (10 000 ; 9 999) et regarde la course.</>,
      essayer: () => appliquer(10000, 9999, "c10000-9999"),
      question: <>Combien de soustractions la méthode des soustractions successives effectue-t-elle ? (Saisis un nombre.)</>,
      reponse: (
        <>
          {fmt(iterSoustractions(10000, 9999))} soustractions : 10 000 − 9 999 = 1, puis on retranche 1 de 9 999 jusqu&apos;à atteindre 1. Euclide, lui, fait {iterEuclide(10000, 9999)} divisions, et la recherche exhaustive {fmt(iterExhaustive(10000, 9999))} tests.
        </>
      ),
      verifier: verifNb(iterSoustractions(10000, 9999), `Le quotient de 9 999 par 1 vaut 9 999 : ${fmt(iterSoustractions(10000, 9999))} soustractions en tout.`),
    },
    {
      id: "fibonacci",
      titre: "Le pire cas d'Euclide",
      consigne: <>Choisis (987 ; 610), deux nombres de Fibonacci consécutifs.</>,
      essayer: () => appliquer(987, 610, "c987-610"),
      question: <>Combien de divisions Euclide effectue-t-il ? (Saisis un nombre.)</>,
      reponse: (
        <>
          {iterEuclide(987, 610)} divisions, toutes de quotient 1 sauf la dernière : les restes décroissent le plus lentement possible. La borne de Lamé donne au plus {borneLame(987, 610)} divisions (5 × {String(610).length} chiffres).
        </>
      ),
      verifier: verifNb(iterEuclide(987, 610), `Avec des quotients tous égaux à 1, chaque division ne fait baisser les nombres que d'un cran de Fibonacci : ${iterEuclide(987, 610)} divisions.`),
    },
    {
      id: "exhaustive",
      titre: "Compter les tests de la recherche exhaustive",
      consigne: <>Choisis (48 ; 18) et observe la piste de la recherche exhaustive.</>,
      essayer: () => appliquer(48, 18, "c48-18"),
      question: <>Pourquoi la recherche exhaustive fait-elle {iterExhaustive(48, 18)} tests ?</>,
      reponse: (
        <>
          On teste d = 18, 17, …, jusqu&apos;à d = {analyse(48, 18).pgcd} : de 18 à {analyse(48, 18).pgcd} il y a 18 − {analyse(48, 18).pgcd} + 1 ={iterExhaustive(48, 18)} valeurs. Le compteur est min(a, b) − PGCD + 1.
        </>
      ),
    },
    {
      id: "grand",
      titre: "Un cas qui se détaille en bord",
      consigne: <>Saisis a = 1 000 000 et b = 999 999, puis avance jusqu&apos;à la fin.</>,
      essayer: () => appliquer(1000000, 999999, null),
      question: <>Les étapes sont-elles toutes affichées ? Que fait Euclide pendant ce temps ?</>,
      reponse: (
        <>
          Non : seules les 5 premières et les 5 dernières étapes des méthodes lentes sont écrites, avec « … étapes non détaillées … » entre les deux, mais les compteurs restent exacts : {fmt(iterExhaustive(1000000, 999999))} tests, {fmt(iterSoustractions(1000000, 999999))} soustractions, {iterEuclide(1000000, 999999)} divisions.
        </>
      ),
    },
  ];

  const champ = (etiquette: string, valeur: string, set: (t: string) => void, l: typeof la, couleur: string) => (
    <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: couleur }}>
      <ChampEntier
        etiquette={etiquette}
        valeur={valeur}
        onChange={(v) => {
          lecture.arreter();
          set(v);
          setEtape(null);
          setExempleActif(null);
        }}
        lecture={l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l}
      />
    </div>
  );

  return (
    <PanneauExperience
      titre="Comparateur d'algorithmes"
      observe="Trois méthodes calculent le même PGCD, mais pas avec le même nombre d'itérations. À chaque étape de la course, chaque méthode a effectué min(k, son total) itérations."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_COMP} actif={exempleActif} onChoisir={(id) => appliquer(presetComp(id).a, presetComp(id).b, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        >
          <div role="group" aria-label="Échelle des barres" className="inline-flex overflow-hidden rounded-full border border-sky-200 bg-white">
            {([false, true] as const).map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={log === v}
                onClick={() => setLog(v)}
                className={`min-h-11 px-3 text-xs font-semibold ${log === v ? "bg-fh-bleu-vif text-white" : "text-fh-bleu-vif hover:bg-sky-50"}`}
              >
                {v ? "Échelle log" : "Échelle linéaire"}
              </button>
            ))}
          </div>
        </BarreOutils>
      }
      resultats={
        <Resultats>
          {valide && (
            <>
              <p className="m-0 leading-relaxed">
                <Tex expr={`\\mathrm{PGCD}(${a}\\,;\\,${b})=${an.pgcd}`} />
                {" · "}
                {an.pistes.map((p) => `${NOM_METHODE[p.methode]} : ${fmt(p.total)}`).join(" · ")}
              </p>
              <p className="m-0 text-sm leading-relaxed">
                Le moins d&apos;itérations : <strong>{rapides.map((m) => NOM_METHODE[m]).join(" et ")}</strong>.
              </p>
              <p className="m-0 text-sm leading-relaxed">
                Borne de Lamé : Euclide effectue au plus 5 × (nombre de chiffres décimaux du plus petit nombre) divisions, soit ici au plus {borneLame(a, b)} ; il en fait {an.pistes[2].total}.
              </p>
            </>
          )}
          <p className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm leading-relaxed">
            Attention : un nombre d&apos;itérations n&apos;est <strong>pas</strong> un temps d&apos;exécution. Une itération ne coûte pas pareil d&apos;une méthode à l&apos;autre (un test, une soustraction, une division) : aucune mesure de temps n&apos;est donnée ici.
          </p>
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiComp} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        {champ(`Entier a (1 à ${fmt(1000000)})`, tA, setTA, la, Palette.bleu)}
        {champ(`Entier b (1 à ${fmt(1000000)})`, tB, setTB, lb, Palette.violet)}
      </div>
      {!valide ? (
        <Message type="erreur">
          Calcul refusé : {!la.ok ? `a : ${la.erreur}` : lb.ok ? "" : `b : ${lb.erreur}`} Choisis deux entiers de 1 à 1 000 000.
        </Message>
      ) : (
        <>
          <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
            Étape {courante} sur {nbEt - 1}
            {pas > 1 ? ` : chaque étape regroupe ${fmt(pas)} itérations` : ""}. L&apos;échelle {log ? "logarithmique" : "linéaire"} règle la longueur des barres.
          </p>
          <Course totaux={an.pistes.map((p) => p.total)} faits={faits} maxTotal={an.maxTotal} log={log} />
          <LegendePalette
            items={METHODES.map((m) => ({ couleur: COULEUR[m], libelle: NOM_METHODE[m], forme: FORME[m] }))}
          />
          <Zone titre="Les étapes de chaque méthode" ton="neutre">
            <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3">
              {an.pistes.map((p, i) => (
                <Piste key={p.methode} m={p.methode} a={a} b={b} total={p.total} fait={faits[i]} pgcd={an.pgcd} />
              ))}
            </div>
          </Zone>
        </>
      )}
    </PanneauExperience>
  );
}
