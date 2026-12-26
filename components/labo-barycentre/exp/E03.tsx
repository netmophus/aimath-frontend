"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { parametreT, positionT, LIBELLE_POSITION, type PositionSurDroite } from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, cmp, decQ, depuisPas, div, mul, num, q, signe, sub, texQ, UN, type Q } from "@/lib/barycentre29/rationnel";
import { bravo, rate, verifChoix, verifQ } from "@/lib/barycentre29/reponses";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampQ, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : abscisses de A et B sur la droite graduée, coefficients α et β. */
interface P {
  a: Q;
  b: Q;
  alpha: Q;
  beta: Q;
}

const DEF: P = { a: q(-4), b: q(4), alpha: q(2), beta: q(1) };
const BORNE = 10;

/** Analyse exacte de la droite graduée : S, t, position, abscisse de G, vecteurs pondérés (coordonnées). */
export function analyserSignes(p: P) {
  const S = add(p.alpha, p.beta);
  const t = parametreT(p.alpha, p.beta);
  const confondus = cmp(p.a, p.b) === 0;
  const pos: PositionSurDroite = t === null ? "indefinie" : positionT(t);
  const g = t === null ? null : add(p.a, mul(t, sub(p.b, p.a)));
  const rel = g === null ? null : { alphaGA: mul(p.alpha, sub(p.a, g)), betaGB: mul(p.beta, sub(p.b, g)) };
  // Pour deux points : G est à l'extérieur de [AB] exactement quand α et β sont de signes contraires.
  const memeSigne = signe(p.alpha) * signe(p.beta) > 0;
  const signesContraires = signe(p.alpha) * signe(p.beta) < 0;
  return { S, t, confondus, pos, g, rel, memeSigne, signesContraires };
}

// ─── Figure ─────────────────────────────────────────────────────────────────────────────────────────────────────────

const L = 400;
const HAUT = 214;
const U = 18;
const CX = 200;
const X = (x: number) => CX + U * x;
const Y_AXE = 120;
const BANDE = { y: 150, h: 26 };

