"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconPlayerPause, IconPlayerPlay, IconPlayerTrackNext, IconPlayerTrackPrev, IconRefresh } from "@tabler/icons-react";

import { etiquetteCoord, PlanEquations, type RacinePlan } from "@/components/labo-equations/ui";
import type { DefiGen, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { borneNette, Bouton, Curseur, Message, Tex, Zone } from "@/components/labo-moivre/ui";
import { cx } from "@/lib/complexes";
import { texComplexe, texReel } from "@/lib/complexesTex";
import { texDeltaReel, texEquation, texPolynome, texRacine } from "@/lib/equationsComplexesAffichage";
import { pasNet } from "@/lib/moivreEuler";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix } from "@/lib/moivre12/reponses";
import { ecrireListe } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import {
  analyseReelle,
  arrondi,
  nombreFr,
  phraseCasReel,
  pointsParabole,
  trinomeDepuisRacines,
  trinomeInterdit,
  verifEnsemblePiege,
  verifReelPieges,
  type AnalyseReelle,
} from "@/lib/resolution16/secondDegre16";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

// --- Outils d'animation partagés (exportés pour les expériences 7 et 8) -----------------------------------------------

/** Boucle d'images : `rappel(dt en secondes)` renvoie vrai quand l'animation est terminée. Nettoyée au démontage. */
export function useImages(actif: boolean, rappel: (dt: number) => boolean): void {
  const ref = useRef(rappel);
  useEffect(() => {
    ref.current = rappel;
  });
  useEffect(() => {
    if (!actif) return;
    let id = 0;
    let t0 = performance.now();
    // Au plus une mise à jour toutes les 60 ms (environ 16 images par seconde) : les formules de la lecture ne sont pas recalculées à chaque image.
    const boucle = (t: number) => {
      const dt = (t - t0) / 1000;
      if (dt < 0.06) {
        id = requestAnimationFrame(boucle);
        return;
      }
      t0 = t;
      if (ref.current(Math.min(0.25, dt))) return;
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, [actif]);
}

/** Commandes d'une animation continue : Lecture, Pause, Pas précédent, Pas suivant, Recommencer, vitesse réglable. */
export function CommandesAnimation({
  lecture,
  onLecture,
  onPause,
  onPrecedent,
  onSuivant,
  onRecommencer,
  vitesse,
  onVitesse,
  nom,
}: {
  lecture: boolean;
  onLecture: () => void;
  onPause: () => void;
  onPrecedent: () => void;
  onSuivant: () => void;
  onRecommencer: () => void;
  vitesse: number;
  onVitesse: (v: number) => void;
  nom: string;
}) {
  const reduit = useMouvementReduit();
  return (
    <div role="group" aria-label={`Commandes de l'animation : ${nom}`} className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={onPrecedent}>
          <IconPlayerTrackPrev size={18} aria-hidden="true" /> Pas précédent
        </Bouton>
        {lecture ? (
          <Bouton variante="plein" onClick={onPause}>
            <IconPlayerPause size={18} aria-hidden="true" /> Pause
          </Bouton>
        ) : (
          <Bouton variante="plein" onClick={onLecture} disabled={reduit}>
            <IconPlayerPlay size={18} aria-hidden="true" /> Lecture
          </Bouton>
        )}
        <Bouton onClick={onSuivant}>
          Pas suivant <IconPlayerTrackNext size={18} aria-hidden="true" />
        </Bouton>
        <Bouton onClick={onRecommencer}>
          <IconRefresh size={18} aria-hidden="true" /> Recommencer
        </Bouton>
      </div>
      <div role="group" aria-label="Vitesse de l'animation" className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-fh-ardoise/80">Vitesse :</span>
        {[0.5, 1, 2].map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={vitesse === v}
            onClick={() => onVitesse(v)}
            className={`min-h-11 min-w-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              vitesse === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"
            }`}
          >
            ×{String(v).replace(".", ",")}
          </button>
        ))}
      </div>
      {reduit && <p className="m-0 text-xs text-fh-ardoise/70">Animation automatique désactivée (préférence « réduire les animations ») : utilise « Pas suivant » et « Pas précédent ».</p>}
    </div>
  );
}

// --- État de l'expérience ---------------------------------------------------------------------------------------------

interface P {
  a: number;
  b: number;
  c: number;
}
const DEF: P = { a: 1, b: -2, c: -3 };
const LIM = { a: 5, b: 10, c: 20 };
const bornePlus = (x: number, m: number) => Math.min(m, Math.max(-m, x));

const coefs = (p: P) => [cx(p.a), cx(p.b), cx(p.c)];
const texEq = (p: P) => texEquation(coefs(p), "z");
const texPar = (p: P) => `y=${texPolynome(coefs(p), "x")}`;

// --- Parabole réelle ---------------------------------------------------------------------------------------------------

const L = 340;
const H = 250;
const MG = 36;
const MD = 10;
const MH = 12;
const MB = 22;

