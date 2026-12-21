"use client";

import { useMemo, useState } from "react";

import type { LectureEntier } from "@/lib/arithmetique";
import { lireReponseEntier } from "@/lib/laboArith/multiples";
import {
  BORNE_MAX,
  EXEMPLES_REPART,
  LARGEUR_MAX,
  LARGEUR_MIN,
  analyserIntervalle,
  decaler,
  genererDefiRepart,
  intervalleDepuis,
  lireIntervalle,
  nSurLn,
  piDe,
  pointsEscalier,
  presetRepart,
  verifierDefiRepart,
  zoomer,
  type CaseNombre,
} from "@/lib/laboArith/nprepart";
import { lireNaturel } from "@/lib/premiers";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Zone,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiRepart(graine: number): DefiGenere {
  const d = genererDefiRepart(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiRepart(d, rep) };
}

const fr = (n: number) => n.toLocaleString("fr-FR");
const pourcent = (x: number) => `${(x * 100).toFixed(1).replace(".", ",")} %`;

const versLecture = (texte: string): LectureEntier => {
  const l = lireNaturel(texte, 1, BORNE_MAX);
  return l.ok ? { ok: true, valeur: BigInt(l.valeur) } : { ok: false, erreur: l.erreur };
};

function Glyphe({ type, couleur }: { type: CaseNombre["type"]; couleur: string }) {
  return (
    <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden="true" className="shrink-0">
      {type === "premier" && <circle cx={10} cy={10} r={7} fill={couleur} />}
      {type === "compose" && <rect x={3.5} y={3.5} width={13} height={13} rx={2} fill="none" stroke={couleur} strokeWidth={2.5} />}
      {type === "unite" && <polygon points="10,3 17,16 3,16" fill="none" stroke={couleur} strokeWidth={2.5} />}
    </svg>
  );
}

const COULEUR: Record<CaseNombre["type"], string> = { premier: Palette.bleu, compose: Palette.gris, unite: Palette.ambre };
const NOM_TYPE: Record<CaseNombre["type"], string> = { premier: "premier", compose: "composé", unite: "ni premier ni composé" };

