"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";

import { angleEgalMod2Pi, estFini, type Cx } from "@/lib/complexes";
import { lireAngle, lireComplexe, lireReel, reponseEgale, texAngle, texComplexe, texReel } from "@/lib/complexesTex";
import { niveauZoom, type AnalyseSimilitude, type Triangle } from "@/lib/similitudes";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import { Bouton, COULEURS, PlanSvg, Tex, type Outils, type PointPlan, type Resultat } from "@/components/labo-complexes/ui";

/** Couleurs communes aux quatre simulations : une couleur par rôle, jamais la couleur seule (formes et traits varient aussi). */
export const COUL = {
  initial: COULEURS.z, // bleu : figure de départ
  image: COULEURS.resultat, // orange : image
  second: COULEURS.conjugue, // vert : seconde image (composition)
  centre: "#be185d", // rose foncé : centre Ω
  mouvement: COULEURS.w, // violet : position intermédiaire pendant l'animation
  gris: COULEURS.gris,
} as const;

/** Bornes carrées ±L : L = plus petit palier qui contient tous les points `zone` avec marge (zoom automatique). */
export function bornesAuto(zone: readonly Cx[]): { L: number; bornes: { xmin: number; xmax: number; ymin: number; ymax: number } } {
  const L = niveauZoom(zone);
  return { L, bornes: { xmin: -L, xmax: L, ymin: -L, ymax: L } };
}

const LARGEUR_REPERE = "max-w-[52rem]";
const LARGEUR_MAX_PX = 832; // = 52 rem
const LARGEUR_MIN_PX = 280;

/**
 * Grand repère orthonormé à zoom automatique : le cadre s'élargit par paliers quand un point (même une image) sort du
 * cadre, jamais de façon continue pendant un déplacement. Le pas d'aimant des points suit le palier (0,1 / 0,5 / 1).
 */
