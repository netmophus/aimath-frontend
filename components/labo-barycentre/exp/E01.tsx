"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import { moments, positionEquilibre, type Charge } from "@/lib/barycentre29/moteur";
import { COUL29 } from "@/lib/barycentre29/registre";
import { add, ascQ, cmp, decQ, depuisPas, estNul, mul, num, q, signe, sub, texQ, type Q } from "@/lib/barycentre29/rationnel";
import { bravo, rate, verifChoix, verifQ } from "@/lib/barycentre29/reponses";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { ChampQ, CurseurQ } from "../commun/Champs29";
import Cadre29 from "../commun/Cadre29";
import type { DefiGen29, DefiInstance29, Etape, ExperienceSpec29, Guidee29, PropsVue } from "../types29";
import type { PropsExperience29 } from "../Labo29";

/** Paramètres : positions et masses des deux charges, position de l'appui sur la planche (abscisses sur la planche, de −8 à 8). */
interface P {
  x1: Q;
  m1: Q;
  x2: Q;
  m2: Q;
  appui: Q;
}

const DEF: P = { x1: q(-4), m1: q(2), x2: q(2), m2: q(1), appui: q(0) };

const BORNE = 8;
const MASSE_MIN = 0.1;
const MASSE_MAX = 10;

/** Analyse exacte de la planche (l'appui peut être remplacé par un autre point, par exemple la position d'équilibre). */
export function calculerPlanche(p: P, appui: Q = p.appui) {
  const charges: Charge[] = [
    { x: p.x1, m: p.m1 },
    { x: p.x2, m: p.m2 },
  ];
  const G = positionEquilibre(charges);
  const mo = moments(charges, appui);
  return {
    charges,
    G,
    masseTotale: add(p.m1, p.m2),
    d1: sub(p.x1, appui),
    d2: sub(p.x2, appui),
    moment1: mo.parCharge[0],
    moment2: mo.parCharge[1],
    total: mo.total,
    etat: mo.etat,
  };
}

/** Inclinaison dessinée (degrés, sens horaire positif : le côté droit descend). Illustration qualitative, pas une simulation physique. */
export function angleInclinaison(total: Q): number {
  const s = signe(total);
  if (s === 0) return 0;
  return s * Math.min(8, 2.5 + 0.5 * Math.abs(num(total)));
}

const MESSAGE_ETAT = {
  equilibre: "La planche reste en équilibre : la somme des moments est nulle.",
  "penche-droite": "La planche bascule vers la droite : la somme des moments est positive.",
  "penche-gauche": "La planche bascule vers la gauche : la somme des moments est négative.",
} as const;

// ─── Figure ─────────────────────────────────────────────────────────────────────────────────────────────────────────

const L = 400;
const HAUT = 304;
const U = 22;
const CX = 200;
const X = (x: number) => CX + U * x;
const Y_PLANCHE = 112;
const Y_SOL = 156;
const Y_REGLE = 176;
const RANG = { A: 226, B: 256, appui: 284 } as const;
const taille = (m: Q) => Math.round(Math.min(40, 14 + 2.6 * num(m)));