/** Parabole y = ax² + bx + c : axes gradués, sommet S, points communs avec l'axe des abscisses. */
function Parabole({ r, montrerPoints }: { r: AnalyseReelle; montrerPoints: boolean }) {
  const clip = useId().replace(/[^a-zA-Z0-9]/g, "");
  const B = borneNette(Math.max(2, Math.abs(r.sommet.x) + 1, ...r.intersections.map((x) => Math.abs(x))));
  const Y = borneNette(Math.max(2, Math.abs(r.sommet.y), Math.abs(r.c)));
  const px = (x: number) => Math.round((MG + ((x + B) / (2 * B)) * (L - MG - MD)) * 10) / 10;
  const py = (y: number) => Math.round((MH + ((Y - y) / (2 * Y)) * (H - MH - MB)) * 10) / 10;
  const pts = pointsParabole(r.a, r.b, r.c, -B, B, 120)
    .map((q) => `${px(q.x)},${py(Math.max(-3 * Y, Math.min(3 * Y, q.y)))}`)
    .join(" ");
  const pasX = pasNet(B);
  const pasY = pasNet(Y);
  const ticks = (m: number, pas: number) => {
    const t: number[] = [];
    for (let v = Math.ceil(-m / pas) * pas; v <= m + 1e-9; v += pas) t.push(Number(v.toFixed(6)));
    return t;
  };
  const f = (v: number) => String(v).replace(".", ",").replace("-", "−");
  const nomsX = r.cas === "double" ? ["x₀ (double)"] : ["x₁", "x₂"];
  const resume =
    r.cas === "complexes"
      ? "La parabole ne coupe pas l'axe des abscisses."
      : `La parabole coupe l'axe des abscisses en ${r.intersections.map((x) => nombreFr(x)).join(" et ")}.`;
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-1">
      <figcaption className="text-xs font-bold text-fh-ardoise/80">
        Parabole réelle <Tex expr={texPar({ a: r.a, b: r.b, c: r.c })} />
      </figcaption>
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`Parabole d'équation y = ${r.a}x² + ${r.b}x + ${r.c}. ${resume} Sommet en (${nombreFr(r.sommet.x)} ; ${nombreFr(r.sommet.y)}).`} className="mx-auto block h-auto w-full max-w-[26rem] select-none rounded-xl border border-fh-sable bg-white">
        <defs>
          <clipPath id={clip}>
            <rect x={MG} y={MH} width={L - MG - MD} height={H - MH - MB} />
          </clipPath>
        </defs>
        {ticks(B, pasX).map((x) => (
          <line key={`gx${x}`} x1={px(x)} y1={MH} x2={px(x)} y2={H - MB} stroke="#e8edf5" strokeWidth={1} />
        ))}
        {ticks(Y, pasY).map((y) => (
          <line key={`gy${y}`} x1={MG} y1={py(y)} x2={L - MD} y2={py(y)} stroke="#e8edf5" strokeWidth={1} />
        ))}
        <line x1={MG} y1={py(0)} x2={L - MD} y2={py(0)} stroke="#334155" strokeWidth={1.6} />
        <line x1={px(0)} y1={MH} x2={px(0)} y2={H - MB} stroke="#334155" strokeWidth={1.6} />
        {ticks(B, pasX).filter((x) => x !== 0).map((x) => (
          <text key={`tx${x}`} x={px(x)} y={py(0) + 13} textAnchor="middle" fontSize={11} fill="#475569">{f(x)}</text>
        ))}
        {ticks(Y, pasY).filter((y) => y !== 0).map((y) => (
          <text key={`ty${y}`} x={px(0) - 4} y={py(y) + 4} textAnchor="end" fontSize={11} fill="#475569">{f(y)}</text>
        ))}
        <text x={L - MD - 2} y={py(0) - 5} textAnchor="end" fontSize={12} fontWeight={700} fill="#334155">x</text>
        <text x={px(0) + 5} y={MH + 10} fontSize={12} fontWeight={700} fill="#334155">y</text>
        <polyline points={pts} fill="none" stroke={COUL16.donnee} strokeWidth={2.4} clipPath={`url(#${clip})`} />
        {montrerPoints && (
          <>
            <rect x={px(r.sommet.x) - 5} y={py(r.sommet.y) - 5} width={10} height={10} fill="#fff" stroke={COUL16.donnee} strokeWidth={2.2} transform={`rotate(45 ${px(r.sommet.x)} ${py(r.sommet.y)})`} />
            <text x={px(r.sommet.x) + 9} y={py(r.sommet.y) + (r.a > 0 ? 15 : -8)} fontSize={12} fontWeight={700} fill={COUL16.donnee} stroke="#fff" strokeWidth={3} paintOrder="stroke">S</text>
            {r.intersections.map((x, i) => (
              <g key={i}>
                <circle cx={px(x)} cy={py(0)} r={r.cas === "double" ? 10 : 6.5} fill="none" stroke={i === 0 ? COUL16.r1 : COUL16.r2} strokeWidth={r.cas === "double" ? 2 : 0} />
                <circle cx={px(x)} cy={py(0)} r={6} fill={i === 0 ? COUL16.r1 : COUL16.r2} stroke="#fff" strokeWidth={2} />
                <text x={px(x)} y={py(0) - 12} textAnchor="middle" fontSize={12} fontWeight={700} fill={i === 0 ? COUL16.r1 : COUL16.r2} stroke="#fff" strokeWidth={3} paintOrder="stroke">{nomsX[i]}</text>
              </g>
            ))}
          </>
        )}
      </svg>
      <p className="m-0 text-xs text-fh-ardoise" aria-live="polite">
        {montrerPoints ? (
          <>
            {r.cas === "complexes" ? "✗ " : "✓ "}
            {resume} <span className="text-fh-ardoise/70">(échelles différentes sur les deux axes ; S = sommet)</span>
          </>
        ) : (
          "Courbe tracée ; les points particuliers apparaissent plus tard."
        )}
      </p>
    </figure>
  );
}

