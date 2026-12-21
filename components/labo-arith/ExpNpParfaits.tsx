"use client";

import { useState, type ReactNode } from "react";

import {
  EXEMPLES_PARFAITS,
  EXPOSANT_MAX,
  NOM_ORDRE,
  ORDRE_MAX,
  ORDRE_MIN,
  PREMIERS_FIXES,
  PRODUIT_MAX,
  TEXTE_ZERO,
  construire,
  depuisEntier,
  estParfaite,
  etapesParfait,
  genererDefiParfait,
  grilleCarre,
  lireAutrePremier,
  multiplicateurOrdre,
  ordresParfaits,
  presetParfaits,
  racineOrdre,
  verifierDefiParfait,
} from "@/lib/laboArith/npparfaits";
import { lireNombre, texDecomp } from "@/lib/laboArith/npdiviseurs";
import {
  BarreOutils,
  Bouton,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiParfait(graine: number): DefiGenere {
  const d = genererDefiParfait(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiParfait(d, rep) };
}

const BTN_PM =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-white text-xl font-bold text-fh-bleu-vif hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif";

const COULEURS = [Palette.bleu, Palette.violet, Palette.cyan, Palette.ambre, Palette.vert];

type Verdict = "vrai" | "faux";
function CarteVerdict({ titre, statut, detail }: { titre: string; statut: Verdict; detail: ReactNode }) {
  const ok = statut === "vrai";
  return (
    <div role="group" aria-label={titre} className={`flex min-w-0 flex-col gap-1 rounded-xl border-2 px-3 py-2 ${ok ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}>
      <p className="m-0 text-sm font-bold text-fh-ardoise">{titre}</p>
      <p className="m-0 flex items-start gap-2 text-sm font-semibold leading-snug" style={{ color: ok ? Palette.vert : Palette.rose }}>
        <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: ok ? Palette.vert : Palette.rose }}>
          {ok ? "✓" : "✗"}
        </span>
        <span>{detail}</span>
      </p>
    </div>
  );
}

/** Grille de points : r × r (bleu) ; pour un non-carré, l'équerre qui complèterait le carré suivant (orange plein = points de n, creux = manquants). */
function GrillePoints({ n }: { n: number }) {
  const g = grilleCarre(n);
  if (!g) return null;
  const { r, reste, parfait } = g;
  const cote = parfait ? r : r + 1;
  const pas = Math.min(18, Math.floor(300 / cote));
  const taille = cote * pas + 4;
  const points: ReactNode[] = [];
  for (let i = 0; i < r; i++)
    for (let j = 0; j < r; j++) points.push(<circle key={`b${i}-${j}`} cx={2 + j * pas + pas / 2} cy={2 + i * pas + pas / 2} r={pas * 0.34} fill={Palette.bleu} />);
  if (!parfait) {
    const equerre: Array<[number, number]> = [];
    for (let i = 0; i < r; i++) equerre.push([i, r]);
    for (let j = 0; j <= r; j++) equerre.push([r, j]);
    equerre.forEach(([i, j], k) => {
      const plein = k < reste;
      points.push(
        <rect
          key={`e${k}`}
          x={2 + j * pas + pas * 0.18}
          y={2 + i * pas + pas * 0.18}
          width={pas * 0.64}
          height={pas * 0.64}
          rx={2}
          fill={plein ? Palette.orange : "#fff"}
          stroke={Palette.orange}
          strokeWidth={1.5}
          strokeDasharray={plein ? undefined : "2 2"}
        />,
      );
    });
  }
  return (
    <figure className="m-0 flex min-w-0 flex-col items-center gap-1">
      <svg viewBox={`0 0 ${taille} ${taille}`} role="img" aria-label={parfait ? `Grille de ${r} lignes de ${r} points : ${n} est un carré parfait` : `Grille de ${r} fois ${r} points plus ${reste} points en équerre : ${n} n'est pas un carré parfait`} className="block h-auto w-full max-w-[320px]">
        {points}
      </svg>
      <figcaption className="text-center text-xs text-fh-ardoise">
        {parfait ? `${n} = ${r} × ${r} = ${r}² : une grille carrée de ${r} lignes de ${r} points.` : `${n} = ${r}² + ${reste} : le carré ${r} × ${r} (ronds bleus) et ${reste} point${reste > 1 ? "s" : ""} en équerre (carrés orange) ; il en manque ${(r + 1) ** 2 - n} pour faire ${r + 1}² = ${(r + 1) ** 2}.`}
      </figcaption>
    </figure>
  );
}

function listeOrdres(saisie: string): number[] | null {
  const morceaux = saisie.split(/[,;\s]+|et/).filter((x) => x !== "");
  const nombres = morceaux.map((x) => Number(x));
  if (nombres.length === 0 || nombres.some((x) => !Number.isInteger(x))) return null;
  return [...new Set(nombres)].sort((a, b) => a - b);
}

export default function ExpNpParfaits({ exemple }: { exemple?: string }) {
  const initial = presetParfaits(exemple);
  const [exps, setExps] = useState<number[]>([...initial.exps]);
  const [qTexte, setQTexte] = useState("");
  const [eq, setEq] = useState(1);
  const [ordre, setOrdre] = useState(initial.ordre);
  const [multiplier, setMultiplier] = useState(initial.multiplier);
  const [zero, setZero] = useState(false);
  const [texteN, setTexteN] = useState("");
  const [erreurN, setErreurN] = useState<string | null>(null);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_PARFAITS.some((e) => e.id === exemple) ? exemple : null);

  const lq = lireAutrePremier(qTexte);
  const q = lq.ok ? lq.q : null;
  const cons = construire(exps, q, q === null ? 0 : eq);
  const valide = cons.ok;
  const base = construire(initial.exps, null, 0);
  const f = cons.ok ? cons.f : base.ok ? base.f : [];
  const n = cons.ok ? cons.n : base.ok ? base.n : 1;

  const etapes = etapesParfait(f, ordre, multiplier);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);

  const parfaitK = estParfaite(f, ordre);
  const mu = multiplicateurOrdre(f, ordre);
  const ordres = ordresParfaits(f);
  const racine = racineOrdre(f, ordre);
  const valeurGrille = multiplier && ordre === 2 ? Number(mu.produit) : n;

  const appliquer = (e: number[], o: number, mult: boolean, id: string | null) => {
    lecture.arreter();
    setExps(e);
    setQTexte("");
    setEq(1);
    setOrdre(o);
    setMultiplier(mult);
    setZero(false);
    setErreurN(null);
    setEtape(null);
    setExempleActif(id);
  };
  const appliquerExemple = (id: string) => {
    const p = presetParfaits(id);
    appliquer([...p.exps], p.ordre, p.multiplier, id);
  };
  const reinitialiser = () => {
    if (exempleActif) appliquerExemple(exempleActif);
    else appliquer([...initial.exps], initial.ordre, initial.multiplier, null);
    setTexteN("");
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const regler = (i: number, e: number) => {
    lecture.arreter();
    setExps((x) => x.map((v, j) => (j === i ? Math.max(0, Math.min(EXPOSANT_MAX, e)) : v)));
    setEtape(null);
    setExempleActif(null);
    setZero(false);
  };
  const charger = () => {
    const l = lireNombre(texteN);
    if (!l.ok) return setErreurN(l.erreur);
    if (l.valeur === 0) {
      lecture.arreter();
      setErreurN(null);
      setZero(true);
      return;
    }
    const r = depuisEntier(l.valeur);
    if (!r.ok) return setErreurN(r.erreur);
    lecture.arreter();
    setExps(r.exps);
    setQTexte(r.q === null ? "" : String(r.q));
    setEq(r.eq || 1);
    setErreurN(null);
    setZero(false);
    setEtape(null);
    setExempleActif(null);
  };

  const verifNombre = (attendu: number, bon: ReactNode): GuideDef["verifier"] => (saisie) => {
    const l = lireNombre(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: bon } : { ok: false, message: "Ce n'est pas la bonne valeur : regarde les exposants et la racine proposée." };
  };

  const guides: GuideDef[] = [
    {
      id: "carre",
      titre: "Un carré parfait : 144",
      consigne: <>Règle 144 = 2⁴ × 3² et l&apos;ordre 2. Regarde les paquets de 2 blocs.</>,
      essayer: () => appliquer([4, 2, 0, 0], 2, false, "p144"),
      question: <>Les paquets sont-ils tous complets ? Quelle est la racine carrée de 144 ?</>,
      verifier: verifNombre(12, <>Oui : 144 = 2⁴ × 3² = (2² × 3)² = 12².</>),
      reponse: <>Les exposants 4 et 2 sont pairs : deux paquets de blocs complets pour le premier 2, un pour le 3. On divise chaque exposant par 2 : 2² × 3 = 12, et 144 = 12².</>,
    },
    {
      id: "cube",
      titre: "Un cube parfait : 216",
      consigne: <>Règle 216 = 2³ × 3³ et l&apos;ordre 3.</>,
      essayer: () => appliquer([3, 3, 0, 0], 3, false, "p216"),
      question: <>Pourquoi 216 est-il un cube mais pas un carré ? Quelle est sa racine cubique ?</>,
      verifier: verifNombre(6, <>Oui : 216 = 6³.</>),
      reponse: <>Les exposants 3 et 3 sont multiples de 3 (paquets de 3 complets), mais pas pairs : ce n&apos;est pas un carré. La racine cubique est 2 × 3 = 6, et 6³ = 216.</>,
    },
    {
      id: "sixieme",
      titre: "Carré ET cube : 64",
      consigne: <>Règle 64 = 2⁶ et fais varier l&apos;ordre de 2 à 8.</>,
      essayer: () => appliquer([6, 0, 0, 0], 6, false, "p64"),
      question: <>Pour quels ordres de 2 à 8 le nombre 64 est-il une puissance parfaite ? (écris-les séparés par des virgules)</>,
      verifier: (saisie) => {
        const l = listeOrdres(saisie);
        if (!l) return { ok: false, message: "Écris des entiers séparés par des virgules, par exemple 2, 3.", saisieInvalide: true };
        const attendu = ordresParfaits([{ p: 2, e: 6 }]);
        return l.join(",") === attendu.join(",") ? { ok: true, message: <>Oui : {attendu.join(", ")}.</> } : { ok: false, message: "Il manque des ordres, ou il y en a trop : l'exposant 6 doit être multiple de l'ordre." };
      },
      reponse: <>L&apos;exposant 6 est multiple de 2, 3 et 6 : 64 = 8² = 4³ = 2⁶. Un nombre à la fois carré et cube est une puissance sixième parfaite (6 = PPCM de 2 et 3).</>,
    },
    {
      id: "mult-carre",
      titre: "Multiplier pour obtenir un carré : 72",
      consigne: <>Règle 72 = 2³ × 3² et active « multiplier pour obtenir un carré ».</>,
      essayer: () => appliquer([3, 2, 0, 0], 2, true, "p72"),
      question: <>Quel est le plus petit entier k tel que 72 × k soit un carré parfait ?</>,
      verifier: verifNombre(2, <>Oui : 72 × 2 = 144 = 12².</>),
      reponse: <>Seul l&apos;exposant 3 de 2 est impair : on lui ajoute 1, donc k = 2. Le 3² est déjà complet. 72 × 2 = 144 = 12².</>,
    },
    {
      id: "mult-cube",
      titre: "Multiplier pour obtenir un cube : 1800",
      consigne: <>Règle 1800 = 2³ × 3² × 5², ordre 3, mode « multiplier ».</>,
      essayer: () => appliquer([3, 2, 2, 0], 3, true, "p1800"),
      question: <>Quels exposants faut-il compléter ? Quel est le plus petit k pour obtenir un cube ?</>,
      verifier: verifNombre(15, <>Oui : 3 × 5 = 15 et 1800 × 15 = 27 000 = 30³.</>),
      reponse: <>2³ est déjà un cube ; 3² a besoin d&apos;un facteur 3 pour atteindre 3³ ; 5² a besoin d&apos;un facteur 5 pour atteindre 5³. k = 3 × 5 = 15 et 1800 × 15 = 27 000 = 30³. (Pour un carré, il suffirait de k = 2.)</>,
    },
    {
      id: "zero",
      titre: "Le cas de 0",
      consigne: <>Clique sur « Essayer » pour afficher l&apos;étude du cas de 0.</>,
      essayer: () => {
        lecture.arreter();
        setZero(true);
      },
      question: <>0 est-il un carré parfait ? Peut-on appliquer la méthode des exposants ? Pourquoi ?</>,
      reponse: <>0 = 0² = 0³ est un carré et un cube parfaits, mais il n&apos;a pas de décomposition en facteurs premiers (tout premier divise 0) : la méthode des exposants ne s&apos;applique pas à lui.</>,
    },
  ];

  const ligne = (i: number, p: number, libre: boolean) => (
    <div key={p} className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border border-sky-100 bg-sky-50/50 px-2 py-1">
      <span className="w-20 shrink-0 text-sm font-bold text-fh-bleu">
        <Tex expr={`${p}^{${libre ? eq : exps[i]}}`} />
      </span>
      <button type="button" className={BTN_PM} aria-label={`Diminuer l'exposant de ${p}`} disabled={(libre ? eq : exps[i]) <= 0} onClick={() => (libre ? setEq(eq - 1) : regler(i, exps[i] - 1))}>
        −
      </button>
      <input
        type="range"
        min={0}
        max={EXPOSANT_MAX}
        step={1}
        value={libre ? eq : exps[i]}
        aria-label={`Exposant de ${p}, entre 0 et ${EXPOSANT_MAX}`}
        onChange={(ev) => (libre ? setEq(Number(ev.target.value)) : regler(i, Number(ev.target.value)))}
        className="h-11 min-w-[5rem] flex-1 accent-[#1f2ca2]"
      />
      <button type="button" className={BTN_PM} aria-label={`Augmenter l'exposant de ${p}`} disabled={(libre ? eq : exps[i]) >= EXPOSANT_MAX} onClick={() => (libre ? setEq(eq + 1) : regler(i, exps[i] + 1))}>
        +
      </button>
      <span className="w-6 text-center text-base font-extrabold" style={{ color: Palette.orange }}>
        {libre ? eq : exps[i]}
      </span>
    </div>
  );

  const etapeCourante = etapes[courante];

  return (
    <PanneauExperience
      titre="Carrés, cubes et puissances parfaites"
      observe="Tu modifies les exposants de la décomposition en facteurs premiers. Un entier est un carré parfait si tous les exposants sont pairs, un cube parfait si tous sont multiples de 3, et plus généralement une puissance k-ième si tous sont multiples de k. Tu cherches aussi le plus petit multiplicateur qui complète les exposants."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_PARFAITS} actif={exempleActif} onChoisir={appliquerExemple} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={valide && !zero ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={valide && !zero ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        zero ? (
          <Resultats titre="Résultat : le cas de 0">
            {TEXTE_ZERO.map((t) => (
              <p key={t} className="m-0 leading-relaxed">
                {t}
              </p>
            ))}
          </Resultats>
        ) : valide ? (
          <>
            <Resultats>
              <p className="m-0 leading-relaxed">
                <Tex expr={`n=${texDecomp(f)}=${n.toLocaleString("fr-FR").replace(/\s/g, "\\,")}`} /> :{" "}
                {ordres.length === 0 ? "ni carré, ni cube, ni puissance parfaite d'ordre 2 à 8." : `puissance parfaite d'ordre ${ordres.join(", ")}.`}
              </p>
              {!multiplier ? (
                <p className="m-0 leading-relaxed">
                  Ordre {ordre} : {parfaitK ? <strong style={{ color: Palette.vert }}>{n} est {NOM_ORDRE[ordre]}, racine {String(racine)}</strong> : <strong style={{ color: Palette.rose }}>{n} n&apos;est pas {NOM_ORDRE[ordre]}</strong>}.
                </p>
              ) : (
                <p className="m-0 leading-relaxed">
                  Plus petit multiplicateur pour {NOM_ORDRE[ordre]} : <strong style={{ color: Palette.orange }}>k = {String(mu.k)}</strong>
                  {mu.ajouts.length > 0 && <> = {mu.ajouts.map((x) => `${x.p}^${x.ajout}`).join(" × ")}</>} ; n × k = {mu.produit.toLocaleString("fr-FR")}
                  {mu.racine !== null ? ` = ${String(mu.racine)}^${ordre}` : ""}.
                </p>
              )}
              <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
                <strong>Complément non exigible.</strong> Ces exemples illustrent le critère des exposants (n = a^k si et seulement si chaque exposant est multiple de k) ; ils ne remplacent pas sa démonstration, qui repose sur l&apos;unicité de la décomposition en facteurs premiers.
              </p>
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.texte }))} courante={courante} onChoisir={aller} titre="Raisonnement premier par premier" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiParfait} />}
    >
      <div role="group" aria-label="Exposants des nombres premiers" className="flex min-w-0 flex-col gap-2">
        <p className="m-0 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">
          Exposants (0 à {EXPOSANT_MAX} par premier, produit ≤ {PRODUIT_MAX.toLocaleString("fr-FR")})
        </p>
        {PREMIERS_FIXES.map((p, i) => ligne(i, p, false))}
        <div className="flex min-w-0 flex-wrap items-end gap-2">
          <div className="flex min-w-[9rem] flex-1 flex-col gap-1">
            <label htmlFor="np-parf-q" className="text-xs font-semibold text-fh-ardoise/80">
              Autre nombre premier (facultatif)
            </label>
            <input
              id="np-parf-q"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              value={qTexte}
              onChange={(e) => {
                lecture.arreter();
                setQTexte(e.target.value);
                setEtape(null);
                setExempleActif(null);
                setZero(false);
              }}
              aria-invalid={!lq.ok}
              className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${lq.ok ? "border-fh-sable" : "border-red-400"}`}
            />
            {!lq.ok && <span className="text-xs text-red-700">{lq.erreur}</span>}
          </div>
        </div>
        {q !== null && ligne(4, q, true)}
        {!cons.ok && <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{cons.erreur}</p>}
      </div>

      <div className="flex min-w-0 flex-wrap items-end gap-2">
        <div className="flex min-w-[9rem] flex-1 flex-col gap-1">
          <label htmlFor="np-parf-n" className="text-xs font-semibold text-fh-ardoise/80">
            Ou étudier un entier N donné (0 à {PRODUIT_MAX.toLocaleString("fr-FR")})
          </label>
          <input
            id="np-parf-n"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            value={texteN}
            onChange={(e) => setTexteN(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") charger();
            }}
            aria-invalid={erreurN !== null}
            className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${erreurN ? "border-red-400" : "border-fh-sable"}`}
          />
          {erreurN && <span className="text-xs text-red-700">{erreurN}</span>}
        </div>
        <Bouton onClick={charger}>Charger N</Bouton>
        <Bouton onClick={() => setZero((z) => !z)} variante={zero ? "plein" : "contour"}>
          {zero ? "Revenir aux exposants" : "Cas de 0"}
        </Bouton>
      </div>

      <div className="flex min-w-0 flex-col gap-2" role="group" aria-label="Choix de l'ordre et du mode">
        <div role="radiogroup" aria-label="Ordre k de la puissance parfaite" className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Ordre k</span>
          {Array.from({ length: ORDRE_MAX - ORDRE_MIN + 1 }, (_, i) => ORDRE_MIN + i).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={ordre === k}
              onClick={() => {
                lecture.arreter();
                setOrdre(k);
                setEtape(null);
                setExempleActif(null);
              }}
              className={`min-h-11 min-w-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${ordre === k ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
            >
              {k}
              <span className="sr-only">{k === 2 ? " (carré)" : k === 3 ? " (cube)" : ""}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Mode">
          <Bouton
            onClick={() => {
              lecture.arreter();
              setMultiplier(false);
              setEtape(null);
              setExempleActif(null);
            }}
            variante={!multiplier ? "plein" : "contour"}
          >
            Tester si n est une puissance parfaite
          </Bouton>
          <Bouton
            onClick={() => {
              lecture.arreter();
              setMultiplier(true);
              setEtape(null);
              setExempleActif(null);
            }}
            variante={multiplier ? "plein" : "contour"}
          >
            Multiplier pour obtenir {ordre === 2 ? "un carré" : ordre === 3 ? "un cube" : `une puissance ${ordre}-ième`}
          </Bouton>
        </div>
      </div>

      {zero ? (
        <Zone titre="Le cas de 0" ton="explication">
          <div className="flex min-w-0 flex-col gap-2 text-sm leading-relaxed text-fh-ardoise">
            {TEXTE_ZERO.map((t) => (
              <p key={t} className="m-0">
                {t}
              </p>
            ))}
            <Tex expr="0=0^2=0^3" bloc />
          </div>
        </Zone>
      ) : (
        valide && (
          <>
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Verdicts">
              <CarteVerdict titre="Carré parfait ?" statut={estParfaite(f, 2) ? "vrai" : "faux"} detail={estParfaite(f, 2) ? `Oui : exposants tous pairs, n = ${String(racineOrdre(f, 2))}²` : "Non : un exposant au moins est impair"} />
              <CarteVerdict titre="Cube parfait ?" statut={estParfaite(f, 3) ? "vrai" : "faux"} detail={estParfaite(f, 3) ? `Oui : exposants multiples de 3, n = ${String(racineOrdre(f, 3))}³` : "Non : un exposant au moins n'est pas multiple de 3"} />
              <CarteVerdict titre={`Puissance d'ordre ${ordre} ?`} statut={parfaitK ? "vrai" : "faux"} detail={parfaitK ? `Oui : exposants multiples de ${ordre}, n = ${String(racine)}^${ordre}` : `Non : un exposant au moins n'est pas multiple de ${ordre}`} />
            </div>

            <div className="w-0 min-w-full rounded-xl border border-sky-100 bg-[#f8fbff] p-2">
              <p className="m-0 pb-1 text-xs text-fh-ardoise/80">
                Chaque bloc est un facteur premier ; les blocs sont groupés par paquets de {ordre}. Un paquet incomplet (✗) empêche d&apos;avoir une puissance {ordre}-ième
                {multiplier ? " ; les blocs orange à contour pointillé sont à ajouter" : ""}.
              </p>
              {f.length === 0 && <p className="m-0 text-sm text-fh-ardoise">Tous les exposants valent 0 : n = 1 = 1^{ordre}, une puissance parfaite pour tout ordre.</p>}
              <div className="flex min-w-0 flex-col gap-1.5" role="list" aria-label="Facteurs premiers et exposants">
                {f.map(({ p, e }, i) => {
                  const ajout = (ordre - (e % ordre)) % ordre;
                  const paquets = Math.ceil((e + (multiplier ? ajout : 0)) / ordre);
                  const actif = i <= etapeCourante.indice;
                  const couleur = COULEURS[i % COULEURS.length];
                  return (
                    <div key={p} role="listitem" aria-current={i === etapeCourante.indice ? "step" : undefined} className={`flex min-w-0 flex-wrap items-center gap-2 rounded-lg px-1 py-1 transition-opacity ${actif ? "" : "opacity-40"} ${i === etapeCourante.indice ? "bg-white ring-2 ring-fh-orange" : ""}`}>
                      <span className="w-16 shrink-0 text-sm font-bold" style={{ color: couleur }}>
                        <Tex expr={`${p}^{${e}}`} />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                        {Array.from({ length: paquets }, (_, k) => {
                          const complet = (k + 1) * ordre <= e;
                          return (
                            <span key={k} className={`inline-flex items-center gap-0.5 rounded-md border px-1 py-0.5 ${complet ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"}`} aria-label={complet ? `Paquet ${k + 1} complet` : `Paquet ${k + 1} incomplet`}>
                              {Array.from({ length: ordre }, (_, j) => {
                                const rang = k * ordre + j;
                                const present = rang < e;
                                return present ? (
                                  <span key={j} aria-hidden="true" className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] text-[11px] font-bold text-white" style={{ background: couleur }}>
                                    {p}
                                  </span>
                                ) : multiplier ? (
                                  <span key={j} aria-hidden="true" className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] border-2 border-dashed text-[11px] font-bold" style={{ borderColor: Palette.orange, color: Palette.orange }}>
                                    +{p}
                                  </span>
                                ) : (
                                  <span key={j} aria-hidden="true" className="inline-flex h-6 w-6 rounded-[3px] border border-dashed border-slate-300" />
                                );
                              })}
                              <span className="ml-0.5 text-xs font-bold" style={{ color: complet ? Palette.vert : Palette.rose }}>
                                {complet ? "✓" : "✗"}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                      <span className="text-xs font-semibold text-fh-ardoise">
                        {e} = {Math.floor(e / ordre)}×{ordre}
                        {e % ordre !== 0 ? ` + ${e % ordre}` : ""}
                        {multiplier && ajout > 0 ? ` → +${ajout}` : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {valeurGrille >= 1 && valeurGrille <= 400 ? (
              <GrillePoints n={valeurGrille} />
            ) : (
              <p className="m-0 text-xs text-fh-ardoise/70">Grille de points tracée seulement pour {multiplier && ordre === 2 ? "n × k" : "n"} ≤ 400 (ici {valeurGrille.toLocaleString("fr-FR")}).</p>
            )}
            <LegendePalette
              items={[
                ...f.map(({ p }, i) => ({ couleur: COULEURS[i % COULEURS.length], libelle: `bloc du premier ${p}`, forme: "carre" as const })),
                { couleur: Palette.vert, libelle: "✓ paquet complet", forme: "rond" },
                { couleur: Palette.rose, libelle: "✗ paquet incomplet", forme: "rond" },
                { couleur: Palette.orange, libelle: "+p : bloc à ajouter (pointillé)", forme: "losange" },
                { couleur: Palette.bleu, libelle: "points du carré r × r (ronds)", forme: "rond" },
              ]}
            />
          </>
        )
      )}
    </PanneauExperience>
  );
}