function GraphiquePi({ n, a, b, comparer }: { n: number; a: number; b: number; comparer: boolean }) {
  const L = 360;
  const H = 230;
  const g = { x0: 44, x1: L - 12, y0: H - 32, y1: 14 };
  const { points, exacte } = useMemo(() => pointsEscalier(n), [n]);
  const piN = piDe(n);
  const ymax = Math.max(piN, comparer ? Math.ceil(nSurLn(n)) : 0, 1);
  const X = (x: number) => g.x0 + ((g.x1 - g.x0) * x) / n;
  const Y = (y: number) => g.y0 - ((g.y0 - g.y1) * y) / ymax;
  const chemin = points.map((p, i) => `${i === 0 ? "M" : "L"}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(" ");
  const ln: string[] = [];
  if (comparer) for (let i = 0; i <= 60; i++) {
    const x = 2 + ((n - 2) * i) / 60;
    ln.push(`${i === 0 ? "M" : "L"}${X(x).toFixed(1)} ${Y(nSurLn(x)).toFixed(1)}`);
  }
  const graduations = [0, 0.25, 0.5, 0.75, 1];
  const bandeG = Math.min(a, n);
  const bandeD = Math.min(b, n);
  return (
    <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`Graphique en escalier de π(x), nombre de premiers inférieurs ou égaux à x, pour x de 0 à ${n} : π(${n}) = ${piN}`} className="block h-auto w-full max-w-full">
      <rect x={0} y={0} width={L} height={H} fill={Palette.fond} rx={8} />
      {a <= n && <rect x={X(bandeG)} y={g.y1} width={Math.max(2, X(bandeD) - X(bandeG))} height={g.y0 - g.y1} fill={Palette.vert} opacity={0.18} />}
      {graduations.map((t) => (
        <g key={t}>
          <line x1={g.x0} x2={g.x1} y1={Y(ymax * t)} y2={Y(ymax * t)} stroke="#e2e8f0" />
          <text x={g.x0 - 5} y={Y(ymax * t) + 4} textAnchor="end" fontSize={10} fill="#334155">{Math.round(ymax * t)}</text>
          <text x={X(n * t)} y={g.y0 + 14} textAnchor="middle" fontSize={10} fill="#334155">{fr(Math.round(n * t))}</text>
        </g>
      ))}
      <line x1={g.x0} x2={g.x0} y1={g.y1} y2={g.y0} stroke="#334155" />
      <line x1={g.x0} x2={g.x1} y1={g.y0} y2={g.y0} stroke="#334155" />
      {comparer && <path d={ln.join(" ")} fill="none" stroke={Palette.orange} strokeWidth={2} strokeDasharray="6 4" />}
      <path d={chemin} fill="none" stroke={Palette.bleu} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={X(n)} cy={Y(piN)} r={4.5} fill={Palette.bleu} stroke="#fff" strokeWidth={1.5} />
      <text x={g.x1} y={g.y0 + 28} textAnchor="end" fontSize={10} fill="#334155">x{exacte ? "" : " (courbe échantillonnée)"}</text>
      <text x={g.x0 + 4} y={g.y1 + 2} fontSize={10} fontWeight={700} fill={Palette.bleu}>π(x)</text>
    </svg>
  );
}

function BarresEcarts({ ecarts }: { ecarts: Array<{ de: number; vers: number; ecart: number }> }) {
  const max = Math.max(...ecarts.map((e) => e.ecart), 2);
  const largeur = 26;
  const H = 110;
  const W = Math.max(ecarts.length * largeur + 10, 120);
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-lg border border-sky-100 bg-[#f8fbff]">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Diagramme des ${ecarts.length} écarts entre premiers consécutifs ; le plus grand vaut ${max}`} className="block max-w-none">
        {ecarts.map((e, i) => {
          const h = ((H - 40) * e.ecart) / max;
          const x = 6 + i * largeur;
          const jumeaux = e.ecart === 2;
          return (
            <g key={`${e.de}-${e.vers}`}>
              <title>{`${e.de} puis ${e.vers} : écart ${e.ecart}`}</title>
              <rect x={x} y={H - 22 - h} width={largeur - 6} height={h} rx={2} fill={jumeaux ? Palette.violet : Palette.bleu} opacity={jumeaux ? 1 : 0.75} />
              <text x={x + (largeur - 6) / 2} y={H - 25 - h} textAnchor="middle" fontSize={9} fontWeight={700} fill={jumeaux ? Palette.violet : "#334155"}>{e.ecart}</text>
              <text x={x + (largeur - 6) / 2} y={H - 8} textAnchor="middle" fontSize={8} fill="#475569">{e.de}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ExpNpRepart({ exemple }: { exemple?: string }) {
  const initial = presetRepart(exemple);
  const [ta, setTa] = useState(String(initial.a));
  const [tb, setTb] = useState(String(initial.b));
  const [inter, setInter] = useState({ a: initial.a, b: initial.b });
  const [n, setN] = useState(initial.n);
  const [comparer, setComparer] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_REPART.some((e) => e.id === exemple) ? exemple : null);

  const lecInter = lireIntervalle(ta, tb);
  const { a, b } = inter;
  const an = useMemo(() => analyserIntervalle(a, b), [a, b]);
  const nbEt = an.nbPremiers;
  const courante = etape === null ? -1 : Math.min(etape, nbEt - 1);
  const lecture = useLecture(nbEt, Math.max(courante, 0), (k) => setEtape(k), vitesse);
  const premierCourant = courante >= 0 ? an.premiers[courante] : null;
  const ecartCourant = courante >= 1 ? an.premiers[courante] - an.premiers[courante - 1] : null;
  const largeur = b - a + 1;
  const piN = piDe(n);

  const fixer = (na: number, nb: number, id: string | null = null) => {
    lecture.arreter();
    setTa(String(na));
    setTb(String(nb));
    setInter({ a: na, b: nb });
    setEtape(null);
    setSel(null);
    setExempleActif(id);
  };
  const saisir = (cote: "a" | "b") => (v: string) => {
    lecture.arreter();
    const ntA = cote === "a" ? v : ta;
    const ntB = cote === "b" ? v : tb;
    setTa(ntA);
    setTb(ntB);
    const l = lireIntervalle(ntA, ntB);
    if (l.ok) {
      setInter({ a: l.a, b: l.b });
      setEtape(null);
      setSel(null);
    }
    setExempleActif(null);
  };
  const appliquerExemple = (id: string) => {
    const p = presetRepart(id);
    fixer(p.a, p.b, id);
    setN(p.n);
  };
  const reinitialiser = () => {
    const p = presetRepart(exempleActif ?? exemple);
    fixer(p.a, p.b, exempleActif);
    setN(p.n);
    setComparer(false);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const bouger = (r: { a: number; b: number }) => fixer(r.a, r.b);

  const verifNombre = (attendu: number, ok: string) => (saisie: string) => {
    const l = lireReponseEntier(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: ok } : { ok: false, message: "Ce n'est pas la valeur attendue : compte à nouveau sur la droite, ou relis la liste des premiers." };
  };
  const an100 = analyserIntervalle(1, 100);
  const an300 = analyserIntervalle(99701, 100000);

  const guides: GuideDef[] = [
    {
      id: "compter",
      titre: "Compter les premiers de 1 à 100",
      consigne: <>Règle l&apos;intervalle sur [1 ; 100]. Les disques pleins sont les nombres premiers.</>,
      essayer: () => {
        fixer(1, 100);
        setN(100);
      },
      question: <>Combien de nombres premiers y a-t-il dans [1 ; 100] ? Compare avec π(100) lu sur le graphique.</>,
      reponse: <>Il y en a {an100.nbPremiers} : 2, 3, 5, 7, 11, … 97. Le graphique donne π(100) = {piDe(100)}. Le nombre 1 n&apos;est ni premier ni composé (triangle).</>,
      verifier: verifNombre(an100.nbPremiers, "Exact : 25 nombres premiers inférieurs à 100."),
    },
    {
      id: "jumeaux",
      titre: "Repérer les premiers jumeaux",
      consigne: <>Reste sur [1 ; 100]. Les couples (p ; p+2) de nombres premiers sont encadrés en violet avec la lettre J.</>,
      essayer: () => fixer(1, 100),
      question: <>Combien de couples de jumeaux vois-tu dans [1 ; 100] ?</>,
      reponse: <>{an100.jumeaux.length} couples : {an100.jumeaux.map(([p, q]) => `(${p}, ${q})`).join(", ")}. Dans le diagramme des écarts, les barres violettes de hauteur 2 les marquent. On ne sait pas démontrer ici qu&apos;il y en a une infinité.</>,
      verifier: verifNombre(an100.jumeaux.length, "Exact : 8 couples de jumeaux."),
    },
    {
      id: "ecart",
      titre: "Le plus grand écart avant 100",
      consigne: <>Toujours sur [1 ; 100], regarde le diagramme des écarts entre premiers consécutifs.</>,
      essayer: () => fixer(1, 100),
      question: <>Quel est le plus grand écart entre deux premiers consécutifs de cet intervalle ?</>,
      reponse: <>L&apos;écart maximal est {an100.plusGrandEcart?.ecart}, entre {an100.plusGrandEcart?.de} et {an100.plusGrandEcart?.vers} : les huit entiers 90 à 96 sont tous composés sauf 97 qui suit 89.</>,
      verifier: verifNombre(an100.plusGrandEcart?.ecart ?? 0, "Exact : 8, de 89 à 97."),
    },
    {
      id: "escalier",
      titre: "L'escalier π(n)",
      consigne: <>Place n = 1 000 avec le curseur du graphique (ou utilise les boutons de n) et active la comparaison avec n / ln n.</>,
      essayer: () => {
        fixer(1, 100);
        setN(1000);
        setComparer(true);
      },
      question: <>Que vaut π(1000) ? La courbe en pointillés est-elle proche de l&apos;escalier ?</>,
      reponse: <>π(1000) = {piDe(1000)}, alors que 1000 / ln 1000 ≈ {nSurLn(1000).toFixed(0)}. Les deux courbes ont la même allure : c&apos;est un ordre de grandeur, non démontré ici. Chaque marche de l&apos;escalier correspond à un nombre premier.</>,
      verifier: verifNombre(piDe(1000), "Exact : 168 nombres premiers inférieurs ou égaux à 1000."),
    },
    {
      id: "rarete",
      titre: "Les premiers sont-ils aussi nombreux plus loin ?",
      consigne: <>Règle l&apos;intervalle sur [99 701 ; 100 000] (300 entiers) et compare la proportion à celle de [1 ; 100].</>,
      essayer: () => {
        fixer(99701, 100000);
        setN(100000);
      },
      question: <>Combien de nombres premiers dans [99 701 ; 100 000] ? La proportion est-elle plus faible que dans [1 ; 100] ?</>,
      reponse: <>Il y en a {an300.nbPremiers} sur 300 entiers, soit {pourcent(an300.proportion)}, contre {pourcent(an100.proportion)} dans [1 ; 100]. Les premiers semblent se raréfier ici ; ce constat sur deux intervalles ne démontre rien en général.</>,
      verifier: verifNombre(an300.nbPremiers, `Exact : ${an300.nbPremiers} nombres premiers.`),
    },
  ];

  const detail = sel === null ? null : an.cases.find((c) => c.n === sel) ?? null;

  return (
    <PanneauExperience
      titre="Répartition des nombres premiers (approfondissement)"
      observe={`Approfondissement. Tu choisis un intervalle [a ; b] d'au plus ${LARGEUR_MAX} entiers (b ≤ ${fr(BORNE_MAX)}) et tu observes les premiers, les écarts, les jumeaux, puis la fonction π(n) en escalier. Ce sont des observations, pas des démonstrations.`}
      exemples={<ExemplesPredefinis exemples={EXEMPLES_REPART} actif={exempleActif} onChoisir={appliquerExemple} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={nbEt > 0 ? { etape: Math.max(courante, 0), nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={nbEt > 0 ? { ...lecture, basculer: () => { if (etape === null) setEtape(0); lecture.basculer(); } } : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        >
          <div role="group" aria-label="Zoom et déplacement" className="flex flex-wrap items-center gap-1.5">
            <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sky-200 bg-white px-3 text-sm font-bold text-fh-bleu-vif hover:bg-sky-50" aria-label="Déplacer vers la gauche" onClick={() => bouger(decaler(a, b, -1))}>◀</button>
            <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sky-200 bg-white px-3 text-lg font-bold text-fh-bleu-vif hover:bg-sky-50" aria-label="Zoom avant : intervalle deux fois plus étroit" onClick={() => bouger(zoomer(a, b, "plus"))}>+</button>
            <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sky-200 bg-white px-3 text-lg font-bold text-fh-bleu-vif hover:bg-sky-50" aria-label="Zoom arrière : intervalle deux fois plus large" onClick={() => bouger(zoomer(a, b, "moins"))}>−</button>
            <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sky-200 bg-white px-3 text-sm font-bold text-fh-bleu-vif hover:bg-sky-50" aria-label="Déplacer vers la droite" onClick={() => bouger(decaler(a, b, 1))}>▶</button>
          </div>
        </BarreOutils>
      }
      resultats={
        <Resultats>
          <p className="m-0 leading-relaxed">
            Dans [{fr(a)} ; {fr(b)}] ({largeur} entiers) : <strong style={{ color: Palette.bleu }}>{an.nbPremiers} premier{an.nbPremiers > 1 ? "s" : ""}</strong>, {an.nbComposes} composé{an.nbComposes > 1 ? "s" : ""}
            {a === 1 ? ", et 1 (ni premier ni composé)" : ""}. Proportion de premiers : <strong>{pourcent(an.proportion)}</strong> des entiers étudiés.
          </p>
          <p className="m-0 leading-relaxed">
            Vérification par π : π({fr(b)}) − π({fr(a - 1)}) = {piDe(b)} − {piDe(a - 1)} = {piDe(b) - piDe(a - 1)}.
          </p>
          <p className="m-0 leading-relaxed">
            Jumeaux : {an.jumeaux.length === 0 ? "aucun couple (p ; p+2) dans cet intervalle" : an.jumeaux.map(([p, q]) => `(${p} ; ${q})`).join(", ")}.{" "}
            {an.plusGrandEcart ? `Plus grand écart : ${an.plusGrandEcart.ecart} (de ${an.plusGrandEcart.de} à ${an.plusGrandEcart.vers}).` : "Moins de deux premiers : pas d'écart."}
          </p>
          {premierCourant !== null && (
            <p className="m-0 rounded-lg bg-sky-50 px-3 py-2" role="status">
              Premier n°{courante + 1} : <strong>{premierCourant}</strong>
              {ecartCourant !== null ? ` ; écart avec le précédent (${an.premiers[courante - 1]}) : ${ecartCourant}${ecartCourant === 2 ? " (jumeaux)" : ""}.` : " ; c'est le premier de l'intervalle."}
            </p>
          )}
          <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
            Graphique : π({fr(n)}) = {fr(piN)}
            {comparer ? ` ; n / ln n ≈ ${fr(Math.round(nSurLn(n)))} (ordre de grandeur, non démontré ici)` : ""}.
          </p>
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiRepart} />}
    >
      <Message type="info">
        Les observations graphiques ne sont pas des démonstrations générales : elles décrivent les nombres étudiés ici, pas tous les entiers.
      </Message>
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Borne a (≥ 1)`} valeur={ta} onChange={saisir("a")} lecture={versLecture(ta)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier etiquette={`Borne b (≤ ${fr(BORNE_MAX)})`} valeur={tb} onChange={saisir("b")} lecture={versLecture(tb)} />
        </div>
      </div>
      {!lecInter.ok && <Message type="erreur">{lecInter.erreur} L&apos;affichage garde le dernier intervalle valide [{fr(a)} ; {fr(b)}].</Message>}
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Début a (déplacement)" valeur={a} min={1} max={Math.max(1, BORNE_MAX - largeur + 1)} pas={1} decimales={0} onChange={(v) => bouger(intervalleDepuis(v, largeur))} />
        <Curseur etiquette={`Largeur (${LARGEUR_MIN} à ${LARGEUR_MAX} entiers)`} valeur={largeur} min={LARGEUR_MIN} max={LARGEUR_MAX} pas={1} decimales={0} onChange={(v) => bouger(intervalleDepuis(a, v))} />
      </div>

      <div className="min-w-0">
        <p className="m-0 mb-1 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Droite numérique de {fr(a)} à {fr(b)}</p>
        <div
          role="group"
          aria-label={`Entiers de ${a} à ${b}`}
          className="grid max-h-96 min-w-0 grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1 overflow-y-auto rounded-xl border border-sky-100 bg-[#f8fbff] p-1.5"
        >
          {an.cases.map((c) => {
            const actif = premierCourant === c.n;
            const choisi = sel === c.n;
            return (
              <button
                key={c.n}
                type="button"
                onClick={() => setSel(choisi ? null : c.n)}
                aria-pressed={choisi}
                aria-label={`${c.n} : ${NOM_TYPE[c.type]}${c.jumeau !== null ? `, jumeau avec ${c.jumeau}` : ""}`}
                className={`relative flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border-2 px-0.5 py-1 text-xs font-bold focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fh-bleu-vif ${
                  actif ? "border-fh-orange bg-orange-50" : c.jumeau !== null ? "border-violet-500 bg-violet-50" : choisi ? "border-fh-bleu-vif bg-sky-50" : "border-transparent bg-white"
                }`}
              >
                <Glyphe type={c.type} couleur={COULEUR[c.type]} />
                <span style={{ color: COULEUR[c.type] }}>{c.n}</span>
                {c.jumeau !== null && <span aria-hidden="true" className="absolute right-0.5 top-0 text-[9px] font-extrabold" style={{ color: Palette.violet }}>J</span>}
              </button>
            );
          })}
        </div>
        {detail && (
          <p className="m-0 mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm leading-relaxed" role="status">
            {detail.type === "premier" && <><strong>{detail.n}</strong> est premier : aucun entier entre 2 et {Math.max(1, Math.floor(Math.sqrt(detail.n)))} ne le divise, ses seuls diviseurs positifs sont 1 et {detail.n}.{detail.jumeau !== null ? ` Il forme avec ${detail.jumeau} un couple de premiers jumeaux.` : ""}</>}
            {detail.type === "compose" && <><strong>{detail.n}</strong> est composé : {detail.n} = {detail.plusPetitDiviseur} × {detail.n / (detail.plusPetitDiviseur ?? 1)}.</>}
            {detail.type === "unite" && <><strong>1</strong> n&apos;est ni premier (un seul diviseur positif) ni composé.</>}
          </p>
        )}
        <div className="mt-2">
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "● premier", forme: "rond" },
              { couleur: Palette.gris, libelle: "□ composé", forme: "carre" },
              { couleur: Palette.ambre, libelle: "△ 1 : ni premier ni composé", forme: "losange" },
              { couleur: Palette.violet, libelle: "J jumeaux (p ; p+2)", forme: "carre" },
              { couleur: Palette.orange, libelle: "premier courant (lecture)", forme: "rond" },
            ]}
          />
        </div>
      </div>

      <Zone titre="Écarts entre premiers consécutifs" ton="neutre">
        {an.ecarts.length === 0 ? (
          <p className="m-0 text-sm">Il faut au moins deux premiers dans l&apos;intervalle pour mesurer un écart.</p>
        ) : (
          <>
            <BarresEcarts ecarts={an.ecarts} />
            <p className="m-0 text-xs text-fh-ardoise/80">Chaque barre : écart entre un premier (écrit dessous) et le suivant. Barre violette : écart 2 (jumeaux).</p>
          </>
        )}
      </Zone>

      <Zone titre="Fonction π(n) : nombre de premiers inférieurs ou égaux à n" ton="neutre">
        <div className="flex flex-wrap items-center gap-2">
          {[100, 1000, 10000, 100000].map((v) => (
            <Bouton key={v} onClick={() => setN(v)} variante={n === v ? "plein" : "contour"}>
              n = {fr(v)}
            </Bouton>
          ))}
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-fh-ardoise">
            <input type="checkbox" checked={comparer} onChange={(e) => setComparer(e.target.checked)} className="h-5 w-5" />
            Comparer avec n / ln n
          </label>
        </div>
        <Curseur etiquette="Valeur de n" valeur={n} min={10} max={BORNE_MAX} pas={10} decimales={0} onChange={(v) => setN(Math.max(10, Math.min(BORNE_MAX, Math.round(v))))} />
        <GraphiquePi n={n} a={a} b={b} comparer={comparer} />
        <LegendePalette
          items={[
            { couleur: Palette.bleu, libelle: "trait plein : π(x), courbe en escalier", forme: "rond" },
            ...(comparer ? [{ couleur: Palette.orange, libelle: "pointillés : n / ln n (ordre de grandeur, non démontré ici)", forme: "carre" as const }] : []),
            { couleur: Palette.vert, libelle: "bande verte : intervalle [a ; b] étudié", forme: "carre" },
          ]}
        />
      </Zone>
    </PanneauExperience>
  );
}