/** Plan complexe des solutions de ax² + bx + c = 0. */
function PlanSolutions({ r }: { r: AnalyseReelle }) {
  const racines: RacinePlan[] =
    r.cas === "double"
      ? [{ id: "z1", nom: "z₁ = z₂", z: r.racines[0], couleur: COUL16.r1, etiquette: etiquetteCoord("z₁ = z₂", r.racines[0]), multiplicite: 2 }]
      : [
          { id: "z1", nom: "z₁", z: r.racines[0], couleur: COUL16.r1, etiquette: etiquetteCoord("z₁", r.racines[0]) },
          { id: "z2", nom: "z₂", z: r.racines[1], couleur: COUL16.r2, etiquette: etiquetteCoord("z₂", r.racines[1]) },
        ];
  return <PlanEquations titre="Plan complexe : les solutions" etiquette={`Plan complexe des solutions : ${racines.map((q) => q.etiquette).join(", ")}`} racines={racines} />;
}

function Vue({ p, etape }: PropsVue<P>) {
  const r = analyseReelle(p.a, p.b, p.c);
  if (!r.ok) {
    return (
      <Message type="erreur">
        <strong>a = 0 est refusé.</strong> Si a vaut 0, l&apos;équation ax² + bx + c = 0 devient bx + c = 0 : ce n&apos;est plus une équation du second degré, le discriminant n&apos;a plus de sens. Choisis a ≠ 0 (curseur ou champ « Coefficient a »).
      </Message>
    );
  }
  if (etape === 0) return <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">La figure se construit au fil des étapes : appuie sur « Étape suivante ».</p>;
  const parabole = etape === null || etape >= 3;
  const plan = etape === null || etape >= 5;
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2 md:items-start">
      {parabole ? <Parabole r={r} montrerPoints={etape === null || etape >= 6} /> : <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">La parabole apparaît quand Δ est calculé et lu.</p>}
      {plan ? <PlanSolutions r={r} /> : <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Le plan complexe apparaît quand les solutions sont calculées.</p>}
    </div>
  );
}

// --- Commandes -----------------------------------------------------------------------------------------------------------

