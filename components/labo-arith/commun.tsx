"use client";

/**
 * Briques communes du laboratoire « Arithmétique » (leçon 16). Chaque expérience les assemble dans `PanneauExperience`
 * pour obtenir le même ordre : en-tête, exemples, outils, zone interactive, résultats, expériences guidées, défis.
 * Voir docs/syntaxe-labo-arith.md (section « Écrire une expérience ») pour un exemple complet.
 */

import { Fragment, isValidElement, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  IconBulb,
  IconChevronDown,
  IconEye,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlayerTrackNext,
  IconPlayerTrackPrev,
  IconRefresh,
  IconTrophy,
} from "@tabler/icons-react";

import { lireEntier, type LectureEntier } from "@/lib/arithmetique";
import { creerAlea, type Alea } from "@/lib/laboArith/alea";
import { Tex, Zone, Message, Bouton, ChampEntier } from "@/components/labo-pgcd/ui";
import { Curseur } from "@/components/labo-complexes/ui";

/** Réexports : formules KaTeX, zones, messages, boutons, champs et curseurs communs à tous les laboratoires. */
export { Tex, Zone, Message, Bouton, ChampEntier, Curseur, creerAlea, type Alea };

// --- Couleurs ---------------------------------------------------------------------------------------------

/** Couleurs du laboratoire (usage : `Palette.bleu` pour le nombre étudié, `Palette.orange` pour le résultat…). Toujours doubler d'une forme ou d'une étiquette. */
export const Palette = {
  /** Nombre étudié. */
  bleu: "#1f2ca2",
  /** Résultat, reste. */
  orange: "#d14205",
  /** Validé, multiple, classe. */
  vert: "#059669",
  /** Second nombre. */
  violet: "#7c3aed",
  /** Erreur, alerte. */
  rose: "#e11d48",
  cyan: "#0e7490",
  ambre: "#b45309",
  gris: "#64748b",
  /** Fond clair des zones de dessin. */
  fond: "#f8fbff",
} as const;

export type CouleurPalette = (typeof Palette)[keyof typeof Palette];

/** Légende de figure : pastille (forme + couleur) et libellé ; usage : `<LegendePalette items={[{ couleur: Palette.bleu, libelle: "a", forme: "rond" }]} />`. */
export function LegendePalette({ items }: { items: Array<{ couleur: string; libelle: string; forme?: "rond" | "carre" | "losange" }> }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-fh-ardoise">
      {items.map((it) => (
        <li key={it.libelle} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`inline-block h-3 w-3 ${it.forme === "carre" ? "rounded-[2px]" : it.forme === "losange" ? "rotate-45 rounded-[2px]" : "rounded-full"}`}
            style={{ background: it.couleur }}
          />
          {it.libelle}
        </li>
      ))}
    </ul>
  );
}

// --- Mouvement et lecture ----------------------------------------------------------------------------------

const abonnementMouvement = (rappel: () => void) => {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", rappel);
  return () => m.removeEventListener("change", rappel);
};

