"use client";

import { useId, useState, type ReactNode } from "react";
import { IconRefresh } from "@tabler/icons-react";

import {
  alignes,
  angleEnSommet,
  angleOriente,
  anglesTriangle,
  argument,
  cercleCirconscrit,
  confondus,
  cx,
  distance,
  div,
  enDegres,
  estImaginairePur,
  kCocyclicite,
  modC,
  natureQuatrePoints,
  natureTriangle,
  orthogonaux,
  presqueEgal,
  quotientAlignement,
  sub,
  type Cx,
} from "@/lib/complexes";
import { brut } from "@/lib/complexesAffichage";
import { lireComplexe, lireReel, reponseEgale, texAngle, texComplexe, texDegres, texNombre, texReel } from "@/lib/complexesTex";
import { Arc, Bouton, COULEURS, Conclusion, DefiBloc, Fleche, Intro, Message, Pastille, PlanSvg, QuestionChoix, QuestionTexte, Tex, Valeur, Zone, type Outils, type PointPlan } from "./ui";

type Mode = "distances" | "angles" | "alignement" | "orthogonalite" | "triangle" | "cocyclicite";

const MODES: Array<{ id: Mode; libelle: string }> = [
  { id: "distances", libelle: "Distances et vecteurs" },
  { id: "angles", libelle: "Quotients et angles" },
  { id: "alignement", libelle: "Alignement" },
  { id: "orthogonalite", libelle: "Orthogonalité" },
  { id: "triangle", libelle: "Triangle remarquable" },
  { id: "cocyclicite", libelle: "Cocyclicité" },
];

const LIM = 6;
const BORNES = { xmin: -LIM, xmax: LIM, ymin: -LIM, ymax: LIM };

interface Config {
  mode: Mode;
  A: Cx;
  B: Cx;
  C: Cx;
  D: Cx;
}

/** Configuration d'ouverture sans exemple. */
const CONFIG_DEFAUT: Config = { mode: "distances", A: cx(-2, -1), B: cx(3, 1), C: cx(1, 3), D: cx(-1, 3) };

const PRESETS: Array<{ id: string; libelle: string; A: Cx; B: Cx; C: Cx }> = [
  { id: "iso", libelle: "Isocèle", A: cx(-2, -1), B: cx(2, -1), C: cx(0, 3) },
  { id: "rect", libelle: "Rectangle", A: cx(-2, -1), B: cx(2, -1), C: cx(-2, 2) },
  { id: "equi", libelle: "Équilatéral", A: cx(-2, -1), B: cx(2, -1), C: cx(0, -1 + 2 * Math.sqrt(3)) },
  { id: "isorect", libelle: "Rectangle isocèle", A: cx(-2, -1), B: cx(2, -1), C: cx(-2, 3) },
];

/** Quatre points sur le cercle de centre O et de rayon 5 (coordonnées entières : tests exacts). */
const SUR_CERCLE = { A: cx(3, 4), B: cx(-4, 3), C: cx(-3, -4), D: cx(4, -3) };

/** Exemples prédéfinis (identifiants de EXEMPLES_COMPLEXES.geometrie dans lib/laboComplexes.ts). */
const CONFIGS: Record<string, Config> = {
  distances: { mode: "distances", A: cx(-3, -2), B: cx(2, 2), C: cx(-1, 4), D: cx(-1, 3) },
  angles: { mode: "angles", A: cx(-2, -1), B: cx(3, -1), C: cx(1, 3), D: cx(-1, 3) },
  alignement: { mode: "alignement", A: cx(-2, -1), B: cx(0, 1), C: cx(2, 3), D: cx(-1, 3) },
  orthogonalite: { mode: "orthogonalite", A: PRESETS[1].A, B: PRESETS[1].B, C: PRESETS[1].C, D: cx(-1, 3) },
  "triangle-equilateral": { mode: "triangle", A: PRESETS[2].A, B: PRESETS[2].B, C: PRESETS[2].C, D: cx(-1, 3) },
  "triangle-rectangle-isocele": { mode: "triangle", A: PRESETS[3].A, B: PRESETS[3].B, C: PRESETS[3].C, D: cx(-1, 3) },
  cocyclicite: { mode: "cocyclicite", ...SUR_CERCLE },
};

const par = (z: Cx) => `(${texComplexe(z)})`;
const aff = (nom: string, z: Cx) => `z_${nom} = ${texComplexe(z)}`;
const sep = (x: number) => texNombre(x);
const deg1 = (rad: number) => `${brut(enDegres(rad), 1)}°`;

function oui(b: boolean | null): string {
  return b === null ? "indéfini" : b ? "oui" : "non";
}

const INSTANCES: Array<{ A: Cx; B: Cx; C: Cx; D: Cx }> = [
  { A: cx(0, 0), B: cx(4, 0), C: cx(0, 3), D: cx(4, 3) },
  { A: cx(1, 1), B: cx(2, 3), C: cx(4, 7), D: cx(0, 0) },
  { A: cx(-1, 0), B: cx(1, 0), C: cx(0, 1), D: cx(0, -1) },
];

// --- Saisie précise d'un nombre (partie réelle ou imaginaire d'une affixe) -------------------------------------------

const fmt = (v: number) => String(Number(v.toFixed(3))).replace(".", ",");
const FORME_NOMBRE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;

/**
 * Champ numérique : virgule ou point décimal acceptés, valeur bornée au repère. Une saisie vide ou illisible n'est jamais
 * appliquée : à la sortie du champ l'ancienne valeur est conservée et un message l'explique.
 */
function ChampNombre({ nom, partie, valeur, onValider }: { nom: string; partie: "réelle" | "imaginaire"; valeur: number; onValider: (v: number) => void }) {
  const id = useId();
  const [tampon, setTampon] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const affiche = tampon ?? fmt(valeur);
  const invalide = tampon !== null && tampon.trim() !== "" && !FORME_NOMBRE.test(tampon.trim());
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-semibold text-fh-ardoise/80">
        <span aria-hidden="true">{partie === "réelle" ? "Re" : "Im"}</span>
        <span className="sr-only">
          Point {nom}, partie {partie}
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={affiche}
          aria-invalid={invalide}
          onFocus={() => setNote(null)}
          onChange={(e) => {
            const t = e.target.value;
            setTampon(t);
            setNote(null);
            const s = t.trim();
            if (!FORME_NOMBRE.test(s)) return;
            const v = Number(s.replace(",", "."));
            if (!Number.isFinite(v)) return;
            const borne = Math.min(LIM, Math.max(-LIM, v));
            if (borne !== v) setNote(`Ramené à ${fmt(borne)} : le repère va de −${LIM} à ${LIM}.`);
            onValider(Number(borne.toFixed(6)));
          }}
          onBlur={() => {
            const s = (tampon ?? "").trim();
            if (tampon !== null && !FORME_NOMBRE.test(s)) setNote(`Valeur non valide : « ${tampon} ». L'ancienne valeur est conservée.`);
            setTampon(null);
          }}
          className={`min-h-11 w-[4.5rem] rounded-lg border bg-white px-2 text-center text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20 ${invalide ? "border-red-400" : "border-fh-sable"}`}
        />
      </label>
      {note && (
        <span role="status" className="text-xs text-orange-700">
          {note}
        </span>
      )}
    </div>
  );
}