function Vue({ p, setP, etape }: PropsVue<P>) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [actif, setActif] = useState<string | null>(null);
  const libre = etape === null;
  const e = etape ?? 99;
  const an = analyserSignes(p);
  const montrerAB = libre || e >= 1;
  const montrerBandes = (libre || e >= 4) && !an.confondus && an.t !== null;
  const montrerG = (libre || e >= 5) && an.g !== null && !an.confondus;
  const a = num(p.a);
  const b = num(p.b);
  const xa = X(a);
  const xb = X(b);
  const sens = b >= a ? 1 : -1;
  const ancre = (x: number) => (x < 90 ? "start" : x > 310 ? "end" : "middle");
  const clamp = (v: number) => Math.min(L - 6, Math.max(6, v));

  function depuisEcran(ev: PointerEvent<SVGElement>): Q | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    if (r.width === 0) return null;
    const x = (((ev.clientX - r.left) * L) / r.width - CX) / U;
    return depuisPas(Math.min(BORNE, Math.max(-BORNE, x)), q(1, 2));
  }
  function appliquer(id: string, v: Q) {
    setP(id === "A" ? { ...p, a: v } : { ...p, b: v });
  }
  function clavier(ev: KeyboardEvent<SVGGElement>, id: string, v: Q) {
    const pas = ev.shiftKey ? 2 : 0.5;
    const d = ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -pas : ev.key === "ArrowRight" || ev.key === "ArrowUp" ? pas : 0;
    if (d === 0) return;
    ev.preventDefault();
    appliquer(id, depuisPas(Math.min(BORNE, Math.max(-BORNE, num(v) + d)), q(1, 2)));
  }
  function poignee(id: "A" | "B", v: Q, couleur: string, etiquette: string, yEtiq: number) {
    const x = X(num(v));
    const mobile = libre;
    return (
      <g
        key={id}
        tabIndex={mobile ? 0 : undefined}
        role={mobile ? "slider" : undefined}
        aria-label={mobile ? `${id} : déplacer avec la souris, le doigt ou les flèches` : undefined}
        aria-valuemin={mobile ? -BORNE : undefined}
        aria-valuemax={mobile ? BORNE : undefined}
        aria-valuenow={mobile ? num(v) : undefined}
        aria-valuetext={mobile ? `abscisse ${decQ(v, 2)}` : undefined}
        onKeyDown={mobile ? (ev) => clavier(ev, id, v) : undefined}
        className="outline-none focus-visible:[&>.anneau]:stroke-fh-bleu-vif"
      >
        {mobile && <circle className="anneau" cx={x} cy={Y_AXE} r={actif === id ? 19 : 16} fill={couleur} fillOpacity={0.12} stroke={couleur} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="3 3" />}
        {id === "A" ? <circle cx={x} cy={Y_AXE} r={7} fill={couleur} stroke="#fff" strokeWidth={2} /> : <rect x={x - 7} y={Y_AXE - 7} width={14} height={14} fill={couleur} stroke="#fff" strokeWidth={2} />}
        <text x={clamp(x)} y={yEtiq} textAnchor={ancre(x)} fontSize={13} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">{etiquette}</text>
        {mobile && (
          <circle
            cx={x}
            cy={Y_AXE}
            r={22}
            fill="transparent"
            data-poignee="1"
            style={{ touchAction: "none", cursor: actif === id ? "grabbing" : "grab" }}
            onPointerDown={(ev) => {
              ev.currentTarget.setPointerCapture(ev.pointerId);
              setActif(id);
            }}
            onPointerMove={(ev) => {
              if (actif !== id) return;
              const v2 = depuisEcran(ev);
              if (v2) appliquer(id, v2);
            }}
            onPointerUp={() => setActif(null)}
            onPointerCancel={() => setActif(null)}
          />
        )}
      </g>
    );
  }

  // Zones : t < 0 (avant A), 0 < t < 1 (entre A et B), t > 1 (après B), bornes visibles : [−BORNE ; BORNE].
  const bornGauche = X(-BORNE);
  const bornDroite = X(BORNE);
  const zones: Array<{ id: PositionSurDroite; x1: number; x2: number; texte: string; fond: string }> = [
    { id: "avant-A", x1: sens > 0 ? bornGauche : xa, x2: sens > 0 ? xa : bornDroite, texte: "t < 0", fond: "#fee2e2" },
    { id: "entre", x1: Math.min(xa, xb), x2: Math.max(xa, xb), texte: "0 < t < 1", fond: "#dcfce7" },
    { id: "apres-B", x1: sens > 0 ? xb : bornGauche, x2: sens > 0 ? bornDroite : xb, texte: "t > 1", fond: "#dbeafe" },
  ];
  const gx = montrerG && an.g ? X(num(an.g)) : null;
  const gHors = gx !== null && (gx < X(-BORNE) || gx > X(BORNE));
  const gAff = gx === null ? null : Math.min(X(BORNE), Math.max(X(-BORNE), gx));
  const etiqSecond = Math.abs(xa - xb) < 100 ? 70 : 96;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${L} ${HAUT}`}
        role="group"
        aria-label="Figure : une droite graduée avec les points A et B et le barycentre G"
        className="mx-auto block h-auto w-full max-w-[34rem] select-none rounded-xl border border-fh-sable bg-white"
      >
        {montrerBandes &&
          zones.map((z) =>
            z.x2 - z.x1 > 0 ? (
              <g key={z.id}>
                <rect x={z.x1} y={BANDE.y} width={z.x2 - z.x1} height={BANDE.h} fill={z.fond} stroke={an.pos === z.id ? "#0f172a" : "#cbd5e1"} strokeWidth={an.pos === z.id ? 2.5 : 1} />
                {z.x2 - z.x1 >= 52 && <text x={(z.x1 + z.x2) / 2} y={BANDE.y + 17} textAnchor="middle" fontSize={12} fontWeight={700} fill="#334155">{z.texte}</text>}
              </g>
            ) : null,
          )}
        <line x1={X(-BORNE) - 6} y1={Y_AXE} x2={X(BORNE) + 6} y2={Y_AXE} stroke="#334155" strokeWidth={1.5} />
        {Array.from({ length: 11 }, (_, k) => -BORNE + 2 * k).map((t) => (
          <g key={t}>
            <line x1={X(t)} y1={Y_AXE - 4} x2={X(t)} y2={Y_AXE + 4} stroke="#334155" strokeWidth={1.5} />
            <text x={X(t)} y={Y_AXE + 18} textAnchor="middle" fontSize={12} fill="#64748b">{String(t).replace("-", "−")}</text>
          </g>
        ))}
        {montrerAB && !an.confondus && <line x1={xa} y1={Y_AXE} x2={xb} y2={Y_AXE} stroke={COUL29.aux} strokeWidth={5} strokeLinecap="round" opacity={0.6} />}
        {montrerAB && (
          <>
            {poignee("A", p.a, COUL29.A, `A (${decQ(p.alpha, 2)})`, 96)}
            {poignee("B", p.b, COUL29.B, `B (${decQ(p.beta, 2)})`, etiqSecond === 70 ? 76 : 96)}
          </>
        )}
        {gAff !== null && (
          <g>
            <line x1={gAff} y1={Y_AXE} x2={gAff} y2={montrerBandes ? BANDE.y + BANDE.h + 4 : Y_AXE + 30} stroke={COUL29.G} strokeWidth={1.5} strokeDasharray="3 3" />
            <polygon
              points={Array.from({ length: 10 }, (_, k) => {
                const ang = -Math.PI / 2 + (k * Math.PI) / 5;
                const rr = k % 2 === 0 ? 11 : 5;
                return `${Math.round((gAff + rr * Math.cos(ang)) * 100) / 100},${Math.round((Y_AXE + rr * Math.sin(ang)) * 100) / 100}`;
              }).join(" ")}
              fill={COUL29.G}
              stroke="#fff"
              strokeWidth={1.5}
            />
            <text x={clamp(gAff)} y={montrerBandes ? BANDE.y + BANDE.h + 19 : Y_AXE + 46} textAnchor={ancre(gAff)} fontSize={13} fontWeight={700} fill={COUL29.G} stroke="#fff" strokeWidth={3} paintOrder="stroke">
              {gHors ? `G (hors cadre, x = ${decQ(an.g as Q, 2)})` : `G (t = ${decQ(an.t as Q, 2)})`}
            </text>
          </g>
        )}
      </svg>
      <Legende
        items={[
          { couleur: COUL29.A, texte: "A (rond) et son coefficient α" },
          { couleur: COUL29.B, texte: "B (carré) et son coefficient β" },
          { couleur: COUL29.G, texte: "G (étoile) : le barycentre" },
        ]}
      />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <CurseurQ etiquette="Coefficient α (de A)" valeur={p.alpha} min={-8} max={8} pas={q(1, 2)} onChange={(alpha) => setP({ ...p, alpha })} />
        <CurseurQ etiquette="Coefficient β (de B)" valeur={p.beta} min={-8} max={8} pas={q(1, 2)} onChange={(beta) => setP({ ...p, beta })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampQ etiquette="α (nombre)" valeur={p.alpha} min={-100} max={100} onChange={(alpha) => setP({ ...p, alpha })} />
        <ChampQ etiquette="β (nombre)" valeur={p.beta} min={-100} max={100} onChange={(beta) => setP({ ...p, beta })} />
        <ChampQ etiquette="Abscisse de A" valeur={p.a} min={-BORNE} max={BORNE} onChange={(a) => setP({ ...p, a })} />
        <ChampQ etiquette="Abscisse de B" valeur={p.b} min={-BORNE} max={BORNE} onChange={(b) => setP({ ...p, b })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A et B sur la droite (souris, doigt ou flèches du clavier, Maj : pas plus grand), ou tape leurs abscisses. Les coefficients peuvent être négatifs.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const an = analyserSignes(p);
  if (an.t === null || an.g === null || an.rel === null) {
    return (
      <Alerte>
        La somme des coefficients vaut <b>0</b> : le système {"{"}(A, α), (B, β){"}"} n&apos;a pas de barycentre. Le paramètre t = β / (α + β) n&apos;est pas défini, car il faudrait diviser par 0.
      </Alerte>
    );
  }
  if (an.confondus) return <Alerte>A et B sont confondus : G est confondu avec eux et la notion de position « entre » ou « à l&apos;extérieur » n&apos;a plus de sens. Écarte B de A.</Alerte>;
  const regle = an.memeSigne
    ? "α et β sont de même signe (même s'ils sont négatifs) : t est entre 0 et 1, donc G est à l'intérieur de [AB]."
    : an.signesContraires
      ? "α et β sont de signes contraires : t est strictement négatif ou strictement supérieur à 1, donc G est à l'extérieur de [AB], du côté du point qui a le plus grand coefficient en valeur absolue."
      : "Un des deux coefficients est nul : G est confondu avec l'autre point.";
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Somme des coefficients", tex: `\\alpha+\\beta=${texQ(an.S)}` },
          { e: "Paramètre t", tex: `t=\\dfrac{\\beta}{\\alpha+\\beta}=${texQ(an.t)}` },
          { e: "Position de G", noeud: <span className="text-sm">{LIBELLE_POSITION[an.pos]}</span> },
          { e: "Abscisse de G", tex: `x_G=x_A+t\\,(x_B-x_A)=${texQ(an.g)}` },
          { e: "Vecteurs pondérés (abscisses)", tex: `\\alpha(x_A-x_G)=${texQ(an.rel.alphaGA)},\\quad \\beta(x_B-x_G)=${texQ(an.rel.betaGB)}` },
          { e: "Relation barycentrique", tex: `\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}` },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/80">{regle} Cette règle vaut pour deux points ; avec plus de points, elle ne se généralise pas telle quelle.</p>
    </div>
  );
}

function etapes(p: P): Etape[] {
  const an = analyserSignes(p);
  if (an.t === null || an.g === null || an.rel === null) {
    return [
      { que: "On pose les deux points pondérés $(A,\\alpha)$ et $(B,\\beta)$ sur la droite graduée.", pourquoi: "Un barycentre se définit à partir de points munis de coefficients.", obtient: "Deux points A et B et deux coefficients." },
      { que: "On calcule la somme $\\alpha+\\beta$.", pourquoi: "Il faut $\\alpha+\\beta\\neq 0$ pour que le barycentre existe.", obtient: "La somme vaut $0$ : il n'y a pas de barycentre.", tex: ["\\alpha+\\beta=0"] },
      { que: "On essaie de calculer $t=\\dfrac{\\beta}{\\alpha+\\beta}$.", pourquoi: "Cette formule suppose de diviser par $\\alpha+\\beta$.", obtient: "La division par $0$ est impossible : $t$ n'est pas défini." },
      { que: "On ne peut donc pas situer G.", pourquoi: "Sans $t$, la relation $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$ n'a pas de sens.", obtient: "Aucune des cinq situations ne se présente." },
      { que: "On change un coefficient.", pourquoi: "Il suffit que $\\alpha+\\beta$ ne soit plus nul.", obtient: "Le barycentre G réapparaît et on peut le situer." },
    ];
  }
  const t = an.t;
  const cas: Record<PositionSurDroite, string> = {
    "avant-A": "$t<0$ : G est sur la droite $(AB)$, du côté de A opposé à B.",
    "en-A": "$t=0$ : G est confondu avec A.",
    entre: "$0<t<1$ : G est à l'intérieur du segment $[AB]$.",
    "en-B": "$t=1$ : G est confondu avec B.",
    "apres-B": "$t>1$ : G est sur la droite $(AB)$, du côté de B opposé à A.",
    indefinie: "",
  };
  return [
    { que: "On pose les points A et B sur la droite graduée avec leurs coefficients.", pourquoi: "Les coefficients peuvent être positifs, nuls ou négatifs : on les garde tels quels.", obtient: `$\\alpha=${texQ(p.alpha)}$ et $\\beta=${texQ(p.beta)}$.`, tex: ["(A,\\alpha),\\ (B,\\beta)"] },
    { que: "On calcule la somme des coefficients.", pourquoi: "Définition : le barycentre existe si et seulement si $\\alpha+\\beta\\neq 0$.", obtient: `$\\alpha+\\beta=${texQ(an.S)}\\neq 0$ : G existe.`, tex: [`\\alpha+\\beta=${texQ(an.S)}`] },
    { que: "On calcule le paramètre $t=\\dfrac{\\beta}{\\alpha+\\beta}$.", pourquoi: "Il vérifie $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$ (démonstration 1) et ne dépend que du rapport des coefficients.", obtient: `$t=${texQ(t)}$.`, tex: [`t=\\dfrac{\\beta}{\\alpha+\\beta}=${texQ(t)}`] },
    { que: "On compare $t$ à $0$ et à $1$.", pourquoi: "Les valeurs $0$ et $1$ correspondent à A et à B : elles délimitent les cinq situations ($t<0$, $t=0$, $0<t<1$, $t=1$, $t>1$).", obtient: cas[an.pos] },
    { que: "On place G tel que $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$.", pourquoi: "C'est la formule du barycentre de deux points, valable pour des coefficients de signes quelconques tant que $\\alpha+\\beta\\neq 0$.", obtient: `G a pour abscisse $x_G=${texQ(an.g)}$.`, tex: [`x_G=x_A+t\\,(x_B-x_A)=${texQ(an.g)}`] },
    { que: "On vérifie la relation barycentrique.", pourquoi: "Définition : G est le point tel que $\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}$.", obtient: `Les abscisses des deux vecteurs pondérés sont $${texQ(an.rel.alphaGA)}$ et $${texQ(an.rel.betaGB)}$ : leur somme est nulle.`, tex: ["\\alpha\\overrightarrow{GA}+\\beta\\overrightarrow{GB}=\\vec{0}"] },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const OPTIONS_POSITION = [
  { id: "av", libelle: "À l'extérieur, du côté de A ($t<0$)" },
  { id: "ent", libelle: "À l'intérieur de $[AB]$ ($0<t<1$)" },
  { id: "ap", libelle: "À l'extérieur, du côté de B ($t>1$)" },
];

const guidees: Guidee29<P>[] = [
  {
    titre: "Un coefficient négatif",
    situation: "Les points $A(-4)$ et $B(2)$ portent les coefficients $\\alpha=3$ et $\\beta=-1$.",
    preset: { a: q(-4), b: q(2), alpha: q(3), beta: q(-1) },
    manipulation: "Fais varier $\\beta$ de $1$ à $-1$ avec le curseur et regarde G quitter le segment.",
    observation: "Pour $\\beta>0$, où est G ? Que se passe-t-il quand $\\beta$ devient négatif ?",
    prediction: {
      enonce: "Pour $\\alpha=3$ et $\\beta=-1$, où se trouve G ?",
      saisie: { type: "choix", options: OPTIONS_POSITION },
      verifier: verifChoix("av", {
        av: "$t=\\dfrac{-1}{3-1}=-\\dfrac12<0$ : G est du côté de A, hors du segment.",
        ent: "Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : il est négatif ici, donc G n'est pas entre A et B.",
        ap: "Calcule $t$ : il est négatif, pas supérieur à $1$.",
      }),
      solution: "av",
      fausse: "ent",
    },
    explication: "$t=\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac{-1}{2}$ est négatif : $\\overrightarrow{AG}=-\\dfrac12\\overrightarrow{AB}$, donc G est de l'autre côté de A par rapport à B, plus près de A, le point qui a le plus grand coefficient en valeur absolue.",
    conclusion: "Pour deux points, des coefficients de signes contraires placent G à l'extérieur de $[AB]$.",
  },
  {
    titre: "Deux coefficients négatifs",
    situation: "Les points $A(-4)$ et $B(4)$ portent les coefficients $\\alpha=-2$ et $\\beta=-1$.",
    preset: { a: q(-4), b: q(4), alpha: q(-2), beta: q(-1) },
    manipulation: "Passe de $\\alpha=2$, $\\beta=1$ à $\\alpha=-2$, $\\beta=-1$ en regardant G et la valeur de $t$.",
    observation: "G bouge-t-il quand on change le signe des deux coefficients à la fois ?",
    prediction: {
      enonce: "Quelle est la valeur de $t=\\dfrac{\\beta}{\\alpha+\\beta}$ pour $\\alpha=-2$ et $\\beta=-1$ ?",
      saisie: { type: "texte", placeholder: "fraction ou décimal" },
      verifier: verifQ(q(1, 3), "Additionne d'abord les deux coefficients (attention aux signes), puis divise $\\beta$ par la somme."),
      solution: "1/3",
      fausse: "-1/3",
    },
    explication: "$t=\\dfrac{-1}{-2-1}=\\dfrac13$ : le même $t$ que pour $\\alpha=2$ et $\\beta=1$. Multiplier les deux coefficients par $-1$ ne change pas leur rapport, donc ne change pas G.",
    conclusion: "$t$ ne dépend que du rapport des coefficients : deux coefficients négatifs donnent G entre A et B, comme deux coefficients positifs.",
  },
  {
    titre: "Un seul coefficient non nul",
    situation: "Les points $A(-3)$ et $B(5)$ portent les coefficients $\\alpha=0$ et $\\beta=-4$.",
    preset: { a: q(-3), b: q(5), alpha: q(0), beta: q(-4) },
    manipulation: "Règle $\\alpha=0$, puis donne à $\\beta$ des valeurs négatives et positives, sans jamais le mettre à $0$.",
    observation: "Où est G quand le coefficient de A est nul ? Le signe de $\\beta$ change-t-il la position de G ?",
    prediction: {
      enonce: "Pour $\\alpha=0$ et $\\beta=-4$, G est :",
      saisie: { type: "choix", options: [{ id: "A", libelle: "confondu avec A" }, { id: "B", libelle: "confondu avec B" }, { id: "ent", libelle: "strictement entre A et B" }] },
      verifier: verifChoix("B", {
        B: "$t=\\dfrac{-4}{0-4}=1$ : G est en B.",
        A: "Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : il vaut $1$, pas $0$.",
        ent: "Calcule $t$ : il vaut exactement $1$.",
      }),
      solution: "B",
      fausse: "A",
    },
    explication: "$t=\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac{-4}{-4}=1$ : $\\overrightarrow{AG}=\\overrightarrow{AB}$, donc G est en B. Un coefficient nul n'a aucun poids : seul B compte, quel que soit le signe de $\\beta$.",
    conclusion: "$t=0$ donne G en A, $t=1$ donne G en B : ce sont les deux situations frontières entre l'intérieur et l'extérieur.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 5);
  let a = entierEntre(r, -4, 4);
  let b = entierEntre(r, -4, 4);
  if (a === 0) a = 1;
  if (b === 0) b = -2;
  if (a + b === 0) b += 1;
  if (b === 0) b = 2;
  const t = q(b, a + b);
  return {
    niveau: 1,
    enonce: `Découverte. Les coefficients sont $\\alpha=${a}$ et $\\beta=${b}$. Calcule le paramètre $t=\\dfrac{\\beta}{\\alpha+\\beta}$.`,
    saisie: { type: "texte", placeholder: "fraction ou décimal" },
    verifier: verifQ(t, "Additionne d'abord les deux coefficients (attention aux signes), puis divise $\\beta$ par la somme."),
    indices: ["Le dénominateur est $\\alpha+\\beta$.", `Ici $\\alpha+\\beta=${a + b}$.`],
    correction: `$t=\\dfrac{\\beta}{\\alpha+\\beta}=\\dfrac{${b}}{${a}+(${b})}=${texQ(t)}$.`,
    solution: ascQ(t),
    fausse: ascQ(add(t, UN)),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 13);
  const paires: Array<[number, number]> = [];
  for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (a !== 0 && b !== 0 && a + b !== 0) paires.push([a, b]);
  const [a, b] = choisir(r, paires);
  const t = parametreT(q(a), q(b)) as Q;
  const pos = positionT(t);
  const id = pos === "avant-A" ? "av" : pos === "apres-B" ? "ap" : "ent";
  const fausse = id === "ent" ? "av" : "ent";
  return {
    niveau: 3,
    enonce: `Application. Avec $\\alpha=${a}$ et $\\beta=${b}$, G est-il à l'intérieur du segment $[AB]$, ou à l'extérieur ? Si c'est à l'extérieur, de quel côté ?`,
    saisie: { type: "choix", options: OPTIONS_POSITION },
    verifier: verifChoix(id, {
      av: "Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : il est strictement négatif.",
      ent: "Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : il doit être strictement compris entre $0$ et $1$.",
      ap: "Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : il est strictement supérieur à $1$.",
    }),
    indices: ["Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ et compare-le à $0$ et à $1$.", `Ici $\\alpha+\\beta=${a + b}$.`],
    correction: `$t=\\dfrac{${b}}{${a + b}}=${texQ(t)}$ : ${pos === "entre" ? "$0<t<1$, G est à l'intérieur de $[AB]$" : pos === "avant-A" ? "$t<0$, G est à l'extérieur, du côté de A" : "$t>1$, G est à l'extérieur, du côté de B"}.`,
    solution: id,
    fausse,
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 17);
  const alpha = entierEntre(r, 1, 4);
  const t = choisir(r, [q(2), q(3), q(-1), q(3, 2), q(-1, 2)]);
  const beta = div(mul(t, q(alpha)), sub(UN, t));
  return {
    niveau: 5,
    enonce: `Raisonnement. Avec $\\alpha=${alpha}$, quelle valeur de $\\beta$ faut-il choisir pour que $\\overrightarrow{AG}=${texQ(t)}\\,\\overrightarrow{AB}$ ?`,
    saisie: { type: "texte", placeholder: "valeur de β" },
    verifier: verifQ(beta, "Écris $\\dfrac{\\beta}{\\alpha+\\beta}=t$, multiplie par $\\alpha+\\beta$ et regroupe les termes en $\\beta$."),
    indices: ["Écris $\\beta=t\\,(\\alpha+\\beta)$.", "Isole $\\beta$ : $\\beta(1-t)=t\\alpha$."],
    correction: `$\\beta=t(\\alpha+\\beta)$ donne $\\beta(1-t)=t\\alpha$, donc $\\beta=\\dfrac{t\\alpha}{1-t}=${texQ(beta)}$. On vérifie : $\\alpha+\\beta=${texQ(add(q(alpha), beta))}$ et $\\dfrac{\\beta}{\\alpha+\\beta}=${texQ(t)}$.`,
    solution: ascQ(beta),
    fausse: ascQ(add(beta, UN)),
  };
};

const CIBLES = [
  {
    texte: "à l'extérieur de $[AB]$, du côté de A (avant A)",
    ok: (p: P) => analyserSignes(p).pos === "avant-A",
    bon: { alpha: q(3), beta: q(-1) },
    faux: { alpha: q(1), beta: q(1) },
    indice: "G est avant A quand $t<0$ : les coefficients doivent être de signes contraires, avec $|\\alpha|>|\\beta|$.",
  },
  {
    texte: "à l'extérieur de $[AB]$, du côté de B (après B)",
    ok: (p: P) => analyserSignes(p).pos === "apres-B",
    bon: { alpha: q(-1), beta: q(3) },
    faux: { alpha: q(1), beta: q(1) },
    indice: "G est après B quand $t>1$ : les coefficients doivent être de signes contraires, avec $|\\beta|>|\\alpha|$.",
  },
  {
    texte: "strictement entre A et B, avec $\\alpha<0$ et $\\beta<0$",
    ok: (p: P) => signe(p.alpha) < 0 && signe(p.beta) < 0 && analyserSignes(p).pos === "entre",
    bon: { alpha: q(-1), beta: q(-2) },
    faux: { alpha: q(1), beta: q(2) },
    indice: "Deux coefficients de même signe donnent un G à l'intérieur de $[AB]$ : ici, prends-les tous deux négatifs et non nuls.",
  },
] as const;

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 23);
  const c = CIBLES[graine % 3];
  const a = entierEntre(r, -6, -3);
  const b = entierEntre(r, 3, 6);
  const preset: P = { a: q(a), b: q(b), alpha: q(2), beta: q(2) };
  return {
    niveau: 4,
    enonce: `Application (manipulation). Les points sont $A(${a})$ et $B(${b})$. Règle les coefficients $\\alpha$ et $\\beta$ pour que G soit ${c.texte}.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: [c.indice, "Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ pour tes valeurs et regarde dans quelle zone il tombe."],
    correction: `Par exemple $\\alpha=${texQ(c.bon.alpha)}$ et $\\beta=${texQ(c.bon.beta)}$ donnent $t=${texQ(parametreT(c.bon.alpha, c.bon.beta) as Q)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Règle les coefficients avec les curseurs ou les champs numériques, puis appuie sur « Vérifier ».",
      verifier: (p) => (c.ok(p) ? bravo(`$t=${texQ(analyserSignes(p).t as Q)}$.`) : rate("G n'est pas dans la zone demandée. Calcule $t=\\dfrac{\\beta}{\\alpha+\\beta}$ pour tes coefficients et compare-le à $0$ et à $1$.")),
      solutionP: { ...preset, ...c.bon },
      fausseP: { ...preset, ...c.faux },
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "position-signes",
  objectif: "Fais varier les coefficients de deux points A et B (même négatifs) et observe où se place G sur la droite : avant A, en A, entre A et B, en B ou après B, selon la valeur de $t=\\dfrac{\\beta}{\\alpha+\\beta}$.",
  defaut: DEF,
  exemples: [
    { libelle: "Coefficients 2 et 1 (0 < t < 1)", p: DEF },
    { libelle: "t < 0 : G avant A", p: { a: q(-4), b: q(4), alpha: q(3), beta: q(-1) } },
    { libelle: "t > 1 : G après B", p: { a: q(-4), b: q(4), alpha: q(-1), beta: q(3) } },
    { libelle: "Deux coefficients négatifs", p: { a: q(-4), b: q(4), alpha: q(-2), beta: q(-1) } },
    { libelle: "t = 0 : G en A (cas limite)", p: { a: q(-4), b: q(4), alpha: q(1), beta: q(0) } },
    { libelle: "t = 1 : G en B (cas limite)", p: { a: q(-4), b: q(4), alpha: q(0), beta: q(2) } },
    { libelle: "Somme nulle : pas de barycentre", p: { a: q(-4), b: q(4), alpha: q(2), beta: q(-2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi4, defi3],
  decouvrir: {
    notion: "Pour $\\alpha+\\beta\\neq 0$, le barycentre G de $(A,\\alpha)$ et $(B,\\beta)$ vérifie $\\overrightarrow{AG}=t\\,\\overrightarrow{AB}$ avec $t=\\dfrac{\\beta}{\\alpha+\\beta}$. La valeur de $t$ donne la position de G sur la droite $(AB)$ : $t<0$, $t=0$, $0<t<1$, $t=1$ ou $t>1$.",
    situation: "Deux points A et B sur une droite graduée, deux coefficients réglables entre $-8$ et $8$ : G suit et la zone où il se trouve est surlignée.",
    observer: [
      "Deux coefficients de même signe (positifs ou négatifs) placent G entre A et B.",
      "Deux coefficients de signes contraires placent G à l'extérieur du segment, du côté du point qui a le plus grand coefficient en valeur absolue.",
      "Multiplier les deux coefficients par un même nombre non nul ne déplace pas G : $t$ ne dépend que de leur rapport.",
      "Quand $\\alpha+\\beta=0$, G disparaît : il n'existe pas.",
    ],
    conclusion: "Pour deux points, la position de G se lit sur $t=\\dfrac{\\beta}{\\alpha+\\beta}$ : intérieur du segment si $0<t<1$, extérieur sinon. Cette lecture est propre aux systèmes de deux points.",
  },
};

export default function E03(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