/** Vrai si l'élève demande moins d'animations : alors pas de transition, on passe directement à l'étape. Usage : `const reduit = useMouvementReduit();`. */
export function useMouvementReduit(): boolean {
  return useSyncExternalStore(
    abonnementMouvement,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export type Vitesse = "lente" | "normale" | "rapide";
/** Pause entre deux étapes de la lecture automatique, en millisecondes. */
export const DELAIS_VITESSE: Record<Vitesse, number> = { lente: 2200, normale: 1400, rapide: 800 };

export interface ControleLecture {
  /** La lecture automatique est en cours. */
  actif: boolean;
  /** Lecture ▶ / Pause ⏸ (relance depuis l'étape 0 si on est à la fin). */
  basculer: () => void;
  /** Arrête la lecture (à appeler dans Réinitialiser ou quand l'élève change un paramètre). */
  arreter: () => void;
}

/** Lecture pas à pas : avance `etape` (de 0 à nbEtapes−1) toutes les DELAIS_VITESSE[vitesse] ms ; timers nettoyés. Usage : `const lecture = useLecture(n, etape, setEtape, vitesse);`. */
export function useLecture(nbEtapes: number, etape: number, setEtape: (e: number) => void, vitesse: Vitesse = "normale"): ControleLecture {
  const [enCours, setEnCours] = useState(false);
  const dernier = Math.max(0, nbEtapes - 1);
  const actif = enCours && etape < dernier;
  // Le setter est lu par une référence : un setter recréé à chaque rendu ne remet pas le minuteur à zéro.
  const setRef = useRef(setEtape);
  useEffect(() => {
    setRef.current = setEtape;
  });
  useEffect(() => {
    if (!actif) return;
    const t = setTimeout(() => {
      setRef.current(etape + 1);
      if (etape + 1 >= dernier) setEnCours(false);
    }, DELAIS_VITESSE[vitesse]);
    return () => clearTimeout(t);
  }, [actif, etape, dernier, vitesse]);
  return {
    actif,
    arreter: () => setEnCours(false),
    basculer: () => {
      if (actif) {
        setEnCours(false);
        return;
      }
      if (dernier <= 0) return;
      if (etape >= dernier) setEtape(0);
      setEnCours(true);
    },
  };
}

/** Valeur qui glisse en douceur vers `cible` (≈ 450 ms, requestAnimationFrame) ; sans animation si mouvement réduit. Usage : `const x = useValeurAnimee(position);`. */
export function useValeurAnimee(cible: number, dureeMs = 450): number {
  const reduit = useMouvementReduit();
  const [v, setV] = useState(cible);
  const courant = useRef(cible);
  useEffect(() => {
    if (reduit || dureeMs <= 0) return;
    const depart = courant.current;
    if (depart === cible) return;
    let image = 0;
    let debut: number | null = null;
    const pas = (t: number) => {
      if (debut === null) debut = t;
      const p = Math.min(1, (t - debut) / dureeMs);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      courant.current = depart + (cible - depart) * e;
      setV(courant.current);
      if (p < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image);
  }, [cible, dureeMs, reduit]);
  return reduit ? cible : v;
}

// --- Outils ------------------------------------------------------------------------------------------------

const BTN =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif";
const BTN_CLAIR = `${BTN} border-sky-200 bg-white text-fh-bleu-vif hover:bg-sky-50`;
const BTN_PLEIN = `${BTN} border-fh-bleu-vif bg-fh-bleu-vif text-white hover:bg-fh-bleu`;

export interface PropsBarreOutils {
  /** Remet l'expérience dans l'état initial de l'exemple courant. */
  onReinitialiser: () => void;
  /** Pas à pas : `etape` va de 0 à `nbEtapes − 1`. Absent : pas de boutons d'étape. */
  pas?: { etape: number; nbEtapes: number; onPrecedent: () => void; onSuivant: () => void };
  /** Résultat de `useLecture`. Absent : pas de bouton Lecture. */
  lecture?: ControleLecture;
  /** Vitesse de la lecture ; le sélecteur n'apparaît que si `onVitesse` est fourni. */
  vitesse?: Vitesse;
  onVitesse?: (v: Vitesse) => void;
  /** Contrôles supplémentaires (zoom, etc.), à droite. */
  children?: ReactNode;
}

/** Barre d'outils : Réinitialiser, Étape précédente / suivante, Lecture / Pause, vitesse. Usage : `<BarreOutils onReinitialiser={raz} pas={{ etape, nbEtapes, onPrecedent, onSuivant }} lecture={lecture} vitesse={v} onVitesse={setV} />`. */
export function BarreOutils({ onReinitialiser, pas, lecture, vitesse, onVitesse, children }: PropsBarreOutils) {
  return (
    <div role="toolbar" aria-label="Commandes de l'expérience" className="flex min-w-0 flex-wrap items-center gap-2">
      {pas && (
        <>
          <button type="button" className={BTN_CLAIR} onClick={pas.onPrecedent} disabled={pas.etape <= 0} aria-label="Étape précédente">
            <IconPlayerTrackPrev size={18} aria-hidden="true" />
            <span className="hidden min-[430px]:inline">Étape précédente</span>
            <span className="min-[430px]:hidden">Préc.</span>
          </button>
          <button type="button" className={BTN_PLEIN} onClick={pas.onSuivant} disabled={pas.etape >= pas.nbEtapes - 1} aria-label="Étape suivante">
            <span className="hidden min-[430px]:inline">Étape suivante</span>
            <span className="min-[430px]:hidden">Suiv.</span>
            <IconPlayerTrackNext size={18} aria-hidden="true" />
          </button>
        </>
      )}
      {lecture && (
        <button type="button" className={BTN_CLAIR} onClick={lecture.basculer} aria-pressed={lecture.actif}>
          {lecture.actif ? <IconPlayerPause size={18} aria-hidden="true" /> : <IconPlayerPlay size={18} aria-hidden="true" />}
          {lecture.actif ? "Pause" : "Lecture"}
        </button>
      )}
      <button type="button" className={BTN_CLAIR} onClick={onReinitialiser}>
        <IconRefresh size={18} aria-hidden="true" />
        Réinitialiser
      </button>
      {vitesse && onVitesse && (
        <div role="group" aria-label="Vitesse de la lecture" className="inline-flex overflow-hidden rounded-full border border-sky-200 bg-white">
          {(["lente", "normale", "rapide"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onVitesse(v)}
              aria-pressed={vitesse === v}
              className={`min-h-11 px-3 text-xs font-semibold capitalize focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                vitesse === v ? "bg-fh-bleu-vif text-white" : "text-fh-bleu-vif hover:bg-sky-50"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      )}
      {pas && (
        <span className="text-xs font-semibold text-fh-ardoise/70" aria-live="polite">
          Étape {pas.etape + 1} / {pas.nbEtapes}
        </span>
      )}
      {children}
    </div>
  );
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface ExempleDef {
  id: string;
  libelle: string;
}

/** Puces d'exemples prédéfinis (au moins 3) : le clic règle tous les paramètres. Usage : `<ExemplesPredefinis exemples={[{ id: "a", libelle: "−7 + 12" }]} actif={id} onChoisir={appliquer} />`. */
export function ExemplesPredefinis({ exemples, actif, onChoisir, titre = "Exemples" }: { exemples: readonly ExempleDef[]; actif?: string | null; onChoisir: (id: string) => void; titre?: string }) {
  return (
    <div role="group" aria-label={titre} className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">{titre}</span>
      {exemples.map((e) => (
        <button
          key={e.id}
          type="button"
          onClick={() => onChoisir(e.id)}
          aria-pressed={actif === e.id}
          className={`inline-flex min-h-11 items-center rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
            actif === e.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"
          }`}
        >
          {e.libelle}
        </button>
      ))}
    </div>
  );
}

// --- Texte avec formules -----------------------------------------------------------------------------------

/** Texte français contenant des formules entre `$…$` (KaTeX en ligne). Usage : `<TexteMath>{"Calcule $3 \\times 4$."}</TexteMath>`. */
export function TexteMath({ children, className = "" }: { children: string; className?: string }) {
  const morceaux = children.split("$");
  return (
    <span className={className}>
      {morceaux.map((m, i) => (i % 2 === 1 ? <Tex key={i} expr={m} /> : <Fragment key={i}>{m}</Fragment>))}
    </span>
  );
}

/** Lit un entier saisi (signe « − » ou « - », espaces et espaces insécables ignorés). Usage : `const l = lireEntierTolerant(texte); if (l.ok) …`. */
export function lireEntierTolerant(texte: string, maxChiffres = 15): LectureEntier {
  return lireEntier(texte.replace(/[\s  ]/g, ""), maxChiffres);
}

// --- Expériences guidées -----------------------------------------------------------------------------------

export interface GuideDef {
  id: string;
  titre: string;
  /** Consigne (« Règle n = 5 puis… »). */
  consigne: ReactNode;
  /** Règle les paramètres de l'expérience (bouton « Essayer »). */
  essayer: () => void;
  /** Question d'observation. */
  question: ReactNode;
  /** Réponse, révélée au clic. */
  reponse: ReactNode;
  /** Validation de la réponse saisie par l'élève (optionnelle). `ok` : bonne réponse ; `saisieInvalide` : ne compte pas comme un essai. Sans elle, l'élève s'auto-évalue après avoir comparé. */
  verifier?: (saisie: string) => { ok: boolean; message: ReactNode; saisieInvalide?: boolean };
}

function CarteGuidee({ g, numero }: { g: GuideDef; numero: number }) {
  const [ouvert, setOuvert] = useState(false);
  const [revele, setRevele] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [verdict, setVerdict] = useState<{ ok: boolean; message: ReactNode; saisieInvalide?: boolean } | null>(null);
  const id = useId();
  const valider = () => {
    if (!g.verifier) {
      setRevele(true);
      return;
    }
    const v = g.verifier(saisie);
    setVerdict(v);
    if (v.ok) setRevele(true);
  };
  return (
    <div className="min-w-0 rounded-xl border border-amber-200 bg-amber-50/60">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls={`${id}-corps`}
        className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-bold text-fh-bleu focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif"
      >
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-fh-orange text-xs font-extrabold text-white" aria-hidden="true">
          {numero}
        </span>
        <span className="min-w-0 flex-1">{g.titre}</span>
        <IconChevronDown size={18} aria-hidden="true" className={`shrink-0 transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>
      {ouvert && (
        <div id={`${id}-corps`} className="flex flex-col gap-3 border-t border-amber-200 px-3 py-3 text-sm leading-relaxed text-fh-ardoise">
          <div>{g.consigne}</div>
          <div>
            <Bouton onClick={g.essayer} variante="plein">
              Essayer
            </Bouton>
          </div>
          <div className="rounded-lg bg-white px-3 py-2">
            <span className="font-bold text-fh-orange">À observer : </span>
            {g.question}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <label htmlFor={`${id}-rep`} className="text-xs font-semibold text-fh-ardoise/80">
              Ta réponse{g.verifier ? "" : " (facultatif : note-la avant de comparer)"}
            </label>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <input
                id={`${id}-rep`}
                type="text"
                value={saisie}
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => {
                  setSaisie(e.target.value);
                  setVerdict(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") valider();
                }}
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base text-fh-ardoise focus-visible:outline-3 focus-visible:outline-fh-bleu-vif"
              />
              <Bouton onClick={valider}>{g.verifier ? "Vérifier ma réponse" : "Comparer"}</Bouton>
            </div>
            {verdict && (
              <p role={verdict.ok ? "status" : "alert"} className={`m-0 rounded-lg border px-3 py-2 ${verdict.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"}`}>
                {verdict.message}
              </p>
            )}
          </div>
          {revele ? (
            <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-900">
              <span className="font-bold">À remarquer : </span>
              {g.reponse}
            </div>
          ) : (
            <div>
              <Bouton onClick={() => setRevele(true)}>
                <IconEye size={18} aria-hidden="true" />
                {g.verifier ? "Je n'y arrive pas : voir la réponse" : "Voir ce qu'il faut remarquer"}
              </Bouton>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Cartes repliables « Expériences guidées » (au moins 3). Usage : `<ExperiencesGuidees guides={[{ id, titre, consigne, essayer: () => appliquer(p), question, reponse }]} />`. */
export function ExperiencesGuidees({ guides }: { guides: readonly GuideDef[] }) {
  return (
    <Zone titre="Expériences guidées" ton="explication">
      <div className="flex min-w-0 flex-col gap-2">
        {guides.map((g, i) => (
          <CarteGuidee key={g.id} g={g} numero={i + 1} />
        ))}
      </div>
    </Zone>
  );
}

// --- Défis -------------------------------------------------------------------------------------------------

export interface DefiGenere {
  /** Énoncé ; une chaîne peut contenir des formules entre `$…$`. */
  enonce: ReactNode | string;
  type: "nombre" | "texte" | "choix";
  /** Réponses proposées (type « choix »). */
  choix?: string[];
  /** Indice affiché après une mauvaise réponse. */
  indice?: ReactNode | string;
  /** Corrige la réponse brute saisie ; la correction doit être CALCULÉE. `saisieInvalide` : n'est pas compté comme un essai. */
  verifier: (reponse: string) => { ok: boolean; explication: ReactNode | string; saisieInvalide?: boolean };
}

const rendu = (x: ReactNode | string) => (typeof x === "string" ? <TexteMath>{x}</TexteMath> : x);

/** Défis aléatoires reproductibles : `generer(graine)` produit un défi ; boutons Vérifier et Nouveau défi, compteur de réussites. Usage : `<Defis generer={(g) => defiDepuis(genererDefiX(g))} />`. */
export function Defis({ generer, graineInitiale = 1 }: { generer: (graine: number) => DefiGenere; graineInitiale?: number }) {
  const [graine, setGraine] = useState(graineInitiale);
  const [reponse, setReponse] = useState("");
  const [verdict, setVerdict] = useState<{ ok: boolean; explication: ReactNode | string; saisieInvalide?: boolean } | null>(null);
  const [reussites, setReussites] = useState(0);
  const [compte, setCompte] = useState(false);
  const [essais, setEssais] = useState(0);
  const id = useId();
  const defi = useMemo(() => generer(graine), [generer, graine]);

  const verifier = () => {
    const v = defi.verifier(reponse);
    setVerdict(v);
    if (v.saisieInvalide) return;
    setEssais((n) => n + 1);
    if (v.ok && !compte) {
      setCompte(true);
      setReussites((n) => n + 1);
    }
  };
  const nouveau = () => {
    setGraine((g) => g + 1);
    setReponse("");
    setVerdict(null);
    setCompte(false);
  };

  return (
    <Zone titre="Défis" ton="neutre">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <IconTrophy size={15} aria-hidden="true" />
            Réussites : {reussites}
            {essais > 0 && <span className="font-normal text-emerald-700"> ({essais} essai{essais > 1 ? "s" : ""})</span>}
          </span>
          <Bouton onClick={nouveau}>
            <IconRefresh size={18} aria-hidden="true" />
            Nouveau défi
          </Bouton>
        </div>
        <p className="m-0 text-sm font-semibold leading-relaxed text-fh-ardoise" id={`${id}-q`}>
          {rendu(defi.enonce)}
        </p>
        {defi.type === "choix" ? (
          <div role="radiogroup" aria-labelledby={`${id}-q`} className="flex flex-wrap gap-2">
            {(defi.choix ?? []).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={reponse === c}
                onClick={() => {
                  setReponse(c);
                  setVerdict(null);
                }}
                className={`min-h-11 rounded-xl border px-3.5 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                  reponse === c ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-r`} className="text-xs font-semibold text-fh-ardoise/80">
              Ta réponse
            </label>
            <input
              id={`${id}-r`}
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={reponse}
              onChange={(e) => {
                setReponse(e.target.value);
                setVerdict(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") verifier();
              }}
              className="min-h-11 w-full max-w-xs rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20"
            />
          </div>
        )}
        <div>
          <Bouton onClick={verifier} variante="plein" disabled={reponse.trim() === ""}>
            Vérifier
          </Bouton>
        </div>
        {verdict && (
          <div
            role="status"
            className={`rounded-lg border px-3 py-2 text-sm leading-relaxed ${
              verdict.saisieInvalide ? "border-amber-200 bg-amber-50 text-amber-900" : verdict.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {verdict.saisieInvalide ? (
              rendu(verdict.explication)
            ) : verdict.ok ? (
              <>
                <strong>Bravo !</strong> {rendu(verdict.explication)}
              </>
            ) : (
              <>
                <strong>Pas tout à fait.</strong>
                {defi.indice !== undefined && (
                  <>
                    {" "}
                    <IconBulb size={15} aria-hidden="true" className="inline align-text-bottom" /> Indice : {rendu(defi.indice)}
                  </>
                )}{" "}
                <span className="block pt-1">Démarche : {rendu(verdict.explication)}</span>
              </>
            )}
          </div>
        )}
      </div>
    </Zone>
  );
}

// --- Étapes de calcul --------------------------------------------------------------------------------------

export interface EtapeAffichee {
  /** Formule KaTeX de l'étape (facultative). */
  tex?: string;
  /** Explication en français (une chaîne peut contenir des formules entre `$…$`). */
  texte: ReactNode | string;
}

/** Liste numérotée des étapes de calcul : l'étape courante est surlignée, les suivantes sont estompées. Usage : `<ZoneEtapes etapes={[{ tex: "3+4=7", texte: "On additionne." }]} courante={1} onChoisir={setEtape} />`. */
export function ZoneEtapes({ etapes, courante, onChoisir, titre = "Étapes du calcul" }: { etapes: readonly EtapeAffichee[]; courante: number; onChoisir?: (i: number) => void; titre?: string }) {
  return (
    <Zone titre={titre} ton="explication">
      <div role="list" className="flex flex-col gap-1.5">
        {etapes.map((e, i) => {
          const actuelle = i === courante;
          const futur = i > courante;
          const corps = (
            <>
              <span
                aria-hidden="true"
                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${actuelle ? "bg-fh-orange text-white" : futur ? "bg-slate-200 text-slate-500" : "bg-emerald-600 text-white"}`}
              >
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                {e.tex && <Tex expr={e.tex} bloc className="w-full min-w-0 text-base [contain:inline-size]" />}
                <span className="text-sm leading-relaxed text-fh-ardoise">{rendu(e.texte)}</span>
              </span>
            </>
          );
          const classes = `flex min-w-0 items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-all ${
            actuelle ? "border-fh-orange bg-white shadow-sm" : futur ? "border-transparent opacity-45" : "border-transparent bg-white/60"
          }`;
          return (
            <div role="listitem" key={i} className="min-w-0 max-w-full overflow-x-clip" aria-current={actuelle ? "step" : undefined}>
              {onChoisir ? (
                <button type="button" onClick={() => onChoisir(i)} className={`${classes} w-full focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif`}>
                  {corps}
                </button>
              ) : (
                <div className={classes}>{corps}</div>
              )}
            </div>
          );
        })}
      </div>
    </Zone>
  );
}

/** Zone « Résultats » (fond vert pâle). Usage : `<Resultats><p>a + b = 5</p></Resultats>`. */
export function Resultats({ children, titre = "Résultats" }: { children: ReactNode; titre?: string }) {
  return (
    <Zone titre={titre} ton="resultat">
      <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-fh-ardoise">
        {children}
      </div>
    </Zone>
  );
}

// --- Assemblage d'une expérience ---------------------------------------------------------------------------

const abonnementLarge = (cb: () => void) => {
  const m = window.matchMedia("(min-width: 768px)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** Écran large (≥ 768 px) ? Faux côté serveur : sur smartphone le contenu secondaire reste replié, la figure est prioritaire. */
export function useEcranLarge(): boolean {
  return useSyncExternalStore(abonnementLarge, () => window.matchMedia("(min-width: 768px)").matches, () => false);
}

/** Bloc secondaire replié sur smartphone (ouvert sur grand écran) : un bouton le déplie ou le replie. */
export function Repliable({ titre, children, icone }: { titre: string; children: ReactNode; icone?: ReactNode }) {
  const large = useEcranLarge();
  const [choix, setChoix] = useState<boolean | null>(null);
  const ouvert = choix ?? large;
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setChoix(!ouvert)}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-sky-100 bg-sky-50 px-3 text-left text-sm font-bold text-fh-bleu-vif focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif md:hidden"
      >
        {icone}
        <span className="min-w-0 flex-1">{titre}</span>
        <IconChevronDown size={18} aria-hidden="true" className={`shrink-0 transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>
      <div id={id} className={ouvert ? "block" : "hidden"}>
        {children}
      </div>
    </div>
  );
}

/** En-tête d'expérience : titre court et phrase « Ce que tu vas observer » (repliée sur smartphone pour laisser la place à la figure). Usage : `<EnteteExperience titre="Droite graduée" observe="…" />` (déjà inclus dans PanneauExperience). */
export function EnteteExperience({ titre, observe }: { titre: string; observe: string }) {
  return (
    <header className="flex min-w-0 flex-col gap-1.5">
      <h4 className="!m-0 text-lg font-extrabold leading-tight text-fh-bleu sm:text-xl">{titre}</h4>
      <Repliable titre="Ce que tu vas observer" icone={<IconEye size={18} aria-hidden="true" className="shrink-0" />}>
        <p className="m-0 flex items-start gap-2 rounded-lg border border-sky-100 bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
          <IconEye size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-fh-bleu-vif" />
          <span>
            <strong className="text-fh-bleu-vif">Ce que tu vas observer : </strong>
            {observe}
          </span>
        </p>
      </Repliable>
    </header>
  );
}

export interface PropsPanneauExperience {
  titre: string;
  observe: string;
  /** Puces d'exemples (`<ExemplesPredefinis …/>`). */
  exemples?: ReactNode;
  /** Barre d'outils (`<BarreOutils …/>`). */
  outils?: ReactNode;
  /** Zone interactive (figure, champs, curseurs). */
  children?: ReactNode;
  /** Résultats et étapes (`<Resultats>`, `<ZoneEtapes>`). */
  resultats?: ReactNode;
  /** `<ExperiencesGuidees …/>`. */
  guidees?: ReactNode;
  /** `<Defis …/>`. */
  defis?: ReactNode;
}

export type ModeExperience = "decouvrir" | "manipuler" | "guidee" | "defis";

const MODES: ReadonlyArray<{ id: ModeExperience; libelle: string }> = [
  { id: "decouvrir", libelle: "Découvrir" },
  { id: "manipuler", libelle: "Manipuler" },
  { id: "guidee", libelle: "Expérience guidée" },
  { id: "defis", libelle: "Défis" },
];

/** Guides d'un élément `<ExperiencesGuidees guides={…} />` (pour la découverte automatique), ou liste vide. */
function guidesDe(guidees: ReactNode): readonly GuideDef[] {
  if (!isValidElement(guidees)) return [];
  const g = (guidees.props as { guides?: readonly GuideDef[] }).guides;
  return Array.isArray(g) ? g : [];
}

/**
 * Squelette normalisé d'une expérience, en QUATRE modes :
 * - Découvrir : la figure, le résultat et la première expérience guidée lancée d'office, pour voir la notion en action ;
 * - Manipuler : exemples, commandes, figure et résultats ; l'élève règle tout librement ;
 * - Expérience guidée : consignes, manipulations et questions avec validation de la réponse, la figure restant visible ;
 * - Défis : défis progressifs avec indices et corrections.
 * La figure (children) reste montée dans les trois premiers modes : les réglages ne sont pas perdus quand on change de mode.
 * Usage : `<PanneauExperience titre="…" observe="…" exemples={…} outils={…} resultats={…} guidees={…} defis={…}>{figure}</PanneauExperience>`.
 */
export function PanneauExperience({ titre, observe, exemples, outils, children, resultats, guidees, defis }: PropsPanneauExperience) {
  const guides = guidesDe(guidees);
  const modesDispo = MODES.filter((m) => (m.id === "guidee" ? guidees : m.id === "defis" ? defis : true));
  const [mode, setMode] = useState<ModeExperience>("manipuler");
  const idTabs = useId();
  const choisir = (m: ModeExperience) => {
    setMode(m);
    if (m === "decouvrir" && guides[0]) guides[0].essayer();
  };
  const zone =
    children !== undefined && children !== null ? (
      <section aria-label="Zone interactive" className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-4">
        {children}
      </section>
    ) : null;
  const premier = guides[0];

  return (
    <div className="flex min-w-0 flex-col gap-3 sm:gap-4 [&_p]:!text-left">
      <EnteteExperience titre={titre} observe={observe} />
      <div role="tablist" aria-label="Modes de l'expérience" className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
        {modesDispo.map((m) => (
          <button
            key={m.id}
            id={`${idTabs}-${m.id}`}
            role="tab"
            type="button"
            aria-selected={mode === m.id}
            aria-controls={`${idTabs}-panneau`}
            onClick={() => choisir(m.id)}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
              mode === m.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"
            }`}
          >
            {m.libelle}
          </button>
        ))}
      </div>
      <div id={`${idTabs}-panneau`} role="tabpanel" aria-labelledby={`${idTabs}-${mode}`} className="flex min-w-0 flex-col gap-3 sm:gap-4">
        {mode === "decouvrir" && premier && (
          <Zone titre="Découvrir" ton="explication">
            <p className="m-0 text-sm leading-relaxed text-fh-ardoise">{premier.consigne}</p>
            <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
              <span className="font-bold text-fh-orange">À observer : </span>
              {premier.question}
            </p>
            <div className="flex flex-wrap gap-2">
              <Bouton onClick={premier.essayer} variante="plein">
                <IconRefresh size={18} aria-hidden="true" />
                Rejouer la découverte
              </Bouton>
              <Bouton onClick={() => setMode("manipuler")}>Passer à Manipuler</Bouton>
            </div>
          </Zone>
        )}
        {mode === "manipuler" && exemples && <Repliable titre="Exemples prédéfinis">{exemples}</Repliable>}
        {(mode === "manipuler" || mode === "decouvrir") && outils}
        {mode !== "defis" && zone}
        {mode !== "defis" && resultats}
        {mode === "guidee" && guidees}
        {mode === "defis" && defis}
      </div>
    </div>
  );
}

// --- Cercle des classes et verdict de congruence -----------------------------------------------------------

/** Reste de a dans la division euclidienne par n > 0, toujours dans [0, n−1] (entiers exacts). Usage : `restePositif(-7n, 5n)` vaut 3n. */
export function restePositif(a: bigint | number, n: bigint | number): bigint {
  const A = BigInt(a);
  const N = BigInt(n);
  return ((A % N) + N) % N;
}

export interface MarqueurClasse {
  id: string;
  /** Classe (reste) occupée, dans [0, n−1] ; le marqueur glisse sur le cercle quand elle change. */
  reste: number;
  couleur: string;
  /** Étiquette courte (« a », « b »…). */
  etiquette: string;
  forme?: "rond" | "carre" | "losange";
}

function MarqueurAnime({ m, n, cx, cy, rayon, rang }: { m: MarqueurClasse; n: number; cx: number; cy: number; rayon: number; rang: number }) {
  const v = useValeurAnimee(m.reste, 600);
  const ang = -Math.PI / 2 + (2 * Math.PI * v) / n;
  const x = cx + rayon * Math.cos(ang);
  const y = cy + rayon * Math.sin(ang);
  const xl = cx + (rayon - 38 - rang * 18) * Math.cos(ang);
  const yl = cy + (rayon - 38 - rang * 18) * Math.sin(ang);
  const forme =
    m.forme === "carre" ? (
      <rect x={x - 11} y={y - 11} width={22} height={22} rx={3} fill="none" stroke={m.couleur} strokeWidth={4} />
    ) : m.forme === "losange" ? (
      <rect x={x - 10} y={y - 10} width={20} height={20} rx={2} fill="none" stroke={m.couleur} strokeWidth={4} transform={`rotate(45 ${x} ${y})`} />
    ) : (
      <circle cx={x} cy={y} r={13} fill="none" stroke={m.couleur} strokeWidth={4} />
    );
  return (
    <g>
      <line x1={x} y1={y} x2={xl} y2={yl} stroke={m.couleur} strokeWidth={1.5} strokeDasharray="3 3" />
      {forme}
      <text x={xl} y={yl + 5} textAnchor="middle" fontSize={16} fontWeight={800} fill={m.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
        {m.etiquette}
      </text>
    </g>
  );
}

/** Cercle de n classes (restes 0…n−1) avec marqueurs colorés qui glissent d'une classe à l'autre ; classes cliquables. Usage : `<CercleClasses n={5} marqueurs={[{ id: "a", reste: 3, couleur: Palette.bleu, etiquette: "a" }]} surligne={3} onChoisir={(r) => …} />`. */
export function CercleClasses({ n, marqueurs, surligne = null, onChoisir, titre }: { n: number; marqueurs: readonly MarqueurClasse[]; surligne?: number | null; onChoisir?: (reste: number) => void; titre?: string }) {
  const cx = 160;
  const cy = 160;
  const rayon = 118;
  const nn = Math.max(1, Math.min(60, Math.floor(n)));
  const dense = nn > 24;
  const rp = nn > 40 ? 6 : dense ? 8 : 12;
  const classes = Array.from({ length: nn }, (_, r) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * r) / nn;
    return { r, x: cx + rayon * Math.cos(ang), y: cy + rayon * Math.sin(ang), xt: cx + (rayon + 22) * Math.cos(ang), yt: cy + (rayon + 22) * Math.sin(ang) };
  });
  return (
    <svg viewBox="0 0 320 320" role="group" aria-label={titre ?? `Cercle des ${nn} classes de congruence modulo ${nn}`} className="mx-auto block h-auto w-full max-w-[340px]">
      <circle cx={cx} cy={cy} r={rayon} fill="#f8fbff" stroke="#bfdbfe" strokeWidth={2} />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1e2b6a">
        modulo {nn}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontSize={12} fill="#64748b">
        {nn} classes
      </text>
      {classes.map((c) => {
        const actif = surligne === c.r;
        return (
          <g key={c.r} onClick={onChoisir ? () => onChoisir(c.r) : undefined} style={onChoisir ? { cursor: "pointer" } : undefined} role={onChoisir ? "button" : undefined} aria-label={onChoisir ? `Classe de ${c.r}` : undefined} tabIndex={onChoisir ? 0 : undefined} onKeyDown={onChoisir ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChoisir(c.r); } } : undefined}>
            <circle cx={c.x} cy={c.y} r={Math.max(rp, 14)} fill="transparent" />
            <circle cx={c.x} cy={c.y} r={rp} fill={actif ? Palette.vert : "#ffffff"} stroke={actif ? Palette.vert : "#64748b"} strokeWidth={2} />
            {(!dense || c.r % 5 === 0) && (
              <text x={c.xt} y={c.yt + 5} textAnchor="middle" fontSize={dense ? 12 : 14} fontWeight={actif ? 800 : 600} fill={actif ? Palette.vert : "#334155"}>
                {c.r}
              </text>
            )}
          </g>
        );
      })}
      {marqueurs.map((m, i) => (
        <MarqueurAnime key={m.id} m={m} n={nn} cx={cx} cy={cy} rayon={rayon} rang={i} />
      ))}
    </svg>
  );
}

/** Verdict clair « congruents / non congruents » avec les restes de a et b modulo n et la formule KaTeX. Usage : `<VerdictCongruence a={-7} b={3} n={5} />`. */
export function VerdictCongruence({ a, b, n }: { a: bigint | number; b: bigint | number; n: bigint | number }) {
  const N = BigInt(n);
  if (N <= BigInt(0)) return <Message type="erreur">Le module n doit être un entier supérieur ou égal à 1.</Message>;
  const A = BigInt(a);
  const B = BigInt(b);
  const ra = restePositif(A, N);
  const rb = restePositif(B, N);
  const oui = ra === rb;
  const diff = A - B;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-w-0 flex-col gap-1.5 rounded-xl border-2 px-3 py-2.5 ${oui ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}
    >
      <p className={`m-0 flex items-center gap-2 text-sm font-extrabold ${oui ? "text-emerald-800" : "text-rose-800"}`}>
        <span aria-hidden="true" className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-base text-white ${oui ? "bg-emerald-600" : "bg-rose-600"}`}>
          {oui ? "✓" : "✗"}
        </span>
        {oui ? "a et b sont congruents" : "a et b ne sont pas congruents"}
      </p>
      <Tex expr={oui ? `${A}\\equiv ${B}\\pmod{${N}}` : `${A}\\not\\equiv ${B}\\pmod{${N}}`} bloc className="text-base" />
      <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
        {oui
          ? `Même reste dans la division par ${N} : ${ra}. Et ${N} divise a − b = ${diff}.`
          : `Restes différents dans la division par ${N} : ${ra} pour a et ${rb} pour b. Et ${N} ne divise pas a − b = ${diff}.`}
      </p>
    </div>
  );
}