/** Balayage de c : c va de c₀ − 4 à c₀ + 4 (c₀ = valeur qui annule Δ), en passant par le cas Δ = 0. */
function BalayageC({ p, setP }: { p: P; setP: (p: P) => void }) {
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const pRef = useRef(p);
  useEffect(() => {
    pRef.current = p;
  });
  const valide = p.a !== 0;
  const centre = valide ? (p.b * p.b) / (4 * p.a) : 0;
  const debut = bornePlus(centre - 4, LIM.c);
  const mettre = (c: number) => setP({ ...pRef.current, c: arrondi(bornePlus(c, LIM.c), 2) });
  useImages(lecture, (dt) => {
    const q = pRef.current;
    if (q.a === 0) {
      setLecture(false);
      return true;
    }
    const c0 = (q.b * q.b) / (4 * q.a) - 4;
    const suivant = q.c + dt * vitesse;
    if (suivant >= c0 + 8 || suivant >= LIM.c) {
      mettre(Math.min(c0 + 8, LIM.c));
      setLecture(false);
      return true;
    }
    mettre(suivant);
    return false;
  });
  if (!valide) return null;
  return (
    <Zone titre="Faire varier c automatiquement">
      <p className="m-0 text-sm text-fh-ardoise">
        Lecture fait passer <Tex expr="c" /> de <Tex expr={`${texReel(arrondi(centre - 4, 2))}`} /> à <Tex expr={`${texReel(arrondi(centre + 4, 2))}`} /> (une seule fois) : regarde la parabole (pour a &gt; 0) traverser l&apos;axe des abscisses, le toucher puis le quitter : les solutions réelles se rejoignent, puis quittent l&apos;axe réel du plan complexe (pour a &lt; 0, c&apos;est l&apos;inverse).
      </p>
      <CommandesAnimation
        nom="variation de c"
        lecture={lecture}
        onLecture={() => {
          if (pRef.current.c >= centre + 4 - 1e-9) mettre(debut);
          setLecture(true);
        }}
        onPause={() => setLecture(false)}
        onPrecedent={() => {
          setLecture(false);
          mettre(p.c - 0.5);
        }}
        onSuivant={() => {
          setLecture(false);
          mettre(p.c + 0.5);
        }}
        onRecommencer={() => {
          setLecture(false);
          mettre(debut);
        }}
        vitesse={vitesse}
        onVitesse={setVitesse}
      />
    </Zone>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const r = analyseReelle(p.a, p.b, p.c);
  const critique = p.a !== 0 ? (p.b * p.b) / (4 * p.a) : null;
  const atteignable = critique !== null && Math.abs(critique) <= LIM.c && Math.abs(Math.round(critique * 100) / 100 - critique) < 1e-9;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Coefficient a" valeur={p.a} min={-LIM.a} max={LIM.a} pas={0.1} decimales={1} onChange={(a) => setP({ ...p, a: arrondi(a, 2) })} />
        <Curseur etiquette="Coefficient b" valeur={p.b} min={-LIM.b} max={LIM.b} pas={0.1} decimales={1} onChange={(b) => setP({ ...p, b: arrondi(b, 2) })} />
        <Curseur etiquette="Coefficient c" valeur={p.c} min={-LIM.c} max={LIM.c} pas={0.1} decimales={1} onChange={(c) => setP({ ...p, c: arrondi(c, 2) })} />
      </div>
      {!r.ok && <Message type="erreur">{r.erreur} Déplace le curseur de a ou tape une valeur non nulle.</Message>}
      {r.ok && (
        <div className="flex flex-wrap items-center gap-2">
          <Bouton onClick={() => critique !== null && setP({ ...p, c: arrondi(critique, 2) })} disabled={!atteignable}>
            Mettre c pour que Δ = 0
          </Bouton>
          {!atteignable && <span className="text-xs text-fh-ardoise/70">(c = b²/(4a) sort du curseur ou n&apos;a pas deux décimales : change a ou b)</span>}
        </div>
      )}
      <BalayageC p={p} setP={setP} />
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const r = analyseReelle(p.a, p.b, p.c);
  if (!r.ok) return <Message type="info">Le discriminant n&apos;est pas calculé tant que a = 0 : l&apos;équation n&apos;est plus du second degré.</Message>;
  const z = r.racines;
  const sol =
    r.cas === "double"
      ? `z_1=z_2=${texRacine(z[0])}`
      : `z_1=${texRacine(z[0])} \\qquad z_2=${texRacine(z[1])}`;
  const verdict =
    r.cas === "deux-reelles" ? "✓ Δ > 0 : deux solutions réelles distinctes" : r.cas === "double" ? "✓ Δ = 0 : une solution réelle double" : "• Δ < 0 : deux solutions non réelles, conjuguées";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="Calcul du discriminant">
        <Tex expr={texEq(p)} bloc />
        <Tex expr={texDeltaReel(r.a, r.b, r.c, r.delta)} bloc />
        <p className="m-0 rounded-lg border border-fh-sable bg-white px-3 py-2 text-sm font-semibold text-fh-bleu" role="status">{verdict}</p>
        <p className="m-0 text-sm text-fh-ardoise">{phraseCasReel(r.cas)}</p>
      </Zone>
      <Zone titre="Solutions dans ℂ" ton="resultat">
        <Tex expr={sol} bloc />
        <p className="m-0 text-sm text-fh-ardoise">
          Pour cette équation, Δ = 0 se produit pour <Tex expr={`c=\\dfrac{b^2}{4a}=${texReel(arrondi(r.cCritique, 6))}`} /> (avec les valeurs actuelles de <Tex expr="a" /> et <Tex expr="b" />).
        </p>
      </Zone>
      <Zone titre="À ne pas confondre" ton="explication">
        <p className="m-0 text-sm text-fh-ardoise">
          Le graphique ne montre que les <b>solutions réelles</b> : ce sont les abscisses des points communs avec l&apos;axe des abscisses. Quand la parabole ne coupe pas cet axe, l&apos;équation n&apos;est pas « sans solution » : elle a deux solutions dans ℂ, visibles dans le plan complexe.
        </p>
      </Zone>
    </div>
  );
}

// --- Exemples, étapes --------------------------------------------------------------------------------------------------

const EX = (libelle: string, a: number, b: number, c: number) => ({ libelle, p: { a, b, c } });