function SaisiePoint({ nom, z, couleur, onChange }: { nom: string; z: Cx; couleur: string; onChange: (z: Cx) => void }) {
  return (
    <div role="group" aria-label={`Affixe du point ${nom}`} className="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1 rounded-lg border border-fh-sable bg-white px-3 py-2">
      <span className="mt-2.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: couleur }} aria-hidden="true">
        {nom}
      </span>
      <ChampNombre nom={nom} partie="réelle" valeur={z.re} onValider={(v) => onChange(cx(v, z.im))} />
      <ChampNombre nom={nom} partie="imaginaire" valeur={z.im} onValider={(v) => onChange(cx(z.re, v))} />
    </div>
  );
}

// --- Éléments de dessin ----------------------------------------------------------------------------------------------

/** Étiquette de segment, décalée perpendiculairement du côté opposé au centre `ref` pour ne pas chevaucher la figure. */
function EtiqSegment({ o, P, R, texte, couleur, autour: centre }: { o: Outils; P: Cx; R: Cx; texte: string; couleur: string; autour?: Cx }) {
  const x1 = o.X(P.re);
  const y1 = o.Y(P.im);
  const x2 = o.X(R.re);
  const y2 = o.Y(R.im);
  const L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 18) return null;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  let nx = -(y2 - y1) / L;
  let ny = (x2 - x1) / L;
  if (centre) {
    const gx = o.X(centre.re);
    const gy = o.Y(centre.im);
    if ((mx + nx - gx) ** 2 + (my + ny - gy) ** 2 < (mx - nx - gx) ** 2 + (my - ny - gy) ** 2) {
      nx = -nx;
      ny = -ny;
    }
  }
  return (
    <text x={mx + nx * 16} y={my + ny * 16 + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">
      {texte}
    </text>
  );
}

/** Texte posé au point `z` du repère, avec contour blanc (lisible sur la grille). */
function Texte({ o, z, dx = 0, dy = 0, ancre = "middle", children, couleur }: { o: Outils; z: Cx; dx?: number; dy?: number; ancre?: "start" | "middle" | "end"; children: ReactNode; couleur: string }) {
  return (
    <text x={o.X(z.re) + dx} y={o.Y(z.im) + dy} textAnchor={ancre} fontSize={13} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">
      {children}
    </text>
  );
}

/** Marque d'angle droit en V entre les directions vers P et vers Q (petit carré). */
function MarqueDroit({ o, V, P, Q, couleur }: { o: Outils; V: Cx; P: Cx; Q: Cx; couleur: string }) {
  const u = sub(P, V);
  const v = sub(Q, V);
  const lu = modC(u);
  const lv = modC(v);
  if (lu === 0 || lv === 0) return null;
  const e = 0.6;
  const p1 = cx(V.re + (u.re / lu) * e, V.im + (u.im / lu) * e);
  const p3 = cx(V.re + (v.re / lv) * e, V.im + (v.im / lv) * e);
  const p2 = cx(p1.re + (v.re / lv) * e, p1.im + (v.im / lv) * e);
  return <polyline points={`${o.P(p1)} ${o.P(p2)} ${o.P(p3)}`} fill="none" stroke={couleur} strokeWidth={2.5} />;
}

/** Arc de l'angle (VP ; VQ) en V, orienté, avec son étiquette au milieu. null si un vecteur est nul. */
function ArcAngle({ o, V, P, Q, rayon, couleur, etiquette }: { o: Outils; V: Cx; P: Cx; Q: Cx; rayon: number; couleur: string; etiquette?: string }) {
  const th = angleOriente(sub(P, V), sub(Q, V));
  const a1 = argument(sub(P, V));
  if (th === null || a1 === null) return null;
  const milieu = a1 + th / 2;
  return (
    <g>
      <Arc o={o} centre={V} rayon={rayon} a1={a1} a2={a1 + th} couleur={couleur} epaisseur={3} />
      {etiquette && <Texte o={o} z={cx(V.re + (rayon + 0.55) * Math.cos(milieu), V.im + (rayon + 0.55) * Math.sin(milieu))} dy={4} couleur={couleur}>{etiquette}</Texte>}
    </g>
  );
}