function Vue({ p, setP, etape }: PropsVue<P>) {
  const reduit = useMouvementReduit();
  const svgRef = useRef<SVGSVGElement>(null);
  const [actif, setActif] = useState<string | null>(null);
  const libre = etape === null;
  const e = etape ?? 99;
  const base = calculerPlanche(p);
  const apEff = !libre && e >= 6 && base.G !== null ? base.G : p.appui;
  const an = calculerPlanche(p, apEff);
  const montrerRegle = libre || e >= 1;
  const montrerDist = libre || e >= 2;
  const montrerMoments = libre || e >= 3;
  const montrerG = (libre || e >= 4) && base.G !== null;
  const incline = libre || e >= 5;
  const angle = incline ? angleInclinaison(an.total) : 0;
  const px = X(num(apEff));
  const transition = reduit ? "none" : "transform 0.9s ease-out";

  const s1 = taille(p.m1);
  const s2 = taille(p.m2);
  const x1 = X(num(p.x1));
  const x2 = X(num(p.x2));
  const empile = Math.abs(x1 - x2) < (s1 + s2) / 2;
  const bas2 = empile ? Y_PLANCHE - s1 : Y_PLANCHE;
  const labelHaut2 = !empile && Math.abs(x1 - x2) < 80;
  const ancre = (x: number) => (x < 70 ? "start" : x > 330 ? "end" : "middle");
  const decal = (x: number) => (x < 70 ? -12 : x > 330 ? 12 : 0);

  function depuisEcran(ev: PointerEvent<SVGElement>): Q | null {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    if (r.width === 0) return null;
    const x = (((ev.clientX - r.left) * L) / r.width - CX) / U;
    return depuisPas(Math.min(BORNE, Math.max(-BORNE, x)), q(1, 2));
  }
  function appliquer(id: string, v: Q) {
    if (id === "A") setP({ ...p, x1: v });
    else if (id === "B") setP({ ...p, x2: v });
    else setP({ ...p, appui: v });
  }
  function clavier(ev: KeyboardEvent<SVGGElement>, id: string, v: Q) {
    const pas = ev.shiftKey ? 2 : 0.5;
    const d = ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -pas : ev.key === "ArrowRight" || ev.key === "ArrowUp" ? pas : 0;
    if (d === 0) return;
    ev.preventDefault();
    appliquer(id, depuisPas(Math.min(BORNE, Math.max(-BORNE, num(v) + d)), q(1, 2)));
  }
  function poignee(id: string, v: Q, y: number, couleur: string, nom: string) {
    const x = X(num(v));
    const mobile = libre;
    return (
      <g
        key={id}
        tabIndex={mobile ? 0 : undefined}
        role={mobile ? "slider" : undefined}
        aria-label={mobile ? `${nom} : déplacer avec la souris, le doigt ou les flèches` : undefined}
        aria-valuemin={mobile ? -BORNE : undefined}
        aria-valuemax={mobile ? BORNE : undefined}
        aria-valuenow={mobile ? num(v) : undefined}
        aria-valuetext={mobile ? `abscisse ${decQ(v, 2)}` : undefined}
        onKeyDown={mobile ? (ev) => clavier(ev, id, v) : undefined}
        className="outline-none focus-visible:[&>.anneau]:stroke-fh-bleu-vif"
      >
        {mobile && <circle className="anneau" cx={x} cy={y} r={actif === id ? 19 : 16} fill={couleur} fillOpacity={0.12} stroke={couleur} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="3 3" />}
        {id === "A" && <rect x={x - 10} y={y - 10} width={20} height={20} fill={couleur} stroke="#fff" strokeWidth={2} />}
        {id === "B" && <circle cx={x} cy={y} r={11} fill={couleur} stroke="#fff" strokeWidth={2} />}
        {id === "appui" && <polygon points={`${x},${y - 12} ${x - 11},${y + 9} ${x + 11},${y + 9}`} fill={couleur} stroke="#fff" strokeWidth={2} />}
        {id !== "appui" && (
          <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">{id}</text>
        )}
        {mobile && (
          <circle
            cx={x}
            cy={y}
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

  const rang = (id: "A" | "B", couleur: string, xv: Q, d: Q, moment: Q, m: Q, indice: string) => {
    const xe = X(num(xv));
    const y = RANG[id];
    const milieu = (xe + px) / 2;
    const txt = [
      montrerDist ? `d${indice} = ${decQ(d, 2)}` : "",
      montrerMoments ? `${decQ(m, 2)} × (${decQ(d, 2)}) = ${decQ(moment, 2)}` : "",
    ].filter((t) => t !== "").join(" ; ");
    return (
      <g>
        <line x1={xe} y1={Y_REGLE} x2={xe} y2={y} stroke={couleur} strokeWidth={1} strokeDasharray="2 4" />
        {montrerDist && <line x1={px} y1={y} x2={xe} y2={y} stroke={couleur} strokeWidth={4} strokeLinecap="round" />}
        {txt !== "" && (
          <text x={Math.min(L - 4, Math.max(4, milieu))} y={y - 14} textAnchor={ancre(milieu)} fontSize={12} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">{txt}</text>
        )}
      </g>
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${L} ${HAUT}`}
        role="group"
        aria-label="Figure : une planche horizontale posée sur un appui, avec deux charges A et B"
        className="mx-auto block h-auto w-full max-w-[34rem] select-none rounded-xl border border-fh-sable bg-white"
      >
        <line x1={8} y1={Y_SOL} x2={L - 8} y2={Y_SOL} stroke="#94a3b8" strokeWidth={2} />
        <polygon points={`${px},${Y_PLANCHE + 8} ${px - 15},${Y_SOL} ${px + 15},${Y_SOL}`} fill="#94a3b8" stroke="#475569" strokeWidth={1.5} />
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${px}px ${Y_PLANCHE + 4}px`, transition }}>
          <rect x={X(-BORNE) - 10} y={Y_PLANCHE} width={2 * U * BORNE + 20} height={8} rx={2} fill="#d6b88a" stroke="#8a6b3d" strokeWidth={1.5} />
          <rect x={x1 - s1 / 2} y={Y_PLANCHE - s1} width={s1} height={s1} fill={COUL29.A} stroke="#fff" strokeWidth={2} />
          <text x={x1 + decal(x1)} y={Y_PLANCHE - s1 - 5} textAnchor={ancre(x1)} fontSize={13} fontWeight={700} fill={COUL29.A} stroke="#fff" strokeWidth={3} paintOrder="stroke">{`A (m = ${decQ(p.m1, 2)})`}</text>
          <circle cx={x2} cy={bas2 - s2 / 2} r={s2 / 2} fill={COUL29.B} stroke="#fff" strokeWidth={2} />
          <text x={x2 + decal(x2)} y={bas2 - s2 - 5 - (labelHaut2 ? 16 : 0)} textAnchor={ancre(x2)} fontSize={13} fontWeight={700} fill={COUL29.B} stroke="#fff" strokeWidth={3} paintOrder="stroke">{`B (m = ${decQ(p.m2, 2)})`}</text>
        </g>
        {montrerRegle && (
          <g>
            <line x1={X(-BORNE)} y1={Y_REGLE} x2={X(BORNE)} y2={Y_REGLE} stroke="#334155" strokeWidth={1.5} />
            {Array.from({ length: 9 }, (_, k) => -BORNE + 2 * k).map((t) => (
              <g key={t}>
                <line x1={X(t)} y1={Y_REGLE - 4} x2={X(t)} y2={Y_REGLE + 4} stroke="#334155" strokeWidth={1.5} />
                <text x={X(t)} y={Y_REGLE + 17} textAnchor="middle" fontSize={12} fill="#64748b">{String(t).replace("-", "−")}</text>
              </g>
            ))}
            {rang("A", COUL29.A, p.x1, an.d1, an.moment1, p.m1, "₁")}
            {rang("B", COUL29.B, p.x2, an.d2, an.moment2, p.m2, "₂")}
            <line x1={px} y1={Y_REGLE} x2={px} y2={RANG.appui} stroke="#475569" strokeWidth={1} strokeDasharray="2 4" />
            {poignee("A", p.x1, RANG.A, COUL29.A, "Charge A")}
            {poignee("B", p.x2, RANG.B, COUL29.B, "Charge B")}
            {poignee("appui", apEff, RANG.appui, "#475569", "Appui")}
            <text x={px + (px > 300 ? -16 : 16)} y={RANG.appui + 5} textAnchor={px > 300 ? "end" : "start"} fontSize={13} fontWeight={700} fill="#475569" stroke="#fff" strokeWidth={3} paintOrder="stroke">appui</text>
          </g>
        )}
        {montrerG && base.G && (
          <g>
            <polygon
              points={Array.from({ length: 10 }, (_, k) => {
                const a = -Math.PI / 2 + (k * Math.PI) / 5;
                const rr = k % 2 === 0 ? 11 : 5;
                return `${Math.round((X(num(base.G as Q)) + rr * Math.cos(a)) * 100) / 100},${Math.round((Y_REGLE + rr * Math.sin(a)) * 100) / 100}`;
              }).join(" ")}
              fill={COUL29.G}
              stroke="#fff"
              strokeWidth={1.5}
            />
            <text x={X(num(base.G))} y={Y_REGLE - 14} textAnchor="middle" fontSize={13} fontWeight={700} fill={COUL29.G} stroke="#fff" strokeWidth={3} paintOrder="stroke">G</text>
          </g>
        )}
      </svg>
      <Legende
        items={[
          { couleur: COUL29.A, texte: "Charge A (carré) et sa masse" },
          { couleur: COUL29.B, texte: "Charge B (rond) et sa masse" },
          { couleur: COUL29.G, texte: "G (étoile) : position d'équilibre" },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/70">La planche a une masse négligeable et les charges sont ponctuelles. L&apos;inclinaison dessinée est qualitative : ce n&apos;est pas une simulation physique complète.</p>
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <CurseurQ etiquette="Masse de A" valeur={p.m1} min={0.5} max={MASSE_MAX} pas={q(1, 2)} onChange={(m1) => setP({ ...p, m1 })} />
        <CurseurQ etiquette="Masse de B" valeur={p.m2} min={0.5} max={MASSE_MAX} pas={q(1, 2)} onChange={(m2) => setP({ ...p, m2 })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampQ etiquette="Masse de A (nombre)" valeur={p.m1} min={MASSE_MIN} max={MASSE_MAX} aide="Entre 0,1 et 10." onChange={(m1) => setP({ ...p, m1 })} />
        <ChampQ etiquette="Masse de B (nombre)" valeur={p.m2} min={MASSE_MIN} max={MASSE_MAX} aide="Entre 0,1 et 10." onChange={(m2) => setP({ ...p, m2 })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <ChampQ etiquette="Position de A" valeur={p.x1} min={-BORNE} max={BORNE} onChange={(x1) => setP({ ...p, x1 })} />
        <ChampQ etiquette="Position de B" valeur={p.x2} min={-BORNE} max={BORNE} onChange={(x2) => setP({ ...p, x2 })} />
        <ChampQ etiquette="Position de l'appui" valeur={p.appui} min={-BORNE} max={BORNE} onChange={(appui) => setP({ ...p, appui })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Déplace A, B et l&apos;appui sur la règle graduée (souris, doigt ou flèches du clavier, Maj : pas plus grand), ou tape leurs positions.</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const an = calculerPlanche(p);
  if (an.G === null) return <Alerte>La masse totale doit être strictement positive : règle des masses positives pour que la planche ait une position d&apos;équilibre.</Alerte>;
  const memePlace = cmp(p.x1, p.x2) === 0;
  const surCharge = estNul(an.d1) || estNul(an.d2);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Masses", tex: `m_1=${texQ(p.m1)},\\quad m_2=${texQ(p.m2)}` },
          { e: "Distances algébriques à l'appui", tex: `d_1=x_1-a=${texQ(an.d1)},\\quad d_2=x_2-a=${texQ(an.d2)}` },
          { e: "Produits masse × distance", tex: `m_1d_1=${texQ(an.moment1)},\\quad m_2d_2=${texQ(an.moment2)}` },
          { e: "Somme des moments", tex: `m_1d_1+m_2d_2=${texQ(an.total)}` },
          { e: "État de la planche", noeud: <span className="text-sm">{MESSAGE_ETAT[an.etat]}</span> },
          { e: "Position d'équilibre", tex: `x_G=\\dfrac{m_1x_1+m_2x_2}{m_1+m_2}=${texQ(an.G)}` },
          { e: "Relation barycentrique", tex: `m_1\\overrightarrow{GA}+m_2\\overrightarrow{GB}=\\vec{0}` },
        ]}
      />
      {memePlace && <p className="m-0 text-xs text-fh-ardoise/80">Les deux charges sont à la même position : G est ce point, quelles que soient les masses.</p>}
      {surCharge && !memePlace && <p className="m-0 text-xs text-fh-ardoise/80">L&apos;appui est sous une charge : cette charge a un moment nul, elle ne fait pas tourner la planche.</p>}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const an = calculerPlanche(p);
  if (an.G === null) {
    return [
      { que: "On pose les deux charges sur la planche.", pourquoi: "Chaque charge est un point pondéré par sa masse.", obtient: "Deux points pondérés." },
      { que: "On additionne les masses.", pourquoi: "Le barycentre demande une somme de coefficients non nulle.", obtient: "La masse totale n'est pas strictement positive." },
      { que: "On cherche la position d'équilibre.", pourquoi: "Elle se calcule en divisant par la masse totale.", obtient: "Il n'y a pas de position d'équilibre." },
      { que: "On règle des masses positives.", pourquoi: "Des charges réelles ont des masses strictement positives.", obtient: "La position d'équilibre existe de nouveau." },
      { que: "On conclut.", pourquoi: "Condition d'existence : masse totale non nulle.", obtient: "Toujours vérifier la masse totale." },
    ];
  }
  const apG = calculerPlanche(p, an.G);
  return [
    { que: "On pose la planche, l'appui et les deux charges A et B.", pourquoi: "On modélise la planche par une droite graduée, de masse négligeable, et chaque charge par un point pondéré par sa masse.", obtient: `A en $${texQ(p.x1)}$ avec $m_1=${texQ(p.m1)}$, B en $${texQ(p.x2)}$ avec $m_2=${texQ(p.m2)}$, appui en $a=${texQ(p.appui)}$.`, tex: [`(A,m_1),\\ (B,m_2)`] },
    { que: "On mesure les distances algébriques de chaque charge à l'appui.", pourquoi: "Le signe de $x-a$ dit de quel côté de l'appui se trouve la charge.", obtient: `$d_1=${texQ(an.d1)}$ et $d_2=${texQ(an.d2)}$.`, tex: [`d_1=x_1-a=${texQ(an.d1)},\\quad d_2=x_2-a=${texQ(an.d2)}`] },
    { que: "On calcule les produits masse × distance (les moments).", pourquoi: "Chaque charge fait tourner la planche d'autant plus qu'elle est lourde et éloignée de l'appui.", obtient: `$m_1d_1=${texQ(an.moment1)}$ et $m_2d_2=${texQ(an.moment2)}$ : leur somme vaut $${texQ(an.total)}$.`, tex: [`m_1d_1+m_2d_2=${texQ(an.total)}`] },
    { que: "On cherche la position G où la somme des moments est nulle.", pourquoi: "Pour l'équilibre, $m_1(x_1-a)+m_2(x_2-a)=0$, c'est-à-dire $a=\\dfrac{m_1x_1+m_2x_2}{m_1+m_2}$ : G est le barycentre de $(A,m_1)$ et $(B,m_2)$.", obtient: `$x_G=${texQ(an.G)}$.`, tex: [`x_G=\\dfrac{m_1x_1+m_2x_2}{m_1+m_2}=${texQ(an.G)}`] },
    { que: "On regarde de quel côté la planche penche avec l'appui en $a$.", pourquoi: `La somme des moments vaut $(m_1+m_2)(x_G-a)$ : son signe dit quel côté descend.`, obtient: MESSAGE_ETAT[an.etat], tex: [`m_1d_1+m_2d_2=(m_1+m_2)(x_G-a)`] },
    { que: "On place l'appui en G.", pourquoi: "Avec $a=x_G$, la relation $m_1\\overrightarrow{GA}+m_2\\overrightarrow{GB}=\\vec{0}$ dit que la somme des moments est nulle.", obtient: `Les moments valent $${texQ(apG.moment1)}$ et $${texQ(apG.moment2)}$ : leur somme est nulle, la planche est en équilibre.`, tex: ["m_1\\overrightarrow{GA}+m_2\\overrightarrow{GB}=\\vec{0}"] },
  ];
}

// ─── Expériences guidées ────────────────────────────────────────────────────────────────────────────────────────────

const guidees: Guidee29<P>[] = [
  {
    titre: "Deux masses égales",
    situation: "Deux charges de même masse $m_1=m_2=1$ sont posées en $x_1=-6$ et $x_2=2$ sur la planche.",
    preset: { x1: q(-6), m1: q(1), x2: q(2), m2: q(1), appui: q(0) },
    manipulation: "Déplace l'appui jusqu'à ce que la planche reste horizontale.",
    observation: "Où faut-il placer l'appui pour que la planche reste horizontale ? Qu'observes-tu sur les distances aux deux charges ?",
    prediction: {
      enonce: "Quelle est l'abscisse de la position d'équilibre ?",
      saisie: { type: "texte", placeholder: "abscisse" },
      verifier: verifQ(q(-2), "Avec deux masses égales, l'équilibre est au milieu des deux charges : fais la moyenne des abscisses."),
      solution: "-2",
      fausse: "0",
    },
    explication: "Avec $m_1=m_2$, $x_G=\\dfrac{m_1x_1+m_2x_2}{m_1+m_2}=\\dfrac{x_1+x_2}{2}$ : G est le milieu. Les deux distances à l'appui sont égales.",
    conclusion: "Deux masses égales : l'appui d'équilibre est au milieu. C'est le barycentre de deux points de même coefficient.",
  },
  {
    titre: "Une charge plus lourde",
    situation: "La charge A (masse $3$) est en $x_1=-4$ et la charge B (masse $1$) est en $x_2=4$ ; l'appui est au milieu, en $a=0$.",
    preset: { x1: q(-4), m1: q(3), x2: q(4), m2: q(1), appui: q(0) },
    manipulation: "Regarde de quel côté penche la planche, puis rapproche l'appui de la charge la plus lourde.",
    observation: "De quel côté la planche penche-t-elle quand l'appui est au milieu ? Que faut-il faire de l'appui pour la redresser ?",
    prediction: {
      enonce: "Avec l'appui en $a=0$, de quel côté la planche penche-t-elle ?",
      saisie: { type: "choix", options: [{ id: "gauche", libelle: "À gauche (côté de A)" }, { id: "droite", libelle: "À droite (côté de B)" }, { id: "equilibre", libelle: "Elle reste en équilibre" }] },
      verifier: verifChoix("gauche", {
        gauche: "La somme des moments vaut $3\\times(-4)+1\\times 4=-8$ : elle est négative, la planche penche à gauche.",
        droite: "Compare les produits masse × distance : celui de A est $3\\times 4$ en valeur absolue, celui de B est $1\\times 4$.",
        equilibre: "Pour l'équilibre, il faudrait que les deux produits masse × distance se compensent : ici $12$ contre $4$.",
      }),
      solution: "gauche",
      fausse: "droite",
    },
    explication: "Le moment de A vaut $3\\times(-4)=-12$ et celui de B vaut $1\\times 4=4$ : la somme $-8$ est négative. La position d'équilibre est $x_G=\\dfrac{-12+4}{4}=-2$, plus proche de la charge la plus lourde.",
    conclusion: "L'équilibre se trouve plus près de la charge la plus lourde : $\\overrightarrow{AG}=\\dfrac{m_2}{m_1+m_2}\\overrightarrow{AB}$.",
  },
  {
    titre: "Deux charges au même endroit",
    situation: "Les deux charges sont posées au même endroit, en $x_1=x_2=2$, avec les masses $1$ et $4$.",
    preset: { x1: q(2), m1: q(1), x2: q(2), m2: q(4), appui: q(-3) },
    manipulation: "Déplace l'appui pour redresser la planche, puis modifie les masses sans toucher aux positions.",
    observation: "Où se trouve la position d'équilibre ? Change-t-elle quand tu modifies les masses ?",
    prediction: {
      enonce: "Quelle est l'abscisse de la position d'équilibre ?",
      saisie: { type: "texte", placeholder: "abscisse" },
      verifier: verifQ(q(2), "Si les deux charges sont au même endroit, aucune autre position ne peut équilibrer la planche : réfléchis à la somme des moments."),
      solution: "2",
      fausse: "0",
    },
    explication: "Si $x_1=x_2=x$, alors $x_G=\\dfrac{m_1x+m_2x}{m_1+m_2}=x$ : le barycentre de deux points confondus est ce point, quelles que soient les masses.",
    conclusion: "Charges confondues : l'appui d'équilibre est sous les charges, et les masses n'y changent rien.",
  },
];

// ─── Défis ──────────────────────────────────────────────────────────────────────────────────────────────────────────

const defi1: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 31 + 3);
  const m1 = entierEntre(r, 1, 5);
  const m2 = entierEntre(r, 1, 5);
  const x1 = entierEntre(r, -6, -1);
  const x2 = entierEntre(r, 1, 6);
  const a = entierEntre(r, -3, 3);
  const an = calculerPlanche({ x1: q(x1), m1: q(m1), x2: q(x2), m2: q(m2), appui: q(a) });
  return {
    niveau: 1,
    enonce: `Découverte. Une planche porte la charge A de masse $${m1}$ en $x_1=${x1}$ et la charge B de masse $${m2}$ en $x_2=${x2}$. L'appui est en $a=${a}$. Calcule le produit masse × distance de A, c'est-à-dire $m_1(x_1-a)$.`,
    saisie: { type: "texte", placeholder: "nombre" },
    verifier: verifQ(an.moment1, "Calcule d'abord la distance algébrique $x_1-a$, puis multiplie par la masse."),
    indices: ["La distance algébrique est $x_1-a$ : elle peut être négative.", `Ici $x_1-a=${texQ(an.d1)}$.`],
    correction: `$d_1=x_1-a=${x1}-(${a})=${texQ(an.d1)}$, donc $m_1d_1=${m1}\\times(${texQ(an.d1)})=${texQ(an.moment1)}$.`,
    solution: ascQ(an.moment1),
    fausse: ascQ(add(an.moment1, q(1))),
  };
};

const defi2: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 57 + 11);
  const m1 = entierEntre(r, 1, 4);
  const m2 = entierEntre(r, 2, 5);
  const x1 = entierEntre(r, -6, -1);
  const x2 = entierEntre(r, 1, 7);
  const p: P = { x1: q(x1), m1: q(m1), x2: q(x2), m2: q(m2), appui: q(0) };
  const G = calculerPlanche(p).G as Q;
  return {
    niveau: 3,
    enonce: `Application. La charge A de masse $${m1}$ est en $x_1=${x1}$ et la charge B de masse $${m2}$ est en $x_2=${x2}$. Où faut-il placer l'appui pour que la planche soit en équilibre ?`,
    saisie: { type: "texte", placeholder: "abscisse de l'appui" },
    verifier: verifQ(G, "L'équilibre est atteint au barycentre des charges : $x_G=\\dfrac{m_1x_1+m_2x_2}{m_1+m_2}$."),
    indices: ["La position cherchée est le barycentre de $(A,m_1)$ et $(B,m_2)$.", `Le dénominateur est $m_1+m_2=${m1 + m2}$.`],
    correction: `$x_G=\\dfrac{${m1}\\times(${x1})+${m2}\\times ${x2}}{${m1}+${m2}}=${texQ(G)}$.`,
    solution: ascQ(G),
    fausse: ascQ(add(G, q(1))),
  };
};

const defi3: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 83 + 7);
  const a = entierEntre(r, -2, 2);
  const d1 = entierEntre(r, 1, 5);
  const d2 = entierEntre(r, 1, 5);
  const m2 = entierEntre(r, 1, 4);
  const x1 = a - d1;
  const x2 = a + d2;
  // m1·d1 = m2·d2 (somme des moments nulle) : m1 = m2·d2/d1.
  const m1 = mul(q(m2), q(d2, d1));
  return {
    niveau: 5,
    enonce: `Raisonnement. La charge A (masse inconnue $m_1$) est en $x_1=${x1}$, la charge B de masse $${m2}$ est en $x_2=${x2}$. L'appui est en $a=${a}$ et la planche est en équilibre. Détermine $m_1$.`,
    saisie: { type: "texte", placeholder: "valeur de m₁" },
    verifier: verifQ(m1, "À l'équilibre, la somme des moments est nulle : $m_1(x_1-a)+m_2(x_2-a)=0$. Isole $m_1$."),
    indices: ["Écris la somme des moments et dis qu'elle est nulle.", `Ici $x_1-a=${-d1}$ et $x_2-a=${d2}$.`],
    correction: `$m_1\\times(${-d1})+${m2}\\times ${d2}=0$ donne $m_1=\\dfrac{${m2}\\times ${d2}}{${d1}}=${texQ(m1)}$.`,
    solution: ascQ(m1),
    fausse: ascQ(add(m1, q(1))),
  };
};

const defi4: DefiGen29<P> = (graine): DefiInstance29<P> => {
  const r = generateur(graine * 29 + 19);
  const [m1, m2] = choisir(r, [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]] as const);
  const k = entierEntre(r, 1, 2);
  const a = entierEntre(r, -2, 2);
  const x1 = a - m2 * k;
  const x2 = a + m1 * k;
  const depart = a <= 0 ? a + 3 : a - 3;
  const preset: P = { x1: q(x1), m1: q(m1), x2: q(x2), m2: q(m2), appui: q(depart) };
  const G = calculerPlanche(preset).G as Q;
  return {
    niveau: 4,
    enonce: `Application (manipulation). La charge A de masse $${m1}$ est en $x_1=${x1}$ et la charge B de masse $${m2}$ est en $x_2=${x2}$. Déplace l'appui pour que la planche soit exactement en équilibre.`,
    saisie: { type: "texte" },
    verifier: () => rate("Utilise la figure."),
    indices: ["Cherche la position où la somme des moments $m_1d_1+m_2d_2$ est nulle.", "Cette position est le barycentre des deux charges."],
    correction: `L'appui doit être en $x_G=\\dfrac{${m1}\\times(${x1})+${m2}\\times ${x2}}{${m1 + m2}}=${texQ(G)}$.`,
    solution: "",
    fausse: "",
    manip: {
      preset,
      consigne: "Place l'appui sur la règle (glisse-le, utilise les flèches ou tape sa position), puis appuie sur « Vérifier ».",
      verifier: (p) => (calculerPlanche(p).etat === "equilibre" ? bravo("La somme des moments est nulle.") : rate("La planche n'est pas en équilibre : regarde de quel côté elle penche et déplace l'appui du côté de la charge la plus lourde.")),
      solutionP: { ...preset, appui: G },
      fausseP: preset,
    },
  };
};