function etapes(p: P) {
  const r = analyseReelle(p.a, p.b, p.c);
  if (!r.ok) return [];
  const z = r.racines;
  const dTex = r.cas === "complexes" ? `\\delta=i\\sqrt{${texReel(-r.delta)}}=${texComplexe(cx(0, Math.sqrt(-r.delta)))}` : r.cas === "double" ? "\\delta=0" : `\\delta=\\sqrt{${texReel(r.delta)}}=${texReel(Math.sqrt(r.delta))}`;
  const sol = r.cas === "double" ? `z_0=${texRacine(z[0])}` : `z_1=${texRacine(z[0])} \\qquad z_2=${texRacine(z[1])}`;
  return [
    { que: "On lit les coefficients $a$, $b$, $c$ de l'équation.", pourquoi: "Le discriminant se calcule à partir d'eux, et $a$ doit être différent de $0$.", obtient: `$a=${texReel(p.a)}$, $b=${texReel(p.b)}$, $c=${texReel(p.c)}$.`, tex: [texEq(p)] },
    { que: "On calcule $\\Delta=b^2-4ac$.", pourquoi: "C'est le nombre qui décide combien de solutions réelles a l'équation et de quelle nature elles sont.", obtient: `$\\Delta=${texReel(r.delta)}$.`, tex: [texDeltaReel(r.a, r.b, r.c, r.delta)] },
    { que: "On lit le signe de $\\Delta$ (c'est possible : ici $\\Delta$ est un nombre réel) et on trace la parabole.", pourquoi: "Pour des coefficients réels, la parabole $y=ax^2+bx+c$ permet de voir les solutions réelles.", obtient: r.cas === "deux-reelles" ? "$\\Delta>0$ : la parabole coupera l'axe des abscisses deux fois." : r.cas === "double" ? "$\\Delta=0$ : la parabole touchera l'axe des abscisses en un point." : "$\\Delta<0$ : la parabole ne coupera pas l'axe des abscisses.", tex: [] },
    { que: "On choisit un nombre $\\delta$ tel que $\\delta^2=\\Delta$.", pourquoi: r.cas === "complexes" ? "Un carré réel n'est jamais négatif, donc $\\delta$ n'est pas réel : on prend $\\delta=i\\sqrt{-\\Delta}$." : "Si $\\Delta\\geq0$, $\\delta=\\sqrt{\\Delta}$ est réel.", obtient: `$\\delta^2=\\Delta$ avec $${dTex}$.`, tex: [dTex] },
    { que: "On applique $z=\\dfrac{-b\\pm\\delta}{2a}$.", pourquoi: "C'est la formule des solutions dans $\\mathbb C$ ; elle vaut pour les trois cas.", obtient: r.cas === "double" ? "Une seule valeur, comptée deux fois (racine double)." : "Deux solutions.", tex: ["z=\\dfrac{-b\\pm\\delta}{2a}", sol] },
    { que: "On repère sur la parabole les points communs avec l'axe des abscisses.", pourquoi: "Leurs abscisses sont les solutions réelles de l'équation.", obtient: r.cas === "complexes" ? "Aucun point commun : pas de solution réelle." : r.cas === "double" ? "Un point commun (le sommet) : la solution double." : "Deux points communs : les deux solutions réelles.", tex: [] },
    { que: "On place les solutions dans le plan complexe.", pourquoi: "Dans $\\mathbb C$, l'équation a toujours deux solutions, comptées avec leur multiplicité.", obtient: r.cas === "complexes" ? "Deux points symétriques par rapport à l'axe réel : sans intersection avec l'axe des abscisses, mais bien deux solutions dans $\\mathbb C$." : "Les solutions sont sur l'axe réel.", tex: [] },
  ];
}

// --- Défis ----------------------------------------------------------------------------------------------------------------

const eq = (a: number, b: number, c: number) => `$${texEquation([cx(a), cx(b), cx(c)], "z")}$`;
const NATURES = [
  { id: "deux-reelles", libelle: "Deux solutions réelles distinctes" },
  { id: "double", libelle: "Une solution réelle double" },
  { id: "complexes", libelle: "Deux solutions complexes non réelles conjuguées" },
];

/** Trinôme tiré au hasard dont les solutions sont de la nature demandée (coefficients entiers, jamais un trinôme des exercices). */
function trinomeDeNature(rng: () => number, cas: "deux-reelles" | "double" | "complexes"): [number, number, number] {
  for (let essai = 0; essai < 50; essai++) {
    const a = choisir(rng, [1, 1, 2, -1, 3]);
    let abc: [number, number, number];
    if (cas === "deux-reelles") {
      const r1 = entierEntre(rng, -6, 6);
      let r2 = entierEntre(rng, -6, 6);
      if (r2 === r1) r2 = r1 + 2;
      const t = trinomeDepuisRacines(cx(a), cx(r1), cx(r2));
      abc = [a, t[1].re, t[2].re];
    } else if (cas === "double") {
      const r = entierEntre(rng, -6, 6) || 3;
      const t = trinomeDepuisRacines(cx(a), cx(r), cx(r));
      abc = [a, t[1].re, t[2].re];
    } else {
      const pp = entierEntre(rng, -4, 4);
      const q = entierEntre(rng, 1, 5);
      const t = trinomeDepuisRacines(cx(a), cx(pp, q), cx(pp, -q));
      abc = [a, t[1].re, t[2].re];
    }
    if (!trinomeInterdit(...abc)) return abc;
  }
  return [2, 3, 5];
}