export default function SimGeometrie({ exemple }: { exemple?: string } = {}) {
  const init = (exemple !== undefined ? CONFIGS[exemple] : undefined) ?? CONFIG_DEFAUT;
  const [mode, setMode] = useState<Mode>(init.mode);
  const [A, setA] = useState<Cx>(init.A);
  const [B, setB] = useState<Cx>(init.B);
  const [C, setC] = useState<Cx>(init.C);
  const [D, setD] = useState<Cx>(init.D);

  const AB = distance(A, B);
  const AC = distance(A, C);
  const BC = distance(B, C);

  const points: PointPlan[] = [
    { id: "A", z: A, couleur: COULEURS.z, etiquette: "A", deplacable: true },
    { id: "B", z: B, couleur: COULEURS.w, etiquette: "B", deplacable: true },
    { id: "C", z: C, couleur: COULEURS.resultat, etiquette: "C", deplacable: true },
  ];
  if (mode === "cocyclicite") points.push({ id: "D", z: D, couleur: COULEURS.conjugue, etiquette: "D", deplacable: true });

  function deplacer(id: string, p: Cx) {
    if (id === "A") setA(p);
    else if (id === "B") setB(p);
    else if (id === "C") setC(p);
    else if (id === "D") setD(p);
  }
  function reinit() {
    setMode(init.mode);
    setA(init.A);
    setB(init.B);
    setC(init.C);
    setD(init.D);
  }
  function poserQuatre(a: Cx, b: Cx, c: Cx, d: Cx) {
    setA(a);
    setB(b);
    setC(c);
    setD(d);
  }

  const Z = confondus(C, A) || confondus(C, B) ? null : div(sub(C, B), sub(C, A));
  const angleC = angleEnSommet(A, B, C);
  const Q = quotientAlignement(A, B, C);
  const al = alignes(A, B, C);
  const orth = orthogonaux(A, B, C);
  const nat = natureTriangle(A, B, C);
  const angles = anglesTriangle(A, B, C);
  const cercle = cercleCirconscrit(A, B, C);
  const quatre = natureQuatrePoints(A, B, C, D);
  const K = kCocyclicite(A, B, C, D);
  const angleD = angleEnSommet(A, B, D);
  const centroide = cx((A.re + B.re + C.re) / 3, (A.im + B.im + C.im) / 3);

  // Vecteur AB
  const u = sub(B, A);
  const vecteurNul = confondus(A, B);
  const thetaAB = vecteurNul ? null : argument(u);

  const explication: ReactNode = (() => {
    if (mode === "distances") {
      const d = (nom: string, P: Cx, R: Cx) => {
        const v = sub(R, P);
        return `${nom} = |z_${nom[1]} - z_${nom[0]}| = |${texComplexe(v)}| = \\sqrt{${texReel(v.re)}^2 + ${texReel(v.im)}^2} = ${texNombre(distance(P, R))}`;
      };
      return (
        <>
          <p>
            Le vecteur <Tex expr="\overrightarrow{AB}" /> a pour affixe <Tex expr="z_{\overrightarrow{AB}} = z_B - z_A" />, et la distance AB est le <strong>module de cette affixe</strong> : <Tex expr="AB = |z_B - z_A|" />.
          </p>
          <Tex bloc expr={`z_{\\overrightarrow{AB}} = ${par(B)} - ${par(A)} = ${texComplexe(u)}`} />
          <Tex bloc expr={d("AB", A, B)} />
          {vecteurNul ? (
            <Message type="info">A et B sont confondus : le vecteur AB est nul (affixe 0, AB = 0). Il n&apos;a aucune direction, donc pas d&apos;angle orienté.</Message>
          ) : (
            <>
              <p>
                Les projections sur les axes forment un triangle rectangle de côtés <Tex expr={`|\\mathrm{Re}| = ${texNombre(Math.abs(u.re))}`} /> et <Tex expr={`|\\mathrm{Im}| = ${texNombre(Math.abs(u.im))}`} /> : c&apos;est le théorème de Pythagore qui donne la longueur AB ci-dessus.
              </p>
              <Tex bloc expr={`\\theta = \\left(\\overrightarrow{u}\\,;\\overrightarrow{AB}\\right) = \\arg(z_B - z_A) = ${texAngle(thetaAB as number)} \\approx ${texNombre(thetaAB as number)}\\text{ rad} = ${texDegres(thetaAB as number)}`} />
            </>
          )}
          <p className="text-xs text-fh-ardoise/70">Les deux autres longueurs, avec la même formule :</p>
          <Tex bloc expr={d("AC", A, C)} />
          <Tex bloc expr={d("BC", B, C)} />
        </>
      );
    }
    if (mode === "angles") {
      if (Z === null) return <Message type="erreur">Quotient impossible : C est confondu avec A ou avec B, donc un des vecteurs CA ou CB est nul et l&apos;angle en C n&apos;existe pas.</Message>;
      return (
        <>
          <p>
            Posons <Tex expr="Z = \dfrac{z_C - z_B}{z_C - z_A}" />. Alors <Tex expr="|Z| = \dfrac{BC}{AC}" /> et <Tex expr="\arg Z = (\overrightarrow{CA}\,;\overrightarrow{CB}) \pmod{2\pi}" /> (angle orienté de CA vers CB, mis en évidence en C).
          </p>
          <Tex bloc expr={`Z = \\dfrac{${par(sub(C, B))}}{${par(sub(C, A))}} = ${texComplexe(Z)}`} />
          <Tex bloc expr={`|Z| = \\dfrac{BC}{AC} = \\dfrac{${sep(BC)}}{${sep(AC)}} = ${sep(modC(Z))}`} />
          <Tex bloc expr={`\\arg Z = (\\overrightarrow{CA}\\,;\\overrightarrow{CB}) = ${texAngle(argument(Z) as number)} \\approx ${texNombre(argument(Z) as number)}\\text{ rad} = ${texDegres(argument(Z) as number)}`} />
          <p className="text-xs text-fh-ardoise/70">Un angle orienté est positif si l&apos;on tourne dans le sens direct (anti-horaire) de CA vers CB.</p>
        </>
      );
    }
    if (mode === "alignement") {
      if (Q === null) return <Message type="erreur">Quotient impossible : A et B sont confondus (zB − zA = 0).</Message>;
      return (
        <>
          <p>
            Trois points distincts A, B, C sont alignés si et seulement si <Tex expr="Q = \dfrac{z_C - z_A}{z_B - z_A}" /> est un <strong>nombre réel</strong> (les vecteurs AB et AC sont colinéaires).
          </p>
          <Tex bloc expr={`Q = \\dfrac{${par(sub(C, A))}}{${par(sub(B, A))}} = ${texComplexe(Q)}`} />
          <Message type={al ? "ok" : "info"}>{al ? "Q est réel (partie imaginaire nulle à la tolérance numérique 10⁻⁹ près) : A, B, C sont alignés." : "Q n'est pas réel : A, B, C ne sont pas alignés."}</Message>
        </>
      );
    }
    if (mode === "orthogonalite") {
      if (Q === null) return <Message type="erreur">Quotient impossible : A et B sont confondus (zB − zA = 0).</Message>;
      if (confondus(A, C)) return <Message type="erreur">A et C sont confondus : le vecteur AC est nul, la question n&apos;a pas de sens.</Message>;
      return (
        <>
          <p>
            Pour A, B, C distincts, <Tex expr="AB \perp AC" /> si et seulement si <Tex expr="Q = \dfrac{z_C - z_A}{z_B - z_A}" /> est un <strong>imaginaire pur non nul</strong> (argument ±π/2).
          </p>
          <Tex bloc expr={`Q = ${texComplexe(Q)}`} />
          <Message type={orth ? "ok" : "info"}>{orth && estImaginairePur(Q) ? "Q est imaginaire pur non nul : AB ⟂ AC (angle droit en A)." : "Q n'est pas un imaginaire pur : l'angle en A n'est pas droit."}</Message>
        </>
      );
    }
    if (mode === "triangle") {
      const cote = (a: number) => texNombre(a);
      return (
        <>
          <p>Les critères sont des égalités de longueurs, vérifiées à la <strong>tolérance relative 10⁻⁹</strong> (jamais sur des valeurs arrondies à l&apos;écran) :</p>
          <ul className="list-disc pl-5">
            <li>
              isocèle : deux côtés égaux (<Tex expr={`AB = ${cote(AB)},\\ AC = ${cote(AC)},\\ BC = ${cote(BC)}`} />) ;
            </li>
            <li>
              rectangle : réciproque de Pythagore (<Tex expr={`AB^2 + AC^2 = ${cote(AB * AB + AC * AC)}`} /> à comparer à <Tex expr={`BC^2 = ${cote(BC * BC)}`} />, et les deux autres cas) ;
            </li>
            <li>équilatéral : les trois côtés sont égaux.</li>
          </ul>
          <p>
            Avec les nombres complexes, posons <Tex expr="Z = \dfrac{z_C - z_B}{z_C - z_A}" /> :
          </p>
          {Z === null ? (
            <Message type="erreur">C est confondu avec A ou B : Z n&apos;existe pas.</Message>
          ) : (
            <>
              <Tex bloc expr={`Z = ${texComplexe(Z)}\\qquad |Z| = ${sep(modC(Z))}`} />
              <ul className="list-disc pl-5">
                <li>
                  <Tex expr="(AC)\perp(BC) \iff Z \text{ est un imaginaire pur non nul}" /> : ici {estImaginairePur(Z) ? <strong>oui</strong> : <strong>non</strong>}, donc l&apos;angle en C {estImaginairePur(Z) ? "est droit" : "n'est pas droit"}.
                </li>
                <li>
                  <Tex expr="AC = BC \iff |Z| = 1" /> : ici {presqueEgal(modC(Z), 1) ? <strong>oui</strong> : <strong>non</strong>}, donc le triangle {presqueEgal(modC(Z), 1) ? "est isocèle en C" : "n'est pas isocèle en C"}.
                </li>
              </ul>
            </>
          )}
        </>
      );
    }
    // cocyclicité
    return (
      <>
        <p>
          Pour quatre points <strong>deux à deux distincts</strong>, posons <Tex expr="K = \dfrac{(z_C - z_B)(z_D - z_A)}{(z_C - z_A)(z_D - z_B)}" />. Alors <strong>K est réel si et seulement si A, B, C, D sont cocycliques ou alignés</strong>. Il faut donc toujours regarder si les points sont alignés avant de conclure à la cocyclicité.
        </p>
        {quatre.type === "confondus" && (
          <Message type="erreur">Deux des quatre points sont confondus : le critère ne s&apos;applique pas (il demande des points deux à deux distincts). On ne conclut pas : écarte les points.</Message>
        )}
        {quatre.type !== "confondus" && K !== null && <Tex bloc expr={`K = ${texComplexe(K)}`} />}
        {quatre.type === "alignes" && (
          <Message type="info">
            Les quatre points sont <strong>alignés</strong> : K est réel, mais ils ne sont <strong>pas cocycliques</strong> (aucun cercle ne passe par trois points alignés).
          </Message>
        )}
        {quatre.type === "cocycliques" && (
          <>
            <Message type="ok">
              A, B, C ne sont pas alignés et K est réel : D est sur le cercle ABC, les quatre points sont <strong>cocycliques</strong>.
            </Message>
            <p className="text-xs text-fh-ardoise/70">
              Centre Ω ≈ ({sep(quatre.cercle.centre.re)} ; {sep(quatre.cercle.centre.im)}), rayon R ≈ {sep(quatre.cercle.rayon)}.
            </p>
          </>
        )}
        {quatre.type === "ni-cocycliques-ni-alignes" && (
          <Message type="info">
            {quatre.cercle === null
              ? "A, B, C sont alignés : aucun cercle ne passe par eux, donc les quatre points ne sont pas cocycliques ; D n'est pas sur leur droite, donc ils ne sont pas alignés non plus."
              : "K n'est pas réel : D n'est pas sur le cercle circonscrit à ABC, et les quatre points ne sont pas alignés. Ils ne sont ni cocycliques ni alignés."}
          </Message>
        )}
        {angleC !== null && angleD !== null && quatre.type !== "confondus" && (
          <p className="text-xs text-fh-ardoise/80">
            Angles orientés : <Tex expr={`(\\overrightarrow{CA}\\,;\\overrightarrow{CB}) = ${texDegres(angleC)}`} /> et <Tex expr={`(\\overrightarrow{DA}\\,;\\overrightarrow{DB}) = ${texDegres(angleD)}`} />. On a <Tex expr="\arg K = (\overrightarrow{CA}\,;\overrightarrow{CB}) - (\overrightarrow{DA}\,;\overrightarrow{DB})" /> : K est réel exactement quand ces deux angles sont égaux à π près.
          </p>
        )}
      </>
    );
  })();

  // Propriétés compatibles du triangle, affichées simultanément.
  const proprietes: string[] = (() => {
    if (!nat.valide) return ["dégénéré : ABC n'est pas un triangle (points confondus ou alignés)"];
    const p: string[] = [];
    if (nat.equilateral) p.push("équilatéral");
    else if (nat.isocele) p.push(`isocèle en ${nat.sommetsIsocele.join(", ")}`);
    if (nat.rectangle) p.push(`rectangle en ${nat.sommetRectangle}`);
    if (nat.rectangle && nat.isocele && !nat.equilateral && nat.sommetRectangle && nat.sommetsIsocele.includes(nat.sommetRectangle)) p.push(`rectangle isocèle en ${nat.sommetRectangle}`);
    return p.length > 0 ? p : ["quelconque"];
  })();

  const libelleQuatre =
    quatre.type === "confondus"
      ? "configuration comportant des points confondus"
      : quatre.type === "alignes"
        ? "quatre points alignés"
        : quatre.type === "cocycliques"
          ? "quatre points cocycliques"
          : "ni cocycliques ni alignés";

  return (
    <div className="flex flex-col gap-4">
      <Intro couleur="border-rose-500 bg-rose-50">
        Les nombres complexes traduisent la géométrie : distances, vecteurs, angles, alignement, perpendicularité, cocyclicité. Déplace les points A, B, C (et D) avec la souris, le doigt ou les flèches du clavier (pas de 0,5), ou tape leurs affixes pour des valeurs plus précises.
      </Intro>

      <Zone titre="1 · Découvrir">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Mode">
          {MODES.map((m) => (
            <Pastille key={m.id} actif={mode === m.id} onClick={() => setMode(m.id)}>
              {m.libelle}
            </Pastille>
          ))}
        </div>
        <div className="grid min-w-0 gap-4">
          <PlanSvg
            bornes={BORNES}
            points={points}
            aimant={0.5}
            etiquette="Plan de la géométrie complexe : A, B, C et D sont déplaçables"
            onDeplacer={deplacer}
            dessous={(o) => (
              <g>
                {mode === "alignement" && !confondus(A, B) && (
                  <line
                    x1={o.X(A.re - (B.re - A.re) * 20)}
                    y1={o.Y(A.im - (B.im - A.im) * 20)}
                    x2={o.X(A.re + (B.re - A.re) * 20)}
                    y2={o.Y(A.im + (B.im - A.im) * 20)}
                    stroke={al ? COULEURS.conjugue : COULEURS.gris}
                    strokeDasharray="6 4"
                    strokeWidth={1.6}
                  />
                )}
                {(mode === "distances" || mode === "angles" || mode === "triangle" || mode === "orthogonalite") && (
                  <polygon points={`${o.P(A)} ${o.P(B)} ${o.P(C)}`} fill={nat.valide ? COULEURS.z : "none"} fillOpacity={0.06} stroke={COULEURS.gris} strokeWidth={mode === "distances" ? 1.2 : 1.8} strokeOpacity={mode === "distances" ? 0.6 : 1} />
                )}
                {(mode === "alignement" || mode === "orthogonalite") && (
                  <>
                    <line x1={o.X(A.re)} y1={o.Y(A.im)} x2={o.X(B.re)} y2={o.Y(B.im)} stroke={COULEURS.gris} strokeWidth={1.8} />
                    <line x1={o.X(A.re)} y1={o.Y(A.im)} x2={o.X(C.re)} y2={o.Y(C.im)} stroke={COULEURS.gris} strokeWidth={1.8} />
                  </>
                )}

                {mode === "distances" && (
                  <>
                    {!vecteurNul && (
                      <>
                        {/* projections : triangle rectangle de côtés |Re| et |Im| */}
                        {u.re !== 0 && <line x1={o.X(A.re)} y1={o.Y(A.im)} x2={o.X(B.re)} y2={o.Y(A.im)} stroke={COULEURS.z} strokeWidth={1.8} strokeDasharray="5 4" />}
                        {u.im !== 0 && <line x1={o.X(B.re)} y1={o.Y(A.im)} x2={o.X(B.re)} y2={o.Y(B.im)} stroke={COULEURS.conjugue} strokeWidth={1.8} strokeDasharray="5 4" />}
                        {u.re !== 0 && u.im !== 0 && <MarqueDroit o={o} V={cx(B.re, A.im)} P={A} Q={B} couleur={COULEURS.gris} />}
                        {u.re !== 0 && (
                          <Texte o={o} z={cx((A.re + B.re) / 2, A.im)} dy={u.im >= 0 ? 17 : -9} couleur={COULEURS.z}>
                            Δx = {brut(u.re, 2)}
                          </Texte>
                        )}
                        {u.im !== 0 && (
                          <Texte o={o} z={cx(B.re, (A.im + B.im) / 2)} dx={u.re >= 0 ? 8 : -8} dy={4} ancre={u.re >= 0 ? "start" : "end"} couleur={COULEURS.conjugue}>
                            Δy = {brut(u.im, 2)}
                          </Texte>
                        )}
                        {/* angle orienté du vecteur AB avec l'axe réel */}
                        <line x1={o.X(A.re)} y1={o.Y(A.im)} x2={o.X(A.re + 1.6)} y2={o.Y(A.im)} stroke={COULEURS.gris} strokeWidth={1.2} strokeDasharray="2 3" />
                        {thetaAB !== null && (
                          <>
                            <Arc o={o} centre={A} rayon={Math.min(0.9, AB * 0.4)} a1={0} a2={thetaAB} couleur={COULEURS.w} epaisseur={3} />
                            <Texte o={o} z={cx(A.re + (Math.min(0.9, AB * 0.4) + 0.5) * Math.cos(thetaAB / 2), A.im + (Math.min(0.9, AB * 0.4) + 0.5) * Math.sin(thetaAB / 2))} dy={4} couleur={COULEURS.w}>
                              θ
                            </Texte>
                          </>
                        )}
                        <Fleche o={o} de={A} vers={B} couleur={COULEURS.resultat} epaisseur={3.2} />
                      </>
                    )}
                    <EtiqSegment o={o} P={A} R={B} texte={`AB = ${brut(AB, 2)}`} couleur={COULEURS.resultat} autour={centroide} />
                    <EtiqSegment o={o} P={A} R={C} texte={`AC = ${brut(AC, 2)}`} couleur={COULEURS.gris} autour={centroide} />
                    <EtiqSegment o={o} P={B} R={C} texte={`BC = ${brut(BC, 2)}`} couleur={COULEURS.gris} autour={centroide} />
                  </>
                )}

                {mode === "angles" && angleC !== null && !confondus(C, A) && (
                  <Arc o={o} centre={C} rayon={0.9} a1={argument(sub(A, C)) as number} a2={(argument(sub(A, C)) as number) + angleC} couleur={COULEURS.resultat} epaisseur={3.5} />
                )}

                {mode === "orthogonalite" && orth && !confondus(A, B) && !confondus(A, C) && <MarqueDroit o={o} V={A} P={B} Q={C} couleur={COULEURS.conjugue} />}

                {mode === "triangle" && (
                  <>
                    <EtiqSegment o={o} P={A} R={B} texte={`AB = ${brut(AB, 2)}`} couleur={COULEURS.resultat} autour={centroide} />
                    <EtiqSegment o={o} P={A} R={C} texte={`AC = ${brut(AC, 2)}`} couleur={COULEURS.resultat} autour={centroide} />
                    <EtiqSegment o={o} P={B} R={C} texte={`BC = ${brut(BC, 2)}`} couleur={COULEURS.resultat} autour={centroide} />
                    {nat.valide && angles && (
                      <>
                        {([
                          ["A", A, B, C, angles.A],
                          ["B", B, A, C, angles.B],
                          ["C", C, A, B, angles.C],
                        ] as Array<[string, Cx, Cx, Cx, number]>).map(([nom, V, P, R, ang]) =>
                          nat.sommetRectangle === nom ? (
                            <MarqueDroit key={nom} o={o} V={V} P={P} Q={R} couleur={COULEURS.conjugue} />
                          ) : (
                            <ArcAngle key={nom} o={o} V={V} P={P} Q={R} rayon={Math.min(0.8, 0.35 * Math.min(distance(V, P), distance(V, R)))} couleur={COULEURS.conjugue} etiquette={deg1(ang)} />
                          )
                        )}
                      </>
                    )}
                  </>
                )}

                {mode === "cocyclicite" && (
                  <>
                    {cercle && (
                      <>
                        <circle cx={o.X(cercle.centre.re)} cy={o.Y(cercle.centre.im)} r={cercle.rayon * o.u} fill={quatre.type === "cocycliques" ? COULEURS.conjugue : "none"} fillOpacity={0.06} stroke={quatre.type === "cocycliques" ? COULEURS.conjugue : COULEURS.gris} strokeWidth={2} />
                        <circle cx={o.X(cercle.centre.re)} cy={o.Y(cercle.centre.im)} r={3} fill={COULEURS.gris} />
                        <Texte o={o} z={cercle.centre} dx={7} dy={15} ancre="start" couleur={COULEURS.gris}>
                          Ω
                        </Texte>
                      </>
                    )}
                    {/* segments et arcs des angles orientés (CA ; CB) et (DA ; DB) */}
                    {!confondus(C, A) && !confondus(C, B) && (
                      <>
                        <line x1={o.X(C.re)} y1={o.Y(C.im)} x2={o.X(A.re)} y2={o.Y(A.im)} stroke={COULEURS.resultat} strokeWidth={1.6} strokeOpacity={0.8} />
                        <line x1={o.X(C.re)} y1={o.Y(C.im)} x2={o.X(B.re)} y2={o.Y(B.im)} stroke={COULEURS.resultat} strokeWidth={1.6} strokeOpacity={0.8} />
                        <ArcAngle o={o} V={C} P={A} Q={B} rayon={0.9} couleur={COULEURS.resultat} etiquette="γ" />
                      </>
                    )}
                    {!confondus(D, A) && !confondus(D, B) && (
                      <>
                        <line x1={o.X(D.re)} y1={o.Y(D.im)} x2={o.X(A.re)} y2={o.Y(A.im)} stroke={COULEURS.conjugue} strokeWidth={1.6} strokeOpacity={0.8} />
                        <line x1={o.X(D.re)} y1={o.Y(D.im)} x2={o.X(B.re)} y2={o.Y(B.im)} stroke={COULEURS.conjugue} strokeWidth={1.6} strokeOpacity={0.8} />
                        <ArcAngle o={o} V={D} P={A} Q={B} rayon={0.9} couleur={COULEURS.conjugue} etiquette="δ" />
                      </>
                    )}
                  </>
                )}
              </g>
            )}
          />

          <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:items-start sm:[&>p]:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Affixes (tape une valeur précise, de −{LIM} à {LIM})</p>
            <SaisiePoint nom="A" z={A} couleur={COULEURS.z} onChange={setA} />
            <SaisiePoint nom="B" z={B} couleur={COULEURS.w} onChange={setB} />
            <SaisiePoint nom="C" z={C} couleur={COULEURS.resultat} onChange={setC} />
            {mode === "cocyclicite" && <SaisiePoint nom="D" z={D} couleur={COULEURS.conjugue} onChange={setD} />}

            <div className="flex min-w-0 flex-col gap-2 sm:col-span-2" aria-live="polite">
              <Valeur etiquette="Affixes">
                <Tex expr={`${aff("A", A)}\\ ;\\ ${aff("B", B)}\\ ;\\ ${aff("C", C)}${mode === "cocyclicite" ? `\\ ;\\ ${aff("D", D)}` : ""}`} />
              </Valeur>
              {mode === "distances" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Valeur etiquette="Affixe du vecteur AB">
                    <Tex expr={`z_{\\overrightarrow{AB}} = z_B - z_A = ${texComplexe(u)}`} />
                  </Valeur>
                  <Valeur etiquette="Coordonnées de AB">
                    <Tex expr={`\\overrightarrow{AB}\\,(${texNombre(u.re)}\\,;\\,${texNombre(u.im)})`} />
                  </Valeur>
                  <Valeur etiquette="Distance AB">
                    <Tex expr={`AB = |z_B - z_A| = ${sep(AB)}`} />
                  </Valeur>
                  <Valeur etiquette="Angle orienté de AB avec l'axe réel">
                    {thetaAB === null ? <span className="text-orange-700">indéfini (A et B sont confondus)</span> : <Tex expr={`\\theta = ${texAngle(thetaAB)}\\ (\\approx ${texNombre(thetaAB)}\\text{ rad} = ${texDegres(thetaAB)})`} />}
                  </Valeur>
                </div>
              )}
              <Valeur etiquette="Longueurs">
                <Tex expr={`AB = ${sep(AB)}\\ ;\\ AC = ${sep(AC)}\\ ;\\ BC = ${sep(BC)}`} />
              </Valeur>
              {mode === "triangle" && (
                <>
                  <Valeur etiquette="Angles du triangle">
                    {nat.valide && angles ? (
                      <span>
                        Â = {deg1(angles.A)} · B̂ = {deg1(angles.B)} · Ĉ = {deg1(angles.C)} (somme 180°)
                      </span>
                    ) : (
                      "non définis : ABC n'est pas un triangle"
                    )}
                  </Valeur>
                  <Valeur etiquette="Nature de ABC (propriétés compatibles)">
                    <ul className="flex flex-wrap gap-1.5">
                      {proprietes.map((p) => (
                        <li key={p} className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs text-rose-800">
                          {p}
                        </li>
                      ))}
                    </ul>
                  </Valeur>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Triangles prédéfinis">
                    {PRESETS.map((p) => (
                      <Pastille key={p.id} onClick={() => { setA(p.A); setB(p.B); setC(p.C); }}>
                        {p.libelle}
                      </Pastille>
                    ))}
                  </div>
                </>
              )}
              {mode === "alignement" && <Valeur etiquette="Alignés ?">{oui(al)}</Valeur>}
              {mode === "orthogonalite" && <Valeur etiquette="AB ⟂ AC ?">{oui(orth)}</Valeur>}
              {mode === "cocyclicite" && (
                <>
                  <Valeur etiquette="Nature des quatre points">{libelleQuatre}</Valeur>
                  <Valeur etiquette="Angles orientés (en degrés)">
                    {angleC !== null && angleD !== null ? (
                      <span>
                        γ = (CA ; CB) = {deg1(angleC)} · δ = (DA ; DB) = {deg1(angleD)}
                      </span>
                    ) : (
                      "indéfinis (un point est confondu avec A ou B)"
                    )}
                  </Valeur>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Configurations de quatre points">
                    <Pastille actif={quatre.type === "cocycliques"} onClick={() => poserQuatre(SUR_CERCLE.A, SUR_CERCLE.B, SUR_CERCLE.C, SUR_CERCLE.D)}>
                      Quatre points cocycliques
                    </Pastille>
                    <Pastille actif={quatre.type === "alignes"} onClick={() => poserQuatre(cx(-4, -3), cx(-2, -1), cx(0, 1), cx(3, 4))}>
                      Quatre points alignés
                    </Pastille>
                    <Pastille actif={quatre.type === "ni-cocycliques-ni-alignes"} onClick={() => poserQuatre(SUR_CERCLE.A, SUR_CERCLE.B, SUR_CERCLE.C, cx(2, -4))}>
                      Ni cocycliques ni alignés
                    </Pastille>
                    <Pastille actif={quatre.type === "confondus"} onClick={() => poserQuatre(SUR_CERCLE.A, SUR_CERCLE.B, SUR_CERCLE.C, SUR_CERCLE.A)}>
                      Points confondus
                    </Pastille>
                  </div>
                  {cercle && (
                    <Bouton
                      onClick={() => {
                        const t = Math.atan2(A.im - cercle.centre.im, A.re - cercle.centre.re) + Math.PI * 0.75;
                        setD(cx(Number(Math.min(LIM, Math.max(-LIM, cercle.centre.re + cercle.rayon * Math.cos(t))).toFixed(6)), Number(Math.min(LIM, Math.max(-LIM, cercle.centre.im + cercle.rayon * Math.sin(t))).toFixed(6))));
                      }}
                    >
                      Placer D sur le cercle
                    </Bouton>
                  )}
                </>
              )}
              <Bouton onClick={reinit}>
                <IconRefresh size={18} aria-hidden="true" />
                Réinitialiser
              </Bouton>
            </div>
          </div>
        </div>
      </Zone>

      <Zone titre="2 · Comprendre" ton="explication">
        <div className="flex flex-col gap-2 text-sm leading-relaxed text-fh-ardoise" aria-live="polite">
          {explication}
        </div>
      </Zone>

      <Zone titre="3 · Vérifier">
        <DefiBloc
          nombre={INSTANCES.length}
          rendu={(i) => {
            const it = INSTANCES[i];
            const nt = natureTriangle(it.A, it.B, it.C);
            const q = quotientAlignement(it.A, it.B, it.C) as Cx;
            const zz = div(sub(it.C, it.B), sub(it.C, it.A)) as Cx;
            const alig = alignes(it.A, it.B, it.C);
            const sur = natureQuatrePoints(it.A, it.B, it.C, it.D);
            const ouiNon = (bonne: boolean, pourquoi: ReactNode) => ({
              options: [
                { id: "oui", libelle: "Oui" },
                { id: "non", libelle: "Non" },
              ],
              bonne: bonne ? "oui" : "non",
              explications: { oui: pourquoi, non: pourquoi } as Record<string, ReactNode>,
            });
            const enonceDonnees = (
              <Message type="info">
                <Tex expr={`${aff("A", it.A)}\\ ;\\ ${aff("B", it.B)}\\ ;\\ ${aff("C", it.C)}${i >= 1 ? `\\ ;\\ ${aff("D", it.D)}` : ""}`} />
              </Message>
            );
            if (i === 0) {
              const c1 = ouiNon(nt.rectangle, <>Compare <Tex expr={`AB^2 + AC^2 = ${sep(distance(it.A, it.B) ** 2 + distance(it.A, it.C) ** 2)}`} /> et <Tex expr={`BC^2 = ${sep(distance(it.B, it.C) ** 2)}`} /> : réciproque de Pythagore.</>);
              const c2 = ouiNon(alig === true, <>Q = (zC − zA)/(zB − zA) = <Tex expr={texComplexe(q)} /> n&apos;est pas réel : les points ne sont pas alignés.</>);
              return (
                <>
                  {enonceDonnees}
                  <QuestionTexte
                    numero={1}
                    enonce={<>Calcule la longueur <Tex expr="BC = |z_C - z_B|" />.</>}
                    placeholder="ex. 5 ou √13"
                    verifier={(t) => {
                      const l = lireReel(t);
                      if (!l.ok) return { ok: false, message: l.erreur };
                      return reponseEgale(l.valeur, distance(it.B, it.C)) ? { ok: true, message: <>Exact : BC = {sep(distance(it.B, it.C))}.</> } : { ok: false, message: <>Calcule <Tex expr="|z_C - z_B|" /> = module de la différence.</> };
                    }}
                    indices={[<>zC − zB = <Tex expr={texComplexe(sub(it.C, it.B))} />.</>]}
                    correction={<Tex bloc expr={`BC = |${texComplexe(sub(it.C, it.B))}| = \\sqrt{${texReel(sub(it.C, it.B).re)}^2 + ${texReel(sub(it.C, it.B).im)}^2} = ${sep(distance(it.B, it.C))}`} />}
                  />
                  <QuestionChoix numero={2} enonce={<>Le triangle ABC est-il rectangle ?</>} {...c1} indices={[<>Utilise la réciproque du théorème de Pythagore, ou le quotient Q.</>]} correction={<>Oui : <Tex expr={`AB^2 + AC^2 = BC^2`} /> ({sep(distance(it.A, it.B) ** 2)} + {sep(distance(it.A, it.C) ** 2)} = {sep(distance(it.B, it.C) ** 2)}) : angle droit en A.</>} />
                  <QuestionChoix numero={3} enonce={<>Les points A, B, C sont-ils alignés ?</>} {...c2} indices={[<>Calcule Q = (zC − zA)/(zB − zA) et regarde s&apos;il est réel.</>]} correction={<>Q = <Tex expr={texComplexe(q)} /> n&apos;est pas réel : non alignés.</>} />
                </>
              );
            }
            if (i === 1) {
              const c = ouiNon(alig === true, <>Q = <Tex expr={texComplexe(q)} /> est réel : les vecteurs AB et AC sont colinéaires, les points sont alignés.</>);
              const classes = [
                { id: "coc", libelle: "Cocycliques" },
                { id: "ali", libelle: "Alignés" },
                { id: "ni", libelle: "Ni l'un ni l'autre" },
              ];
              const bonneClasse = sur.type === "cocycliques" ? "coc" : sur.type === "alignes" ? "ali" : "ni";
              const pourquoiClasse = (
                <>
                  A, B, C sont alignés (Q est réel), donc aucun cercle ne passe par eux : les quatre points ne peuvent pas être cocycliques. Et D(0 ; 0) n&apos;est pas sur la droite (AB) : ils ne sont pas non plus alignés.
                </>
              );
              return (
                <>
                  {enonceDonnees}
                  <QuestionTexte
                    numero={1}
                    enonce={<>Calcule <Tex expr="Q = \dfrac{z_C - z_A}{z_B - z_A}" />.</>}
                    placeholder="ex. 3 ou 1 + 2i"
                    verifier={(t) => {
                      const l = lireComplexe(t);
                      if (!l.ok) return { ok: false, message: l.erreur };
                      return reponseEgale(l.valeur.re, q.re) && reponseEgale(l.valeur.im, q.im) ? { ok: true, message: <>Exact : <Tex expr={`Q = ${texComplexe(q)}`} />.</> } : { ok: false, message: <>Divise (zC − zA) par (zB − zA) en multipliant par le conjugué.</> };
                    }}
                    indices={[<>zC − zA = <Tex expr={texComplexe(sub(it.C, it.A))} /> et zB − zA = <Tex expr={texComplexe(sub(it.B, it.A))} />.</>]}
                    correction={<Tex bloc expr={`Q = \\dfrac{${texComplexe(sub(it.C, it.A))}}{${texComplexe(sub(it.B, it.A))}} = ${texComplexe(q)}`} />}
                  />
                  <QuestionChoix numero={2} enonce={<>A, B, C sont-ils alignés ?</>} {...c} indices={[<>Q réel ⇔ points alignés.</>]} correction={<>Q = {texNombre(q.re).replace("{,}", ",")} est réel : alignés.</>} />
                  <QuestionTexte
                    numero={3}
                    enonce={<>Quelle est la longueur AB ?</>}
                    placeholder="ex. √5 ou 2,236"
                    verifier={(t) => {
                      const l = lireReel(t);
                      if (!l.ok) return { ok: false, message: l.erreur };
                      return reponseEgale(l.valeur, distance(it.A, it.B)) ? { ok: true, message: <>Exact : AB = {sep(distance(it.A, it.B))}.</> } : { ok: false, message: <>AB = |zB − zA|.</> };
                    }}
                    indices={[<>zB − zA = <Tex expr={texComplexe(sub(it.B, it.A))} />.</>]}
                    correction={<Tex bloc expr={`AB = |${texComplexe(sub(it.B, it.A))}| = ${texReel(distance(it.A, it.B))}`} />}
                  />
                  <QuestionTexte
                    numero={4}
                    enonce={
                      <>
                        Quelle est l&apos;affixe du vecteur <Tex expr="\overrightarrow{AB}" /> ?
                      </>
                    }
                    placeholder="ex. 3 - i"
                    verifier={(t) => {
                      const l = lireComplexe(t);
                      if (!l.ok) return { ok: false, message: l.erreur };
                      const att = sub(it.B, it.A);
                      return reponseEgale(l.valeur.re, att.re) && reponseEgale(l.valeur.im, att.im)
                        ? { ok: true, message: <>Exact : <Tex expr={`z_{\\overrightarrow{AB}} = ${texComplexe(att)}`} />.</> }
                        : { ok: false, message: <>L&apos;affixe de <Tex expr="\overrightarrow{AB}" /> est <Tex expr="z_B - z_A" /> (arrivée moins départ), pas l&apos;inverse.</> };
                    }}
                    indices={[<>Affixe d&apos;un vecteur = affixe de l&apos;extrémité moins affixe de l&apos;origine.</>]}
                    correction={<Tex bloc expr={`z_{\\overrightarrow{AB}} = z_B - z_A = ${par(it.B)} - ${par(it.A)} = ${texComplexe(sub(it.B, it.A))}`} />}
                  />
                  <QuestionChoix
                    numero={5}
                    enonce={<>Les quatre points A, B, C, D sont-ils cocycliques, alignés, ou ni l&apos;un ni l&apos;autre ?</>}
                    options={classes}
                    bonne={bonneClasse}
                    explications={{ coc: pourquoiClasse, ali: pourquoiClasse, ni: pourquoiClasse }}
                    indices={[<>Regarde d&apos;abord si A, B, C sont alignés : alors il n&apos;y a pas de cercle ABC.</>, <>Si A, B, C sont alignés, D est-il aussi sur cette droite ?</>]}
                    correction={<>{pourquoiClasse} Réponse : ni cocycliques ni alignés.</>}
                  />
                </>
              );
            }
            const K2 = kCocyclicite(it.A, it.B, it.C, it.D) as Cx;
            const c3 = ouiNon(sur.type === "cocycliques", <>Les points A, B, C sont sur le cercle de centre O et de rayon 1, et D(0 ; −1) aussi : K est réel et A, B, C ne sont pas alignés, donc D est sur le cercle.</>);
            return (
              <>
                {enonceDonnees}
                <QuestionTexte
                  numero={1}
                  enonce={<>Calcule <Tex expr="Z = \dfrac{z_C - z_B}{z_C - z_A}" />.</>}
                  placeholder="ex. i ou 1 + i"
                  verifier={(t) => {
                    const l = lireComplexe(t);
                    if (!l.ok) return { ok: false, message: l.erreur };
                    return reponseEgale(l.valeur.re, zz.re) && reponseEgale(l.valeur.im, zz.im) ? { ok: true, message: <>Exact : <Tex expr={`Z = ${texComplexe(zz)}`} />.</> } : { ok: false, message: <>Calcule zC − zB et zC − zA, puis divise.</> };
                  }}
                  indices={[<>zC − zB = <Tex expr={texComplexe(sub(it.C, it.B))} />, zC − zA = <Tex expr={texComplexe(sub(it.C, it.A))} />.</>]}
                  correction={<Tex bloc expr={`Z = \\dfrac{${texComplexe(sub(it.C, it.B))}}{${texComplexe(sub(it.C, it.A))}} = ${texComplexe(zz)}`} />}
                />
                <QuestionChoix
                  numero={2}
                  enonce={<>Le triangle ABC est-il rectangle ?</>}
                  {...ouiNon(nt.rectangle, <>Z = <Tex expr={texComplexe(zz)} /> est imaginaire pur, de module {sep(modC(zz))} : l&apos;angle (CA ; CB) vaut {texDegres(argument(zz) as number).replace("^\\circ", "°")} et CA = CB.</>)}
                  indices={[<>Si Z est imaginaire pur, l&apos;angle en C est droit.</>]}
                  correction={<>Oui : rectangle (et isocèle) en C, car <Tex expr={`|Z| = 1`} /> et <Tex expr={`\\arg Z = \\dfrac{\\pi}{2}`} />.</>}
                />
                <QuestionChoix numero={3} enonce={<>Le point D est-il sur le cercle circonscrit à ABC ?</>} {...c3} indices={[<>Cherche le centre et le rayon du cercle passant par A, B, C : ici, tous les trois sont à distance 1 de O.</>]} correction={<>Oui : OD = 1 = R.</>} />
                <QuestionTexte
                  numero={4}
                  enonce={<>Calcule <Tex expr="K = \dfrac{(z_C - z_B)(z_D - z_A)}{(z_C - z_A)(z_D - z_B)}" />. Que peux-tu en conclure ?</>}
                  placeholder="ex. -1 ou 2i"
                  verifier={(t) => {
                    const l = lireComplexe(t);
                    if (!l.ok) return { ok: false, message: l.erreur };
                    return reponseEgale(l.valeur.re, K2.re) && reponseEgale(l.valeur.im, K2.im)
                      ? { ok: true, message: <>Exact : <Tex expr={`K = ${texComplexe(K2)}`} /> est réel. Comme A, B, C ne sont pas alignés, A, B, C, D sont cocycliques.</> }
                      : { ok: false, message: <>Calcule séparément le numérateur et le dénominateur, puis divise.</> };
                  }}
                  indices={[
                    <>
                      <Tex expr={`z_C - z_B = ${texComplexe(sub(it.C, it.B))}`} /> et <Tex expr={`z_D - z_A = ${texComplexe(sub(it.D, it.A))}`} />.
                    </>,
                    <>
                      <Tex expr={`z_C - z_A = ${texComplexe(sub(it.C, it.A))}`} /> et <Tex expr={`z_D - z_B = ${texComplexe(sub(it.D, it.B))}`} />.
                    </>,
                  ]}
                  correction={<Tex bloc expr={`K = \\dfrac{${par(sub(it.C, it.B))}${par(sub(it.D, it.A))}}{${par(sub(it.C, it.A))}${par(sub(it.D, it.B))}} = ${texComplexe(K2)}`} />}
                />
              </>
            );
          }}
        />
      </Zone>

      <Conclusion>
        z⃗AB = z_B − z_A et AB = |z_B − z_A|. Pour Z = (z_C − z_B)/(z_C − z_A) : |Z| = BC/AC et arg Z = (CA ; CB). Trois points distincts sont alignés ⇔ Q = (z_C − z_A)/(z_B − z_A) est réel ; AB ⟂ AC ⇔ Q est imaginaire pur non nul. Quatre points deux à deux distincts ont un K réel ⇔ ils sont cocycliques ou alignés : on vérifie toujours l&apos;alignement avant de conclure à la cocyclicité.
      </Conclusion>
    </div>
  );
}