export const SPEC: ExperienceSpec29<P> = {
  id: "planche",
  objectif: "Déplace deux charges sur une planche, change leurs masses et l'appui : observe quand la planche reste en équilibre et vois que la position d'équilibre est le barycentre des charges.",
  defaut: DEF,
  exemples: [
    { libelle: "Planche déséquilibrée", p: DEF },
    { libelle: "Équilibre (appui en G)", p: { x1: q(-4), m1: q(2), x2: q(2), m2: q(1), appui: q(-2) } },
    { libelle: "Masses égales", p: { x1: q(-5), m1: q(3), x2: q(5), m2: q(3), appui: q(0) } },
    { libelle: "Charges au même endroit", p: { x1: q(3), m1: q(2), x2: q(3), m2: q(3), appui: q(3) } },
    { libelle: "Appui sous une charge", p: { x1: q(-4), m1: q(1), x2: q(4), m2: q(3), appui: q(4) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees,
  defis: [defi1, defi2, defi4, defi3],
  decouvrir: {
    notion: "Une planche de masse négligeable porte deux charges ponctuelles de masses $m_1$ et $m_2$. Elle reste horizontale si l'appui est placé au barycentre G de $(A,m_1)$ et $(B,m_2)$, c'est-à-dire si $m_1\\overrightarrow{GA}+m_2\\overrightarrow{GB}=\\vec 0$.",
    situation: "Deux charges, un appui mobile : tu peux changer les positions et les masses, la planche penche ou reste en équilibre.",
    observer: [
      "La planche penche du côté où la somme des moments $m_1(x_1-a)+m_2(x_2-a)$ est du signe correspondant.",
      "La position d'équilibre est toujours entre les deux charges, plus près de la plus lourde.",
      "Si les deux charges sont au même endroit, l'équilibre est sous elles.",
    ],
    conclusion: "La position d'équilibre est le barycentre des charges : $x_G=\\dfrac{m_1x_1+m_2x_2}{m_1+m_2}$. Les masses jouent le rôle de coefficients positifs.",
  },
};

export default function E01(props: PropsExperience29) {
  return <Cadre29 spec={SPEC} {...props} />;
}