export function PlanAuto({
  zone,
  points,
  onDeplacer,
  etiquette,
  dessous,
  dessus,
}: {
  zone: readonly Cx[];
  points: PointPlan[];
  onDeplacer?: (id: string, z: Cx) => void;
  etiquette: string;
  dessous?: (o: Outils) => ReactNode;
  dessus?: (o: Outils) => ReactNode;
}) {
  const { L, bornes } = bornesAuto(zone);
  // L'échelle suit la largeur réelle du repère : 1 unité de dessin = 1 pixel écran, donc graduations et étiquettes gardent
  // leur taille de lecture sur smartphone comme sur grand écran (sans cela le navigateur réduirait le texte de moitié).
  const boite = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(640);
  useEffect(() => {
    const el = boite.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const lire = () => setLargeur(Math.round(Math.min(LARGEUR_MAX_PX, Math.max(LARGEUR_MIN_PX, el.clientWidth))));
    lire();
    const ro = new ResizeObserver(lire);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={boite} className="min-w-0">
      <PlanSvg
        bornes={bornes}
        unite={largeur / (2 * L)}
        aimant={L <= 12 ? 0.1 : L <= 30 ? 0.5 : 1}
        points={points}
        onDeplacer={onDeplacer}
        etiquette={etiquette}
        dessous={dessous}
        dessus={dessus}
        etiquettesIntelligentes
        largeurMax={LARGEUR_REPERE}
      />
    </div>
  );
}

/** Triangle (polygone) dans le repère. Les valeurs non finies ne sont jamais dessinées. */
export function TriangleSvg({ o, t, couleur, remplissage = 0.14, pointille = false, epaisseur = 2.4 }: { o: Outils; t: Triangle; couleur: string; remplissage?: number; pointille?: boolean; epaisseur?: number }) {
  if (!t.every(estFini)) return null;
  return (
    <polygon
      points={t.map((z) => o.P(z)).join(" ")}
      fill={couleur}
      fillOpacity={remplissage}
      stroke={couleur}
      strokeWidth={epaisseur}
      strokeLinejoin="round"
      strokeDasharray={pointille ? "6 4" : undefined}
    />
  );
}

/** Segment simple entre deux affixes. */
export function Segment({ o, de, vers, couleur, pointille = true, epaisseur = 1.5 }: { o: Outils; de: Cx; vers: Cx; couleur: string; pointille?: boolean; epaisseur?: number }) {
  if (!estFini(de) || !estFini(vers)) return null;
  return <line x1={o.X(de.re)} y1={o.Y(de.im)} x2={o.X(vers.re)} y2={o.Y(vers.im)} stroke={couleur} strokeWidth={epaisseur} strokeDasharray={pointille ? "5 4" : undefined} strokeOpacity={0.85} />;
}

/** Texte posé près d'un point du repère, avec contour blanc (lisible sur la grille). */
export function Etiquette({ o, z, dx = 0, dy = 0, ancre = "middle", couleur, children }: { o: Outils; z: Cx; dx?: number; dy?: number; ancre?: "start" | "middle" | "end"; couleur: string; children: ReactNode }) {
  if (!estFini(z)) return null;
  return (
    <text x={o.X(z.re) + dx} y={o.Y(z.im) + dy} textAnchor={ancre} fontSize={13} fontWeight={700} fill={couleur} stroke="#fff" strokeWidth={3.5} paintOrder="stroke">
      {children}
    </text>
  );
}

/** Marque en croix du centre Ω (forme distincte des points : lisible aussi sans couleur). */
export function MarqueCentre({ o, z }: { o: Outils; z: Cx }) {
  if (!estFini(z)) return null;
  const x = o.X(z.re);
  const y = o.Y(z.im);
  return (
    <g stroke={COUL.centre} strokeWidth={2.4} strokeLinecap="round">
      <line x1={x - 8} y1={y - 8} x2={x + 8} y2={y + 8} />
      <line x1={x - 8} y1={y + 8} x2={x + 8} y2={y - 8} />
    </g>
  );
}

// --- Animation ------------------------------------------------------------------------------------------------

/**
 * Progression t ∈ [0, 1] d'une animation. Au repos t = 1 (état final). « lancer » repart de 0 ; avec la préférence système
 * « réduire les animations », on saute directement à 1. Le rendu suit requestAnimationFrame, nettoyé au démontage.
 */
export function useAnimation(dureeMs = 2200) {
  const reduit = useMouvementReduit();
  const [t, setT] = useState(1);
  const [enCours, setEnCours] = useState(false);
  const raf = useRef<number | null>(null);
  const debut = useRef(0);

  const arreter = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    setEnCours(false);
    setT(1);
  }, []);

  const lancer = useCallback(() => {
    if (reduit) {
      setT(1);
      return;
    }
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    setEnCours(true);
    setT(0);
    debut.current = performance.now();
    const pas = (maintenant: number) => {
      const u = Math.min(1, (maintenant - debut.current) / dureeMs);
      // Départ et arrivée en douceur (accélération puis freinage).
      setT(u * u * (3 - 2 * u));
      if (u < 1) raf.current = requestAnimationFrame(pas);
      else {
        raf.current = null;
        setEnCours(false);
        setT(1);
      }
    };
    raf.current = requestAnimationFrame(pas);
  }, [reduit, dureeMs]);

  useEffect(
    () => () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    },
    [],
  );

  return { t, enCours, lancer, arreter, reduit };
}