const DEFIS: DefiGen[] = [
  // Niveau 1 : déterminer un discriminant.
  (g) => {
    const rng = generateur(g * 31 + 1);
    const a = choisir(rng, [1, 2, 3, -1, -2]);
    const b = entierEntre(rng, -9, 9);
    const c = entierEntre(rng, -8, 8) || 5;
    const delta = b * b - 4 * a * c;
    const piegeSigne = b * b + 4 * a * c;
    const piegeCarre = -b * b - 4 * a * c;
    return {
      niveau: 1,
      enonce: `Détermine le discriminant $\\Delta$ de l'équation ${eq(a, b, c)}. (Écris un nombre entier.)`,
      saisie: { type: "texte", placeholder: "ex. 25" },
      verifier: verifReelPieges(
        delta,
        [
          ...(piegeSigne !== delta ? [{ valeur: piegeSigne, message: "Tu as ajouté $4ac$ au lieu de le retrancher : $\\Delta=b^2-4ac$." }] : []),
          ...(piegeCarre !== delta && b < 0 ? [{ valeur: piegeCarre, message: `Attention : $b^2$ est toujours positif. Ici $b^2=${b * b}$, car $(${b})^2=${b * b}$.` }] : []),
        ],
        "Calcule $b^2$ (un carré, donc positif), puis $4ac$, puis fais $b^2-4ac$ en respectant les signes.",
      ),
      indices: ["Repère $a$, $b$ et $c$ : le coefficient de $z^2$, celui de $z$, puis le terme constant (avec leur signe).", `Calcule $b^2=${b * b}$ puis $4ac=${4 * a * c}$.`],
      correction: `On lit $a=${a}$, $b=${b}$, $c=${c}$. Alors $${texDeltaReel(a, b, c, delta)}$.`,
      solution: String(delta),
      fausse: String(delta + 1),
    };
  },
  // Niveau 2 : reconnaître la nature des solutions.
  (g) => {
    const rng = generateur(g * 37 + 2);
    const cas = (["deux-reelles", "double", "complexes"] as const)[(g + entierEntre(rng, 0, 2)) % 3];
    const [a, b, c] = trinomeDeNature(rng, cas);
    const delta = b * b - 4 * a * c;
    const phrase: Record<typeof cas, string> = {
      "deux-reelles": `$\\Delta=${delta}>0$ : l'équation a deux solutions réelles distinctes.`,
      double: "$\\Delta=0$ : l'équation a une solution réelle double.",
      complexes: `$\\Delta=${delta}<0$ : il n'y a pas de solution réelle, mais deux solutions complexes non réelles conjuguées.`,
    };
    const explications = Object.fromEntries(NATURES.map((n) => [n.id, phrase[cas]]));
    return {
      niveau: 2,
      enonce: `Quelle est la nature des solutions dans $\\mathbb C$ de l'équation ${eq(a, b, c)} ?`,
      saisie: { type: "choix", options: NATURES },
      verifier: verifChoix(cas, explications),
      indices: ["Calcule d'abord $\\Delta=b^2-4ac$.", "Compare $\\Delta$ à $0$ : $\\Delta>0$, $\\Delta=0$ ou $\\Delta<0$ (c'est permis, $\\Delta$ est réel)."],
      correction: `$${texDeltaReel(a, b, c, delta)}$. ${phrase[cas]}`,
      solution: cas,
      fausse: cas === "double" ? "complexes" : "double",
    };
  },
  // Niveau 3 : retrouver un coefficient pour avoir une racine double.
  (g) => {
    const rng = generateur(g * 41 + 3);
    const a = choisir(rng, [1, 2, 3, 4, -1, -2]);
    const m = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const b = 2 * a * m + (rng() < 0.5 ? 0 : a * (m > 0 ? 1 : -1)); // parfois c non entier : fraction acceptée
    const c = (b * b) / (4 * a);
    const texC = texReel(arrondi(c, 6));
    const racine = -b / (2 * a);
    return {
      niveau: 3,
      enonce: `Pour quelle valeur du réel $c$ l'équation ${`$${texEquation([cx(a), cx(b), cx(0)], "z").replace(/ = 0$/, "")}+c=0$`} a-t-elle une solution double ? (Nombre décimal ou fraction.)`,
      saisie: { type: "texte", placeholder: "ex. 9/4" },
      verifier: verifReelPieges(
        c,
        [
          { valeur: b * b, message: "$b^2$ est la valeur de $4ac$ quand $\\Delta=0$, pas celle de $c$ : il reste à diviser par $4a$." },
          { valeur: -c, message: "Vérifie le signe : $\\Delta=b^2-4ac=0$ donne $c=\\dfrac{b^2}{4a}$ (du signe de $a$)." },
        ],
        "Une solution double correspond à $\\Delta=0$ : écris $b^2-4ac=0$ et isole $c$.",
      ),
      indices: ["Solution double $\\iff\\Delta=0$.", `Écris $\\Delta=(${b})^2-4\\times(${a})\\times c=0$.`],
      correction: `Solution double $\\iff\\Delta=0$ : $(${b})^2-4\\times(${a})\\times c=0$ donne $c=\\dfrac{${b * b}}{${4 * a}}=${texC}$. La solution double est alors $z=\\dfrac{-b}{2a}=${texReel(arrondi(racine, 6))}$.`,
      solution: String(arrondi(c, 6)),
      fausse: String(b * b),
    };
  },
  // Niveau 4 : résoudre complètement (Δ < 0).
  (g) => {
    const rng = generateur(g * 43 + 4);
    let a = 1;
    let pp = 1;
    let q = 1;
    let abc: [number, number, number] = [1, 1, 1];
    for (let essai = 0; essai < 50; essai++) {
      a = choisir(rng, [1, 2, 3]);
      pp = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
      q = entierEntre(rng, 1, 5);
      const t = trinomeDepuisRacines(cx(a), cx(pp, q), cx(pp, -q));
      abc = [a, t[1].re, t[2].re];
      if (!trinomeInterdit(...abc)) break;
    }
    const [A, Bc, Cc] = abc;
    const delta = Bc * Bc - 4 * A * Cc;
    const bonnes = [cx(pp, q), cx(pp, -q)];
    return {
      niveau: 4,
      enonce: `Résous dans $\\mathbb C$ l'équation ${eq(A, Bc, Cc)}. Donne les deux solutions séparées par « ; » (par exemple 1+2i ; 1-2i).`,
      saisie: { type: "texte", placeholder: "ex. 1+2i ; 1-2i" },
      verifier: verifEnsemblePiege(
        bonnes,
        [cx(-pp, q), cx(-pp, -q)],
        "Attention au signe : la formule est $z=\\dfrac{-b\\pm\\delta}{2a}$, il faut prendre l'opposé de $b$.",
        "Calcule $\\Delta$, puis $\\delta=i\\sqrt{-\\Delta}$, puis $z=\\dfrac{-b\\pm\\delta}{2a}$ (ne pas oublier de diviser par $2a$ en entier).",
        "Les deux solutions sont bien conjuguées.",
      ),
      indices: [`Calcule $\\Delta=b^2-4ac$ : tu dois trouver un nombre négatif (ici $${delta}$).`, `Comme $\\Delta<0$, $\\delta=i\\sqrt{${-delta}}$ ; simplifie la racine.`, "Divise toute la partie réelle et toute la partie imaginaire par $2a$."],
      correction: `$${texDeltaReel(A, Bc, Cc, delta)}$. Comme $\\Delta<0$, $\\delta=i\\sqrt{${-delta}}=${texComplexe(cx(0, Math.sqrt(-delta)))}$. Alors $z=\\dfrac{${texReel(-Bc)}\\pm ${texComplexe(cx(0, Math.sqrt(-delta)))}}{${2 * A}}$, soit $z_1=${texComplexe(bonnes[0])}$ et $z_2=${texComplexe(bonnes[1])}$.`,
      solution: ecrireListe(bonnes),
      fausse: ecrireListe([cx(-pp, q), cx(-pp, -q)]),
    };
  },
  // Niveau 5 : identifier une erreur de signe sur −b.
  (g) => {
    const rng = generateur(g * 47 + 5);
    const reelles = g % 2 === 0;
    let a = 1;
    let abc: [number, number, number] = [1, 1, 1];
    let bonnes: ReturnType<typeof cx>[] = [];
    for (let essai = 0; essai < 50; essai++) {
      a = choisir(rng, [1, 2, 3]);
      if (reelles) {
        const r1 = entierEntre(rng, -6, 6);
        const r2 = r1 + entierEntre(rng, 1, 4);
        if (r1 + r2 === 0) continue;
        bonnes = [cx(r1), cx(r2)];
      } else {
        const pp = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
        bonnes = [cx(pp, entierEntre(rng, 1, 4)), cx(pp, 0)];
        bonnes[1] = cx(pp, -bonnes[0].im);
      }
      const t = trinomeDepuisRacines(cx(a), bonnes[0], bonnes[1]);
      abc = [a, t[1].re, t[2].re];
      if (!trinomeInterdit(...abc)) break;
    }
    const [A, Bc, Cc] = abc;
    const delta = Bc * Bc - 4 * A * Cc;
    const dTex = delta > 0 ? texReel(Math.sqrt(delta)) : texComplexe(cx(0, Math.sqrt(-delta)));
    const faux = bonnes.map((z) => cx(-z.re, z.im));
    const solutionsEleve = faux.map((z) => texComplexe(z)).join("\\,;\\,");
    return {
      niveau: 5,
      enonce: `Un élève résout ${eq(A, Bc, Cc)}. Il écrit : « $\\Delta=${delta}$, $\\delta=${dTex}$, donc $z=\\dfrac{b\\pm\\delta}{2a}=\\dfrac{${texReel(Bc)}\\pm ${dTex}}{${2 * A}}$ » et trouve $\\{${solutionsEleve}\\}$. Son résultat est faux : donne les bonnes solutions, séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 2 ; -5" },
      verifier: verifEnsemblePiege(
        bonnes,
        faux,
        "Tu as repris le résultat de l'élève. Son erreur : il a écrit $b$ au lieu de $-b$ au numérateur. La formule est $z=\\dfrac{-b\\pm\\delta}{2a}$ : les solutions changent de signe de partie réelle.",
        "Reprends $z=\\dfrac{-b\\pm\\delta}{2a}$ avec $-b$ (l'opposé de $b$), puis vérifie en réinjectant dans l'équation.",
        "Avec $-b$ au lieu de $b$, tout est cohérent.",
      ),
      indices: ["Compare la formule de l'élève avec $z=\\dfrac{-b\\pm\\delta}{2a}$ : quel signe a changé ?", `Ici $b=${Bc}$, donc $-b=${-Bc}$.`, "Vérifie ensuite : la somme des solutions doit valoir $-\\dfrac ba$."],
      correction: `L'erreur est le signe de $b$ : il faut $-b=${texReel(-Bc)}$ et non $b=${texReel(Bc)}$. Les bonnes solutions sont $z=\\dfrac{${texReel(-Bc)}\\pm ${dTex}}{${2 * A}}$, soit $${bonnes.map((z) => texComplexe(z)).join("\\ \\text{et}\\ ")}$. Contrôle : leur somme vaut $${texReel(-Bc / A)}=-\\dfrac ba$.`,
      solution: ecrireListe(bonnes),
      fausse: ecrireListe(faux),
    };
  },
];