export function BoutonAnimation({ anim, libelle }: { anim: { enCours: boolean; lancer: () => void; arreter: () => void }; libelle: string }) {
  return (
    <Bouton variante="plein" onClick={anim.enCours ? anim.arreter : anim.lancer}>
      {anim.enCours ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
      {anim.enCours ? "Arrêter l'animation" : libelle}
    </Bouton>
  );
}

// --- Étapes « Comprendre » ------------------------------------------------------------------------------------

/** Explication progressive : les étapes s'ajoutent une à une (précédente / suivante / tout afficher / recommencer). */
export function EtapesComprendre({ etapes }: { etapes: ReactNode[] }) {
  const [n, setN] = useState(1);
  const vu = Math.min(n, etapes.length);
  return (
    <div className="flex min-w-0 flex-col gap-3" aria-live="polite">
      <ol className="flex flex-col gap-3">
        {etapes.slice(0, vu).map((contenu, i) => (
          <li key={i} className="flex min-w-0 gap-3 text-sm leading-relaxed text-fh-ardoise">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fh-bleu-vif text-xs font-bold text-white" aria-hidden="true">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">{contenu}</div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => setN((v) => Math.max(1, v - 1))} disabled={vu <= 1}>
          Étape précédente
        </Bouton>
        <Bouton variante="plein" onClick={() => setN((v) => Math.min(etapes.length, v + 1))} disabled={vu >= etapes.length}>
          Étape suivante
        </Bouton>
        <Bouton onClick={() => setN(etapes.length)} disabled={vu >= etapes.length}>
          Tout afficher
        </Bouton>
        <span className="text-xs text-fh-ardoise/70">
          Étape {vu} sur {etapes.length}
        </span>
      </div>
    </div>
  );
}

// --- Vérificateurs de réponses (défis) -----------------------------------------------------------------------

/** Réponse complexe attendue : tolérance de correction de lib/complexesTex.ts (arrondi à 3 décimales accepté). */
export function verifComplexe(attendu: Cx, ok: ReactNode, aide: ReactNode): (texte: string) => Resultat {
  return (texte) => {
    const l = lireComplexe(texte);
    if (!l.ok) return { ok: false, message: l.erreur };
    return reponseEgale(l.valeur.re, attendu.re) && reponseEgale(l.valeur.im, attendu.im) ? { ok: true, message: ok } : { ok: false, message: aide };
  };
}

export function verifReel(attendu: number, ok: ReactNode, aide: ReactNode): (texte: string) => Resultat {
  return (texte) => {
    const l = lireReel(texte);
    if (!l.ok) return { ok: false, message: l.erreur };
    return reponseEgale(l.valeur, attendu) ? { ok: true, message: ok } : { ok: false, message: aide };
  };
}

/** Angle en radians, accepté modulo 2π (π/2 et 5π/2 sont la même réponse). */
export function verifAngle(attendu: number, ok: ReactNode, aide: ReactNode): (texte: string) => Resultat {
  return (texte) => {
    const l = lireAngle(texte);
    if (!l.ok) return { ok: false, message: l.erreur };
    return angleEgalMod2Pi(l.valeur, attendu, 5e-3) ? { ok: true, message: ok } : { ok: false, message: aide };
  };
}

// --- Nature d'une similitude (phrase française en HTML, nombres en KaTeX) --------------------------------------

/**
 * « rotation de centre Ω(1 + i) et d'angle π/2 »… Les mots restent du HTML ordinaire (KaTeX en sortie HTML découpe les lettres
 * accentuées d'un 	ext{…} : un lecteur d'écran lirait « identit e ˊ ») ; seuls les nombres passent par KaTeX.
 */
export function Nature({ an }: { an: AnalyseSimilitude }) {
  const centre = an.centre ? <Tex expr={`\\Omega(${texComplexe(an.centre)})`} /> : <span>?</span>;
  switch (an.nature) {
    case "identite":
      return <span>identité (tout point est invariant)</span>;
    case "translation":
      return (
        <span>
          translation de vecteur <Tex expr={`\\vec{u}\\,(${an.vecteur ? texComplexe(an.vecteur) : "?"})`} />
        </span>
      );
    case "rotation":
      return (
        <span>
          rotation de centre {centre} et d&apos;angle <Tex expr={texAngle(an.angle)} />
        </span>
      );
    case "homothetie":
      return (
        <span>
          homothétie de centre {centre} et de rapport <Tex expr={an.rapportAlgebrique === null ? "?" : texReel(an.rapportAlgebrique)} />
          {an.symetrieCentrale ? " (symétrie centrale)" : ""}
        </span>
      );
    default:
      return (
        <span>
          similitude directe de centre {centre}, de rapport <Tex expr={texReel(an.rapport)} /> et d&apos;angle <Tex expr={texAngle(an.angle)} />
        </span>
      );
  }
}