// --- Spécification ------------------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "discriminant-reel",
  objectif: "Fais varier $a$, $b$, $c$ réels : tu vois le discriminant $\\Delta=b^2-4ac$, les solutions dans $\\mathbb C$, la parabole réelle et le plan complexe, et tu constates que « pas d'intersection avec l'axe des abscisses » ne veut pas dire « pas de solution ».",
  defaut: DEF,
  exemples: [EX("Δ > 0 : x² − 2x − 3", 1, -2, -3), EX("Δ = 0 : −x² + 6x − 9", -1, 6, -9), EX("Δ < 0 : x² + 2x + 5", 1, 2, 5)],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Pour une équation $ax^2+bx+c=0$ avec $a\\neq0$, le discriminant est le nombre $\\Delta=b^2-4ac$. Quand $a$, $b$, $c$ sont réels, $\\Delta$ est réel : on peut dire s'il est positif, nul ou négatif.",
    situation: "Tu pars de la parabole $y=x^2-2x-3$. Elle coupe l'axe des abscisses en deux points. Tu vas modifier $c$ et regarder ce qui arrive aux points d'intersection, au discriminant et aux solutions dans le plan complexe.",
    observer: [
      "Quand $\\Delta>0$, la parabole coupe l'axe des abscisses en deux points, abscisses des deux solutions réelles.",
      "Quand $\\Delta=0$, la parabole touche l'axe en un seul point : les deux solutions sont confondues (solution double).",
      "Quand $\\Delta<0$, la parabole ne coupe plus l'axe, mais le plan complexe montre toujours deux solutions, conjuguées.",
    ],
    conclusion: "Pour des coefficients réels : $\\Delta>0$ donne deux solutions réelles, $\\Delta=0$ une solution double, $\\Delta<0$ deux solutions complexes conjuguées $\\dfrac{-b\\pm i\\sqrt{-\\Delta}}{2a}$. L'absence d'intersection avec l'axe des abscisses signifie seulement « pas de solution réelle » : dans $\\mathbb C$, il y a toujours deux solutions (comptées avec multiplicité).",
  },
  guidees: [
    {
      titre: "Faire varier c : le cas Δ = 0",
      objectif: "Trouver la valeur de $c$ pour laquelle la parabole touche l'axe des abscisses.",
      consigne: "Réglage de départ : $a=1$, $b=-4$, $c=0$ (la parabole coupe l'axe en deux points).",
      preset: { a: 1, b: -4, c: 0 },
      manipulation: "Augmente $c$ avec le curseur (ou le bouton « Pas suivant » du balayage) jusqu'à ce que les deux points d'intersection se rejoignent. Regarde le discriminant dans la lecture.",
      observation: "Que se passe-t-il pour les deux solutions dans le plan complexe quand les deux points d'intersection se confondent ?",
      question: {
        enonce: "Avec $a=1$ et $b=-4$, pour quelle valeur de $c$ le discriminant est-il nul ?",
        saisie: { type: "texte", placeholder: "un nombre" },
        verifier: verifReelPieges(4, [{ valeur: 16, message: "16 est la valeur de $b^2$ : $\\Delta=0$ donne $c=\\dfrac{b^2}{4a}$, il reste à diviser par $4a$." }, { valeur: -4, message: "Vérifie le signe : $b^2-4ac=0$ donne $c=\\dfrac{b^2}{4a}$ qui est positif ici." }], "Écris $\\Delta=(-4)^2-4\\times1\\times c=0$ et résous."),
        solution: "4",
        fausse: "16",
      },
      explication: "$\\Delta=16-4c$ s'annule pour $c=4$. Alors $x^2-4x+4=(x-2)^2$ : la parabole touche l'axe en $x=2$ et les deux solutions sont confondues.",
      propriete: "\\Delta=0 \\iff c=\\dfrac{b^2}{4a}",
    },
    {
      titre: "Pas d'intersection ≠ pas de solution",
      objectif: "Comprendre que l'équation a des solutions dans ℂ même si la parabole ne coupe pas l'axe des abscisses.",
      consigne: "Réglage de départ : $x^2+2x+5$ (la parabole reste au-dessus de l'axe des abscisses).",
      preset: { a: 1, b: 2, c: 5 },
      manipulation: "Observe la parabole, puis le plan complexe : où se trouvent les solutions $z_1$ et $z_2$ ? Change $c$ et regarde comment elles bougent.",
      observation: "Quelle position ont $z_1$ et $z_2$ l'une par rapport à l'autre, et par rapport à l'axe réel ?",
      question: {
        enonce: "Pour $x^2+2x+5=0$, combien de solutions l'équation a-t-elle dans $\\mathbb C$ ?",
        saisie: { type: "choix", options: [{ id: "0", libelle: "Aucune" }, { id: "1", libelle: "Une seule" }, { id: "2", libelle: "Deux" }] },
        verifier: verifChoix("2", { "0": "« Aucune » vaut seulement dans $\\mathbb R$ : la parabole ne coupe pas l'axe des abscisses, mais dans $\\mathbb C$ il y a deux solutions.", "1": "Une seule valeur n'arrive que si $\\Delta=0$, ici $\\Delta=-16\\neq0$.", "2": "$\\Delta=-16$, $\\delta=4i$ et $z=\\dfrac{-2\\pm4i}{2}=-1\\pm2i$." }),
        solution: "2",
        fausse: "0",
      },
      explication: "Le graphique réel ne voit que les solutions réelles. Ici $\\Delta=-16<0$ : $\\delta=4i$ et les solutions $-1\\pm2i$ sont deux points du plan complexe, symétriques par rapport à l'axe réel.",
      propriete: "\\Delta<0 \\Rightarrow z=\\dfrac{-b\\pm i\\sqrt{-\\Delta}}{2a}\\ \\text{(deux solutions non réelles)}",
    },
  ],
  defis: DEFIS,
};

export default function E05(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
